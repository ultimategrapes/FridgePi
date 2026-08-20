const STORAGE_KEYS = { inventory: 'fridgepi-inventory', recipes: 'fridgepi-recipes' };

const seedInventory = [
  { id: 1, item: 'Avocados', bought: '2026-08-17', expires: '2026-08-22', amount: '3', location: 'Produce drawer', emoji: '🥑' },
  { id: 2, item: 'Baby spinach', bought: '2026-08-18', expires: '2026-08-24', amount: '1 bag', location: 'Produce drawer', emoji: '🥬' },
  { id: 3, item: 'Sourdough bread', bought: '2026-08-12', expires: '2026-08-25', amount: '½ loaf', location: 'Bread box', emoji: '🍞' },
  { id: 4, item: 'Greek yogurt', bought: '2026-08-15', expires: '2026-08-29', amount: '2 cups', location: 'Top shelf', emoji: '🥣' },
  { id: 5, item: 'Cherry tomatoes', bought: '2026-08-16', expires: '2026-08-27', amount: '14 oz', location: 'Produce drawer', emoji: '🍅' },
  { id: 6, item: 'Eggs', bought: '2026-08-10', expires: '2026-09-04', amount: '8', location: 'Egg tray', emoji: '🥚' }
];
const seedRecipes = [
  { id: 1, recipe: 'Green goddess toast', emoji: '🥑', ingredients: ['2 slices sourdough', '1 avocado', 'Handful baby spinach', 'Pinch of salt'], directions: ['Toast the sourdough until golden.', 'Mash avocado with salt.', 'Layer spinach and avocado over toast.'] },
  { id: 2, recipe: 'Tomato yogurt bowl', emoji: '🍅', ingredients: ['1 cup Greek yogurt', 'Cherry tomatoes', 'Pinch of salt', 'Drizzle of olive oil'], directions: ['Spoon yogurt into a bowl.', 'Halve tomatoes and add on top.', 'Season and finish with olive oil.'] },
  { id: 3, recipe: 'Spinach egg toast', emoji: '🍳', ingredients: ['2 eggs', 'Handful baby spinach', '1 slice sourdough', 'Salt and pepper'], directions: ['Wilt spinach in a warm pan.', 'Add eggs and cook to your liking.', 'Serve on toasted sourdough.'] },
  { id: 4, recipe: 'Avocado salad', emoji: '🥗', ingredients: ['1 avocado', 'Cherry tomatoes', 'Baby spinach', 'Salt and olive oil'], directions: ['Roughly chop avocado and tomatoes.', 'Toss with spinach.', 'Season before serving.'] }
];

let inventory = load(STORAGE_KEYS.inventory, seedInventory);
let recipes = load(STORAGE_KEYS.recipes, seedRecipes);
let currentView = 'dashboard';
const app = document.querySelector('#app');

