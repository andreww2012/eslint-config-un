import ts from 'typescript';
import {type JsDoc, readJsDoc} from './jsdoc';

const collator = new Intl.Collator('en');

const SUB_CONFIG_PROPERTY_REGEXP = /^config[A-Z]/;
const EXTRA_PLUGINS_ARGUMENT_REGEXP = /<ExtraPlugins>|\bExtraPlugins, ?/g;
// The inputs are type annotations from the package source
// eslint-disable-next-line sonar/super-linear-regex -- See above
const JS_DOC_COMMENT_REGEXP = /^\s*\/\*\*[\s\S]*?\*\/\n/gm;
const LINE_COMMENT_REGEXP = /(?:^|[\t ])\/\/.*$/gm;
const LEADING_WHITESPACE_REGEXP = /^\s*/;

/**
 * The options every Config accepts, documented on a page of their own
 */
const COMMON_OPTIONS: ReadonlySet<string> = new Set([
  'files',
  'ignores',
  'overrides',
  'overridesAny',
  'forceSeverity',
]);

export interface OptionDoc {
  name: string;

  /**
   * The declared type as written in the source
   */
  type: string;
  jsDoc: JsDoc;

  /**
   * Documented members of the object types written inline in the declared type
   */
  members: readonly OptionDoc[];
}

export interface SubConfigDoc {
  /**
   * Like `pinia`
   */
  name: string;

  /**
   * Like `configPinia`
   */
  propertyName: string;
  jsDoc: JsDoc;
  options: readonly OptionDoc[];
  subConfigs: readonly SubConfigDoc[];
}

export interface ConfigOptionsDoc {
  options: readonly OptionDoc[];
  subConfigs: readonly SubConfigDoc[];
}

const dedent = (text: string) => {
  const lines = text.split('\n');
  const indent = Math.min(
    ...lines
      .slice(1)
      .filter((line) => line.trim().length > 0)
      .map((line) => line.match(LEADING_WHITESPACE_REGEXP)?.[0].length || 0),
  );
  return [
    lines[0],
    ...lines.slice(1).map((line) => line.slice(Number.isFinite(indent) ? indent : 0)),
  ].join('\n');
};

const cleanTypeText = (text: string) =>
  dedent(
    text
      .replaceAll(JS_DOC_COMMENT_REGEXP, '')
      .replaceAll(LINE_COMMENT_REGEXP, '')
      .replaceAll(EXTRA_PLUGINS_ARGUMENT_REGEXP, ''),
  )
    .split('\n')
    .filter((line) => line.trim().length > 0)
    .join('\n');

const collectTypeLiterals = (node: ts.Node): ts.TypeLiteralNode[] => {
  if (ts.isTypeLiteralNode(node)) {
    return [node];
  }

  const literals: ts.TypeLiteralNode[] = [];
  ts.forEachChild(node, (child) => {
    literals.push(...collectTypeLiterals(child));
  });
  return literals;
};

const readOptionDoc = (declaration: ts.PropertySignature): OptionDoc => ({
  name: declaration.name.getText(),
  type: cleanTypeText(declaration.type?.getText() || 'unknown'),
  jsDoc: readJsDoc(declaration),
  members: declaration.type
    ? collectTypeLiterals(declaration.type).flatMap((literal) =>
        literal.members
          .filter(
            (member): member is ts.PropertySignature =>
              ts.isPropertySignature(member) && readJsDoc(member).description.length > 0,
          )
          .map(readOptionDoc),
      )
    : [],
});

const getPropertyDeclaration = (symbol: ts.Symbol) => {
  const declaration = symbol.declarations?.find((node) => ts.isPropertySignature(node));
  if (!declaration) {
    throw new Error(`Could not find the declaration of the \`${symbol.name}\` option`);
  }

  return declaration;
};

/**
 * Object types making up the type of a Config or Sub-config option, without the `boolean` and
 * `string` shorthands
 */
const getObjectParts = (type: ts.Type): ts.Type[] =>
  (type.isUnion() ? type.types : [type]).filter(
    (part) => (part.flags & ts.TypeFlags.Object) !== 0 || part.isIntersection(),
  );

const substituteTypeParameters = (
  option: OptionDoc,
  substitutions: ReadonlyMap<string, string>,
): OptionDoc => ({
  ...option,
  type: [...substitutions].reduce(
    (type, [parameter, argument]) =>
      type.replaceAll(new RegExp(String.raw`\b${parameter}\b`, 'g'), () => argument),
    option.type,
  ),
  members: option.members.map((member) => substituteTypeParameters(member, substitutions)),
});

