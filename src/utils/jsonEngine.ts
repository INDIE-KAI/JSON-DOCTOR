import { jsonrepair } from 'jsonrepair';
import {
  ValidationResult,
  ValidationErrorDetail,
  JsonStats,
  RepairResult,
  RepairChangeItem,
  DiffLine,
  SearchMatchItem,
  JsonValue,
} from '../types';

export function formatByteSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

/**
 * Calculates line and column from a string and character index position.
 */
export function getLineAndColumn(
  text: string,
  charIndex: number
): { line: number; column: number } {
  const safeIndex = Math.max(0, Math.min(charIndex, text.length));
  const lines = text.slice(0, safeIndex).split('\n');
  const line = lines.length;
  const column = lines[lines.length - 1].length + 1;
  return { line, column };
}

/**
 * Extract error position from standard JSON.parse SyntaxError messages
 */
function extractErrorPosition(
  errorMsg: string,
  text: string
): { line: number; column: number; position: number } {
  // Pattern 1: "at position 123"
  const posMatch = errorMsg.match(/at position (\d+)/i);
  if (posMatch) {
    const position = parseInt(posMatch[1], 10);
    const { line, column } = getLineAndColumn(text, position);
    return { line, column, position };
  }

  // Pattern 2: "line 4 column 12"
  const lineColMatch = errorMsg.match(/line (\d+) column (\d+)/i);
  if (lineColMatch) {
    const line = parseInt(lineColMatch[1], 10);
    const column = parseInt(lineColMatch[2], 10);
    const lines = text.split('\n');
    let position = 0;
    for (let i = 0; i < Math.min(line - 1, lines.length); i++) {
      position += lines[i].length + 1;
    }
    position += Math.min(column - 1, (lines[line - 1] || '').length);
    return { line, column, position };
  }

  // Pattern 3: "Unexpected end of JSON input"
  if (/unexpected end of json/i.test(errorMsg)) {
    const lines = text.split('\n');
    const line = lines.length;
    const column = lines[lines.length - 1].length + 1;
    return { line, column, position: text.length };
  }

  // Fallback: search common syntax breaks
  return { line: 1, column: 1, position: 0 };
}

/**
 * Categorize error and provide helpful human explanation
 */
function diagnoseErrorMessage(
  rawMessage: string,
  text: string,
  line: number,
  column: number
): {
  humanMessage: string;
  category: ValidationErrorDetail['category'];
  fixSuggestion?: string;
} {
  const lines = text.split('\n');
  const targetLine = lines[line - 1] || '';
  const prevLine = line > 1 ? lines[line - 2] : '';

  // Check for trailing comma
  if (
    /,\s*([}\]])/.test(targetLine) ||
    /,\s*$/.test(prevLine.trim()) && /^[}\]]/.test(targetLine.trim()) ||
    /expected (double-quoted property name|property name|'}'|']')/i.test(rawMessage) &&
      (targetLine.includes(',') || prevLine.includes(','))
  ) {
    return {
      humanMessage: 'Trailing comma detected before a closing bracket or brace.',
      category: 'trailing_comma',
      fixSuggestion: 'Remove the extra comma or click "Repair JSON" to auto-fix.',
    };
  }

  // Check for single quotes
  if (
    /'[^']*'/.test(targetLine) ||
    /unexpected token '/i.test(rawMessage) ||
    targetLine.includes("'")
  ) {
    return {
      humanMessage: 'Single quotes used instead of double quotes. JSON strictly requires double quotes `"`.',
      category: 'quotes',
      fixSuggestion: 'Replace single quotes with standard double quotes `"`.',
    };
  }

  // Check for unquoted keys
  if (
    /[{,]\s*[a-zA-Z0-9_$]+(?=\s*:)/.test(targetLine) ||
    /expected double-quoted property name/i.test(rawMessage) ||
    /unexpected token [a-zA-Z0-9_$]+ in JSON/i.test(rawMessage)
  ) {
    return {
      humanMessage: 'Unquoted object property key detected. Keys in JSON must be enclosed in double quotes.',
      category: 'unquoted_key',
      fixSuggestion: 'Wrap the key in double quotes like `"key": value`.',
    };
  }

  // Check for Python / JS constants
  if (/\b(None|True|False|undefined|NaN)\b/.test(targetLine)) {
    return {
      humanMessage: 'Non-standard literal found (such as Python None/True/False or undefined/NaN).',
      category: 'literal',
      fixSuggestion: 'Use valid JSON equivalents: null, true, false.',
    };
  }

  // Check for comments
  if (/\/\/|\/\*/.test(targetLine) || /unexpected token \//i.test(rawMessage)) {
    return {
      humanMessage: 'Comment detected. Standard JSON specification does not support comments.',
      category: 'comment',
      fixSuggestion: 'Remove the comment or click "Repair JSON" to strip it.',
    };
  }

  // Check for unclosed brackets or unexpected end
  if (/unexpected end of json/i.test(rawMessage)) {
    return {
      humanMessage: 'Unexpected end of input. One or more opening brackets `{` or `[` were not closed.',
      category: 'unclosed_bracket',
      fixSuggestion: 'Add the missing closing bracket `}` or `]`.',
    };
  }

  return {
    humanMessage: `Syntax error at line ${line}, column ${column}: ${rawMessage}`,
    category: 'syntax_error',
    fixSuggestion: 'Check character near the indicator or run automated repair.',
  };
}

