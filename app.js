// Default Products Database (Loaded if localStorage is empty)
const DEFAULT_PRODUCTS = [
    {
        id: 1,
        title: "تيل فرامل سيراميك فاخر",
        category: "brakes",
        categoryName: "نظام الفرامل",
        price: 1250,
        image: "images/brake_pads.jpg",
        description: "تيل فرامل سيراميك عالي الأداء ومقاوم للحرارة. يوفر أمانًا فائقًا واستجابة سريعة في ظروف القيادة الصعبة مع عمر افتراضي طويل وهدوء تام أثناء الكبح. مناسب للسيارات اليابانية والكورية الحديثة.",
        badge: "جديد"
    },
    {
        id: 2,
        title: "بطارية سيارة جافة 70 أمبير",
        category: "batteries",
        categoryName: "البطاريات والكهرباء",
        price: 3200,
        image: "images/car_battery.jpg",
        description: "بطارية سيارة جافة 70 أمبير حديثة ومغلقة تماماً لا تحتاج إلى إضافة سوائل أو صيانة. توفر طاقة تشغيل عالية وثابتة للسيارة في أصعب الظروف المناخية مع ضمان حقيقي لمدة عام كامل.",
        badge: "الأكثر مبيعاً"
    },
    {
        id: 3,
        title: "شمعات إشعال رياضية (بوجيهات)",
        category: "engine",
        categoryName: "أجزاء المحرك",
        price: 600,
        image: "images/spark_plugs.jpg",
        description: "طقم بوجيهات ليزر إيريديوم (4 قطع) يوفر شرارة قوية ومستمرة، مما يساعد في تحسين عزم المحرك، وزيادة كفاءة احتراق الوقود وتقليل الانبعاثات الكربونية الضارة بالبيئة وسرعة استجابة المحرك.",
        badge: ""
    },
    {
        id: 4,
        title: "زيت محرك تخليقي بالكامل 5W-40",
        category: "fluids",
        categoryName: "الزيوت والفلاتر",
        price: 1850,
        image: "images/engine_oil.jpg",
        description: "زيت محرك ممتاز يمتد لـ 10,000 كم، يوفر حماية فائقة للمحرك في درجات الحرارة المرتفعة وضغط العمل القاسي.",
        badge: "شائع"
    }
];

// WhatsApp Config
const WHATSAPP_NUMBER = "201112345678"; // Replace with real shop number

// Active session state
let userRole = "";
let userDetails = {};
let productsList = [];
let cart = [];
let ordersList = [];

