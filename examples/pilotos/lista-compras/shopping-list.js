export function addItem(items, name) {
  const trimmedName = name.trim();
  if (!trimmedName) return items;
  const id = Math.max(0, ...items.map(item => item.id)) + 1;
  return [...items, { id, name: trimmedName, purchased: false }];
}

export function toggleItem(items, id) {
  return items.map(item =>
    item.id === id ? { ...item, purchased: !item.purchased } : item
  );
}

export function filterItems(items, filter) {
  return filter === 'pending' ? items.filter(item => !item.purchased) : items;
}
