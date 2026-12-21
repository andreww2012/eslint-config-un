class Foo {
  bar() {}
}
describe('foo', () => {
  it('bar', () => {});
  it('baz', () => {});
});
switch (Foo.name) {
  case 'a': {
    break;
  }
  default: {
    break;
  }
  case 'b': {
    break;
  }
  case 'c': {
    break;
  }
}
