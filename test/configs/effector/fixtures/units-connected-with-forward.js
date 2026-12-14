import {createEvent, forward} from 'effector';

const formSubmitted = createEvent();
const loginRequested = createEvent();

forward({from: formSubmitted, to: loginRequested});