// Initialize Page
document.addEventListener("DOMContentLoaded", () => {
    // 1. Load User Session and Setup UI
    checkUserSession();

    // 2. Load Products and Orders Databases
    loadProductsDatabase();
    loadOrdersDatabase();

    // 3. Render Catalog
    renderProductsCatalog();

    // 4. Navbar Scroll Effect
    const navbar = document.getElementById("mainNavbar");
    window.addEventListener("scroll", () => {
        if (window.scrollY > 50) {
            navbar.classList.add("scrolled");
        } else {
            navbar.classList.remove("scrolled");
        }
    });

    // 5. Logout Functionality
    const logoutBtn = document.getElementById("logoutBtn");
    logoutBtn.addEventListener("click", () => {
        localStorage.removeItem("alsafa_user_role");
        localStorage.removeItem("alsafa_user_details");
        window.location.href = "login.html";
    });

    // 6. Mobile Menu Toggle
    const menuToggle = document.getElementById("menuToggle");
    const navMenu = document.getElementById("navMenu");
    menuToggle.addEventListener("click", () => {
        navMenu.classList.toggle("open");
        const icon = menuToggle.querySelector("i");
        if (navMenu.classList.contains("open")) {
            icon.className = "fa-solid fa-xmark";
        } else {
            icon.className = "fa-solid fa-bars";
        }
    });

    // Close mobile menu when clicking nav links
    const navLinks = document.querySelectorAll(".nav-link");
    navLinks.forEach(link => {
        link.addEventListener("click", () => {
            navMenu.classList.remove("open");
            document.getElementById("menuToggle").querySelector("i").className = "fa-solid fa-bars";
        });
    });

    // 7. Search Overlay
    const searchToggle = document.getElementById("searchToggle");
    const searchOverlay = document.getElementById("searchOverlay");
    const closeSearch = document.getElementById("closeSearch");
    const searchInput = document.getElementById("searchInput");

    searchToggle.addEventListener("click", () => {
        searchOverlay.classList.add("open");
        setTimeout(() => searchInput.focus(), 300);
    });

    closeSearch.addEventListener("click", () => {
        searchOverlay.classList.remove("open");
        searchInput.value = "";
        filterProductsByName("");
    });

    searchInput.addEventListener("input", (e) => {
        const query = e.target.value.toLowerCase().trim();
        filterProductsByName(query);
    });

    const suggestionTags = document.querySelectorAll(".suggestion-tag");
    suggestionTags.forEach(tag => {
        tag.addEventListener("click", () => {
            const val = tag.innerText;
            searchInput.value = val;
            filterProductsByName(val);
        });
    });

    // 8. Cart Drawer Toggle
    const cartToggle = document.getElementById("cartToggle");
    const cartDrawer = document.getElementById("cartDrawer");
    const closeCart = document.getElementById("closeCart");
    const cartBackdrop = document.getElementById("cartBackdrop");
    const closeCartLink = document.querySelector(".close-cart-link");

    const toggleCartDrawer = () => {
        cartDrawer.classList.toggle("open");
        cartBackdrop.classList.toggle("open");
    };

    cartToggle.addEventListener("click", toggleCartDrawer);
    closeCart.addEventListener("click", toggleCartDrawer);
    cartBackdrop.addEventListener("click", toggleCartDrawer);
    if(closeCartLink) {
        closeCartLink.addEventListener("click", toggleCartDrawer);
    }

    // 9. Filter buttons click handlers
    const filterButtons = document.querySelectorAll(".filter-btn");
    filterButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            filterButtons.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            const filterValue = btn.getAttribute("data-filter");
            filterProducts(filterValue);
        });
    });

    // 10. Load and sync cart from localstorage
    loadCartFromLocalStorage();
    updateCartUI();
});

// Check User Session and customize UI role-based
function checkUserSession() {
    userRole = localStorage.getItem("alsafa_user_role");
    const detailsStr = localStorage.getItem("alsafa_user_details");
    
    if (!userRole) {
        window.location.href = "login.html";
        return;
    }

    if (detailsStr) {
        try {
            userDetails = JSON.parse(detailsStr);
        } catch (e) {
            userDetails = {};
        }
    }

    const userGreeting = document.getElementById("userGreeting");
    const adminDashboardLink = document.getElementById("adminDashboardLink");
    const adminDashboardSection = document.getElementById("adminDashboard");

    if (userRole === "admin") {
        userGreeting.innerHTML = `<i class="fa-solid fa-user-shield"></i> أهلاً، الأدمن`;
        adminDashboardLink.style.display = "block";
        adminDashboardSection.style.display = "block";
    } else {
        userGreeting.innerHTML = `<i class="fa-solid fa-user"></i> أهلاً، ${userDetails.name || "الزبون"}`;
        adminDashboardLink.style.display = "none";
        adminDashboardSection.style.display = "none";
    }
}

// Load Products Database from LocalStorage
function loadProductsDatabase() {
    const savedProducts = localStorage.getItem("alsafa_products");
    if (savedProducts) {
        try {
            productsList = JSON.parse(savedProducts);
        } catch (e) {
            productsList = [...DEFAULT_PRODUCTS];
        }
    } else {
        productsList = [...DEFAULT_PRODUCTS];
        localStorage.setItem("alsafa_products", JSON.stringify(productsList));
    }
}

// Load Orders Database from LocalStorage
function loadOrdersDatabase() {
    const savedOrders = localStorage.getItem("alsafa_orders");
    if (savedOrders) {
        try {
            ordersList = JSON.parse(savedOrders);
        } catch (e) {
            ordersList = [];
        }
    } else {
        ordersList = [];
        localStorage.setItem("alsafa_orders", JSON.stringify(ordersList));
    }
    renderOrdersTable();
}

