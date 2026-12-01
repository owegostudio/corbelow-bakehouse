// The basket: what the customer has chosen, saved in local storage

const KEY = "corbelow-basket";
let lines = JSON.parse(localStorage.getItem(KEY) ?? "[]");

function save() {
    localStorage.setItem(KEY, JSON.stringify(lines));
}

export function getLines() {
    return lines;
}

export function add(id) {
    const line = lines.find((l) => l.id === id);
    if (line) {
        line.quantity += 1;
    } else {
        lines.push({ id, quantity: 1 });
    }
    save();
}

export function change(id, amount) {
    lines = lines
        .map((l) => (l.id === id ? { ...l, quantity: l.quantity + amount } : l))
        .filter((l) => l.quantity > 0);
    save();
}

export function clear() {
    lines = [];
    save();
}

export function count() {
    return lines.reduce((sum, l) => sum + l.quantity, 0);
}

export function total(products) {
    return lines.reduce((sum, l) => {
        const product = products.find((p) => p.id === l.id);
        return sum + (product ? product.price * l.quantity : 0);
    }, 0);
}
