// cspell:ignore describedby

import {computePosition, flip, offset, shift, size} from '@floating-ui/dom';

/**
 * In milliseconds. A pointer moving across the triggers doesn't make the popups flash
 */
const SHOW_DELAY = 300;

/**
 * In milliseconds. Gives the pointer the time to cross the gap between a trigger and its popup
 */
const HIDE_DELAY = 150;

/**
 * The gap between a trigger and its popup, and between a popup and the edges of the screen, in pixels
 */
const GAP = 8;

let hideOpenPopup: (() => void) | undefined;

export const placePopup = async (trigger: HTMLElement, popup: HTMLElement) => {
  const padding = {
    // The bars fixed to the top of the page cover what is under them
    top: Number.parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || GAP,
    right: GAP,
    bottom: GAP,
    left: GAP,
  };

  // The popup is measured without the limits of the last time it was shown
  Object.assign(popup.style, {maxWidth: '', maxHeight: ''});

  const {x, y, placement} = await computePosition(trigger, popup, {
    placement: 'bottom-start',
    middleware: [
      offset(GAP),
      // Only above or below the trigger, so a popup with no room beside it moves sideways
      flip({padding, crossAxis: false}),
      shift({padding}),
      size({
        padding,
        apply: ({availableWidth, availableHeight}) => {
          Object.assign(popup.style, {
            maxWidth: `${availableWidth}px`,
            maxHeight: `${availableHeight}px`,
          });
        },
      }),
    ],
  });

  Object.assign(popup.style, {left: `${x}px`, top: `${y}px`});
  return placement;
};

/**
 * The popup must have an `id`
 */
export const setUpHoverPopup = ({
  trigger,
  popup,
  open,
  close,
}: {
  trigger: HTMLElement;
  popup: HTMLElement;
  open: () => void;
  close: () => void;
}) => {
  popup.setAttribute('role', 'tooltip');
  let timer: ReturnType<typeof setTimeout> | undefined;

  const hide = () => {
    clearTimeout(timer);
    close();
    trigger.removeAttribute('aria-describedby');
    if (hideOpenPopup === hide) {
      hideOpenPopup = undefined;
    }
  };

  const show = () => {
    clearTimeout(timer);
    if (hideOpenPopup !== hide) {
      hideOpenPopup?.();
    }

    hideOpenPopup = hide;
    open();
    trigger.setAttribute('aria-describedby', popup.id);
  };

  const schedule = (action: () => void, delay: number) => {
    clearTimeout(timer);
    timer = setTimeout(action, delay);
  };

  trigger.addEventListener('mouseenter', () => {
    schedule(show, SHOW_DELAY);
  });
  trigger.addEventListener('mouseleave', () => {
    schedule(hide, HIDE_DELAY);
  });
  popup.addEventListener('mouseenter', () => {
    clearTimeout(timer);
  });
  popup.addEventListener('mouseleave', () => {
    schedule(hide, HIDE_DELAY);
  });
  trigger.addEventListener('focus', show);
  trigger.addEventListener('blur', ({relatedTarget}) => {
    // A click inside the popup takes the focus from the trigger, and must not close the popup
    const isPopupInUse =
      popup.matches(':hover') || (relatedTarget instanceof Node && popup.contains(relatedTarget));
    if (!isPopupInUse) {
      hide();
    }
  });
};

// A popup shown on focus can be dismissed without moving the focus
document.addEventListener('keydown', ({key}) => {
  if (key === 'Escape') {
    hideOpenPopup?.();
  }
});
