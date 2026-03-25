const initialInventory = [
  { id: 1, name: "Wireless Headphones", sku: "WH-2024", category: "Electronics", stock: 142, minStock: 20, price: 4999, status: "in-stock", lastUpdated: "2026-03-24" },
  { id: 2, name: "Ergonomic Chair", sku: "EC-PRO1", category: "Furniture", stock: 8, minStock: 10, price: 18500, status: "low-stock", lastUpdated: "2026-03-23" },
  { id: 3, name: "Mechanical Keyboard", sku: "MK-TKL9", category: "Electronics", stock: 0, minStock: 15, price: 6999, status: "out-of-stock", lastUpdated: "2026-03-22" },
  { id: 4, name: "Standing Desk", sku: "SD-ELEC", category: "Furniture", stock: 34, minStock: 5, price: 27500, status: "in-stock", lastUpdated: "2026-03-24" },
  { id: 5, name: "USB-C Hub", sku: "UC-7IN1", category: "Electronics", stock: 5, minStock: 25, price: 2499, status: "low-stock", lastUpdated: "2026-03-21" },
  { id: 6, name: "Monitor Arm", sku: "MA-DUAL", category: "Accessories", stock: 67, minStock: 10, price: 4299, status: "in-stock", lastUpdated: "2026-03-23" },
  { id: 7, name: "Webcam 4K", sku: "WC-4KPR", category: "Electronics", stock: 0, minStock: 10, price: 10999, status: "out-of-stock", lastUpdated: "2026-03-20" },
  { id: 8, name: "Desk Lamp LED", sku: "DL-LED3", category: "Accessories", stock: 112, minStock: 20, price: 1999, status: "in-stock", lastUpdated: "2026-03-24" },
  { id: 9, name: "Laptop Sleeve 15\"", sku: "LS-15IN", category: "Accessories", stock: 3, minStock: 30, price: 1299, status: "low-stock", lastUpdated: "2026-03-22" },
  { id: 10, name: "Noise Cancelling Mic", sku: "NC-MIC2", category: "Electronics", stock: 29, minStock: 10, price: 8799, status: "in-stock", lastUpdated: "2026-03-24" }
];

const categories = ["All", "Electronics", "Furniture", "Accessories"];

let items = [...initialInventory];
let currentCategory = "All";
let searchText = "";
let sortKey = "name";
let sortDir = 1;
let editMode = false;
let editingId = null;
let nextId = items.length + 1;

// DOM ELEMENTS
const currentDate = document.getElementById("currentDate");
const totalItemsEl = document.getElementById("totalItems");
const totalCategoriesEl = document.getElementById("totalCategories");
const totalValueEl = document.getElementById("totalValue");
const lowCountEl = document.getElementById("lowCount");
const outCountEl = document.getElementById("outCount");

const searchInput = document.getElementById("searchInput");
const filterGroup = document.getElementById("filterGroup");
const tableBody = document.getElementById("inventoryTableBody");
const tableFooter = document.getElementById("tableFooter");

const addBtn = document.getElementById("addBtn");
const modalOverlay = document.getElementById("modalOverlay");
const modalTitle = document.getElementById("modalTitle");
const closeModalBtn = document.getElementById("closeModalBtn");
const cancelBtn = document.getElementById("cancelBtn");
const saveBtn = document.getElementById("saveBtn");

const itemName = document.getElementById("itemName");
const itemSku = document.getElementById("itemSku");
const itemCategory = document.getElementById("itemCategory");
const itemStock = document.getElementById("itemStock");
const itemMinStock = document.getElementById("itemMinStock");
const itemPrice = document.getElementById("itemPrice");

const toast = document.getElementById("toast");

// HELPERS
function getStatus(stock, minStock) {
  if (stock === 0) return "out-of-stock";
  if (stock < minStock) return "low-stock";
  return "in-stock";
}

function getStockColor(stock, minStock) {
  if (stock === 0) return "var(--danger)";
  if (stock < minStock) return "var(--warn)";
  return "var(--accent)";
}

function getStockPct(stock, minStock) {
  const max = Math.max(minStock * 5, stock, 1);
  return Math.min((stock / max) * 100, 100);
}