/**
 * Calculate statistical metrics about valid JSON
 */
export function calculateJsonStats(data: JsonValue, text: string): JsonStats {
  const byteSize = new TextEncoder().encode(text).length;
  const formattedSize = formatByteSize(byteSize);
  const charCount = text.length;
  const lineCount = text.split('\n').length;

  let totalKeys = 0;
  let maxDepth = 0;
  let arrayItemsCount = 0;

  const typeCounts = {
    string: 0,
    number: 0,
    boolean: 0,
    null: 0,
    object: 0,
    array: 0,
  };

  function traverse(node: any, currentDepth: number) {
    if (currentDepth > maxDepth) {
      maxDepth = currentDepth;
    }

    if (node === null) {
      typeCounts.null++;
      return;
    }

    if (typeof node === 'string') {
      typeCounts.string++;
      return;
    }

    if (typeof node === 'number') {
      typeCounts.number++;
      return;
    }

    if (typeof node === 'boolean') {
      typeCounts.boolean++;
      return;
    }

    if (Array.isArray(node)) {
      typeCounts.array++;
      arrayItemsCount += node.length;
      for (const item of node) {
        traverse(item, currentDepth + 1);
      }
      return;
    }

    if (typeof node === 'object') {
      typeCounts.object++;
      const keys = Object.keys(node);
      totalKeys += keys.length;
      for (const key of keys) {
        traverse(node[key], currentDepth + 1);
      }
    }
  }

  traverse(data, 1);

  let rootType: JsonStats['rootType'] = 'primitive';
  if (Array.isArray(data)) {
    rootType = 'array';
  } else if (typeof data === 'object' && data !== null) {
    rootType = 'object';
  }

  return {
    byteSize,
    formattedSize,
    charCount,
    lineCount,
    rootType,
    totalKeys,
    maxDepth,
    arrayItemsCount,
    typeCounts,
  };
}

/**
 * Validate JSON string and return comprehensive diagnostic result
 */
export function validateJson(input: string): ValidationResult {
  const trimmed = input.trim();
  if (!trimmed) {
    return {
      isValid: false,
      error: {
        line: 1,
        column: 1,
        position: 0,
        snippet: {
          before: '',
          errorLine: '(empty input)',
          after: '',
          columnPointer: 1,
        },
        humanMessage: 'The input is empty. Paste or type JSON to validate.',
        rawMessage: 'Empty input',
        category: 'syntax_error',
        fixSuggestion: 'Paste your JSON data or load a sample preset.',
      },
    };
  }

  try {
    const parsed = JSON.parse(input);
    const stats = calculateJsonStats(parsed, input);
    return {
      isValid: true,
      parsedData: parsed,
      stats,
    };
  } catch (err: any) {
    const rawMessage = err?.message || 'Unknown JSON parsing error';
    const { line, column, position } = extractErrorPosition(rawMessage, input);
    const lines = input.split('\n');

    const errorLine = lines[line - 1] || '';
    const before = line > 1 ? lines[line - 2] : '';
    const after = line < lines.length ? lines[line] : '';

    const diagnosis = diagnoseErrorMessage(rawMessage, input, line, column);

    const errorDetail: ValidationErrorDetail = {
      line,
      column,
      position,
      snippet: {
        before,
        errorLine,
        after,
        columnPointer: Math.max(1, Math.min(column, errorLine.length + 1)),
      },
      humanMessage: diagnosis.humanMessage,
      rawMessage,
      category: diagnosis.category,
      fixSuggestion: diagnosis.fixSuggestion,
    };

    return {
      isValid: false,
      error: errorDetail,
    };
  }
}

