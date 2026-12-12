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
    const itemsBox = document.getElementById("cart-items");
    const totalBox = document.getElementById("cart-total");

    function renderCart() {
      if (count) count.textContent = cart.reduce((sum, item) => sum + item.quantity, 0);
      if (!itemsBox || !totalBox) return;
      if (cart.length === 0) {
        itemsBox.innerHTML = "<p>Your cart is empty.</p>";
        totalBox.textContent = "$0.00";
        return;
      }
      itemsBox.innerHTML = cart.map(item => `
        <div class="cart-row">
          <span>${item.name} Ã— ${item.quantity}</span>
          <span>${money(item.price * item.quantity)}
            <button type="button" data-remove="${item.id}" aria-label="Remove ${item.name}">Remove</button>
          </span>
        </div>`).join("");
      totalBox.textContent = money(cart.reduce((sum, item) => sum + item.price * item.quantity, 0));
    }

    document.querySelectorAll(".add-to-cart").forEach(button => {
      button.addEventListener("click", () => {
        const id = button.dataset.id;
        const found = cart.find(item => item.id === id);
        if (found) found.quantity += 1;
        else cart.push({ id, name: button.dataset.name, price: Number(button.dataset.price), quantity: 1 });
        saveCart();
        button.textContent = "Added!";
        window.setTimeout(() => button.textContent = "Add to cart", 900);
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

    renderCart();
  });
