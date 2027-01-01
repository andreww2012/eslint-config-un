declare module '@tanstack/router-core' {
  export type Redirect<To = string> = Response & {options: {to: To}};
  export type AnyRedirect = Redirect<any>;
  export type NotFoundError = {global?: boolean};

  export const redirect: (options: {to: string}) => Redirect;
  export const isRedirect: (value: unknown) => value is AnyRedirect;
  export const notFound: () => NotFoundError;
}