function load(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) || fallback; } catch { return fallback; }
}
function save() {
  localStorage.setItem(STORAGE_KEYS.inventory, JSON.stringify(inventory));
  localStorage.setItem(STORAGE_KEYS.recipes, JSON.stringify(recipes));
}
function daysUntil(date) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.ceil((new Date(`${date}T00:00:00`) - today) / 86400000);
}
function expiringItems() { return inventory.filter((entry) => daysUntil(entry.expires) <= 4); }
function makeableRecipes() {
  return recipes.filter((entry) => entry.ingredients.every((ingredient) => inventory.some((item) => ingredient.toLowerCase().includes(item.item.toLowerCase().replace(/s$/, '')) || item.item.toLowerCase().includes(ingredient.toLowerCase().split(' ')[0]))));
}
function formatDate(date) { return new Date(`${date}T00:00:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }); }
function todayLabel() { return new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }); }

function render() {
  if (currentView === 'dashboard') renderDashboard();
  if (currentView === 'inventory') renderListView('inventory');
  if (currentView === 'expiring') renderListView('expiring');
  if (currentView === 'recipes') renderRecipes();
}
function layout(content) {
  app.innerHTML = `<header class="topbar"><div class="brand"><div class="brand-mark">✦</div><div><h1>FridgePi</h1><small>home kitchen dashboard</small></div></div><div class="clock"><div class="date">${todayLabel()}</div><div class="time" id="live-time"></div></div></header>${content}`;
  updateClock();
  if (!window.clockTimer) window.clockTimer = setInterval(updateClock, 1000);
}
function updateClock() { const clock = document.querySelector('#live-time'); if (clock) clock.textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); }
function renderDashboard() {
  const expiring = expiringItems();
  layout(`<section class="dashboard-grid"><div class="left-column"><article class="weather-card"><div><div class="weather-label">${todayLabel()} · today's weather</div><h2>64°F</h2><p>Light cloud · feels like 63°F</p></div><div class="weather-icon">⛅</div></article><section class="summary-grid"><article class="summary-card"><div class="summary-icon">▦</div><h3>Inventory</h3><strong>${inventory.length}</strong><span>items stored</span></article><article class="summary-card warning"><div class="summary-icon">◷</div><h3>Expiring soon</h3><strong>${expiring.length}</strong><span>within 4 days</span></article><article class="summary-card recipe"><div class="summary-icon">✣</div><h3>Recipes available</h3><strong>${makeableRecipes().length}</strong><span>can make now</span></article></section></div><aside class="actions-panel"><h2>Open a view</h2><button class="nav-button" data-view="inventory"><span class="button-copy"><span class="button-icon">▦</span>Inventory</span><span class="arrow">›</span></button><button class="nav-button" data-view="expiring"><span class="button-copy"><span class="button-icon">◷</span>Expiring</span><span class="arrow">›</span></button><button class="nav-button" data-view="recipes"><span class="button-copy"><span class="button-icon">✣</span>Recipes</span><span class="arrow">›</span></button></aside></section>`);
}
function renderListView(type) {
  const isExpiring = type === 'expiring';
  const entries = isExpiring ? expiringItems() : inventory;
  layout(`<section><div class="view-header"><button class="back-button" data-view="dashboard">‹</button><div><h2>${isExpiring ? 'Expiring soon' : 'Inventory'}</h2><p>${isExpiring ? 'Use these ingredients first' : `${entries.length} items currently stored`}</p></div><button class="add-button" data-add="${isExpiring ? 'inventory' : 'inventory'}">+ Add item</button></div><div class="scroll-list">${entries.length ? entries.map(itemRow).join('') : '<div class="empty-state">Nothing is expiring within 4 days.</div>'}</div></section>`);
}
function itemRow(item) { const days = daysUntil(item.expires); return `<article class="item-row"><div class="item-image">${item.emoji || '●'}</div><div><div class="item-title">${item.item}</div><div class="item-meta"><span><b>Left</b> ${item.amount}</span><span><b>Location</b> ${item.location}</span><span><b>Bought</b> ${formatDate(item.bought)}</span><span><b>Expires</b> ${formatDate(item.expires)}</span></div></div><div class="row-actions"><div class="expiry-tag">${days <= 0 ? 'Expired' : `${days} days left`}</div><button class="edit-button" data-edit-item="${item.id}">Edit</button></div></article>`; }
function renderRecipes() { layout(`<section><div class="view-header"><button class="back-button" data-view="dashboard">‹</button><div><h2>Recipes</h2><p>${makeableRecipes().length} of ${recipes.length} recipes ready to make</p></div><button class="add-button" data-add="recipe">+ Add recipe</button></div><div class="recipe-grid">${recipes.map((recipe) => `<article class="recipe-card"><button class="recipe-open" data-recipe="${recipe.id}"><div class="recipe-image">${recipe.emoji || '✣'}</div><h3>${recipe.recipe}</h3><p>${recipe.ingredients.length} ingredients</p></button><button class="edit-button" data-edit-recipe="${recipe.id}">Edit recipe →</button></article>`).join('')}</div></section>`); }

function showRecipe(id) { const recipe = recipes.find((entry) => entry.id === Number(id)); showModal(`<div class="modal-header"><div><div class="weather-label">Recipe</div><h2>${recipe.recipe}</h2></div><button class="close-button" data-close>×</button></div><div class="recipe-detail"><div class="recipe-image">${recipe.emoji}</div><div><h3>What you'll need</h3><ul>${recipe.ingredients.map((item) => `<li>${item}</li>`).join('')}</ul><h3>How to make it</h3><ol>${recipe.directions.map((step) => `<li>${step}</li>`).join('')}</ol></div></div>`); }
function showModal(body) { const node = document.createElement('div'); node.className = 'modal-backdrop'; node.innerHTML = `<div class="modal">${body}</div>`; app.append(node); }
function showInventoryForm(item = null) { const isEdit = Boolean(item); showModal(`<div class="modal-header"><div><div class="weather-label">${isEdit ? 'Update item' : 'New item'}</div><h2>${isEdit ? item.item : 'Add inventory'}</h2></div><button class="close-button" data-close>×</button></div><form id="inventory-form" class="form-grid"><div class="form-field"><label>Item</label><input name="item" required value="${item?.item || ''}" /></div><div class="form-field"><label>Amount left</label><input name="amount" required value="${item?.amount || ''}" /></div><div class="form-field"><label>Bought</label><input name="bought" type="date" required value="${item?.bought || ''}" /></div><div class="form-field"><label>Expires</label><input name="expires" type="date" required value="${item?.expires || ''}" /></div><div class="form-field"><label>Current location</label><input name="location" required value="${item?.location || ''}" /></div><div class="form-field"><label>Image symbol</label><input name="emoji" value="${item?.emoji || '●'}" /></div><div class="modal-footer form-field full">${isEdit ? `<button type="button" class="cancel-button" data-delete-item="${item.id}">Remove item</button>` : ''}<button type="button" class="cancel-button" data-close>Cancel</button><button class="save-button">Save item</button></div></form>`); document.querySelector('#inventory-form').onsubmit = (event) => { event.preventDefault(); const data = Object.fromEntries(new FormData(event.target)); if (isEdit) inventory = inventory.map((entry) => entry.id === item.id ? { ...entry, ...data } : entry); else inventory.push({ ...data, id: Date.now() }); save(); closeModal(); render(); }; }
function showRecipeForm(recipe = null) { const isEdit = Boolean(recipe); showModal(`<div class="modal-header"><div><div class="weather-label">${isEdit ? 'Update recipe' : 'New recipe'}</div><h2>${isEdit ? recipe.recipe : 'Add recipe'}</h2></div><button class="close-button" data-close>×</button></div><form id="recipe-form" class="form-grid"><div class="form-field"><label>Recipe title</label><input name="recipe" required value="${recipe?.recipe || ''}" /></div><div class="form-field"><label>Image symbol</label><input name="emoji" value="${recipe?.emoji || '✣'}" /></div><div class="form-field full"><label>What is needed (one line per ingredient)</label><textarea name="ingredients" required>${recipe?.ingredients.join('\n') || ''}</textarea></div><div class="form-field full"><label>Directions (one step per line)</label><textarea name="directions" required>${recipe?.directions.join('\n') || ''}</textarea></div><div class="modal-footer form-field full">${isEdit ? `<button type="button" class="cancel-button" data-delete-recipe="${recipe.id}">Remove recipe</button>` : ''}<button type="button" class="cancel-button" data-close>Cancel</button><button class="save-button">Save recipe</button></div></form>`); document.querySelector('#recipe-form').onsubmit = (event) => { event.preventDefault(); const data = Object.fromEntries(new FormData(event.target)); const entry = { recipe: data.recipe, emoji: data.emoji, ingredients: data.ingredients.split('\n').map((line) => line.trim()).filter(Boolean), directions: data.directions.split('\n').map((line) => line.trim()).filter(Boolean) }; if (isEdit) recipes = recipes.map((old) => old.id === recipe.id ? { ...old, ...entry } : old); else recipes.push({ ...entry, id: Date.now() }); save(); closeModal(); render(); }; }
function closeModal() { document.querySelector('.modal-backdrop')?.remove(); }

app.addEventListener('click', (event) => { const target = event.target.closest('button'); if (!target) return; if (target.hasAttribute('data-close')) return closeModal(); if (target.dataset.view) { currentView = target.dataset.view; render(); } if (target.dataset.recipe) showRecipe(target.dataset.recipe); if (target.dataset.add === 'recipe') showRecipeForm(); if (target.dataset.editRecipes) currentView = 'recipes', render(); if (target.dataset.editInventory || target.dataset.editExpiring) currentView = target.dataset.editExpiring ? 'expiring' : 'inventory', render(); if (target.dataset.editItem) showInventoryForm(inventory.find((item) => item.id === Number(target.dataset.editItem))); if (target.dataset.editRecipe) showRecipeForm(recipes.find((recipe) => recipe.id === Number(target.dataset.editRecipe))); if (target.dataset.deleteItem) { inventory = inventory.filter((item) => item.id !== Number(target.dataset.deleteItem)); save(); closeModal(); render(); } if (target.dataset.deleteRecipe) { recipes = recipes.filter((recipe) => recipe.id !== Number(target.dataset.deleteRecipe)); save(); closeModal(); render(); } });
app.addEventListener('click', (event) => { if (event.target.classList.contains('modal-backdrop')) closeModal(); });
app.addEventListener('click', (event) => { const target = event.target.closest('[data-add="inventory"]'); if (target) showInventoryForm(); });
render();
