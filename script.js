const productsContainer = document.querySelector("#products");
const searchInput = document.querySelector("#search");
const categorySelect = document.querySelector("#category");
const cartCount = document.querySelector("#cartCount");
const cartItems = document.querySelector("#cartItems");
const stats = document.querySelector("#stats");
const status = document.querySelector("#status");

console.log("DOM Elements Loaded");

function toggleCart() {
    console.log("Cart Toggled");
    document.getElementById("cartPanel").classList.toggle("hidden");
}

let products = [];
let cart = [];

status.textContent = "Loading Products...";
console.log("Fetching Products...");

fetch("https://fakestoreapi.com/products")
    .then(res => {
        console.log("API Response Received", res);
        return res.json();
    })
    .then(data => {
        console.log("Products Data:", data);

        products = data;

        displayProducts(products);
        displayStatistics(products);

        status.textContent = "Products Loaded Successfully";
        console.log("Products Loaded Successfully");
    })
    .catch(error => {
        console.error("API Error:", error);
        status.textContent = "Failed To Load Products";
    })
    .finally(() => {
        console.log("Fetch Completed");
    });

function displayProducts(productList) {

    console.log("Displaying Products:", productList);

    productsContainer.innerHTML = "";

    productList.forEach(product => {
        console.log("Rendering Product:", product.title);

        productsContainer.innerHTML += `
        <div class="card">
            <img src="${product.image}">
            <h3>${product.title}</h3>
            <p class="price">$${product.price}</p>
            <p class="category">${product.category}</p>
            <p class="rating">⭐ ${product.rating.rate}</p>
            <button onclick="addToCart(${product.id})">
                Add To Cart
            </button>
        </div>
        `;
    });
}

function filterProducts() {

    let searchValue = searchInput.value.toLowerCase().trim();
    let categoryValue = categorySelect.value;

    console.log("Search:", searchValue);
    console.log("Category:", categoryValue);

    let filtered = products;

    if (categoryValue !== "all") {
        filtered = filtered.filter(product =>
            product.category === categoryValue
        );

        console.log("After Category Filter:", filtered);
    }

    if (searchValue !== "") {
        filtered = filtered.filter(product =>
            product.title.toLowerCase().includes(searchValue) ||
            product.category.toLowerCase().includes(searchValue)
        );

        console.log("After Search Filter:", filtered);
    }

    displayProducts(filtered);
}

searchInput.addEventListener("keyup", filterProducts);
categorySelect.addEventListener("change", filterProducts);

function displayStatistics(data) {

    console.log("Calculating Statistics");

    let totalProducts = data.length;

    let averagePrice = (
        data.reduce((sum, product) => sum + product.price, 0)
        / data.length
    ).toFixed(2);

    let highestPriceProduct = data.reduce((max, product) =>
        product.price > max.price ? product : max
    );

    let lowestPriceProduct = data.reduce((min, product) =>
        product.price < min.price ? product : min
    );

    console.log("Total Products:", totalProducts);
    console.log("Average Price:", averagePrice);
    console.log("Highest Price Product:", highestPriceProduct);
    console.log("Lowest Price Product:", lowestPriceProduct);

    stats.innerHTML = `
    <div class="stats-grid">
        <div class="stat-card">
            <h3>Total Products</h3>
            <p>${totalProducts}</p>
        </div>

        <div class="stat-card">
            <h3>Average Price</h3>
            <p>$${averagePrice}</p>
        </div>

        <div class="stat-card">
            <h3>Highest Price</h3>
            <p>${highestPriceProduct.title}<br>
            <b>$${highestPriceProduct.price}</b></p>
        </div>

        <div class="stat-card">
            <h3>Lowest Price</h3>
            <p>${lowestPriceProduct.title}<br>
            <b>$${lowestPriceProduct.price}</b></p>
        </div>
    </div>
    `;
}

function addToCart(id) {

    console.log("Add To Cart Clicked:", id);

    let product = products.find(item => item.id === id);
    console.log("Selected Product:", product);

    let existing = cart.find(item => item.id === id);

    if (existing) {
        existing.qty += 1;
        console.log("Quantity Increased:", existing);
    } else {
        cart.push({
            ...product,
            qty: 1
        });
        console.log("New Product Added:", product);
    }

    console.log("Current Cart:", cart);

    updateCart();
}

function removeFromCart(id) {

    console.log("Removing Product:", id);

    cart = cart.filter(item => item.id !== id);

    console.log("Updated Cart:", cart);

    updateCart();
}

function updateCart() {

    console.log("Updating Cart UI");

    let total = 0;

    cartCount.textContent = cart.reduce(
        (sum, item) => sum + item.qty,
        0
    );

    cartItems.innerHTML = "";

    cart.forEach(item => {

        console.log("Cart Item:", item);

        total += item.price * item.qty;

        cartItems.innerHTML += `
        <div class="cart-item">

            <span class="title">${item.title}</span>

            <div class="qty-box">
                <button onclick="decreaseQty(${item.id})">-</button>
                <span>${item.qty}</span>
                <button onclick="increaseQty(${item.id})">+</button>
            </div>

            <span class="price">
                $${(item.price * item.qty).toFixed(2)}
            </span>

            <button class="remove-btn"
                onclick="removeFromCart(${item.id})">
                Remove
            </button>

        </div>
        `;
    });

    console.log("Cart Total:", total);

    cartItems.innerHTML += `
        <h3 style="margin-top:10px;">
            Total: $${total.toFixed(2)}
        </h3>
    `;
}

function increaseQty(id) {

    console.log("Increase Qty:", id);

    let item = cart.find(p => p.id === id);

    item.qty += 1;

    console.log("Updated Item:", item);

    updateCart();
}

function decreaseQty(id) {

    console.log("Decrease Qty:", id);

    let item = cart.find(p => p.id === id);

    if (item.qty > 1) {
        item.qty -= 1;
        console.log("Qty Reduced:", item);
    } else {
        console.log("Item Removed From Cart:", item);

        cart = cart.filter(p => p.id !== id);
    }

    updateCart();
}