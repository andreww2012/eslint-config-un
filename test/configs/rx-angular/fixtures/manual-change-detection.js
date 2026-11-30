export class CounterComponent {
  constructor(changeDetectorRef) {
    this.changeDetectorRef = changeDetectorRef;
  }

  increment() {
    this.changeDetectorRef.detectChanges();
  }
}
