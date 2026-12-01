const catalogStorage = "costofacil.make.mobile.catalog.v1";
const draftStorage = "costofacil.make.mobile.draft.v1";
const themeStorage = "costofacil.make.mobile.theme.v1";
const initialProducts = [
  { id: "mesa", name: "Mesa de comedor", detail: "6 puestos · madera de laurel", icon: "table", price: 18551 },
  { id: "silla", name: "Silla de madera", detail: "4 materiales · 3 h de trabajo", icon: "chair", price: 4290 },
  { id: "repisa", name: "Repisa flotante", detail: "3 materiales · 2 h de trabajo", icon: "shelf", price: 2860 },
  { id: "puerta", name: "Puerta de cedro", detail: "6 materiales · 10 h de trabajo", icon: "door", price: 26208 },
];
const themeChoices = [
  ["system", "Sistema"],
  ["light", "Claro"],
  ["dark", "Oscuro"],
];
const money = new Intl.NumberFormat("es-EC", { style: "currency", currency: "USD" });
const systemTheme = window.matchMedia("(prefers-color-scheme: dark)");
const get = (id) => document.getElementById(id);
const search = get("search");
const sheet = get("sheet");
const sheetContent = get("sheet-content");
const notice = get("notice");

function readStored(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value === null ? fallback : JSON.parse(value);
  } catch {
    return fallback;
  }
}

