/**
 * Both the `localStorage` key and the name of the `data-` attribute of the root element that the
 * styles read
 */
export type DisplayChoice = 'extra-plugin-features' | 'full-plugin-names' | 'snow-off';

const DISPLAY_CHOICES: readonly DisplayChoice[] = [
  'extra-plugin-features',
  'full-plugin-names',
  'snow-off',
];

/**
 * It runs in the head, so that nothing changes after the first paint
 */
export const DISPLAY_CHOICES_SCRIPT = `try {
  for (const choice of ${JSON.stringify(DISPLAY_CHOICES)}) {
    if (localStorage.getItem(choice)) {
      document.documentElement.setAttribute('data-' + choice, '');
    }
  }
} catch {}`;
