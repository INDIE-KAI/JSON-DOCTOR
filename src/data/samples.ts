export interface JsonSample {
  id: string;
  name: string;
  category: 'valid' | 'broken';
  description: string;
  data: string;
}

export const JSON_SAMPLES: JsonSample[] = [
  {
    id: 'broken-common',
    name: 'Broken: Trailing Commas & Single Quotes',
    category: 'broken',
    description: 'Contains single-quoted strings, unquoted keys, and trailing commas.',
    data: `{
  'status': 'error',
  'errorCode': 400,
  user: {
    'name': 'Alex Mercer',
    'email': 'alex@example.com',
    'roles': [
      'developer',
      'maintainer',
    ],
  },
  'metadata': {
    'active': True,
    'lastLogin': None,
  },
}`,
  },
  {
    id: 'broken-unquoted',
    name: 'Broken: Unquoted Keys & Comments',
    category: 'broken',
    description: 'Standard JS object format with comments and missing quotes.',
    data: `// API Response Payload
{
  server: "us-east-1",
  uptime: 99.98,
  /* List of connected microservices */
  services: [
    {
      name: "auth-service",
      healthy: true,
      port: 8080,
    },
    {
      name: "billing-service",
      healthy: false,
      error: 'Connection timeout after 5000ms',
    }
  ],
  version: "2.4.1",
}`,
  },
  {
    id: 'broken-truncated',
    name: 'Broken: Unclosed Brackets & Truncated',
    category: 'broken',
    description: 'JSON that was abruptly truncated with unclosed braces and brackets.',
    data: `{
  "id": "evt_987654321",
  "object": "event",
  "data": {
    "account": "acc_101010",
    "customer": {
      "name": "Sarah Connor",
      "subscriptions": [
        {
          "plan": "enterprise_monthly",
          "seats": 25,
          "features": ["audit_logs", "sso", "dedicated_ip"`,
  },
  {
    id: 'valid-api',
    name: 'Valid: Complex API Response',
    category: 'valid',
    description: 'Clean nested REST API response with pagination and user models.',
    data: `{
  "apiVersion": "v2.0",
  "status": "success",
  "meta": {
    "requestId": "req_a9f82d1c",
    "timestamp": "2026-08-19T23:30:00Z",
    "executionTimeMs": 14.2
  },
  "data": {
    "users": [
      {
        "id": "usr_01",
        "username": "johndoe",
        "displayName": "John Doe",
        "email": "john@company.com",
        "verified": true,
        "avatarUrl": null,
        "preferences": {
          "theme": "dark",
          "notifications": {
            "email": true,
            "push": false,
            "sms": false
          },
          "locale": "en-US"
        },
        "stats": {
          "projectsCount": 12,
          "storageUsedBytes": 104857600,
          "rating": 4.95
        },
        "tags": ["admin", "core-team", "beta-tester"]
      },
      {
        "id": "usr_02",
        "username": "sarah_k",
        "displayName": "Sarah Kerrigan",
        "email": "sarah@company.com",
        "verified": true,
        "avatarUrl": "https://images.example.com/avatar2.png",
        "preferences": {
          "theme": "system",
          "notifications": {
            "email": true,
            "push": true,
            "sms": false
          },
          "locale": "en-GB"
        },
        "stats": {
          "projectsCount": 5,
          "storageUsedBytes": 42949672,
          "rating": 4.8
        },
        "tags": ["editor", "marketing"]
      }
    ],
    "pagination": {
      "currentPage": 1,
      "perPage": 20,
      "totalItems": 142,
      "totalPages": 8,
      "hasNextPage": true
    }
  }
}`,
  },
  {
    id: 'valid-geojson',
    name: 'Valid: GeoJSON Geometry',
    category: 'valid',
    description: 'Standard GeoJSON FeatureCollection structure.',
    data: `{
  "type": "FeatureCollection",
  "features": [
    {
      "type": "Feature",
      "geometry": {
        "type": "Point",
        "coordinates": [-122.4194, 37.7749]
      },
      "properties": {
        "title": "San Francisco",
        "elevation": 16,
        "category": "City"
      }
    },
    {
      "type": "Feature",
      "geometry": {
        "type": "LineString",
        "coordinates": [
          [-122.4194, 37.7749],
          [-122.2711, 37.8044],
          [-121.8863, 37.3382]
        ]
      },
      "properties": {
        "name": "Bay Transit Corridor",
        "lengthKm": 82.5,
        "active": true
      }
    }
  ]
}`,
  },
];
