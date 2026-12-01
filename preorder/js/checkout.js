// The checkout form: validation and confirmation

const dialog = document.querySelector("#checkout");
const form = document.querySelector("#checkout-form");
const confirmation = document.querySelector("#confirmation");

const messages = {
    name: "Please tell us your name.",
    email: "Please enter an email address, like name@example.com.",
    phone: "Please enter a phone number, using digits and spaces only.",
    time: "Please choose a time to collect your order.",
};

function showError(field, message) {
    document.querySelector(`#${field.id}-error`).textContent = message;
    field.setAttribute("aria-invalid", message ? "true" : "false");
}

function validate() {
    let firstInvalid = null;
    for (const field of form.elements) {
        if (!messages[field.name]) {
            continue;
        }
        const valid = field.checkValidity();
        showError(field, valid ? "" : messages[field.name]);
        if (!valid && !firstInvalid) {
            firstInvalid = field;
        }
    }
    firstInvalid?.focus();
    return firstInvalid === null;
}

export function setUpCheckout({ openButton, summary, onOrderPlaced }) {
    openButton.addEventListener("click", () => {
        form.hidden = false;
        confirmation.hidden = true;
        form.querySelector(".order-summary").textContent = summary();
        dialog.showModal();
    });

    document.querySelector("#cancel").addEventListener("click", () => dialog.close());

    form.addEventListener("submit", (event) => {
        event.preventDefault();
        if (!validate()) {
            return;
        }
        const data = new FormData(form);
        const orderNumber = `CB-${Math.floor(1000 + Math.random() * 9000)}`;
        confirmation.querySelector(".confirmation-text").textContent =
            `Thank you, ${data.get("name")}! Your order number is ${orderNumber}. Please collect it at ${data.get("time")}.`;
        form.reset();
        form.hidden = true;
        confirmation.hidden = false;
        onOrderPlaced();
    });
}
