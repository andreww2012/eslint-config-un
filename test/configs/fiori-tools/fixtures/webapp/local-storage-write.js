sap.ui.define([], function () {
  'use strict';

  return function saveDraft(draft) {
    localStorage.setItem('draft', draft);
  };
});