/**
 * Recursively sort object keys alphabetically
 */
export function sortObjectKeys(obj: any): any {
  if (obj === null || typeof obj !== 'object') {
    return obj;
  }
  if (Array.isArray(obj)) {
    return obj.map(sortObjectKeys);
  }
  const sortedKeys = Object.keys(obj).sort((a, b) => a.localeCompare(b));
  const result: Record<string, any> = {};
  for (const key of sortedKeys) {
    result[key] = sortObjectKeys(obj[key]);
  }
  return result;
}

/**
 * Format JSON with specific indent and key sorting
 */
export function formatJson(
  input: string,
  indent: 2 | 4 | 'tab' = 2,
  sortKeys = false
): string {
  const parsed = JSON.parse(input);
  const data = sortKeys ? sortObjectKeys(parsed) : parsed;
  const indentValue = indent === 'tab' ? '\t' : indent;
  return JSON.stringify(data, null, indentValue);
}

/**
 * Minify JSON into single line without whitespace
 */
export function minifyJson(input: string): string {
  const parsed = JSON.parse(input);
  return JSON.stringify(parsed);
}

/**
 * Generate Unified Diff lines between original and repaired string
 */
export function computeLineDiff(original: string, repaired: string): DiffLine[] {
  const origLines = original.split('\n');
  const repLines = repaired.split('\n');
  const diff: DiffLine[] = [];

  const maxLen = Math.max(origLines.length, repLines.length);

  for (let i = 0; i < maxLen; i++) {
    const orig = origLines[i];
    const rep = repLines[i];

    if (orig === rep) {
      diff.push({
        type: 'unchanged',
        content: orig ?? '',
        oldLineNumber: i + 1,
        newLineNumber: i + 1,
      });
    } else {
      if (orig !== undefined) {
        diff.push({
          type: 'removed',
          content: orig,
          oldLineNumber: i + 1,
        });
      }
      if (rep !== undefined) {
        diff.push({
          type: 'added',
          content: rep,
          newLineNumber: i + 1,
        });
      }
    }
  }

  return diff;
}

/**
 * Diagnose and repair broken JSON with exact changes log and preview
 */