function formatPeso(value) {
  return `₱${value.toLocaleString("en-PH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`;
}

function formatDateToday() {
  return new Date().toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric"
  });
}

function showToast(message, type = "success") {
  toast.textContent = message;
  toast.className = `toast ${type === "error" ? "error" : ""}`;
  toast.classList.remove("hidden");

  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => {
    toast.classList.add("hidden");
  }, 2800);
}

function clearForm() {
  itemName.value = "";
  itemSku.value = "";
  itemCategory.value = "Electronics";
  itemStock.value = "";
  itemMinStock.value = "";
  itemPrice.value = "";
}

function fillForm(item) {
  itemName.value = item.name;
  itemSku.value = item.sku;
  itemCategory.value = item.category;
  itemStock.value = item.stock;
  itemMinStock.value = item.minStock;
  itemPrice.value = item.price;
}

function openAddModal() {
  editMode = false;
  editingId = null;
  modalTitle.textContent = "Add New Item";
  saveBtn.textContent = "Add Item";
  clearForm();
  modalOverlay.classList.remove("hidden");
}

function openEditModal(itemId) {
  const item = items.find((entry) => entry.id === itemId);
  if (!item) return;

  editMode = true;
  editingId = itemId;
  modalTitle.textContent = "Edit Item";
  saveBtn.textContent = "Save Changes";
  fillForm(item);
  modalOverlay.classList.remove("hidden");
}

function closeModal() {
  modalOverlay.classList.add("hidden");
}

function deleteItem(itemId) {
  const item = items.find((entry) => entry.id === itemId);
  if (!item) return;

  items = items.filter((entry) => entry.id !== itemId);
  renderAll();
  showToast(`"${item.name}" removed.`);
}

function saveItem() {
  const name = itemName.value.trim();
  const sku = itemSku.value.trim();
  const category = itemCategory.value;
  const stock = Number(itemStock.value);
  const minStock = Number(itemMinStock.value);
  const price = Number(itemPrice.value);

  if (!name || !sku || itemStock.value === "" || itemMinStock.value === "" || itemPrice.value === "") {
    showToast("Please fill all fields.", "error");
    return;
  }

  const status = getStatus(stock, minStock);
  const today = new Date().toISOString().slice(0, 10);

  if (editMode) {
    items = items.map((item) =>
      item.id === editingId
        ? {
            ...item,
            name,
            sku,
            category,
            stock,
            minStock,
            price,
            status,
            lastUpdated: today
          }
        : item
    );
    showToast(`"${name}" updated.`);
  } else {
    const newItem = {
      id: nextId++,
      name,
      sku,
      category,
      stock,
      minStock,
      price,
      status,
      lastUpdated: today
    };

    items.unshift(newItem);
    showToast(`"${name}" added to inventory.`);
  }

  closeModal();
  renderAll();
}

function getFilteredItems() {
  return items
    .filter((item) => currentCategory === "All" || item.category === currentCategory)
    .filter((item) => {
      const keyword = searchText.toLowerCase();
      return (
        item.name.toLowerCase().includes(keyword) ||
        item.sku.toLowerCase().includes(keyword)
      );
    })
    .sort((a, b) => {
      const valueA = a[sortKey];
      const valueB = b[sortKey];

      if (typeof valueA === "string") {
        return valueA.localeCompare(valueB) * sortDir;
      }

      return (valueA - valueB) * sortDir;
    });
}

function renderFilters() {
  filterGroup.innerHTML = "";

  categories.forEach((category) => {
    const button = document.createElement("button");
    button.className = `filter-btn ${currentCategory === category ? "active" : ""}`;
    button.textContent = category;

    button.addEventListener("click", () => {
      currentCategory = category;
      renderAll();
    });

    filterGroup.appendChild(button);
  });
}

