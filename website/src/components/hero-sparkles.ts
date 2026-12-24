const logo = document.querySelector('.hero-logo');
const container = logo?.querySelector(':scope > div.hero-sparkles');

if (logo && container) {
  const sparkles = container.querySelectorAll(':scope > span');
  const restingSparkles = new Set<HTMLElement>();

  // A resting sparkle is hidden, but keeps flying, so that it stays in step with the others if the
  // pointer returns before all of them rest
  const rest = (sparkle: HTMLElement) => {
    restingSparkles.add(sparkle);
    sparkle.style.visibility = 'hidden';
    if (restingSparkles.size === sparkles.length) {
      container.dataset.flight = 'stopped';
    }
  };

  const wakeUp = (sparkle: HTMLElement) => {
    restingSparkles.delete(sparkle);
    sparkle.style.visibility = '';
  };

  logo.addEventListener('mouseenter', () => {
    if (container.dataset.flight === 'stopped') {
      sparkles.forEach(wakeUp);
    }

    container.dataset.flight = 'endless';
  });

  sparkles.forEach((sparkle) => {
    sparkle.addEventListener('animationiteration', () => {
      if (container.dataset.flight === 'endless') {
        (logo.matches(':hover') ? wakeUp : rest)(sparkle);
      }
    });
    sparkle.addEventListener('animationend', () => {
      rest(sparkle);
    });
  });
}
