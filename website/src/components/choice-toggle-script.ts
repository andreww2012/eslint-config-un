document.querySelectorAll('button[data-choice]').forEach((button) => {
  const {choice = ''} = button.dataset;

  button.addEventListener('click', () => {
    const isOn = document.documentElement.toggleAttribute(`data-${choice}`);
    try {
      if (isOn) {
        window.localStorage.setItem(choice, 'true');
      } else {
        window.localStorage.removeItem(choice);
      }
    } catch {
      // Without the storage, the choice only lasts until the next page
    }
  });
});
