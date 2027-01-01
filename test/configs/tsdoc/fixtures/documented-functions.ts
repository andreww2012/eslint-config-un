/**
 * Returns the first item
 * @typeParam Item - The type of the items
 * @param items - The items
 * @returns The first item
 * @throws If there are no items
 */
export const getFirst = <Item>(items: readonly Item[]) => {
  const [item] = items;
  if (item === undefined) {
    throw new Error('No items');
  }

  return item;
};

/**
 * Adds two numbers
 * @param options - The numbers
 * @returns The sum
 */
export const add = ({first, second}: {first: number; second: number}) => first + second;

/**
 * Counts down to zero
 * @param start - The first number
 */
export function* countDown(start: number) {
  for (let i = start; i >= 0; i--) {
    yield i;
  }
}
