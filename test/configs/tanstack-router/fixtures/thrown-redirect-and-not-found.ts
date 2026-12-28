/// <reference path="./tanstack-router-core.d.ts" />
import {isRedirect, notFound, redirect} from '@tanstack/router-core';

export const beforeLoad = (isLoggedIn: boolean) => {
  if (!isLoggedIn) {
    throw redirect({to: '/login'});
  }

  throw notFound();
};

export const rethrowRedirect = (error: unknown) => {
  if (isRedirect(error)) {
    throw error;
  }
};
