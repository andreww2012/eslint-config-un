/**
 * Captures everything the config generator prints and keeps its fatal errors from exiting the test
 * worker
 */
export const spyOnProcessOutput = () => {
  const exit = vi.spyOn(process, 'exit').mockImplementation(
    // eslint-disable-next-line un/no-type-assertion -- Unlike `process.exit`, the mock returns
    (() => undefined) as never,
  );
  const stderrSpy = vi.spyOn(process.stderr, 'write').mockReturnValue(true);

  onTestFinished(() => {
    exit.mockRestore();
    stderrSpy.mockRestore();
  });

  return {
    exit,
    stderr: stderrSpy,
    getStderrOutput: () => stderrSpy.mock.calls.map(([chunk]) => String(chunk)).join(''),
  };
};
