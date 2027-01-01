import type {TokenState} from './token-state';

const FLAG = 4;

export const addToken = (state: TokenState) => {
  const token = state.push('text');
  token.content = state.position & FLAG ? 'following' : 'preceding';
};
