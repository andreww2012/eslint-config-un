import {placePopup, setUpHoverPopup} from './hover-popup';

/**
 * How far from the start of its word the arrow of a popup points, in pixels
 */
const ARROW_OFFSET = 3;

/**
 * The room the arrow needs at the end of a popup, in pixels
 */
const ARROW_END_MARGIN = 16;

const ARROW_POSITION_PROPERTY = '--type-popup-arrow-x';

const setUpPopup = (word: HTMLElement, index: number) => {
  const popup = word.querySelector(':scope > div.twoslash-popup-container');
  const codeBlock = word.closest('.expressive-code');
  if (!popup || !codeBlock) {
    return;
  }

  popup.id = `type-popup-${index}`;

  const place = async () => {
    popup.dataset.placement = await placePopup(word, popup);

    const arrowPosition =
      word.getBoundingClientRect().left - popup.getBoundingClientRect().left + ARROW_OFFSET;
    popup.style.setProperty(
      ARROW_POSITION_PROPERTY,
      `${Math.max(ARROW_OFFSET, Math.min(arrowPosition, popup.offsetWidth - ARROW_END_MARGIN))}px`,
    );
  };

  setUpHoverPopup({
    trigger: word,
    popup,
    open: () => {
      // Out of the code, whose box scrolls sideways and would cut the popup off
      codeBlock.append(popup);
      popup.dataset.open = '';
      void place();
    },
    close: () => {
      delete popup.dataset.open;
    },
  });
};

document.querySelectorAll('.expressive-code span.twoslash-hover').forEach(setUpPopup);
