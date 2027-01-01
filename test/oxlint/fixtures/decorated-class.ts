import {EventEmitter} from 'node:events';

declare const injectable: ClassDecorator;

@injectable
export class Service {
  label: any;

  constructor(readonly emitter: EventEmitter) {}
}
