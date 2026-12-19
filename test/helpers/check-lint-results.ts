import type {ESLint, Linter} from 'eslint';
import pathe from 'pathe';
import {type MaybeReadonlyArray, substringAfterLast} from '../../src/utils';

export function findLintMessageFromLintResults(
  lintResult: readonly ESLint.LintResult[],
  filePath: string,
  ruleId: string,
  options?: {all?: false},
): Linter.LintMessage | undefined;
export function findLintMessageFromLintResults(
  lintResult: readonly ESLint.LintResult[],
  filePath: string,
  ruleId: string,
  options: {all: true},
): readonly Linter.LintMessage[];
export function findLintMessageFromLintResults(
  lintResult: readonly ESLint.LintResult[],
  filePath: string,
  ruleId: string,
  options?: {all?: boolean},
): MaybeReadonlyArray<Linter.LintMessage> | undefined {
  const fileName = substringAfterLast(filePath, '/');
  const fileResult = lintResult.find(
    (result) => fileName && substringAfterLast(pathe.normalize(result.filePath), '/') === fileName,
  );
  return options?.all
    ? fileResult?.messages.filter((message) => message.ruleId === ruleId) || []
    : fileResult?.messages.find(
        (message) => message.ruleId === ruleId || (message.ruleId == null && message.fatal),
      );
}
