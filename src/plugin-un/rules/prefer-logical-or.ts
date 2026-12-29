import {isParenthesized} from '@eslint-community/eslint-utils';
import type * as Eslint from 'eslint';
import type * as ESTree from 'estree';
import type * as ts from 'typescript';
import {getTypeInformation, needsSemicolonBefore, unwrapTypeOnlyWrappers} from '../rule-utils';

const isNullishCoalescing = (
  node: ESTree.Node | null,
): node is ESTree.LogicalExpression & {operator: '??'} =>
  node?.type === 'LogicalExpression' && node.operator === '??';

const rule: Eslint.Rule.RuleModule = {
  meta: {
    type: 'suggestion',
    docs: {
      description:
        "Prefer `||` and `||=` over `??` and `??=` where they work the same, like in `items ?? []` or `text ?? ''`",
    },
    fixable: 'code',
    hasSuggestions: true,
    schema: [],
    messages: {
      preferLogicalOr:
        'Use `{{ replacement }}` instead of `{{ operator }}`: they work the same here, because the left side cannot be `false`, `0`, `0n`, `NaN` or an empty string.',
      preferLogicalOrForFalsyFallback:
        'Use `{{ replacement }}` instead of `{{ operator }}`: they work the same here, because `{{ replacement }}` would only replace `{{ fallback }}` with `{{ fallback }}`.',
      preferLogicalOrForZero:
        'Use `{{ replacement }}` instead of `{{ operator }}`: they only differ here if the left side is `NaN` or `-0`, which `{{ replacement }}` replaces with `0`.',
      replaceOperator:
        'Replace `{{ operator }}` with `{{ replacement }}`, which also replaces `NaN` and `-0` with `0`',
    },
  },

  create: (context) => {
    const {sourceCode} = context;
    const typeInformation = getTypeInformation(sourceCode);
    if (!typeInformation) {
      throw new Error(
        'This rule requires type information: https://typescript-eslint.io/getting-started/typed-linting',
      );
    }

    const {checker, getType} = typeInformation;
    const numberType = checker.getNumberType();

    const falsyTypes = [
      {type: checker.getFalseType(), value: false},
      {type: checker.getNumberLiteralType(0), value: 0},
      // `NaN` has no type of its own
      {type: numberType, value: Number.NaN},
      {type: checker.getBigIntLiteralType({negative: false, base10Value: '0'}), value: 0n},
      {type: checker.getStringLiteralType(''), value: ''},
    ];

    const falsyValues = falsyTypes.map(({value}) => value);
    const voidTypeFlags = checker.getVoidType().flags;

    const nullishOrNeverTypeFlags = new Set([
      checker.getNeverType().flags,
      checker.getNullType().flags,
      checker.getUndefinedType().flags,
    ]);

    const nonPrimitiveType = checker.getNonPrimitiveType();

    const getNonNullishFalsyValues = (type: ts.Type): readonly unknown[] => {
      if (type.isUnion()) {
        return type.types.flatMap(getNonNullishFalsyValues);
      }

      if (type.isIntersection()) {
        // Object members of an intersection with a primitive are brands, which don't exist at
        // runtime
        const nonObjectMembers = type.types.filter(
          (member) => !checker.isTypeAssignableTo(member, nonPrimitiveType),
        );
        const valuesOfMembers = (nonObjectMembers.length > 0 ? nonObjectMembers : type.types).map(
          getNonNullishFalsyValues,
        );
        return falsyValues.filter((value) =>
          valuesOfMembers.every((values) => values.includes(value)),
        );
      }

      // Unlike assignability, also works for string enums
      if (type.isLiteral()) {
        const value = typeof type.value === 'object' ? BigInt(type.value.base10Value) : type.value;
        // Any number can be assigned to a numeric enum, like a combination of flags
        if (typeof value === 'number' && checker.isTypeAssignableTo(numberType, type)) {
          return getNonNullishFalsyValues(numberType);
        }

        return value ? [] : [value];
      }

      const constraint = checker.getBaseConstraintOfType(type);
      if (constraint != null && constraint !== type) {
        return getNonNullishFalsyValues(constraint);
      }

      return (
        // A function returning `void` may still return any value
        type.flags === voidTypeFlags ||
          // The type of `document.all`, the only falsy object
          type.getSymbol()?.getName() === 'HTMLAllCollection' ||
          // An unconstrained type parameter can be anything
          type.isTypeParameter()
          ? falsyValues
          : falsyTypes
              .filter((falsyType) =>
                checker.isTypeAssignableTo(
                  falsyType.type,
                  type, // eslint-disable-line ts/no-unsafe-never -- The `isTypeParameter` type guard wrongly narrows it to `never`
                ),
              )
              .map(({value}) => value)
      );
    };

    const checkOperator = ({
      type,
      left,
      right,
    }: ESTree.AssignmentExpression | ESTree.LogicalExpression) => {
      const leftType = getType(left);
      if (
        leftType == null ||
        // An always nullish left side is more likely typed wrong than written on purpose
        (leftType.isUnion() ? leftType.types : [leftType]).every((member) =>
          nullishOrNeverTypeFlags.has(member.flags),
        )
      ) {
        return null;
      }

      const falsyValuesOfLeft = getNonNullishFalsyValues(leftType);
      if (falsyValuesOfLeft.length === 0) {
        return {messageId: 'preferLogicalOr', isFixable: true};
      }

      // `||=` would assign the value that is already there, which may call a setter
      if (type === 'AssignmentExpression' && left.type !== 'Identifier') {
        return null;
      }

      const fallback = unwrapTypeOnlyWrappers(right);
      const isFixable = !falsyValuesOfLeft.includes(Number.NaN);
      return fallback.type === 'Literal' &&
        // A value that can be `NaN` can also be `0`, so only `0` gets here with it
        falsyValuesOfLeft.every((value) => value === fallback.value || Number.isNaN(value))
        ? {
            messageId: isFixable ? 'preferLogicalOrForFalsyFallback' : 'preferLogicalOrForZero',
            isFixable,
            fallback: sourceCode.getText(fallback),
          }
        : null;
    };

    const getOperatorToken = ({
      left,
      right,
      operator,
    }: ESTree.AssignmentExpression | ESTree.LogicalExpression) =>
      sourceCode.getFirstTokenBetween(left, right, (token) => token.value === operator);

    // The `??` expressions of a chain like `a ?? b ?? c`, starting from the last one
    const getChain = (node: ESTree.LogicalExpression): ESTree.LogicalExpression[] =>
      isNullishCoalescing(node.left) && !isParenthesized(node.left, sourceCode)
        ? [node, ...getChain(node.left)]
        : [node];

    const report = (
      operatorToken: Eslint.AST.Token,
      {messageId, isFixable, fallback}: NonNullable<ReturnType<typeof checkOperator>>,
      fix: Eslint.Rule.ReportFixer,
    ) => {
      const operator = operatorToken.value;
      const data = {operator, replacement: operator.replace('??', '||'), fallback};
      context.report({
        loc: operatorToken.loc,
        messageId,
        data,
        ...(isFixable ? {fix} : {suggest: [{messageId: 'replaceOperator', data, fix}]}),
      });
    };

    return {
      'AssignmentExpression[operator="??="]': (node: ESTree.AssignmentExpression) => {
        const operatorToken = getOperatorToken(node);
        const problem = checkOperator(node);
        if (operatorToken && problem) {
          report(operatorToken, problem, (fixer) => fixer.replaceText(operatorToken, '||='));
        }
      },

      'LogicalExpression[operator="??"]': (
        node: ESTree.LogicalExpression & Eslint.Rule.NodeParentExtension,
      ) => {
        // A chain is handled as a whole from its last `??`, so that `||` and `??`, which can't be
        // mixed without parentheses, only get them where they meet
        if (isNullishCoalescing(node.parent) && !isParenthesized(node, sourceCode)) {
          return;
        }

        const links = getChain(node).flatMap((link) => {
          const operatorToken = getOperatorToken(link);
          return operatorToken ? {link, operatorToken, problem: checkOperator(link)} : [];
        });
        const createFix =
          (isReplaced: (link: (typeof links)[number]) => boolean): Eslint.Rule.ReportFixer =>
          (fixer) => [
            ...links
              .filter((link) => isReplaced(link))
              .map(({operatorToken}) => fixer.replaceText(operatorToken, '||')),
            ...links
              .filter((inner, index) => {
                const outer = links[index - 1];
                return outer && isReplaced(outer) !== isReplaced(inner);
              })
              .flatMap(({link}, index) => [
                fixer.insertTextBefore(
                  link,
                  // Every `(` goes to the start of the chain
                  index === 0 && needsSemicolonBefore(sourceCode, node) ? ';(' : '(',
                ),
                fixer.insertTextAfter(link, ')'),
              ]),
          ];
        const fixEveryFixable = createFix(({problem}) => problem?.isFixable || false);
        links.forEach((link) => {
          const {operatorToken, problem} = link;
          if (problem) {
            report(
              operatorToken,
              problem,
              problem.isFixable ? fixEveryFixable : createFix((other) => other === link),
            );
          }
        });
      },
    };
  },
};

export {rule as preferLogicalOr};
