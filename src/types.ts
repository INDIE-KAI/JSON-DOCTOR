export type JsonPrimitive = string | number | boolean | null;
export type JsonValue = JsonPrimitive | JsonObject | JsonArray;
export interface JsonObject {
  [key: string]: JsonValue;
}
export type JsonArray = JsonValue[];

export interface ValidationErrorDetail {
  line: number;
  column: number;
  position: number;
  snippet: {
    before: string;
    errorLine: string;
    after: string;
    columnPointer: number;
  };
  humanMessage: string;
  rawMessage: string;
  category: 'trailing_comma' | 'quotes' | 'unquoted_key' | 'unclosed_bracket' | 'syntax_error' | 'literal' | 'comment' | 'other';
  fixSuggestion?: string;
}

export interface JsonStats {
  byteSize: number;
  formattedSize: string;
  charCount: number;
  lineCount: number;
  rootType: 'object' | 'array' | 'primitive';
  totalKeys: number;
  maxDepth: number;
  arrayItemsCount: number;
  typeCounts: {
    string: number;
    number: number;
    boolean: number;
    null: number;
    object: number;
    array: number;
  };
}

export interface ValidationResult {
  isValid: boolean;
  error?: ValidationErrorDetail;
  parsedData?: JsonValue;
  stats?: JsonStats;
}

export interface RepairChangeItem {
  id: string;
  type: 'trailing_comma' | 'single_quotes' | 'unquoted_keys' | 'missing_brackets' | 'python_literals' | 'comments' | 'formatting' | 'other';
  title: string;
  description: string;
  lineEstimate?: number;
}

export interface DiffLine {
  type: 'unchanged' | 'added' | 'removed';
  content: string;
  oldLineNumber?: number;
  newLineNumber?: number;
}

export interface RepairResult {
  success: boolean;
  hasChanges: boolean;
  originalText: string;
  repairedText: string;
  changes: RepairChangeItem[];
  diffLines: DiffLine[];
  errorReason?: string;
}

export interface SearchMatchItem {
  id: string;
  path: string;
  key?: string;
  valueString: string;
  type: string;
  matchIn: 'key' | 'value' | 'both';
}

export interface EditorSettings {
  indentSize: 2 | 4 | 'tab';
  sortKeys: boolean;
  wordWrap: boolean;
  showLineNumbers: boolean;
  fontSize: 'sm' | 'md' | 'lg';
}

export type ViewTab = 'tree' | 'formatted' | 'repair' | 'stats';
