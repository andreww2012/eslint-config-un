// cspell:ignore describedby

// Shows the type popups of the code samples: on hover after a moment, and on keyboard focus at
// once. Floating UI keeps a popup on the screen: it opens above its word when there is no room
// below, moves sideways when its word is near the edge, and is never larger than the room it has
import {computePosition, flip, offset, shift, size} from '@floating-ui/dom';

/**
 * In milliseconds. A pointer moving across the code doesn't make the popups flash
 */
const SHOW_DELAY = 300;

/**
 * In milliseconds. Gives the pointer the time to cross the gap between a word and its popup
 */
const HIDE_DELAY = 150;

/**
 * The gap between a word and its popup, and between a popup and the edges of the screen, in pixels
 */
const GAP = 8;

/**
 * How far from the start of its word the arrow of a popup points, in pixels
 */
const ARROW_OFFSET = 3;

/**
 * The room the arrow needs at the end of a popup, in pixels
 */
const ARROW_END_MARGIN = 16;

const ARROW_POSITION_PROPERTY = '--type-popup-arrow-x';

let hideOpenPopup: (() => void) | undefined;

const setUpPopup = (word: HTMLElement, index: number) => {
  const popup = word.querySelector<HTMLElement>(':scope > .twoslash-popup-container');
  const codeBlock = word.closest('.expressive-code');
  if (!popup || !codeBlock) {
    return;
  }

  popup.id = `type-popup-${index}`;
  popup.setAttribute('role', 'tooltip');
  let timer: ReturnType<typeof setTimeout> | undefined;

  const place = async () => {
    const padding = {
      // The bars fixed to the top of the page cover what is under them
      top: Number.parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || GAP,
      right: GAP,
      bottom: GAP,
      left: GAP,
    };

    // The popup is measured without the limits of the last time it was shown
    Object.assign(popup.style, {maxWidth: '', maxHeight: ''});

    const {x, y, placement} = await computePosition(word, popup, {
      placement: 'bottom-start',
      middleware: [
        offset(GAP),
        // Only above or below the word: a popup with no room beside its word moves sideways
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
    popup.dataset.placement = placement;

    const arrowPosition =
      word.getBoundingClientRect().left - popup.getBoundingClientRect().left + ARROW_OFFSET;
    popup.style.setProperty(
      ARROW_POSITION_PROPERTY,
      `${Math.max(ARROW_OFFSET, Math.min(arrowPosition, popup.offsetWidth - ARROW_END_MARGIN))}px`,
    );
  };

  const hide = () => {
    clearTimeout(timer);
    delete popup.dataset.open;
    word.removeAttribute('aria-describedby');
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
    // Out of the code, whose box scrolls sideways and would cut the popup off
    codeBlock.append(popup);
    popup.dataset.open = '';
    word.setAttribute('aria-describedby', popup.id);
    void place();
  };

  const schedule = (action: () => void, delay: number) => {
    clearTimeout(timer);
    timer = setTimeout(action, delay);
  };

  word.addEventListener('mouseenter', () => {
    schedule(show, SHOW_DELAY);
  });
  word.addEventListener('mouseleave', () => {
    schedule(hide, HIDE_DELAY);
  });
  popup.addEventListener('mouseenter', () => {
    clearTimeout(timer);
  });
  popup.addEventListener('mouseleave', () => {
    schedule(hide, HIDE_DELAY);
  });
  word.addEventListener('focus', show);
  word.addEventListener('blur', ({relatedTarget}) => {
    // A click inside the popup takes the focus from the word, and must not close the popup
    const isPopupInUse =
      popup.matches(':hover') || (relatedTarget instanceof Node && popup.contains(relatedTarget));
    if (!isPopupInUse) {
      hide();
    }
  });
};

document.querySelectorAll<HTMLElement>('.expressive-code .twoslash-hover').forEach(setUpPopup);

// A popup shown on focus can be dismissed without moving the focus
document.addEventListener('keydown', ({key}) => {
  if (key === 'Escape') {
    hideOpenPopup?.();
  }
});
