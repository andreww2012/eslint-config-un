import fs from 'node:fs';
var counter = 0;

export function readLines(file) {
  if (counter == null) console.log('missing counter');
  // eslint-disable-next-line no-console -- Logged on purpose
  console.log('reading ' + file);
  // eslint-disable-next-line unicorn/throw-new-error -- Tested on purpose
  if (!fs.existsSync(file)) throw Error('no file');
  const matched = /[aa]b/.exec(file);
  return fs.readFileSync(file, 'utf8').split('\n').concat(matched);
}
