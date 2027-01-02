const {argv} = require('node:process');

if (argv.length < 3) {
  return;
}

module.exports = argv;
