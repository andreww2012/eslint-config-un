export interface TokenState {
  position: number;
  push: (type: string) => {content: string};
}
