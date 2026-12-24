const LEAVE_DURATION_MS = 80;
const ENTER_DURATION_MS = 150;

const animate = (row: HTMLTableRowElement, keyframes: PropertyIndexedKeyframes) => {
  row.animate(keyframes, {duration: ENTER_DURATION_MS, easing: 'ease-out'});
};

interface RowsUpdate {
  matches?: readonly boolean[];
  sortedRows?: readonly HTMLTableRowElement[];
}

/**
 * Only the rows on the screen are animated, since there may be hundreds of them
 */
export const createRowsUpdater = (
  table: HTMLTableElement,
  rows: readonly HTMLTableRowElement[],
) => {
  const [body] = table.tBodies;
  let lastMatches: readonly boolean[] = rows.map(() => true);
  let lastSortedRows = rows;
  let isReady = false;
  let applyPending: (() => void) | null = null;

  const canAnimate = () => isReady && !matchMedia('(prefers-reduced-motion: reduce)').matches;

  const getRowsOnScreen = () => {
    const tableTop = table.getBoundingClientRect().top;
    const rowsOnScreen = new Map<HTMLTableRowElement, number>();
    for (const row of body.rows) {
      if (row.hidden) {
        continue;
      }

      const {top, bottom} = row.getBoundingClientRect();
      if (top > window.innerHeight) {
        break;
      }

      if (bottom > 0) {
        rowsOnScreen.set(row, top - tableTop);
      }
    }

    return rowsOnScreen;
  };

  const animateChange = (previous: ReadonlyMap<HTMLTableRowElement, number>) => {
    getRowsOnScreen().forEach((offset, row) => {
      const previousOffset = previous.get(row);
      if (previousOffset == null) {
        animate(row, {opacity: [0, 1]});
      } else if (previousOffset !== offset) {
        animate(row, {translate: [`0 ${previousOffset - offset}px`, '0 0']});
      }
    });
  };

  return {
    update: ({matches = lastMatches, sortedRows}: RowsUpdate) => {
      applyPending?.();
      lastMatches = matches;

      const apply = () => {
        applyPending = null;
        rows.forEach((row, index) => {
          row.hidden = !matches[index];
        });
        table.hidden = !matches.includes(true);
        if (!sortedRows?.some((row, index) => row !== lastSortedRows[index])) {
          return;
        }

        body.append(...sortedRows);
        lastSortedRows = sortedRows;
      };

      if (!canAnimate()) {
        apply();
        isReady = true;
        return;
      }

      const previous = getRowsOnScreen();
      const change = () => {
        apply();
        animateChange(previous);
      };

      const leaving = rows.filter((row, index) => !matches[index] && previous.has(row));
      const animations = leaving.map((row) =>
        row.animate(
          {opacity: [1, 0]},
          {duration: LEAVE_DURATION_MS, easing: 'ease-in', fill: 'forwards'},
        ),
      );
      if (animations.length === 0) {
        change();
        return;
      }

      // Not the end of the animation, which the browser may delay when it doesn't draw the page
      const timer = setTimeout(() => {
        applyPending?.();
      }, LEAVE_DURATION_MS);
      applyPending = () => {
        clearTimeout(timer);
        animations.forEach((animation) => {
          animation.cancel();
        });
        change();
      };
    },

    updateWithScroll: (scroll: () => void) => {
      applyPending?.();
      scroll();
      if (canAnimate()) {
        animateChange(new Map());
      }
    },
  };
};
