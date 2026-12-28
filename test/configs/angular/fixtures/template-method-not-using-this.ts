import {Component} from '@angular/core';

@Component({selector: 'app-test', template: '{{ double(1) }}'})
export class TestComponent {
  protected double(value: number) {
    return value * 2;
  }
}
