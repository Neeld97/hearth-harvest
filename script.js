//
//  script.js
//  web desinf
//
//  Created by Marshall B. Neeld on 12/12/26.
//

document.addEventListener("DOMContentLoaded", () => {
    const cartKey = "hearthHarvestCart";
    const readCart = () => {
      try { return JSON.parse(localStorage.getItem(cartKey)) || []; }
      catch { return []; }
    };
    let cart = readCart();
    const saveCart = () => {
      localStorage.setItem(cartKey, JSON.stringify(cart));
      renderCart();
    };
    const money = value => "$" + Number(value).toFixed(2);
    const count = document.getElementById("cart-count");
    const itemsBox = document.getElementById("cart-items-list") || document.getElementById("cart-items");
    const totalBox = document.getElementById("cart-total");

    function renderCart() {
      if (count) count.textContent = cart.reduce((sum, item) => sum + item.quantity, 0);
      if (!itemsBox || !totalBox) return;
      const listMarkup = itemsBox.tagName === "UL";
      const bareTotal = itemsBox.id === "cart-items-list";
      const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
      if (cart.length === 0) {
        itemsBox.innerHTML = listMarkup
          ? "<li>Your cart is currently empty.</li>"
          : "<p>Your cart is empty.</p>";
        totalBox.textContent = bareTotal ? "0.00" : money(0);
        return;
      }
      itemsBox.innerHTML = cart.map(item => {
        const row = `
          <span>${item.name} × ${item.quantity}</span>
          <span>${money(item.price * item.quantity)}
            <button type="button" data-remove="${item.id}" aria-label="Remove ${item.name}">Remove</button>
          </span>`;
        return listMarkup
          ? `<li class="cart-row">${row}</li>`
          : `<div class="cart-row">${row}</div>`;
      }).join("");
      totalBox.textContent = bareTotal ? total.toFixed(2) : money(total);
    }

    document.querySelectorAll(".add-to-cart").forEach(button => {
      const defaultLabel = button.textContent;
      button.addEventListener("click", () => {
        const id = button.dataset.id || button.dataset.name;
        const found = cart.find(item => item.id === id);
        if (found) found.quantity += 1;
        else cart.push({ id, name: button.dataset.name, price: Number(button.dataset.price), quantity: 1 });
        saveCart();
        button.textContent = "Added!";
        window.setTimeout(() => button.textContent = defaultLabel, 900);
      });
    });

    if (itemsBox) {
      itemsBox.addEventListener("click", event => {
        const removeButton = event.target.closest("[data-remove]");
        if (!removeButton) return;
        cart = cart.filter(item => item.id !== removeButton.dataset.remove);
        saveCart();
      });
    }

    document.getElementById("clear-cart")?.addEventListener("click", () => {
      cart = [];
      saveCart();
      const message = document.getElementById("checkout-message");
      if (message) message.textContent = "Your demonstration cart has been cleared.";
    });

    document.getElementById("checkout-button")?.addEventListener("click", () => {
      const message = document.getElementById("checkout-message");
      if (!message) return;
      if (cart.length === 0) {
        message.textContent = "Add an item before continuing to checkout.";
        return;
      }
      const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
      message.textContent = `Demo checkout: ${cart.reduce((sum, item) => sum + item.quantity, 0)} item(s), subtotal ${money(total)}. No payment was collected and no order was submitted.`;
    });

    document.querySelectorAll(".demo-form").forEach(form => {
      form.addEventListener("submit", event => {
        event.preventDefault();
        if (!form.reportValidity()) return;
        const message = form.querySelector(".form-message");
        if (message) message.textContent = "Thank you! This demonstration form was validated, but no information was sent or stored.";
        form.reset();
      });
    });

    document.getElementById("checkout-form")?.addEventListener("submit", event => {
      event.preventDefault();
      const form = event.currentTarget;
      if (!form.reportValidity()) return;
      let message = form.querySelector(".form-message");
      if (!message) {
        message = document.createElement("p");
        message.className = "form-message";
        form.appendChild(message);
      }
      if (cart.length === 0) {
        message.textContent = "Add an item before placing your pickup order.";
        return;
      }
      const pickupName = form.querySelector("#pickup-name").value;
      const pickupTime = form.querySelector("#pickup-time").value;
      const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
      const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
      message.textContent = `Demo order for ${pickupName} at ${pickupTime}: ${itemCount} item(s), total ${money(total)}. No payment was collected and no order was submitted.`;
      cart = [];
      saveCart();
      form.reset();
    });

    renderCart();
  });
