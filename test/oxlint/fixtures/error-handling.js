export const describeFailure = (task) => {
  try {
    return task();
  } catch (e) {
    return 'Failed: ' + String(e);
  }
};
