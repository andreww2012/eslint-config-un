import {placePopup, setUpHoverPopup} from './hover-popup';

const CODE_SPAN_REGEX = /`([^`]+)`/;

const renderText = (text: string) =>
  // With a group in the pattern, every second part is the text of a code span
  text.split(CODE_SPAN_REGEX).map((part, index) => {
    if (index % 2 === 0) {
      return part;
    }

    const code = document.createElement('code');
    code.textContent = part;
    return code;
  });

document.querySelectorAll('button.has-tooltip[title]').forEach((trigger, index) => {
  const tooltip = document.createElement('div');
  tooltip.id = `tooltip-${index}`;
  tooltip.className = 'tooltip';
  // The other kinds close the popups that are already open
  tooltip.popover = 'manual';
  tooltip.append(...renderText(trigger.title));
  trigger.removeAttribute('title');
  trigger.after(tooltip);

  setUpHoverPopup({
    trigger,
    popup: tooltip,
    open: () => {
      tooltip.showPopover();
      void placePopup(trigger, tooltip);
    },
    close: () => {
      tooltip.hidePopover();
    },
  });
});
