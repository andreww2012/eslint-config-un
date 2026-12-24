const SHOW_LESS_LABEL = 'Show less';

document.querySelectorAll('button[data-show-more]').forEach((button) => {
  const extraItems = [...(button.previousElementSibling?.querySelectorAll('li[hidden]') || [])];
  const showMoreLabel = button.textContent;
  let isExpanded = false;

  button.addEventListener('click', () => {
    isExpanded = !isExpanded;
    extraItems.forEach((item) => {
      item.hidden = !isExpanded;
    });
    button.textContent = isExpanded ? SHOW_LESS_LABEL : showMoreLabel;
  });
});
