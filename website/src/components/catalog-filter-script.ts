const QUERY_PARAMETER = 'q';
const WHITESPACE_REGEXP = /\s+/;

const input = document.querySelector<HTMLInputElement>('#catalog-filter-input');
const status = document.querySelector<HTMLElement>('#catalog-filter-status');
const emptyMessage = document.querySelector<HTMLElement>('[data-catalog-empty]');
const sections = [...document.querySelectorAll<HTMLElement>('[data-catalog-section]')];
const items = [...document.querySelectorAll<HTMLElement>('[data-catalog-item]')];
// The essential Configs have a second item under Essentials, so the items are counted by Config
const configCount = new Set(items.map((item) => item.dataset.catalogItem)).size;

const applyFilter = (query: string) => {
  const terms = query.toLowerCase().split(WHITESPACE_REGEXP).filter(Boolean);
  const visibleConfigs = new Set<string | undefined>();
  items.forEach((item) => {
    const searchText = item.dataset.search || '';
    const isVisible = terms.every((term) => searchText.includes(term));
    item.hidden = !isVisible;
    if (isVisible) {
      visibleConfigs.add(item.dataset.catalogItem);
    }
  });
  sections.forEach((section) => {
    section.hidden = !section.querySelector('[data-catalog-item]:not([hidden])');
  });
  if (emptyMessage) {
    emptyMessage.hidden = visibleConfigs.size > 0;
  }

  if (status) {
    status.textContent =
      terms.length > 0 ? `${visibleConfigs.size} of ${configCount} Configs match the filter.` : '';
  }
};

const syncUrl = (query: string) => {
  const url = new URL(window.location.href);
  if (query.trim()) {
    url.searchParams.set(QUERY_PARAMETER, query);
  } else {
    url.searchParams.delete(QUERY_PARAMETER);
  }

  window.history.replaceState(window.history.state, '', url);
};

if (input) {
  input.value = new URL(window.location.href).searchParams.get(QUERY_PARAMETER) || '';
  applyFilter(input.value);
  input.addEventListener('input', () => {
    applyFilter(input.value);
    syncUrl(input.value);
  });
}