// Render Catalog Products dynamically
function renderProductsCatalog() {
    const productsGrid = document.getElementById("productsGrid");
    if (!productsGrid) return;
    productsGrid.innerHTML = "";

    productsList.forEach(product => {
        const hasBadge = product.badge && product.badge.trim() !== "";
        const badgeHTML = hasBadge ? `<div class="product-badge">${product.badge}</div>` : "";
        
        const card = document.createElement("div");
        card.className = "product-card";
        card.setAttribute("data-category", product.category);
        card.setAttribute("data-id", product.id);
        
        card.innerHTML = `
            ${badgeHTML}
            <div class="product-image-container">
                <img src="${product.image}" alt="${product.title}" class="product-img">
                <div class="product-overlay">
                    <button class="quick-view-btn" onclick="openProductModal(${product.id})"><i class="fa-regular fa-eye"></i> عرض سريع</button>
                </div>
            </div>
            <div class="product-info">
                <span class="product-cat">${product.categoryName || getCategoryArabicName(product.category)}</span>
                <h3 class="product-title">${product.title}</h3>
                <p class="product-desc">${product.description}</p>
                <div class="product-footer">
                    <div class="product-price">
                        <span class="price-value">${product.price.toLocaleString()}</span>
                        <span class="price-currency">ج.م</span>
                    </div>
                    <button class="btn btn-add-cart" onclick="addToCart(${product.id})">
                        <i class="fa-solid fa-plus"></i> إضافة للسلة
                    </button>
                </div>
            </div>
        `;
        productsGrid.appendChild(card);
    });
}

// Translate category key to Arabic Name
function getCategoryArabicName(cat) {
    const mapping = {
        brakes: "نظام الفرامل",
        batteries: "البطاريات والكهرباء",
        fluids: "الزيوت والفلاتر",
        engine: "أجزاء المحرك"
    };
    return mapping[cat] || "قطع غيار متنوعة";
}

// Filter Products Catalog by Category
function filterProducts(category) {
    const cards = document.querySelectorAll(".product-card");
    cards.forEach(card => {
        const cardCategory = card.getAttribute("data-category");
        if (category === "all" || cardCategory === category) {
            card.style.display = "flex";
            setTimeout(() => {
                card.style.opacity = "1";
                card.style.transform = "scale(1)";
            }, 50);
        } else {
            card.style.opacity = "0";
            card.style.transform = "scale(0.95)";
            setTimeout(() => {
                card.style.display = "none";
            }, 300);
        }
    });
}

// Filter Products Catalog by Search Name
function filterProductsByName(query) {
    const cards = document.querySelectorAll(".product-card");
    let matchCount = 0;

    cards.forEach(card => {
        const title = card.querySelector(".product-title").innerText.toLowerCase();
        const desc = card.querySelector(".product-desc").innerText.toLowerCase();
        const cat = card.querySelector(".product-cat").innerText.toLowerCase();

        if (title.includes(query) || desc.includes(query) || cat.includes(query)) {
            card.style.display = "flex";
            card.style.opacity = "1";
            card.style.transform = "scale(1)";
            matchCount++;
        } else {
            card.style.opacity = "0";
            card.style.transform = "scale(0.95)";
            setTimeout(() => {
                card.style.display = "none";
            }, 300);
        }
    });

    if (query !== "" && document.getElementById("searchOverlay").classList.contains("open")) {
        const productsSection = document.getElementById("products");
        if (matchCount > 0) {
            setTimeout(() => {
                document.getElementById("searchOverlay").classList.remove("open");
                productsSection.scrollIntoView({ behavior: 'smooth' });
            }, 1000);
        }
    }
}

