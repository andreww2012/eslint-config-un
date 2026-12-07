const describeValue = (value) => {
  if (value instanceof RegExp) {
    return `RegExp(${String(value)})`;
  }
  if (value instanceof Map) {
    return `Map(${JSON.stringify([...value])})`;
  }
  if (value === undefined || (typeof value === 'number' && !Number.isFinite(value))) {
    return String(value);
  }
  if (Array.isArray(value)) {
    return `[${value.map(describeValue).join(',')}]`;
  }
  if (value && typeof value === 'object') {
    return `{${Object.entries(value)
      .map(([key, item]) => `${key}:${describeValue(item)}`)
      .join(',')}}`;
  }
  return JSON.stringify(value);
};

const printOptions = {
  meta: {
    schema: [
      {
        type: 'object',
        properties: {
          pattern: {},
          limit: {type: 'number'},
          mode: {type: 'string', default: 'from the schema'},
          nested: {type: 'object', properties: {flag: {type: 'boolean', default: true}}},
          map: {},
          missing: {},
        },
        additionalProperties: false,
      },
    ],
    defaultOptions: [{pattern: /default/u, nested: {}, limit: 5}],
  },
  create: (context) => ({
    Program: (node) => {
      context.report({node, message: `options=${describeValue(context.options)}`});
    },
  }),
};

export const options = {
  extraPlugins: {probe: {rules: {'print-options': printOptions}}},
  extraConfigs: [
    {
      files: ['options/**'],
      rules: {
        'probe/print-options': [
          'error',
          {pattern: /custom/giu, limit: Infinity, map: new Map([[1, 2]]), missing: undefined},
        ],
      },
    },
    {files: ['**/*.js'], rules: {'probe/print-options': 'warn'}},
  ],
};
