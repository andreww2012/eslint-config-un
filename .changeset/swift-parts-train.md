---
"eslint-config-un": patch
---

import: if `react-native` is installed, imports of platform-specific files like `button.ios.js` are resolved, and the entry file of `react-native`, which is written in Flow, is no longer reported as not parsable
