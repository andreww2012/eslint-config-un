import {Dirent} from 'node:fs';

export interface Item {
  id: number;
  label: any;
  entry?: Dirent;
}

let unusedCounter = 0;

export const describeItems = (items: Item[]) => {
  const labels = items.map((item) => item.label as string);
  return labels.join(', ') + '!';
};

export enum item_kind {
  Plain,
}