function writeStored(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

let products = readStored(catalogStorage, initialProducts);
let draft = readStored(draftStorage, null);
let theme = readStored(themeStorage, "system");
let noticeTimer;

function announce(message) {
  clearTimeout(noticeTimer);
  notice.textContent = message;
  noticeTimer = setTimeout(() => { notice.textContent = ""; }, 3500);
}

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function action(label, className, onClick) {
  const button = element("button", className, label);
  button.type = "button";
  button.addEventListener("click", onClick);
  return button;
}

function showSheet(title, body) {
  get("sheet-title").textContent = title;
  sheetContent.replaceChildren(body);
  if (!sheet.open) sheet.showModal();
  get("close-sheet").focus();
}

function applyTheme() {
  const dark = theme === "dark" || (theme === "system" && systemTheme.matches);
  document.documentElement.dataset.theme = dark ? "dark" : "light";
}

function showAppearance() {
  const body = element("div", "sheet-stack");
  for (const [value, label] of themeChoices) {
    const row = element("label", "option");
    const input = element("input");
    input.type = "radio";
    input.name = "appearance";
    input.value = value;
    input.checked = value === theme;
    input.addEventListener("change", () => {
      theme = value;
      applyTheme();
      if (!writeStored(themeStorage, theme)) announce("La apariencia se aplicó para esta sesión.");
    });
    row.append(element("span", "", label), input);
    body.append(row);
  }
  showSheet("Apariencia", body);
  body.querySelector(":checked")?.focus();
}

function normalize(text) {
  return text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
}

function priceLabel(product) {
  return product.price === null ? "" : money.format(product.price / 100);
}

function renderCatalog() {
  const term = normalize(search.value);
  const matches = products.filter(({ name, detail }) => normalize(name + " " + detail).includes(term));
  get("product-count").textContent = matches.length;
  get("clear-search-icon").hidden = !search.value;
  get("empty").hidden = matches.length !== 0;
  get("search-status").textContent = matches.length === 1 ? "1 producto encontrado" : matches.length + " productos encontrados";
  const list = get("product-list");
  list.replaceChildren();
  for (const product of matches) {
    const row = get("product-template").content.cloneNode(true);
    row.querySelector(".product-icon").classList.add(product.icon);
    row.querySelector(".product-name").textContent = product.name;
    row.querySelector(".product-detail").textContent = product.detail;
    row.querySelector(".product-price strong").textContent = priceLabel(product);
    row.querySelector(".product-price small").textContent = product.price === null ? "Por calcular" : "Sugerido";
    row.querySelector(".product-main").addEventListener("click", () => showProduct(product));
    const menu = row.querySelector(".product-menu");
    menu.setAttribute("aria-label", "Opciones de " + product.name);
    menu.addEventListener("click", () => showProductOptions(product));
    list.append(row);
  }
}

function renderDraft() {
  get("selected").hidden = !draft;
  get("selected-name").textContent = draft?.name ?? "";
}

function chooseProduct(product) {
  draft = { productId: product?.id ?? null, name: product?.name ?? "Desde cero" };
  const saved = writeStored(draftStorage, draft);
  renderDraft();
  sheet.close();
  announce(saved ? "Origen de la cotización guardado" : "Origen elegido para esta sesión");
}

function showPicker() {
  const body = element("div", "sheet-stack");
  body.append(element("p", "sheet-helper", "Elige una ficha guardada o empieza con una cotización en blanco."));
  for (const product of products) {
    const button = action(product.name, "option", () => chooseProduct(product));
    if (product.price !== null) button.append(element("small", "", priceLabel(product)));
    body.append(button);
  }
  body.append(action("Empezar desde cero", "subtle-button", () => chooseProduct(null)));
  showSheet("Nueva cotización", body);
}

function showProduct(product) {
  const body = element("div", "sheet-stack");
  if (product.detail) body.append(element("p", "sheet-helper", product.detail));
  if (product.price !== null) body.append(element("p", "sheet-helper", "Precio sugerido " + priceLabel(product)));
  body.append(action("Usar en una cotización", "primary-button", () => chooseProduct(product)));
  showSheet(product.name, body);
}

function showProductOptions(product) {
  const body = element("div", "sheet-stack");
  body.append(action("Abrir ficha", "option", () => showProduct(product)));
  body.append(action("Duplicar producto", "option", () => showProductForm(product)));
  showSheet(product.name, body);
}

function formField(label, initial, limit) {
  const field = element("label", "form-field", label);
  const input = element("input");
  input.type = "text";
  input.value = initial;
  input.maxLength = limit;
  field.append(input);
  return { field, input };
}

function showProductForm(source) {
  const form = element("form", "sheet-stack");
  const fields = formField("Nombre", source ? (source.name.slice(0, 54) + " · copia") : "", 64);
  const detail = formField("Descripción (opcional)", source?.detail ?? "", 96);
  fields.input.required = true;
  const submit = element("button", "primary-button", "Guardar producto");
  submit.type = "submit";
  form.append(fields.field, detail.field, submit);
  fields.input.addEventListener("input", () => fields.input.setCustomValidity(""));
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = fields.input.value.trim();
    if (!name) {
      fields.input.setCustomValidity("Escribe un nombre para el producto.");
      fields.input.reportValidity();
      return;
    }
    const product = {
      id: crypto.randomUUID(),
      name,
      detail: detail.input.value.trim(),
      icon: source?.icon ?? "table",
      price: source?.price ?? null,
    };
    products = [product, ...products];
    const saved = writeStored(catalogStorage, products);
    sheet.close();
    search.value = "";
    renderCatalog();
    get("add-product").focus();
    announce(saved ? "Producto guardado" : "Producto agregado para esta sesión");
  });
  showSheet(source ? "Duplicar producto" : "Nuevo producto", form);
}

function clearSearch() {
  search.value = "";
  search.focus();
  renderCatalog();
}

search.addEventListener("input", renderCatalog);
get("clear-search").addEventListener("click", clearSearch);
get("clear-search-icon").addEventListener("click", clearSearch);
get("new-quote").addEventListener("click", showPicker);
get("change-source").addEventListener("click", showPicker);
get("add-product").addEventListener("click", () => showProductForm(null));
get("open-theme").addEventListener("click", showAppearance);
get("close-sheet").addEventListener("click", () => sheet.close());
systemTheme.addEventListener("change", applyTheme);

applyTheme();
renderCatalog();
renderDraft();