// Open Product Modal (Quick View)
function openProductModal(id) {
    const product = productsList.find(p => p.id === id);
    if (!product) return;

    const modal = document.getElementById("productModal");
    const modalContent = document.getElementById("modalContent");

    modalContent.innerHTML = `
        <div class="modal-img-col">
            <img src="${product.image}" alt="${product.title}" class="modal-img">
        </div>
        <div class="modal-info-col">
            <span class="modal-cat">${product.categoryName || getCategoryArabicName(product.category)}</span>
            <h2 class="modal-title">${product.title}</h2>
            <div class="modal-price-row">
                <span class="modal-price">${product.price.toLocaleString()} ج.م</span>
            </div>
            <p class="modal-desc">${product.description}</p>
            <div class="modal-actions">
                <button class="btn btn-dark" style="flex-grow: 1;" onclick="addToCartAndClose(${product.id})">
                    <i class="fa-solid fa-bag-shopping"></i> إضافة إلى السلة
                </button>
            </div>
        </div>
    `;

    modal.classList.add("open");
}

function closeProductModal() {
    document.getElementById("productModal").classList.remove("open");
}

window.addEventListener("click", (e) => {
    const modal = document.getElementById("productModal");
    const editModal = document.getElementById("editProductModal");
    if (e.target === modal) {
        closeProductModal();
    }
    if (e.target === editModal) {
        closeEditProductModal();
    }
});

function addToCartAndClose(id) {
    addToCart(id);
    closeProductModal();
}

// Add Item to Shopping Cart
function addToCart(id) {
    const product = productsList.find(p => p.id === id);
    if (!product) return;

    const existingItem = cart.find(item => item.id === id);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            id: product.id,
            title: product.title,
            price: product.price,
            image: product.image,
            quantity: 1
        });
    }

    saveCartToLocalStorage();
    updateCartUI();
    showToast(`تمت إضافة "${product.title}" إلى السلة`);
}

// Remove Item from Shopping Cart
function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    saveCartToLocalStorage();
    updateCartUI();
}

// Update Item Quantity in Cart
function updateQty(id, delta) {
    const item = cart.find(item => item.id === id);
    if (!item) return;

    item.quantity += delta;
    if (item.quantity <= 0) {
        removeFromCart(id);
    } else {
        saveCartToLocalStorage();
        updateCartUI();
    }
}

// Toggle Shipping Selection Cards Active Style
function toggleShippingUI() {
    const shippingCards = document.querySelectorAll('.shipping-card');
    shippingCards.forEach(card => {
        const radioInput = card.querySelector('input[type="radio"]');
        if (radioInput.checked) {
            card.classList.add('active');
        } else {
            card.classList.remove('active');
        }
    });
}

// Update Cart Badge and Drawer items view
function updateCartUI() {
    const cartCountElement = document.getElementById("cartCount");
    const emptyCartView = document.getElementById("emptyCartView");
    const cartItemsList = document.getElementById("cartItemsList");
    const cartFooter = document.getElementById("cartFooter");
    const cartTotal = document.getElementById("cartTotal");
    const cartShippingOptions = document.getElementById("cartShippingOptions");

    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCountElement.innerText = totalItems;

    if (cart.length === 0) {
        emptyCartView.style.display = "flex";
        cartItemsList.style.display = "none";
        cartFooter.style.display = "none";
        cartShippingOptions.style.display = "none";
    } else {
        emptyCartView.style.display = "none";
        cartItemsList.style.display = "flex";
        cartFooter.style.display = "block";
        cartShippingOptions.style.display = "block";

        // Render Items List
        cartItemsList.innerHTML = "";
        cart.forEach(item => {
            const itemElement = document.createElement("div");
            itemElement.className = "cart-item";
            itemElement.innerHTML = `
                <img src="${item.image}" alt="${item.title}" class="cart-item-img">
                <div class="cart-item-info">
                    <h4 class="cart-item-title">${item.title}</h4>
                    <span class="cart-item-price">${(item.price * item.quantity).toLocaleString()} ج.م</span>
                    <div class="cart-item-qty">
                        <button class="qty-btn" onclick="updateQty(${item.id}, -1)">-</button>
                        <span class="qty-val">${item.quantity}</span>
                        <button class="qty-btn" onclick="updateQty(${item.id}, 1)">+</button>
                    </div>
                </div>
                <button class="remove-item-btn" onclick="removeFromCart(${item.id})" aria-label="حذف">
                    <i class="fa-regular fa-trash-can"></i>
                </button>
            `;
            cartItemsList.appendChild(itemElement);
        });

        // Sum Total
        const totalSum = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        cartTotal.innerText = `${totalSum.toLocaleString()} ج.م`;
    }
}

