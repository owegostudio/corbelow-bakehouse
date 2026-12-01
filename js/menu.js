// Interactive menu for Corbelow Bakehouse

const grid = document.querySelector("#menu-grid");
let category = "all";
let products = [];
const favourites = new Set(JSON.parse(localStorage.getItem("favourites") ?? "[]"));
const search = document.querySelector("#search");
const status = document.querySelector("#status");
const dialog = document.querySelector("#details");

function formatPrice(pence) {
    return `£${(pence / 100).toFixed(2)}`;
}

function cardHtml(product) {
    return `
        <article data-id="${product.id}">
            <img src="${product.image}" alt="" width="800" height="600" loading="lazy">
            <h3>${product.name}</h3>
            <p>${product.description}</p>
            <p class="price">${formatPrice(product.price)}</p>
            <button type="button" class="details">Details</button>
            <button type="button" class="favourite" aria-pressed="${favourites.has(product.id)}"
                aria-label="Save ${product.name} to favourites">${favourites.has(product.id) ? "♥" : "♡"}</button>
        </article>`;
}

async function loadProducts() {
    const response = await fetch("data/products.json");
    if (!response.ok) {
        throw new Error(`Could not load the menu (status ${response.status})`);
    }
    const data = await response.json();
    return data;
}

function debounce(fn, delay) {
    let timer;
    return (...args) => {
        clearTimeout(timer);
        timer = setTimeout(() => fn(...args), delay);
    };
}

function matches(product) {
    const term = search.value.trim().toLowerCase();
    const inCategory = category === "all" || product.category === category;
    return inCategory && product.name.toLowerCase().includes(term);
}

function render() {
    const shown = products.filter(matches);
    grid.innerHTML = shown.map(cardHtml).join("");
    status.textContent = shown.length
        ? `Showing ${shown.length} of ${products.length} bakes`
        : "No bakes match your search. Try another word.";
}

const filters = document.querySelector(".filters");
filters.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) {
        return;
    }
    category = button.dataset.category;
    filters.querySelectorAll("button").forEach((b) => {
        b.setAttribute("aria-pressed", b === button);
    });
    render();
});

grid.addEventListener("click", (event) => {
    const detailsButton = event.target.closest(".details");
    if (detailsButton) {
        const id = detailsButton.closest("article").dataset.id;
        const product = products.find((p) => p.id === id);
        dialog.querySelector(".details-body").innerHTML = `
            <h2>${product.name}</h2>
            <img src="${product.image}" alt="" width="800" height="600">
            <p>${product.description}</p>
            <p class="price">${formatPrice(product.price)}</p>
            <p>${product.tags.length ? `Suitable for: ${product.tags.join(", ")}` : ""}</p>`;
        dialog.showModal();
        return;
    }
    const heart = event.target.closest(".favourite");
    if (!heart) {
        return;
    }
    const id = heart.closest("article").dataset.id;
    if (favourites.has(id)) {
        favourites.delete(id);
    } else {
        favourites.add(id);
    }
    localStorage.setItem("favourites", JSON.stringify([...favourites]));
    render();
});

dialog.addEventListener("click", (event) => {
    if (event.target === dialog) {
        dialog.close();
    }
});

search.addEventListener("input", debounce(render, 300));

async function start() {
    status.textContent = "Loading the menu…";
    try {
        products = await loadProducts();
        render();
    } catch (error) {
        console.error(error);
        status.textContent = "Sorry, the menu didn't load. Please try again.";
        const retry = document.createElement("button");
        retry.type = "button";
        retry.textContent = "Try again";
        retry.addEventListener("click", () => {
            retry.remove();
            start();
        });
        status.after(retry);
    }
}

start();

const surprise = document.querySelector("#surprise");

surprise.addEventListener("click", () => {
    const index = Math.floor(Math.random() * products.length);
    const pick = products[index];
    document.querySelector(".highlight")?.classList.remove("highlight");
    const card = grid.querySelector(`[data-id="${pick.id}"]`);
    card.classList.add("highlight");
    card.scrollIntoView({ behavior: "smooth", block: "center" });
});

document.addEventListener("keydown", (event) => {
    if (event.key === "s" && event.target === document.body) {
        surprise.click();
    }
});
