const JANUARY = 0;

const DECEMBER = 11;

/**
 * From December 15 to January 15, both included
 */
const isSnowSeason = (date: Date) => {
  const month = date.getMonth();
  const day = date.getDate();
  return (month === DECEMBER && day >= 15) || (month === JANUARY && day <= 15);
};

const PAGE_WIDTH_PER_SNOWFLAKE_PX = 16;

const createSnow = async (container: HTMLElement) => {
  const {LetItGo} = await import('let-it-go');
  const snow = new LetItGo({
    root: container,
    number: 0,
    velocityXRange: [-0.2, 0.2],
    velocityYRange: [0.3, 0.9],
    radiusRange: [0.8, 2.4],
    alphaRange: [0.2, 0.65],
  });
  // The snowflakes added to a stopped snowfall are already all over the container, and not above it
  snow.letItStop();
  snow.number = Math.round(container.clientWidth / PAGE_WIDTH_PER_SNOWFLAKE_PX);
  return snow;
};

const container = document.querySelector('div.snowfall');
const toggle = document.querySelector('button.snow-toggle');

if (
  container &&
  toggle &&
  isSnowSeason(new Date()) &&
  !window.matchMedia('(prefers-reduced-motion: reduce)').matches
) {
  const root = document.documentElement;
  const isOn = () => root.dataset.snowOff == null;

  let snowPromise: ReturnType<typeof createSnow> | undefined;
  let isInView = false;

  const update = async () => {
    // It keeps falling while it fades out
    if (!isOn()) {
      delete container.dataset.falling;
      return;
    }

    if (isInView) {
      snowPromise ||= createSnow(container);
    }

    const snow = await snowPromise;
    if (snow && isOn()) {
      if (isInView) {
        snow.color = getComputedStyle(container).color;
        snow.letItGoAgain();
        container.dataset.falling = '';
      } else {
        snow.letItStop();
      }
    }
  };

  const stopAfterFadingOut = async () => {
    const snow = await snowPromise;
    if (!isOn()) {
      snow?.letItStop();
    }
  };

  toggle.hidden = false;

  new IntersectionObserver((entries) => {
    isInView = entries.at(-1)?.isIntersecting || false;
    void update();
  }).observe(container);

  // The toggle and the theme select change the attributes
  new MutationObserver(() => {
    void update();
  }).observe(root, {attributeFilter: ['data-snow-off', 'data-theme']});

  container.addEventListener('transitionend', () => {
    void stopAfterFadingOut();
  });
}
