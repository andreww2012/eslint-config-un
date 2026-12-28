import {LitElement, html} from 'lit';

export class Counter extends LitElement {
  count = 0;

  render() {
    return html`<button @click=${() => this.increment()}>${this.count}</button>`;
  }

  increment() {
    this.count++;
  }
}
