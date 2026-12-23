import type {Falsy} from '../types';
import {arrayWithoutFalsy, arrayify, isArray, objectEntriesUnsafe} from '../utils';

export type ArrayOrBooleanRecord<
  Key extends PropertyKey = string,
  Mode extends 'boolean' | 'booleanOrMessage' | 'message' = 'boolean',
> =
  | readonly Key[]
  | Partial<
      Record<
        Key,
        Mode extends 'boolean'
          ? boolean
          : Mode extends 'booleanOrMessage'
            ? boolean | string
            : string
      >
    >;

/**
 * Applies the given lists in order, where the object notation additionally allows removing an entry
 * that an earlier list added by setting its value to a falsy value.
 * A string is the same as an array with only this string
 */
export const mergeArrayOrBooleanRecords = <Key extends string>(
  ...sources: readonly (Key | ArrayOrBooleanRecord<Key> | Falsy)[]
) => {
  const enabledKeys = new Set<Key>();

  arrayWithoutFalsy(sources).forEach((source) => {
    if (typeof source === 'string' || isArray(source)) {
      arrayify(source).forEach((key) => {
        enabledKeys.add(key);
      });
    } else {
      objectEntriesUnsafe(source).forEach(([key, isEnabled]) => {
        if (isEnabled) {
          enabledKeys.add(key);
        } else {
          enabledKeys.delete(key);
        }
      });
    }
  });

  return [...enabledKeys];
};

/**
 * Resolves an option whose array notation replaces the default list, and the object one is merged
 * with it
 */
export const resolveArrayOrBooleanRecord = <Key extends string>(
  value: ArrayOrBooleanRecord<Key> | undefined,
  defaultKeys: readonly Key[],
) => mergeArrayOrBooleanRecords(!isArray(value) && defaultKeys, value);