// Local Storage for Cart Sync
function saveCartToLocalStorage() {
    localStorage.setItem("alsafa_walmarwa_cart", JSON.stringify(cart));
}

function loadCartFromLocalStorage() {
    const savedCart = localStorage.getItem("alsafa_walmarwa_cart");
    if (savedCart) {
        try {
            cart = JSON.parse(savedCart);
        } catch (e) {
            cart = [];
        }
    }
}

// Checkout Process: Save Order to database & redirect to WhatsApp
function checkout() {
    if (cart.length === 0) return;

    // Get Pickup / Delivery Selection value
    const pickupInput = document.querySelector('input[name="checkoutPickup"]:checked');
    const isPickup = pickupInput ? pickupInput.value === "branch" : true;
    
    // Choose correct text for pickup branch or delivery address
    const pickupMethodText = isPickup 
        ? "استلام من فرع شارع الهنيدي خاتم المرسلين" 
        : "توصيل دليفري للمنزل أو الورشة";

    // Customer info details
    const orderCustomerName = userRole === "admin" ? "أدمن النظام" : (userDetails.name || "عميل غير معروف");
    const orderCustomerPhone = userDetails.phone || "لا يوجد رقم هاتف";

    const totalSum = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    // Save order in ordersList (Admin Database)
    const newOrder = {
        id: Math.floor(100000 + Math.random() * 900000), // Random 6 digit order number
        customerName: orderCustomerName,
        customerPhone: orderCustomerPhone,
        items: cart.map(i => `${i.title} (x${i.quantity})`).join(" + "),
        pickupMethod: pickupMethodText,
        totalPrice: totalSum,
        date: new Date().toLocaleDateString('ar-EG', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
    };

    ordersList.push(newOrder);
    localStorage.setItem("alsafa_orders", JSON.stringify(ordersList));
    renderOrdersTable();

    // Prepare WhatsApp Message Format
    let message = `السلام عليكم ورحمة الله وبركاته، أريد طلب بعض قطع غيار السيارات من محل "الصفي والمروة":\n\n`;
    message += `*بيانات العميل:*\n`;
    message += `- الاسم: ${orderCustomerName}\n`;
    message += `- الهاتف: ${orderCustomerPhone}\n`;
    message += `- *طريقة الاستلام:* ${pickupMethodText}\n\n`;
    message += `*الطلبات:*\n`;
    
    cart.forEach((item, index) => {
        const itemTotal = item.price * item.quantity;
        message += `${index + 1}. *${item.title}* (عدد: ${item.quantity}) - السعر: ${itemTotal.toLocaleString()} ج.م\n`;
    });

    message += `\n*إجمالي المبلغ:* ${totalSum.toLocaleString()} ج.م\n\nيرجى تأكيد تجهيز الطلب. شكراً لكم.`;

    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodedMessage}`;

    // Reset Cart
    cart = [];
    saveCartToLocalStorage();
    updateCartUI();

    // Close Cart Drawer
    document.getElementById("cartDrawer").classList.remove("open");
    document.getElementById("cartBackdrop").classList.remove("open");

    // Success notify and open WhatsApp
    showToast("تم تسجيل طلبك بنجاح! جاري التوجيه للواتساب لتأكيد الاستلام...");
    setTimeout(() => {
        window.open(whatsappUrl, '_blank');
    }, 1500);
}

// --------------------------------------------------------------------------
// Admin Dashboard Tabs & product management logic (CRUD)
// --------------------------------------------------------------------------

// Switch Admin tabs view
function switchAdminTab(tabName) {
    const tabOrders = document.getElementById("btnTabOrders");
    const tabProducts = document.getElementById("btnTabProducts");
    const tabOrdersContent = document.getElementById("adminTabOrdersContent");
    const tabProductsContent = document.getElementById("adminTabProductsContent");

    if (tabName === "orders") {
        tabOrders.classList.add("active");
        tabProducts.classList.remove("active");
        tabOrdersContent.style.display = "block";
        tabProductsContent.style.display = "none";
        renderOrdersTable();
    } else {
        tabProducts.classList.add("active");
        tabOrders.classList.remove("active");
        tabProductsContent.style.display = "block";
        tabOrdersContent.style.display = "none";
        renderAdminProductsTable();
    }
}

// Render Products Table in Admin Dashboard
function renderAdminProductsTable() {
    const tableBody = document.getElementById("adminProductsTableBody");
    if (!tableBody) return;

    tableBody.innerHTML = "";

    productsList.forEach(product => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td><img src="${product.image}" alt="${product.title}" class="admin-table-img"></td>
            <td>
                <strong>${product.title}</strong><br>
                <small style="color: var(--dark-gray); max-width: 200px; display: inline-block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${product.description}</small>
            </td>
            <td>${product.categoryName || getCategoryArabicName(product.category)}</td>
            <td style="font-family: var(--font-en); font-weight: 700;">${product.price.toLocaleString()} ج.م</td>
            <td><span class="badge" style="font-size: 0.75rem; background-color: var(--light-gray); padding: 2px 6px; border-radius: 4px; border: 1px solid var(--border-gray);">${product.badge || "بدون"}</span></td>
            <td>
                <div style="display: flex; gap: 6px;">
                    <button class="btn-edit-prod" onclick="openEditProductModal(${product.id})"><i class="fa-solid fa-pen-to-square"></i> تعديل</button>
                    <button class="btn-delete-order" onclick="deleteProduct(${product.id})"><i class="fa-solid fa-trash"></i> حذف</button>
                </div>
            </td>
        `;
        tableBody.appendChild(tr);
    });
}

