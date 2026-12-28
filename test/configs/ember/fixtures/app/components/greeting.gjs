import {on} from '@ember/modifier';
import TypedGreeting from './typed-greeting';

const showTitle = () => {
  document.title = 'Hello';
};

<template>
  <button type="button" {{on "click" showTitle}}>Hello</button>
  <TypedGreeting />
</template>
