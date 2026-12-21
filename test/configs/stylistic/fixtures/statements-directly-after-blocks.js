export function declared(items) {
  if (items.length === 0) {
    return null;
  }
  for (const item of items) {
    item.visit();
  }
  while (items.length > 1) {
    items.pop();
  }
  try {
    items[0].visit();
  } catch {
    items.pop();
  } // Trailing comment
  // Leading comment
  switch (items.length) {
    case 0: {
      return null;
    }
    default: {
      items.pop();
    }
  }
  return items;
}
export const assigned = () => {
  declared([]);
};
export const last = 1;
