import {Component} from '@angular/core';
import {CoursesService} from './courses.service';

@Component({selector: 'app-courses', template: '{{ service.name }}'})
export class CoursesComponent {
  constructor(protected readonly service: CoursesService) {}
}
