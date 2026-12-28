import type {EslintPluginRule} from './eslint-utils';

export interface DisableDirective {
  type: 'disable' | 'enable' | 'disable-line' | 'disable-next-line';
  /** The comma-separated rules, or an empty string for all of them */
  value: string;
  firstLine: number;
  lastLine: number;
}

/**
 * Finds the lines where the reports of the rule are disabled by the directives, which must be in the
 * order they have in the file
 */
export const getLinesDisabledByDirectives = (
  ruleId: string,
  directives: readonly DisableDirective[],
) => {
  const directivesOfRule = directives.filter(
    ({value}) =>
      // Without a list of rules, a comment is about all of them
      value.trim().length === 0 || value.split(',').some((id) => id.trim() === ruleId),
  );

  const lineRanges = directivesOfRule.flatMap(
    ({type, firstLine, lastLine}, index): [firstLine: number, lastLine: number][] => {
      if (type === 'enable') {
        return [];
      }

      if (type === 'disable') {
        const nextEnablingDirective = directivesOfRule
          .slice(index + 1)
          .find((directive) => directive.type === 'enable');
        return [[firstLine, nextEnablingDirective?.firstLine ?? Number.POSITIVE_INFINITY]];
      }

      const line = type === 'disable-line' ? firstLine : lastLine + 1;
      return [[line, line]];
    },
  );

  return (line: number) =>
    lineRanges.some(([firstLine, lastLine]) => line >= firstLine && line <= lastLine);
};

/**
 * Finds the lines where the reports of the rule are disabled by the comments ESLint handles itself
 */
export const getLinesDisabledByComments = ({
  id,
  sourceCode,
}: Pick<Parameters<EslintPluginRule['create']>[0], 'id' | 'sourceCode'>) =>
  getLinesDisabledByDirectives(
    id,
    (sourceCode.getDisableDirectives?.().directives || []).map(({type, value, node}) => {
      const {start, end} = sourceCode.getLoc(node);
      return {type, value, firstLine: start.line, lastLine: end.line};
    }),
  );
