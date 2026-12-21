import type {JSONSchema} from 'json-schema-to-ts';
import {allKeyed} from 'utilery';
import type {EslintPlugin} from '../../src/eslint/eslint-types';
import type {PluginPrefix} from '../../src/loaders';
import {cloneDeep, interopDefault, mapValues, objectEntriesUnsafe} from '../../src/utils';

const PLUGIN_OPTIONS_SCHEMAS: Readonly<
  Partial<Record<PluginPrefix, Record<string, readonly JSONSchema[]>>>
> = {
  header: {
    header: [
      // option 0: comment type (`'block' | 'line'`) or path to a file with the expected header
      {type: 'string'},
      // option 1: the header content (a string, an array of strings/patterns or a pattern object)
      {
        oneOf: [
          {type: 'string'},
          {
            type: 'array',
            items: {
              oneOf: [
                {type: 'string'},
                {
                  type: 'object',
                  additionalProperties: false,
                  properties: {
                    pattern: {type: 'string'},
                    template: {type: 'string'},
                  },
                  required: ['pattern'],
                },
              ],
            },
          },
          {
            type: 'object',
            additionalProperties: false,
            properties: {
              pattern: {type: 'string'},
              template: {type: 'string'},
            },
            required: ['pattern'],
          },
        ],
      },
      // option 2: number of newlines to enforce after the header (default: 1)
      {type: 'integer', minimum: 0},
      // option 3: settings object
      {
        type: 'object',
        additionalProperties: false,
        properties: {
          lineEndings: {type: 'string', enum: ['windows', 'unix']},
        },
      },
    ],
  },
};

export const addMissingRuleOptionsSchemas = async () => {
  const {eslintPluginHeader, eslintPluginNoSecrets} = await allKeyed({
    eslintPluginHeader: interopDefault(import('eslint-plugin-header')),
    eslintPluginNoSecrets: interopDefault(import('eslint-plugin-no-secrets')),
  });

  const plugins = {
    header: eslintPluginHeader,
    'no-secrets': eslintPluginNoSecrets satisfies EslintPlugin as EslintPlugin,
  } satisfies Partial<Record<PluginPrefix, EslintPlugin>>;

  objectEntriesUnsafe(plugins).forEach(([pluginPrefix, plugin]) => {
    plugins[pluginPrefix] = {
      ...plugin,
      rules: mapValues(cloneDeep(plugin.rules || {}), (ruleImplementation, ruleId) => {
        const suggestedSchema = PLUGIN_OPTIONS_SCHEMAS[pluginPrefix]?.[ruleId];
        if (suggestedSchema) {
          if (ruleImplementation.meta?.schema) {
            throw new Error(`${pluginPrefix}/${ruleId}: rule already has a schema`);
          }

          ruleImplementation.meta = {
            ...ruleImplementation.meta,
            schema: suggestedSchema,
          };
        }

        return ruleImplementation;
      }),
    };
  });

  return plugins;
};
