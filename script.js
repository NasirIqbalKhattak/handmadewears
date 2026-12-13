const slider = document.querySelector(".slider");
const slides = Array.from(document.querySelectorAll(".slide"));
const dotsContainer = document.querySelector(".slider-dots");
const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
let currentSlide = 0;
let timer;

slides.forEach((_, index) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.setAttribute("aria-label", `Go to slide ${index + 1}`);
    dot.addEventListener("click", () => showSlide(index));
    dotsContainer.appendChild(dot);
});

function showSlide(index) {
    currentSlide = (index + slides.length) % slides.length;
    slides.forEach((slide, slideIndex) => {
        slide.classList.toggle("active", slideIndex === currentSlide);
    });
    Array.from(dotsContainer.children).forEach((dot, dotIndex) => {
        dot.classList.toggle("active", dotIndex === currentSlide);
    });
}

function restartTimer() {
    window.clearInterval(timer);
    if (!motionPreference.matches) {
        timer = window.setInterval(() => showSlide(currentSlide + 1), 5000);
    }
}

if (typeof motionPreference.addEventListener === "function") {
    motionPreference.addEventListener("change", restartTimer);
} else if (typeof motionPreference.addListener === "function") {
    motionPreference.addListener(restartTimer);
}

document.querySelector(".previous").addEventListener("click", () => {
    showSlide(currentSlide - 1);
    restartTimer();
});

document.querySelector(".next").addEventListener("click", () => {
    showSlide(currentSlide + 1);
    restartTimer();
});

const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");

menuToggle.addEventListener("click", () => {
    const open = navLinks.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(open));
});

navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
        navLinks.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
    });
});

const whatsappUrl = "https://wa.me/923359905631";
const formatPrice = (price) => `PKR ${new Intl.NumberFormat("en-US").format(price)}`;
const cart = new Map();
const cartToggle = document.querySelector(".cart-toggle");
const cartDrawer = document.querySelector(".cart-drawer");
const cartOverlay = document.querySelector(".cart-overlay");
const cartClose = document.querySelector(".cart-close");
const cartItems = document.querySelector(".cart-items");
const cartEmpty = document.querySelector(".cart-empty");
const cartCount = document.querySelector(".cart-count");
const cartTotal = document.querySelector(".cart-total strong");
const cartWhatsapp = document.querySelector(".cart-whatsapp");
const toast = document.querySelector(".cart-toast");
let lastFocusedElement = null;
let drawerCloseTimer;
let toastTimer;

document.querySelectorAll(".product-card").forEach((card) => {
    const name = card.dataset.productName;
    const price = Number(card.dataset.productPrice);
    const message = `Assalam-o-Alaikum Handmade Wears! I am interested in ${name} (${formatPrice(price)}) — I would like to place an order or request a custom design.`;
    card.querySelector(".product-order").href = `${whatsappUrl}?text=${encodeURIComponent(message)}`;
});

function renderCart() {
    cartItems.replaceChildren();
    let totalItems = 0;
    let totalPrice = 0;

    cart.forEach((item, id) => {
        totalItems += item.quantity;
        totalPrice += item.price * item.quantity;

        const row = document.createElement("article");
        row.className = "cart-item";

        const details = document.createElement("div");
        const title = document.createElement("h3");
        title.textContent = item.name;
        const unitPrice = document.createElement("p");
        unitPrice.className = "cart-item__price";
        unitPrice.textContent = `Unit price: ${formatPrice(item.price)}`;
        const subtotal = document.createElement("p");
        subtotal.className = "cart-item__subtotal";
        subtotal.textContent = `Subtotal: ${formatPrice(item.price * item.quantity)}`;

        const controls = document.createElement("div");
        controls.className = "cart-item__controls";

        const decrease = document.createElement("button");
        decrease.className = "quantity-button";
        decrease.type = "button";
        decrease.dataset.cartAction = "decrease";
        decrease.dataset.productId = id;
        decrease.setAttribute("aria-label", `Decrease quantity of ${item.name}`);
        decrease.textContent = "−";

        const quantity = document.createElement("span");
        quantity.className = "cart-item__quantity";
        quantity.textContent = String(item.quantity);
        quantity.setAttribute("aria-label", `Quantity: ${item.quantity}`);

        const increase = document.createElement("button");
        increase.className = "quantity-button";
        increase.type = "button";
        increase.dataset.cartAction = "increase";
        increase.dataset.productId = id;
        increase.setAttribute("aria-label", `Increase quantity of ${item.name}`);
        increase.textContent = "+";

        const remove = document.createElement("button");
        remove.className = "remove-item";
        remove.type = "button";
        remove.dataset.cartAction = "remove";
        remove.dataset.productId = id;
        remove.textContent = "Remove";

        controls.append(decrease, quantity, increase, remove);
        details.append(title, unitPrice, subtotal, controls);
        row.append(details);
        cartItems.append(row);
    });

    cartCount.textContent = String(totalItems);
    cartToggle.setAttribute("aria-label", `Shopping cart, ${totalItems} ${totalItems === 1 ? "item" : "items"}`);
    cartTotal.textContent = formatPrice(totalPrice);
    cartEmpty.hidden = totalItems > 0;
    cartItems.hidden = totalItems === 0;
    cartWhatsapp.disabled = totalItems === 0;
}

