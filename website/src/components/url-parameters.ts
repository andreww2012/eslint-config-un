export const readUrlParameter = (name: string) =>
  new URL(window.location.href).searchParams.get(name);

export const writeUrlParameter = (name: string, value: string) => {
  const url = new URL(window.location.href);
  if (value) {
    url.searchParams.set(name, value);
  } else {
    url.searchParams.delete(name);
  }

  // Safari throws an error after 100 updates in 30 seconds
  if (url.href !== window.location.href) {
    window.history.replaceState(window.history.state, '', url);
  }
};