// Handle Admin Adding New Product
function handleAddNewProduct(event) {
    event.preventDefault();

    const title = document.getElementById("prodTitle").value.trim();
    const price = parseInt(document.getElementById("prodPrice").value);
    const category = document.getElementById("prodCategory").value;
    const badge = document.getElementById("prodBadge").value.trim();
    const desc = document.getElementById("prodDesc").value.trim();

    if (!title || !price || !category || !desc) {
        showToast("يرجى ملء جميع الحقول المطلوبة!");
        return;
    }

    const nextId = productsList.length > 0 ? Math.max(...productsList.map(p => p.id)) + 1 : 1;

    // Use default fallback image for newly created products
    const newProduct = {
        id: nextId,
        title: title,
        category: category,
        categoryName: getCategoryArabicName(category),
        price: price,
        image: "images/logo.jpg", // fallback image
        description: desc,
        badge: badge
    };

    productsList.push(newProduct);
    localStorage.setItem("alsafa_products", JSON.stringify(productsList));
    
    // Reset Form
    document.getElementById("addProductForm").reset();
    
    // Re-render
    renderProductsCatalog();
    renderAdminProductsTable();
    showToast("تمت إضافة المنتج الجديد للكتالوج بنجاح!");
}

// Delete Product from Catalog
function deleteProduct(id) {
    const product = productsList.find(p => p.id === id);
    if (!product) return;

    if (confirm(`هل أنت متأكد من رغبتك في حذف المنتج "${product.title}" نهائياً من الكتالوج؟`)) {
        productsList = productsList.filter(p => p.id !== id);
        localStorage.setItem("alsafa_products", JSON.stringify(productsList));
        
        // Re-render lists
        renderProductsCatalog();
        renderAdminProductsTable();
        showToast(`تم حذف المنتج "${product.title}" بنجاح.`);
        
        // Clear from cart too if it was there
        if(cart.some(item => item.id === id)) {
            removeFromCart(id);
        }
    }
}

