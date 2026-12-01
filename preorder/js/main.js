// Connects the modules to the page
import { loadProducts } from "./api.js";
import { formatPrice } from "./format.js";
import * as basket from "./basket.js";
import { setUpCheckout } from "./checkout.js";

const grid = document.querySelector("#products");
const status = document.querySelector("#status");
const filters = document.querySelector(".filters");
const basketLines = document.querySelector("#basket-lines");
const basketTotal = document.querySelector("#basket-total");
const basketCount = document.querySelector("#basket-count");
const emptyMessage = document.querySelector(".basket-empty");
const checkoutButton = document.querySelector("#checkout-button");

let products = [];
let category = "all";

function productCard(product) {
    return `
        <article data-id="${product.id}">
            <img src="${product.image}" alt="" width="800" height="600" loading="lazy">
            <h3>${product.name}</h3>
            <p>${product.description}</p>
            <p class="price">${formatPrice(product.price)}</p>
            <button type="button" class="add">Add to basket</button>
        </article>`;
}

function renderProducts() {
    const shown = products.filter((p) => category === "all" || p.category === category);
    grid.innerHTML = shown.map(productCard).join("");
}

function renderBasket() {
    basketLines.innerHTML = basket.getLines().map((line) => {
        const product = products.find((p) => p.id === line.id);
        return `
            <li data-id="${line.id}">
                <span>${product.name}</span>
                <span class="quantity">
                    <button type="button" data-change="-1" aria-label="One fewer ${product.name}">−</button>
                    <span>${line.quantity}</span>
                    <button type="button" data-change="1" aria-label="One more ${product.name}">+</button>
                </span>
                <span>${formatPrice(product.price * line.quantity)}</span>
            </li>`;
    }).join("");
    const count = basket.count();
    basketTotal.textContent = formatPrice(basket.total(products));
    basketCount.textContent = count;
    emptyMessage.hidden = count > 0;
    checkoutButton.disabled = count === 0;
}

filters.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) {
        return;
    }
    category = button.dataset.category;
    filters.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b === button));
    renderProducts();
});

grid.addEventListener("click", (event) => {
    const button = event.target.closest(".add");
    if (!button) {
        return;
    }
    const id = button.closest("article").dataset.id;
    basket.add(id);
    renderBasket();
    status.textContent = `Added ${products.find((p) => p.id === id).name} to your basket.`;
});

basketLines.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) {
        return;
    }
    basket.change(button.closest("li").dataset.id, Number(button.dataset.change));
    renderBasket();
});

setUpCheckout({
    openButton: checkoutButton,
    summary: () => `${basket.count()} items, total ${formatPrice(basket.total(products))}`,
    onOrderPlaced: () => {
        basket.clear();
        renderBasket();
    },
});

async function start() {
    status.textContent = "Loading today's bakes…";
    try {
        products = await loadProducts();
        renderProducts();
        renderBasket();
        status.textContent = "";
    } catch (error) {
        console.error(error);
        status.textContent = "Sorry, we couldn't load the products. Please refresh the page to try again.";
    }
}

start();
