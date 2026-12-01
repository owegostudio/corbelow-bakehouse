// Loads the product data

export async function loadProducts() {
    const response = await fetch("data/products.json");
    if (!response.ok) {
        throw new Error(`Could not load products (status ${response.status})`);
    }
    return response.json();
}
