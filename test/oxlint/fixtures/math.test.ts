import {expect, it} from 'vitest';
import {sum} from './math';

it('Adds numbers', () => {
  expect(sum(1, 2)).toEqual(3);
});
