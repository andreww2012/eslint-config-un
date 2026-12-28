import Application from '@ember/application';
import EmberRouter from '@ember/routing/router';

class Router extends EmberRouter {
  location = 'history';
}

export class App extends Application {
  modules = {'./router': Router};
}

Router.map(function () {});
