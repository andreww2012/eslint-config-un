import Controller from '@ember/controller';
import {tracked} from '@glimmer/tracking';

export default class IssuesController extends Controller {
  @tracked keyword = '';
}