/**
 * Reads options from the program of the Config modules, which also holds the root options
 * interface the modules import
 */
export const createOptionsReader = (program: ts.Program) => {
  const checker = program.getTypeChecker();

  /**
   * The type arguments a Sub-config passes to a generic type, like `RuleName` of
   * `RuleSubConfig<ExtraPlugins, 'sort-enums'>`, so that its options don't show the parameter
   */
  const getTypeArgumentSubstitutions = (typeNode: ts.TypeNode | undefined) => {
    const substitutions = new Map<string, string>();
    (typeNode && ts.isUnionTypeNode(typeNode) ? typeNode.types : [typeNode]).forEach((part) => {
      if (!part || !ts.isTypeReferenceNode(part) || !part.typeArguments) {
        return;
      }

      const symbol = checker.getSymbolAtLocation(part.typeName);
      const declaration = (
        symbol && symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol
      )?.declarations?.find(
        (node) => ts.isTypeAliasDeclaration(node) || ts.isInterfaceDeclaration(node),
      );
      if (declaration) {
        declaration.typeParameters?.forEach((parameter, index) => {
          const argument = part.typeArguments?.[index];
          if (argument) {
            substitutions.set(parameter.name.text, argument.getText());
          }
        });
      }
    });
    return substitutions;
  };

  const readProperties = (types: readonly ts.Type[]): ConfigOptionsDoc => {
    const properties = new Map<string, ts.Symbol>();
    types.forEach((type) => {
      checker.getPropertiesOfType(type).forEach((property) => {
        if (!properties.has(property.name)) {
          properties.set(property.name, property);
        }
      });
    });
    const custom = [...properties.values()].filter(({name}) => !COMMON_OPTIONS.has(name));

    return {
      options: custom
        .filter(({name}) => !SUB_CONFIG_PROPERTY_REGEXP.test(name))
        .map((property) => readOptionDoc(getPropertyDeclaration(property))),
      subConfigs: custom
        .filter(({name}) => SUB_CONFIG_PROPERTY_REGEXP.test(name))
        .map((property) => {
          const declaration = getPropertyDeclaration(property);
          const nameWithoutPrefix = property.name.slice('config'.length);
          const {options: subConfigOptions, subConfigs} = readProperties(
            getObjectParts(checker.getTypeOfSymbol(property)),
          );
          const substitutions = getTypeArgumentSubstitutions(declaration.type);
          return {
            name: `${nameWithoutPrefix[0]?.toLowerCase()}${nameWithoutPrefix.slice(1)}`,
            propertyName: property.name,
            jsDoc: readJsDoc(declaration),
            options: subConfigOptions.map((option) =>
              substituteTypeParameters(option, substitutions),
            ),
            subConfigs,
          };
        })
        .sort((a, b) => collator.compare(a.name, b.name)),
    };
  };

  const getInterface = (filePath: string, interfaceName: string) => {
    const declaration = program
      .getSourceFile(filePath)
      ?.statements.find(
        (statement): statement is ts.InterfaceDeclaration =>
          ts.isInterfaceDeclaration(statement) && statement.name.text === interfaceName,
      );
    if (!declaration) {
      throw new Error(`Could not find the \`${interfaceName}\` interface in \`${filePath}\``);
    }

    return declaration;
  };

  return {
    /**
     * Custom options and Sub-configs of a Config, inherited ones included
     */
    readConfigOptions: (filePath: string, interfaceName: string) => {
      const declaration = getInterface(filePath, interfaceName);
      const symbol = checker.getSymbolAtLocation(declaration.name);
      if (!symbol) {
        throw new Error(`Could not resolve the \`${interfaceName}\` interface`);
      }

      return readProperties([checker.getDeclaredTypeOfSymbol(symbol)]);
    },

    readInterfaceJsDoc: (filePath: string, interfaceName: string) =>
      readJsDoc(getInterface(filePath, interfaceName)),

    /**
     * Members declared in the interface itself, in the source order
     */
    readInterfaceMembers: (filePath: string, interfaceName: string) =>
      getInterface(filePath, interfaceName).members.map((member) => {
        if (!ts.isPropertySignature(member)) {
          throw new Error(`\`${interfaceName}\` has a member that is not a property`);
        }

        return readOptionDoc(member);
      }),
  };
};
