import {createServerFn} from '@tanstack/react-start';

export const getUser = createServerFn().handler(async () => {
  'use server';
  return {name: 'Ann'};
});