function showToast(itemName) {
    toast.textContent = `${itemName} added to your cart.`;
    toast.classList.add("is-visible");
    cartCount.classList.remove("pulse");
    void cartCount.offsetWidth;
    cartCount.classList.add("pulse");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
        toast.classList.remove("is-visible");
    }, 2400);
}

document.querySelectorAll(".add-to-cart").forEach((button) => {
    button.addEventListener("click", () => {
        const card = button.closest(".product-card");
        const { productId, productName } = card.dataset;
        const price = Number(card.dataset.productPrice);
        const existingItem = cart.get(productId);

        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            cart.set(productId, { name: productName, price, quantity: 1 });
        }

        renderCart();
        showToast(productName);
    });
});

cartItems.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-cart-action]");
    if (!button) return;

    const item = cart.get(button.dataset.productId);
    if (!item) return;

    if (button.dataset.cartAction === "remove") {
        cart.delete(button.dataset.productId);
    } else if (button.dataset.cartAction === "increase") {
        item.quantity += 1;
    } else if (button.dataset.cartAction === "decrease") {
        item.quantity -= 1;
        if (item.quantity < 1) cart.delete(button.dataset.productId);
    }
    renderCart();
});

function openCart() {
    window.clearTimeout(drawerCloseTimer);
    lastFocusedElement = document.activeElement;
    cartDrawer.hidden = false;
    cartOverlay.hidden = false;
    cartDrawer.inert = false;
    cartDrawer.setAttribute("aria-hidden", "false");
    document.body.classList.add("cart-open");
    cartToggle.setAttribute("aria-expanded", "true");

    window.requestAnimationFrame(() => {
        cartDrawer.classList.add("is-open");
        cartOverlay.classList.add("is-open");
        cartClose.focus();
    });
}

function closeCart() {
    if (cartDrawer.hidden || cartDrawer.getAttribute("aria-hidden") === "true") return;

    cartDrawer.classList.remove("is-open");
    cartOverlay.classList.remove("is-open");
    cartDrawer.setAttribute("aria-hidden", "true");
    cartDrawer.inert = true;
    document.body.classList.remove("cart-open");
    cartToggle.setAttribute("aria-expanded", "false");
    drawerCloseTimer = window.setTimeout(() => {
        cartDrawer.hidden = true;
        cartOverlay.hidden = true;
    }, 320);

    if (lastFocusedElement instanceof HTMLElement) lastFocusedElement.focus();
}

cartToggle.addEventListener("click", openCart);
cartClose.addEventListener("click", closeCart);
cartOverlay.addEventListener("click", closeCart);

document.addEventListener("keydown", (event) => {
    if (cartDrawer.getAttribute("aria-hidden") !== "false") return;

    if (event.key === "Escape") {
        closeCart();
        return;
    }

    if (event.key !== "Tab") return;
    const focusableElements = Array.from(cartDrawer.querySelectorAll(
        'a[href], button:not(:disabled), [tabindex]:not([tabindex="-1"])'
    )).filter((element) => element.getClientRects().length > 0);

    if (focusableElements.length === 0) {
        event.preventDefault();
        cartDrawer.focus();
        return;
    }

    const first = focusableElements[0];
    const last = focusableElements[focusableElements.length - 1];
    if (!cartDrawer.contains(document.activeElement)) {
        event.preventDefault();
        first.focus();
    } else if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
    }
});

cartWhatsapp.addEventListener("click", () => {
    if (cart.size === 0) return;

    const lines = ["Assalam-o-Alaikum Handmade Wears! I would like to place the following order:"];
    let grandTotal = 0;
    cart.forEach((item) => {
        const subtotal = item.price * item.quantity;
        grandTotal += subtotal;
        lines.push(`${item.name} — Quantity: ${item.quantity} × ${formatPrice(item.price)} = ${formatPrice(subtotal)}`);
    });
    lines.push(`Grand Total: ${formatPrice(grandTotal)}`);
    window.open(`${whatsappUrl}?text=${encodeURIComponent(lines.join("\n"))}`, "_blank", "noopener,noreferrer");
});

if ("IntersectionObserver" in window && !motionPreference.matches) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add("is-visible");
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12 });

    document.querySelectorAll(".section-heading, .product-card, .offer-card").forEach((element) => {
        element.classList.add("reveal");
        revealObserver.observe(element);
    });
}

showSlide(0);
restartTimer();
renderCart();
