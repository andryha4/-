
const products = [
    {
        id: 1,
        name: "Молоко 1 л",
        price: 450,
        category: "Молочные продукты",
        image: "https://images.unsplash.com/photo-1563636619-e9143da7973b?w=500"
    },
    {
        id: 2,
        name: "Свежий хлеб",
        price: 180,
        category: "Выпечка",
        image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=500"
    },
    {
        id: 3,
        name: "Красные яблоки",
        price: 650,
        category: "Фрукты",
        image: "https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=500"
    },
    {
        id: 4,
        name: "Бананы",
        price: 850,
        category: "Фрукты",
        image: "https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=500"
    },
    {
        id: 5,
        name: "Свежая морковь",
        price: 300,
        category: "Овощи",
        image: "https://images.unsplash.com/photo-1445282768818-728615cc910a?w=500"
    },
    {
        id: 6,
        name: "Сыр",
        price: 1200,
        category: "Молочные продукты",
        image: "https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?w=500"
    },
    {
        id: 7,
        name: "Апельсиновый сок",
        price: 550,
        category: "Напитки",
        image: "https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=500"
    },
    {
        id: 8,
        name: "Круассан",
        price: 400,
        category: "Выпечка",
        image: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=500"
    }
];

const productList = document.querySelector("#product-list");
const searchInput = document.querySelector("#search-input");
const categoryButtons = document.querySelectorAll(".category");

const cartOverlay = document.querySelector("#cart-overlay");
const cartItems = document.querySelector("#cart-items");

let cart = JSON.parse(localStorage.getItem("altynCart")) || [];
let selectedCategory = "all";

// Показ товаров

function displayProducts(items) {
    if (items.length === 0) {
        productList.innerHTML =
            '<p class="empty-message">Товары не найдены.</p>';
        return;
    }

    productList.innerHTML = items.map(product => `
        <article class="product-card">
            <div class="product-photo">
                <img src="${product.image}" alt="${product.name}"
                     loading="lazy">
            </div>
            <small>${product.category}</small>
            <h3>${product.name}</h3>
            <div class="product-price">${product.price} ₸</div>
            <button class="add-button" data-id="${product.id}">
                В корзину
            </button>
        </article>
    `).join("");
}

// Поиск и фильтрация

function filterProducts() {
    const searchText = searchInput.value.toLowerCase().trim();

    const filtered = products.filter(product => {
        const matchesSearch =
            product.name.toLowerCase().includes(searchText);

        const matchesCategory =
            selectedCategory === "all" ||
            product.category === selectedCategory;

        return matchesSearch && matchesCategory;
    });

    displayProducts(filtered);
}

searchInput.addEventListener("input", filterProducts);

categoryButtons.forEach(button => {
    button.addEventListener("click", () => {
        categoryButtons.forEach(item =>
            item.classList.remove("active")
        );

        button.classList.add("active");
        selectedCategory = button.dataset.category;

        filterProducts();
    });
});

// Корзина

function saveCart() {
    localStorage.setItem("altynCart", JSON.stringify(cart));
}

let toastTimer;

function showToast(productName) {
    const toast = document.querySelector("#toast");
    const message = document.querySelector("#toast-message");

    message.textContent = productName + " добавлен в корзину!";

    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);
}

function addToCart(id) {
    const existingItem = cart.find(item => item.id === id);

    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({ id: id, quantity: 1 });
    }

    saveCart();
    updateCart();

    const product = products.find(item => item.id === id);
    showToast(product.name);
}

function updateCart() {
    const count = cart.reduce(
        (sum, item) => sum + item.quantity, 0
    );

    document.querySelector("#cart-count").textContent = count;

    if (cart.length === 0) {
        cartItems.innerHTML =
            '<p class="empty-message">Корзина пока пуста.</p>';
    } else {
        cartItems.innerHTML = cart.map(item => {
            const product = products.find(p => p.id === item.id);

            if (!product) return "";

            return `
                <div class="cart-item">
                    <div class="cart-item-info">
                        <strong>${product.name}</strong>
                        <small>${product.price * item.quantity} ₸</small>
                        <div class="quantity-controls">
                            <button data-action="minus"
                                    data-id="${item.id}">−</button>
                            <span>${item.quantity}</span>
                            <button data-action="plus"
                                    data-id="${item.id}">+</button>
                        </div>
                    </div>
                    <button class="remove-button"
                            data-action="remove"
                            data-id="${item.id}">Удалить</button>
                </div>
            `;
        }).join("");
    }

    const total = cart.reduce((sum, item) => {
        const product = products.find(p => p.id === item.id);
        return sum + (product ? product.price * item.quantity : 0);
    }, 0);

    document.querySelector("#cart-total").textContent =
        total.toLocaleString("ru-RU") + " ₸";
}

// Обработка кнопок товаров и корзины

productList.addEventListener("click", event => {
    const button = event.target.closest(".add-button");

    if (button) {
        addToCart(Number(button.dataset.id));
    }
});

cartItems.addEventListener("click", event => {
    const button = event.target.closest("button");

    if (!button) return;

    const id = Number(button.dataset.id);
    const action = button.dataset.action;

    const item = cart.find(product => product.id === id);

    if (!item) return;

    if (action === "plus") {
        item.quantity++;
    }

    if (action === "minus") {
        item.quantity--;

        if (item.quantity <= 0) {
            cart = cart.filter(product => product.id !== id);
        }
    }

    if (action === "remove") {
        cart = cart.filter(product => product.id !== id);
    }

    saveCart();
    updateCart();
});

// Открытие и закрытие корзины

document.querySelector("#open-cart").addEventListener("click", () => {
    cartOverlay.classList.add("show");
});

document.querySelector("#close-cart").addEventListener("click", () => {
    cartOverlay.classList.remove("show");
});

cartOverlay.addEventListener("click", event => {
    if (event.target === cartOverlay) {
        cartOverlay.classList.remove("show");
    }
});

// Оформление заказа

const checkoutOverlay = document.querySelector("#checkout-overlay");

document.querySelector("#checkout-button").addEventListener("click", () => {
    if (cart.length === 0) {
        alert("Сначала добавьте товары в корзину!");
        return;
    }

    cartOverlay.classList.remove("show");
    checkoutOverlay.classList.add("show");
});

document.querySelector("#close-checkout").addEventListener("click", () => {
    checkoutOverlay.classList.remove("show");
});

document.querySelector("#checkout-form").addEventListener("submit", event => {
    event.preventDefault();

    const name = document.querySelector("#customer-name").value;
    const phone = document.querySelector("#customer-phone").value;
    const address = document.querySelector("#customer-address").value;

    alert(
        "Спасибо, " + name + "!\n" +
        "Ваш демонстрационный заказ оформлен.\n" +
        "Телефон: " + phone + "\n" +
        "Адрес: " + address
    );

    cart = [];
    saveCart();
    updateCart();

    event.target.reset();
    checkoutOverlay.classList.remove("show");
});

// Запуск сайта

displayProducts(products);
updateCart();