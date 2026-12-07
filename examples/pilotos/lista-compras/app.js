import { addItem, toggleItem, filterItems } from './shopping-list.js';

const input = document.querySelector('#item');
const list = document.querySelector('#items');
const filter = document.querySelector('#filter');
const emptyState = document.querySelector('#empty-state');
let items = [];

function render() {
  const visibleItems = filterItems(items, filter.value);
  list.replaceChildren();
  emptyState.hidden = visibleItems.length > 0;
  emptyState.textContent = items.length === 0
    ? 'Sua lista de compras está vazia.'
    : 'Nenhum item pendente.';
  for (const item of visibleItems) {
    const row = document.createElement('li');
    const label = document.createElement('label');
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = item.purchased;
    checkbox.addEventListener('change', () => {
      items = toggleItem(items, item.id);
      if (filter.value === 'pending') {
        render();
        (list.querySelector('input') ?? filter).focus();
      }
    });
    label.append(checkbox, item.name);
    row.append(label);
    list.append(row);
  }
}

document.querySelector('form').addEventListener('submit', event => {
  event.preventDefault();
  items = addItem(items, input.value);
  input.value = '';
  render();
  input.focus();
});

filter.addEventListener('change', render);
render();
