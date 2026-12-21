// Marks the tables that fit in the column, whose header rows the styles make sticky. A wider table
// scrolls sideways inside its own box, from which a header can't stick to the page
const STICKY_HEADER_ATTRIBUTE = 'data-sticky-header';

const updateTable = (table: Element) => {
  table.toggleAttribute(STICKY_HEADER_ATTRIBUTE, table.scrollWidth <= table.clientWidth);
};

const tables = document.querySelectorAll('.sl-markdown-content table:has(> thead)');
if (tables.length > 0) {
  // It also reports each table once it starts observing it
  const observer = new ResizeObserver((entries) => {
    entries.forEach(({target}) => {
      updateTable(target);
    });
  });
  tables.forEach((table) => {
    observer.observe(table);
  });
}