function renderStats() {
  const totalItems = items.length;
  const totalValue = items.reduce((sum, item) => sum + item.price * item.stock, 0);
  const lowCount = items.filter((item) => item.status === "low-stock").length;
  const outCount = items.filter((item) => item.status === "out-of-stock").length;

  totalItemsEl.textContent = totalItems;
  totalCategoriesEl.textContent = `across ${categories.length - 1} categories`;
  totalValueEl.textContent = formatPeso(totalValue);
  lowCountEl.textContent = lowCount;
  outCountEl.textContent = outCount;
}

function getStatusLabel(status) {
  if (status === "in-stock") return "● In Stock";
  if (status === "low-stock") return "◐ Low Stock";
  return "○ Out of Stock";
}

function renderTable() {
  const filteredItems = getFilteredItems();
  tableBody.innerHTML = "";

  if (filteredItems.length === 0) {
    tableBody.innerHTML = `
      <tr>
        <td colspan="7">
          <div class="empty">— No items found —</div>
        </td>
      </tr>
    `;
    tableFooter.textContent = `Showing 0 of ${items.length} items`;
    return;
  }

  filteredItems.forEach((item, index) => {
    const row = document.createElement("tr");
    row.style.animationDelay = `${index * 30}ms`;

    row.innerHTML = `
      <td>
        <div class="item-name">${item.name}</div>
        <div class="sku">${item.sku}</div>
      </td>
      <td><span class="sku">${item.category}</span></td>
      <td>
        <span class="badge ${item.status}">
          ${getStatusLabel(item.status)}
        </span>
      </td>
      <td>
        <div class="stock-cell">
          <span class="stock-number">${item.stock}</span>
          <div class="stock-bar-bg">
            <div
              class="stock-bar"
              style="width: ${getStockPct(item.stock, item.minStock)}%; background: ${getStockColor(item.stock, item.minStock)};"
            ></div>
          </div>
          <span class="min-stock">min ${item.minStock}</span>
        </div>
      </td>
      <td><span class="price">${formatPeso(item.price)}</span></td>
      <td><span class="date">${item.lastUpdated}</span></td>
      <td>
        <div class="actions">
          <button class="icon-btn edit" data-edit="${item.id}" title="Edit">✎</button>
          <button class="icon-btn del" data-delete="${item.id}" title="Delete">✕</button>
        </div>
      </td>
    `;

    tableBody.appendChild(row);
  });

  tableFooter.textContent = `Showing ${filteredItems.length} of ${items.length} items`;

  document.querySelectorAll("[data-edit]").forEach((button) => {
    button.addEventListener("click", () => {
      openEditModal(Number(button.dataset.edit));
    });
  });

  document.querySelectorAll("[data-delete]").forEach((button) => {
    button.addEventListener("click", () => {
      deleteItem(Number(button.dataset.delete));
    });
  });
}

function renderCategoryOptions() {
  itemCategory.innerHTML = categories
    .filter((category) => category !== "All")
    .map((category) => `<option value="${category}">${category}</option>`)
    .join("");
}

function updateSortArrows() {
  document.querySelectorAll("th[data-sort]").forEach((th) => {
    const arrow = th.querySelector(".sort-arrow");
    const key = th.dataset.sort;

    if (key === sortKey) {
      arrow.textContent = sortDir === 1 ? "↑" : "↓";
    } else {
      arrow.textContent = "↕";
    }
  });
}

function renderAll() {
  renderFilters();
  renderStats();
  renderTable();
  updateSortArrows();
}

// EVENTS
searchInput.addEventListener("input", (event) => {
  searchText = event.target.value;
  renderTable();
});

addBtn.addEventListener("click", openAddModal);
closeModalBtn.addEventListener("click", closeModal);
cancelBtn.addEventListener("click", closeModal);
saveBtn.addEventListener("click", saveItem);

modalOverlay.addEventListener("click", (event) => {
  if (event.target === modalOverlay) {
    closeModal();
  }
});

document.querySelectorAll("th[data-sort]").forEach((th) => {
  th.addEventListener("click", () => {
    const key = th.dataset.sort;

    if (sortKey === key) {
      sortDir *= -1;
    } else {
      sortKey = key;
      sortDir = 1;
    }

    renderTable();
    updateSortArrows();
  });
});

// INIT
currentDate.textContent = formatDateToday();
renderCategoryOptions();
renderAll();