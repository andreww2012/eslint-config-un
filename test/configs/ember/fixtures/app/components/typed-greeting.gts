import Component from '@ember/component';

interface Signature {
  Element: HTMLDivElement;
}

export default class TypedGreeting extends Component<Signature> {
  <template><div>Hello</div></template>
}
