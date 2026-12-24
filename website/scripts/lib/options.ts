import ts from 'typescript';
import {type JsDoc, readJsDoc} from './jsdoc';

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

export interface PluginSettingsDoc {
  jsDoc: JsDoc;

  type: string | null;
  settings: readonly OptionDoc[];
}

const LEADING_WHITESPACE_REGEX = /^\s*/;

const EXTRA_PLUGINS_ARGUMENT_REGEX = /<ExtraPlugins>|\bExtraPlugins, ?/g;

// The inputs are type annotations from the package source
// eslint-disable-next-line sonar/super-linear-regex -- See above
const JS_DOC_COMMENT_REGEX = /^\s*\/\*\*[\s\S]*?\*\/\n/gm;
const LINE_COMMENT_REGEX = /(?:^|[\t ])\/\/.*$/gm;

const dedent = (text: string) => {
  const lines = text.split('\n');
  const indent = Math.min(
    ...lines
      .slice(1)
      .filter((line) => line.trim().length > 0)
      .map((line) => line.match(LEADING_WHITESPACE_REGEX)?.[0].length || 0),
  );
  return [
    lines[0],
    ...lines.slice(1).map((line) => line.slice(Number.isFinite(indent) ? indent : 0)),
  ].join('\n');
};

const cleanTypeText = (text: string) =>
  dedent(
    text
      .replaceAll(JS_DOC_COMMENT_REGEX, '')
      .replaceAll(LINE_COMMENT_REGEX, '')
      .replaceAll(EXTRA_PLUGINS_ARGUMENT_REGEX, ''),
  )
    .split('\n')
    .filter((line) => line.trim().length > 0)
    .join('\n');

const INDENT_REGEX = / {4}/g;

const MAX_RESOLVED_TYPE_LENGTH = 1500;

const TYPE_IMPORT_REGEX = /\bimport\([^)]*\)\./g;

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

const collator = new Intl.Collator('en');

const SUB_CONFIG_PROPERTY_REGEX = /^config[A-Z]/;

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
        .filter(({name}) => !SUB_CONFIG_PROPERTY_REGEX.test(name))
        .map((property) => readOptionDoc(getPropertyDeclaration(property))),
      subConfigs: custom
        .filter(({name}) => SUB_CONFIG_PROPERTY_REGEX.test(name))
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

  const typePrinter = ts.createPrinter({removeComments: true});

  const printResolvedType = (type: ts.Type, enclosingNode: ts.Node) =>
    // The members of a named type first, then only its name
    [ts.NodeBuilderFlags.InTypeAlias, ts.NodeBuilderFlags.None]
      .map((flag) => {
        const typeNode = checker.typeToTypeNode(
          type,
          enclosingNode,
          flag |
            ts.NodeBuilderFlags.NoTruncation |
            ts.NodeBuilderFlags.MultilineObjectLiterals |
            ts.NodeBuilderFlags.UseSingleQuotesForStringLiteralType,
        );
        return typeNode
          ? typePrinter
              .printNode(ts.EmitHint.Unspecified, typeNode, enclosingNode.getSourceFile())
              .replaceAll(INDENT_REGEX, '  ')
              .replaceAll(TYPE_IMPORT_REGEX, '')
          : '';
      })
      .find((text) => text.length > 0 && text.length <= MAX_RESOLVED_TYPE_LENGTH) || null;

  /**
   * A type like `RuleOptions['tags']` or the name of a union of values tells nothing on a page
   */
  const isOpaqueType = (typeNode: ts.TypeNode, type: ts.Type) =>
    ts.isIndexedAccessTypeNode(typeNode) ||
    (ts.isTypeReferenceNode(typeNode) &&
      type.isUnion() &&
      type.types.every(
        (part) => part.isLiteral() || (part.flags & ts.TypeFlags.BooleanLiteral) !== 0,
      ));

  const readSetting = (symbol: ts.Symbol, mapDeclaration: ts.Node): OptionDoc => {
    const type = checker.getNonNullableType(checker.getTypeOfSymbol(symbol));
    const declaration = symbol.declarations?.find((node) => ts.isPropertySignature(node));
    if (!declaration) {
      return {
        name: symbol.name,
        type: printResolvedType(type, mapDeclaration) || 'unknown',
        jsDoc: {description: [], tags: []},
        members: [],
      };
    }

    const option = {...readOptionDoc(declaration), name: symbol.name};
    return declaration.type && isOpaqueType(declaration.type, type)
      ? {...option, type: printResolvedType(type, mapDeclaration) || option.type}
      : option;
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

    readPluginSettings: (filePath: string, interfaceName: string) =>
      new Map(
        getInterface(filePath, interfaceName).members.map((member) => {
          if (
            !ts.isPropertySignature(member) ||
            !member.type ||
            !ts.isTypeReferenceNode(member.type)
          ) {
            throw new Error(`\`${interfaceName}\` has a member whose type is not a name of a type`);
          }

          const prefix = ts.isStringLiteral(member.name) ? member.name.text : member.name.getText();
          const symbol = checker.getSymbolAtLocation(member.type.typeName);
          const declaration = (
            symbol && symbol.flags & ts.SymbolFlags.Alias
              ? checker.getAliasedSymbol(symbol)
              : symbol
          )?.declarations?.find(
            (node) => ts.isTypeAliasDeclaration(node) || ts.isInterfaceDeclaration(node),
          );
          if (!declaration) {
            throw new Error(`Could not find the settings type of the \`${prefix}\` plugin`);
          }

          const type = checker.getTypeFromTypeNode(member.type);
          const hasAnyKeys = checker.getIndexInfosOfType(type).length > 0;
          // Forms that exclude each other declare the settings of the other ones as missing
          const settings = new Map<string, ts.Symbol>();
          (type.isUnion() ? type.types : [type])
            .flatMap((form) => checker.getPropertiesOfType(form))
            .forEach((setting) => {
              if (!settings.get(setting.name)?.declarations) {
                settings.set(setting.name, setting);
              }
            });

          return [
            prefix,
            {
              jsDoc: readJsDoc(declaration),
              type:
                hasAnyKeys && ts.isTypeAliasDeclaration(declaration)
                  ? cleanTypeText(declaration.type.getText())
                  : null,
              settings: hasAnyKeys
                ? []
                : Array.from(settings.values(), (setting) => readSetting(setting, declaration)),
            } satisfies PluginSettingsDoc,
          ] as const;
        }),
      ),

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
