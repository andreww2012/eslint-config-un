const load = async () => {
  await Promise.resolve();
  return 1;
};

export const run = async (items: string[], value: any) => {
  load();
  // eslint-disable-next-line ts/no-floating-promises -- Disabled by the name the rule has in ESLint
  load();
  for (const index in items) {
    console.log(index);
  }
  await 1;
  return value.message;
};