// Open Edit Product Modal dialog
function openEditProductModal(id) {
    const product = productsList.find(p => p.id === id);
    if (!product) return;

    document.getElementById("editProdId").value = product.id;
    document.getElementById("editProdTitle").value = product.title;
    document.getElementById("editProdPrice").value = product.price;
    document.getElementById("editProdCategory").value = product.category;
    document.getElementById("editProdBadge").value = product.badge || "";
    document.getElementById("editProdDesc").value = product.description;

    document.getElementById("editProductModal").classList.add("open");
}

// Close Edit Product Modal
function closeEditProductModal() {
    document.getElementById("editProductModal").classList.remove("open");
}

// Save Edited Product Form Submit Handler
function handleSaveEditedProduct(event) {
    event.preventDefault();

    const id = parseInt(document.getElementById("editProdId").value);
    const title = document.getElementById("editProdTitle").value.trim();
    const price = parseInt(document.getElementById("editProdPrice").value);
    const category = document.getElementById("editProdCategory").value;
    const badge = document.getElementById("editProdBadge").value.trim();
    const desc = document.getElementById("editProdDesc").value.trim();

    const productIndex = productsList.findIndex(p => p.id === id);
    if (productIndex === -1) return;

    // Update product item data (keep image)
    productsList[productIndex].title = title;
    productsList[productIndex].price = price;
    productsList[productIndex].category = category;
    productsList[productIndex].categoryName = getCategoryArabicName(category);
    productsList[productIndex].badge = badge;
    productsList[productIndex].description = desc;

    localStorage.setItem("alsafa_products", JSON.stringify(productsList));

    // Update details inside customer cart too if it's there
    const cartIndex = cart.findIndex(item => item.id === id);
    if(cartIndex !== -1) {
        cart[cartIndex].title = title;
        cart[cartIndex].price = price;
        saveCartToLocalStorage();
        updateCartUI();
    }

    // Close and reload UI
    closeEditProductModal();
    renderProductsCatalog();
    renderAdminProductsTable();
    showToast(`تم تحديث بيانات المنتج "${title}" بنجاح!`);
}

// Render Orders list in Admin panel table
function renderOrdersTable() {
    const tableBody = document.getElementById("ordersTableBody");
    const emptyView = document.getElementById("emptyOrdersView");

    if (!tableBody) return;

    tableBody.innerHTML = "";

    if (ordersList.length === 0) {
        emptyView.style.display = "flex";
        document.getElementById("ordersTable").style.display = "none";
    } else {
        emptyView.style.display = "none";
        document.getElementById("ordersTable").style.display = "table";

        ordersList.forEach(order => {
            const tr = document.createElement("tr");
            tr.innerHTML = `
                <td style="font-family: var(--font-en); font-weight: 700;">#${order.id}</td>
                <td>
                    <strong>${order.customerName}</strong><br>
                    <small dir="ltr">${order.customerPhone}</small>
                </td>
                <td style="max-width: 250px;">${order.items}</td>
                <td><span class="badge" style="font-size: 0.8rem; background-color: var(--light-gray); padding: 4px 8px; border-radius: 4px; border: 1px solid var(--border-gray);">${order.pickupMethod}</span></td>
                <td style="font-family: var(--font-en); font-weight: 700;">${order.totalPrice.toLocaleString()} ج.م</td>
                <td style="font-size: 0.8rem; color: var(--dark-gray);">${order.date}</td>
                <td>
                    <div style="display: flex; gap: 6px;">
                        <button class="btn-complete-order" onclick="completeOrder(${order.id})">جاهز للاستلام</button>
                        <button class="btn-delete-order" onclick="deleteOrder(${order.id})">حذف</button>
                    </div>
                </td>
            `;
            tableBody.appendChild(tr);
        });
    }
}

// Complete Order & notify via WhatsApp
function completeOrder(orderId) {
    const order = ordersList.find(o => o.id === orderId);
    if (!order) return;

    showToast(`تم إرسال إشعار للعميل ${order.customerName} بجاهزية قطع الغيار للاستلام من فرع شارع الهنيدي!`);
    
    // Simulate sending WhatsApp confirmation
    const message = `مرحباً ${order.customerName}، يسعدنا إعلامك بأن طلب قطع الغيار رقم #${order.id} جاهز الآن للاستلام من فرع محلات الصفي والمروة في "شارع الهنيدي خاتم المرسلين". تشرفنا بزيارتك.`;
    const whatsappUrl = `https://wa.me/${order.customerPhone.replace(/\s+/g, '')}?text=${encodeURIComponent(message)}`;
    
    setTimeout(() => {
        window.open(whatsappUrl, '_blank');
    }, 1000);
}