export function diagnoseAndRepairJson(
  input: string,
  indent: 2 | 4 | 'tab' = 2
): RepairResult {
  const trimmed = input.trim();
  if (!trimmed) {
    return {
      success: false,
      hasChanges: false,
      originalText: input,
      repairedText: input,
      changes: [],
      diffLines: [],
      errorReason: 'Input is empty. Nothing to repair.',
    };
  }

  try {
    const repairedRaw = jsonrepair(input);
    const parsed = JSON.parse(repairedRaw);
    const indentValue = indent === 'tab' ? '\t' : indent;
    const formattedRepaired = JSON.stringify(parsed, null, indentValue);

    const hasChanges = formattedRepaired.trim() !== input.trim();
    const changes: RepairChangeItem[] = [];

    // Analyze specific repairs performed
    if (/'[^']*'/.test(input)) {
      changes.push({
        id: 'single_quotes',
        type: 'single_quotes',
        title: 'Single Quotes Converted',
        description: 'Replaced invalid single quotes with standard JSON double quotes (`"foo"`).',
      });
    }

    if (/,\s*([}\]])/.test(input) || /,\s*\n\s*[}\]]/.test(input)) {
      changes.push({
        id: 'trailing_commas',
        type: 'trailing_comma',
        title: 'Trailing Commas Removed',
        description: 'Stripped trailing commas before closing `}` or `]` delimiters.',
      });
    }

    if (/[{,]\s*[a-zA-Z0-9_$]+(?=\s*:)/.test(input)) {
      changes.push({
        id: 'unquoted_keys',
        type: 'unquoted_keys',
        title: 'Unquoted Keys Fixed',
        description: 'Enclosed unquoted object property names in double quotes.',
      });
    }

    if (/\b(None|True|False)\b/.test(input)) {
      changes.push({
        id: 'python_literals',
        type: 'python_literals',
        title: 'Python Constants Normalized',
        description: 'Converted Python `None`, `True`, `False` into JSON `null`, `true`, `false`.',
      });
    }

    if (/\/\/|\/\*/.test(input)) {
      changes.push({
        id: 'comments',
        type: 'comments',
        title: 'Comments Stripped',
        description: 'Removed non-standard inline (`//`) and block (`/* */`) comments.',
      });
    }

    // Check bracket mismatch
    const openBraces = (input.match(/{/g) || []).length;
    const closeBraces = (input.match(/}/g) || []).length;
    const openBrackets = (input.match(/\[/g) || []).length;
    const closeBrackets = (input.match(/]/g) || []).length;

    if (openBraces !== closeBraces || openBrackets !== closeBrackets) {
      changes.push({
        id: 'missing_brackets',
        type: 'missing_brackets',
        title: 'Missing Delimiters Reconstructed',
        description: `Balanced unclosed delimiters (${openBraces - closeBraces} braces, ${openBrackets - closeBrackets} brackets).`,
      });
    }

    if (changes.length === 0 && hasChanges) {
      changes.push({
        id: 'formatting',
        type: 'formatting',
        title: 'Syntax Structure Normalized',
        description: 'Adjusted formatting, whitespace, and tokens to valid RFC 8259 JSON standards.',
      });
    }

    const diffLines = computeLineDiff(input, formattedRepaired);

    return {
      success: true,
      hasChanges,
      originalText: input,
      repairedText: formattedRepaired,
      changes,
      diffLines,
    };
  } catch (err: any) {
    return {
      success: false,
      hasChanges: false,
      originalText: input,
      repairedText: input,
      changes: [],
      diffLines: [],
      errorReason:
        err?.message ||
        'Unable to safely reconstruct this JSON structure. The input may contain severe binary corruption or deeply mangled syntax.',
    };
  }
}

/**
 * Format JSONPath string from an array of keys/indices
 */
export function formatJsonPath(pathSegments: (string | number)[]): string {
  if (pathSegments.length === 0) return '$';
  let path = '$';
  for (const seg of pathSegments) {
    if (typeof seg === 'number') {
      path += `[${seg}]`;
    } else if (/^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(seg)) {
      path += `.${seg}`;
    } else {
      path += `["${seg.replace(/"/g, '\\"')}"]`;
    }
  }
  return path;
}

/**
 * Search keys and values inside parsed JSON object
 */
export function searchJson(
  data: any,
  query: string,
  caseSensitive = false
): SearchMatchItem[] {
  if (!query || query.trim() === '') return [];
  const q = caseSensitive ? query : query.toLowerCase();
  const matches: SearchMatchItem[] = [];

  let matchId = 0;

  function traverse(val: any, currentPath: (string | number)[], currentKey?: string) {
    const keyMatch =
      currentKey !== undefined &&
      (caseSensitive ? currentKey : currentKey.toLowerCase()).includes(q);

    let valStr = '';
    let valMatch = false;

    if (val === null) {
      valStr = 'null';
      valMatch = !caseSensitive && 'null'.includes(q);
    } else if (typeof val === 'boolean' || typeof val === 'number') {
      valStr = String(val);
      valMatch = (caseSensitive ? valStr : valStr.toLowerCase()).includes(q);
    } else if (typeof val === 'string') {
      valStr = `"${val}"`;
      valMatch = (caseSensitive ? val : val.toLowerCase()).includes(q);
    }

    if (keyMatch || valMatch) {
      matches.push({
        id: `match-${++matchId}`,
        path: formatJsonPath(currentPath),
        key: currentKey,
        valueString: valStr,
        type: Array.isArray(val) ? 'array' : typeof val,
        matchIn: keyMatch && valMatch ? 'both' : keyMatch ? 'key' : 'value',
      });
    }

    if (Array.isArray(val)) {
      val.forEach((item, idx) => {
        traverse(item, [...currentPath, idx]);
      });
    } else if (typeof val === 'object' && val !== null) {
      for (const [k, v] of Object.entries(val)) {
        traverse(v, [...currentPath, k], k);
      }
    }
  }

  traverse(data, []);
  return matches;
}
