// cspell:ignore popovertarget
const PINNED_ATTRIBUTE = 'data-pinned';

const AT_END_ATTRIBUTE = 'data-at-end';

const SLIDE_DURATION_MS = 120;

const createBar = (filter: HTMLElement) => {
  const bar = document.importNode(filter, true);
  bar.classList.add('filter-bar');
  bar.hidden = true;
  bar.role = 'group';
  bar.ariaLabel = filter.querySelector(':scope > label')?.textContent || null;
  bar
    .querySelectorAll(
      ':scope > label, :scope > .filter-status, :scope > .filter-summary, :scope [popovertarget]',
    )
    .forEach((element) => {
      element.remove();
    });
  return bar;
};

interface FilterBarOptions {
  container: HTMLElement;
  filter: HTMLElement;
  input: HTMLInputElement;

  scrollToResults: () => void;
}

export const setUpFilterBar = ({container, filter, input, scrollToResults}: FilterBarOptions) => {
  const bar = createBar(filter);
  const barInput = bar.querySelector(':scope input');
  if (!barInput) {
    return;
  }

  barInput.id = `${input.id}-bar`;
  barInput.ariaLabel = bar.ariaLabel;
  container.append(bar);

  const syncInput = () => {
    barInput.value = input.value;
  };

  const updateInput = () => {
    input.value = barInput.value;
    input.dispatchEvent(new Event('input'));
  };

  input.addEventListener('input', syncInput);
  barInput.addEventListener('input', () => {
    updateInput();
    scrollToResults();
  });
  bar.addEventListener('click', ({target}) => {
    const button = target instanceof Element ? target.closest('button') : null;
    if (!button) {
      return;
    }

    // The other buttons have handlers of their own, which have already run
    if (button.dataset.parameter == null) {
      barInput.value = '';
      updateInput();
      barInput.focus({preventScroll: true});
    }

    scrollToResults();
  });

  let isShown = false;
  let animation: Animation | null = null;

  const slide = (direction: 'normal' | 'reverse', onFinish?: () => void) => {
    animation?.cancel();
    animation = bar.animate(
      {translate: ['0 100%', '0 0'], opacity: [0, 1]},
      {
        duration: matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : SLIDE_DURATION_MS,
        easing: 'ease-out',
        direction,
      },
    );
    if (onFinish) {
      animation.addEventListener('finish', onFinish);
    }
  };

  const unpin = () => {
    bar.removeAttribute(PINNED_ATTRIBUTE);
  };

  /**
   * While something in the bar has the focus, it must not end with the container
   */
  const pin = () => {
    if (!isShown || !bar.contains(document.activeElement) || bar.hasAttribute(PINNED_ATTRIBUTE)) {
      return;
    }

    const {left, right} = container.getBoundingClientRect();
    container.style.setProperty('--un-bar-start', `${left}px`);
    container.style.setProperty(
      '--un-bar-end',
      `${document.documentElement.clientWidth - right}px`,
    );
    container.style.setProperty('--un-bar-height', `${bar.offsetHeight}px`);
    bar.setAttribute(PINNED_ATTRIBUTE, '');
  };

  const returnFocus = () => {
    const {activeElement} = document;
    if (!(activeElement instanceof HTMLElement && bar.contains(activeElement))) {
      return;
    }

    const {parameter} = activeElement.dataset;
    if (parameter != null) {
      filter
        .querySelector(`:scope button[data-parameter='${CSS.escape(parameter)}']`)
        ?.focus({preventScroll: true});
      return;
    }

    const {selectionStart, selectionEnd} = barInput;
    input.focus({preventScroll: true});
    input.setSelectionRange(selectionStart, selectionEnd);
  };

  const show = () => {
    if (isShown) {
      return;
    }

    isShown = true;
    syncInput();
    bar.hidden = false;
    slide('normal');
  };

  const hide = () => {
    if (!isShown) {
      return;
    }

    isShown = false;
    returnFocus();
    slide('reverse', () => {
      bar.hidden = true;
      unpin();
    });
  };

  // What sticks to the top of the page, without the gap that is left below it when scrolling to
  // something
  const {scrollPaddingTop, fontSize} = getComputedStyle(document.documentElement);
  const topOffset = Number.parseFloat(scrollPaddingTop) - 1.5 * Number.parseFloat(fontSize);
  const observer = new IntersectionObserver(
    (entries) => {
      const top = entries[0]?.rootBounds?.top || 0;
      if (filter.getBoundingClientRect().bottom <= top) {
        show();
      } else if (input.getBoundingClientRect().top >= top) {
        hide();
      }
    },
    {rootMargin: `-${topOffset || 0}px 0px 0px`, threshold: [0, 1]},
  );
  observer.observe(filter);
  observer.observe(input);

  // The bar is only fully above the bottom pixel of the screen at the end of the container
  new IntersectionObserver(
    (entries) => {
      bar.toggleAttribute(AT_END_ATTRIBUTE, entries.at(-1)?.intersectionRatio === 1);
    },
    {rootMargin: '0px 0px -1px', threshold: 1},
  ).observe(bar);

  // Only on scroll, since at the end of the container the bar would move from under the pointer
  // eslint-disable-next-line unicorn/prefer-observer-apis -- The layout is only read once, before the bar is pinned
  window.addEventListener('scroll', pin, {passive: true});
  bar.addEventListener('focusout', ({relatedTarget}) => {
    const isFocusKept = relatedTarget instanceof Node && bar.contains(relatedTarget);
    if (!isFocusKept && isShown && bar.hasAttribute(PINNED_ATTRIBUTE)) {
      // At the bottom of the screen, the bar has the same position in the container
      if (container.getBoundingClientRect().bottom >= window.innerHeight) {
        unpin();
      } else {
        slide('reverse', unpin);
      }
    }
  });
};