// Delete Order from Table list
function deleteOrder(orderId) {
    ordersList = ordersList.filter(o => o.id !== orderId);
    localStorage.setItem("alsafa_orders", JSON.stringify(ordersList));
    renderOrdersTable();
    showToast("تم حذف الطلب من السجل.");
}

// Clear all orders in Admin table list
function clearAllOrders() {
    if(confirm("هل أنت متأكد من رغبتك في مسح سجل الطلبات بالكامل؟")) {
        ordersList = [];
        localStorage.setItem("alsafa_orders", JSON.stringify(ordersList));
        renderOrdersTable();
        showToast("تم مسح السجل بالكامل.");
    }
}

// Handle Customer Query Form Submission in Contact Section
function handleContactSubmit(event) {
    event.preventDefault();

    const name = document.getElementById("userName").value;
    const phone = document.getElementById("userPhone").value;
    const carDetails = document.getElementById("carDetails").value;
    const partName = document.getElementById("partName").value;

    let message = `السلام عليكم ورحمة الله وبركاته،\n`;
    message += `استفسار عن قطع غيار من عميل بموقع "الصفي والمروة":\n\n`;
    message += `*الاسم:* ${name}\n`;
    message += `*الهاتف:* ${phone}\n`;
    message += `*السيارة وموديلها:* ${carDetails}\n`;
    message += `*فرع الاستلام المفضل:* فرع شارع الهنيدي خاتم المرسلين\n`;
    message += `*طلب الاستفسار:* ${partName}`;

    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodedMessage}`;

    showToast("جاري إعداد رسالة الاستفسار وتوجيهك للواتساب...");
    document.getElementById("contactForm").reset();

    setTimeout(() => {
        window.open(whatsappUrl, '_blank');
    }, 1500);
}

// Custom Toast Message (Notification pop-up)
function showToast(message) {
    let toastContainer = document.querySelector(".toast-container");
    if (!toastContainer) {
        toastContainer = document.createElement("div");
        toastContainer.className = "toast-container";
        document.body.appendChild(toastContainer);
        
        toastContainer.style.position = "fixed";
        toastContainer.style.bottom = "24px";
        toastContainer.style.left = "24px";
        toastContainer.style.zIndex = "9999";
        toastContainer.style.display = "flex";
        toastContainer.style.flexDirection = "column";
        toastContainer.style.gap = "10px";
    }

    const toast = document.createElement("div");
    toast.className = "toast-msg";
    toast.innerHTML = `<i class="fa-solid fa-circle-check"></i> ${message}`;
    
    toast.style.backgroundColor = "var(--primary-black, #0a0a0a)";
    toast.style.color = "var(--white, #ffffff)";
    toast.style.padding = "14px 24px";
    toast.style.borderRadius = "8px";
    toast.style.boxShadow = "0 10px 30px rgba(0, 0, 0, 0.2)";
    toast.style.fontSize = "0.95rem";
    toast.style.fontWeight = "600";
    toast.style.display = "flex";
    toast.style.alignItems = "center";
    toast.style.gap = "10px";
    toast.style.transform = "translateY(50px)";
    toast.style.opacity = "0";
    toast.style.transition = "all 0.4s cubic-bezier(0.25, 0.8, 0.25, 1)";
    toast.style.border = "1px solid #333";

    toastContainer.appendChild(toast);

    setTimeout(() => {
        toast.style.transform = "translateY(0)";
        toast.style.opacity = "1";
    }, 50);

    setTimeout(() => {
        toast.style.transform = "translateY(-20px)";
        toast.style.opacity = "0";
        setTimeout(() => {
            toast.remove();
        }, 400);
    }, 3500);
}
