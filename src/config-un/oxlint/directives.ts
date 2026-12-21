import {ConfigCommentParser} from '@eslint/plugin-kit';
import type * as Eslint from 'eslint';
import type * as ESTree from 'estree';
import {OFF} from '../../constants';
import {getRuleSeverityFromEslintRuleEntry} from '../../eslint/eslint-utils';
import {mapGetOrInsertComputed} from '../../utils';

/**
 * Wraps the function computing a value from the source code object of a file, so that it computes
 * the value once for each file
 */
export const cachePerFile = <Arguments extends readonly unknown[], Value>(
  compute: (sourceCode: Eslint.SourceCode, ...computeArguments: Arguments) => Value,
) => {
  // oxlint gives each file a new AST, but not a new source code object
  const valuesPerFile = new WeakMap<object, Value>();
  return (sourceCode: Eslint.SourceCode, ...computeArguments: Arguments) => {
    const cachedValue = valuesPerFile.get(sourceCode.ast);
    if (cachedValue !== undefined) {
      return cachedValue;
    }

    const value = compute(sourceCode, ...computeArguments);
    valuesPerFile.set(sourceCode.ast, value);
    return value;
  };
};

const isBefore = (left: ESTree.Position, right: ESTree.Position) =>
  left.line < right.line || (left.line === right.line && left.column < right.column);

interface DisabledRange {
  start: ESTree.Position;
  end?: ESTree.Position;
}

interface RuleDirectives {
  /** Whether a comment configuring the rule, which applies to the whole file, turns it off */
  isOffInFile: boolean;
  lines: Set<number>;
  ranges: DisabledRange[];
}

const commentParser = new ConfigCommentParser();

/**
 * Reads the `eslint-disable*` and `eslint-enable` comments naming rules, keyed by the rule names
 */
const readDirectives = cachePerFile((sourceCode: Eslint.SourceCode) => {
  const directives = new Map<string, RuleDirectives>();
  const getRuleDirectives = (ruleName: string) =>
    mapGetOrInsertComputed(directives, ruleName, (): RuleDirectives => ({
      isOffInFile: false,
      lines: new Set(),
      ranges: [],
    }));

  sourceCode.getAllComments().forEach((comment) => {
    const directive = commentParser.parseDirective(comment.value);
    const {loc} = comment;
    if (!directive || !loc) {
      return;
    }

    const isBlockComment = comment.type === 'Block';
    if (directive.label === 'eslint') {
      const parsed = isBlockComment ? commentParser.parseJSONLikeConfig(directive.value) : null;
      Object.entries(parsed?.ok ? parsed.config : {}).forEach(([ruleName, ruleEntry]) => {
        if (getRuleSeverityFromEslintRuleEntry(ruleEntry) === OFF) {
          getRuleDirectives(ruleName).isOffInFile = true;
        }
      });
      return;
    }

    const ruleNames = directive.value
      .split(',')
      .map((ruleName) => ruleName.trim())
      .filter(Boolean);
    switch (directive.label) {
      case 'eslint-disable-line': {
        if (loc.start.line === loc.end.line) {
          ruleNames.forEach((ruleName) => {
            getRuleDirectives(ruleName).lines.add(loc.start.line);
          });
        }

        break;
      }
      case 'eslint-disable-next-line': {
        ruleNames.forEach((ruleName) => {
          getRuleDirectives(ruleName).lines.add(loc.end.line + 1);
        });
        break;
      }
      case 'eslint-disable': {
        if (isBlockComment) {
          ruleNames.forEach((ruleName) => {
            getRuleDirectives(ruleName).ranges.push({start: loc.start});
          });
        }

        break;
      }
      case 'eslint-enable': {
        if (isBlockComment) {
          (ruleNames.length > 0 ? ruleNames : [...directives.keys()]).forEach((ruleName) => {
            directives.get(ruleName)?.ranges.forEach((range) => {
              range.end ||= loc.start;
            });
          });
        }

        break;
      }
      default:
    }
  });

  return directives;
});

/**
 * Where a report is, which rules give as a location or, if it is missing, as a node
 */
interface ReportLocation {
  loc?: ESTree.SourceLocation | ESTree.Position | null;
  node?: {loc?: ESTree.SourceLocation | null};
}

/**
 * Whether a comment naming the rule turns off what it reports: one configuring the rule as off, or,
 * if they are followed, an `eslint-disable*` one
 */
export const isReportDisabledByComment = (
  sourceCode: Eslint.SourceCode,
  ruleName: string,
  {loc, node}: ReportLocation,
  areDisableCommentsFollowed: boolean,
) => {
  const ruleDirectives = readDirectives(sourceCode).get(ruleName);
  if (!ruleDirectives || ruleDirectives.isOffInFile) {
    return ruleDirectives != null;
  }

  const position = loc ? ('start' in loc ? loc.start : loc) : node?.loc?.start;
  return (
    areDisableCommentsFollowed &&
    position != null &&
    (ruleDirectives.lines.has(position.line) ||
      ruleDirectives.ranges.some(
        ({start, end}) => !isBefore(position, start) && (!end || isBefore(position, end)),
      ))
  );
};
