export const pickValid = (groups) =>
  groups.map((group) => {
    for (const value of group.values) {
      if (value.valid) {
        return value;
      }
    }

    return undefined;
  });
