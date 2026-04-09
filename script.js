/**
 * DATABASE MOCKS (localStorage implemented)
 * Structure prepared for backend integration.
 */
let DB = {
    users: [],
    products: [
        { 
            id: 'AERO-X1', 
            name: 'AeroScent by NovaTech', 
            price: 300000, 
            image: "fhoto/alat.jpeg", 
            category: "Electronics",
            stock: 42 
        }
    ],
    orders: []
};

// Initialize localStorage
if (!localStorage.getItem('aeroscentDB_users')) {
    localStorage.setItem('aeroscentDB_users', JSON.stringify([{ id: 'UX-9921', name: 'John Doe', email: 'user@example.com', pass: 'hash_1' }]));
}
DB.users = JSON.parse(localStorage.getItem('aeroscentDB_users'));

// Global Application State
const STATE = {
    cart: {
        items: [], // Array of { product, qty }
        total: 0
    },
    currentUser: null
};

function initAuth() {
    const savedUser = localStorage.getItem('aeroscentDB_currentUser');
    if(savedUser) {
        STATE.currentUser = JSON.parse(savedUser);
    }
    updateNavUI();
    
    if(STATE.currentUser && (window.location.pathname.includes('login.html') || window.location.pathname.includes('register.html'))) {
        const authContainer = document.querySelector('.auth-card');
        if(authContainer) {
            authContainer.innerHTML = `
                <div style="text-align: center;">
                    <i data-lucide="user-check" style="width: 64px; height: 64px; margin: 0 auto; color: var(--primary); margin-bottom: 1.5rem; display: block;"></i>
                    <h2 style="margin-bottom: 1rem;">Welcome back, ${STATE.currentUser.name}</h2>
                    <p style="color: var(--text-secondary); margin-bottom: 2rem;">Anda sudah masuk ke akun Anda.</p>
                    <button class="btn btn-primary w-full" style="margin-bottom: 1rem;" onclick="window.location.href='index.html'">Kembali ke Beranda</button>
                    <button class="btn btn-secondary w-full" onclick="logout(); window.location.reload();">Keluar</button>
                </div>
            `;
            if (window.lucide) setTimeout(() => lucide.createIcons(), 50);
        }
    }
}

function updateNavUI() {
    // Specifically target the nav actions container
    const navActions = document.querySelector('.nav-actions');
    if (!navActions) return;
    
    // We find either the Sign In link or Profile button
    const userBtn = navActions.querySelector('[aria-label="Sign In"]') || navActions.querySelector('[aria-label="Profile"]');
    if (!userBtn) return;
    
    if (STATE.currentUser) {
        userBtn.outerHTML = `<button class="icon-btn" aria-label="Profile" onclick="logout()" title="Logout (${STATE.currentUser.name})"><i data-lucide="user-check" style="color: var(--text-primary);"></i></button>`;
    } else {
        userBtn.outerHTML = `<a href="login.html" class="icon-btn" aria-label="Sign In"><i data-lucide="user"></i></a>`;
    }
    
    if (window.lucide) {
        setTimeout(() => lucide.createIcons(), 50); // slight delay to ensure DOM is ready
    }
}

function logout() {
    localStorage.removeItem('aeroscentDB_currentUser');
    STATE.currentUser = null;
    updateNavUI();
    alert("Anda telah keluar.");
}

/* =========================================================================
   ACCORDION LOGIC
   ========================================================================= */
function toggleAccordion(header) {
    const item = header.parentElement;
    const body = item.querySelector('.accordion-body');
    const isActive = item.classList.contains('active');
    
    // Close all open accordions first for a clean look
    document.querySelectorAll('.accordion-item').forEach(i => {
        i.classList.remove('active');
        i.querySelector('.accordion-body').style.maxHeight = null;
    });
    
    // If the clicked one wasn't active, open it
    if(!isActive) {
        item.classList.add('active');
        body.style.maxHeight = body.scrollHeight + "px";
    }
}

/* =========================================================================
   AUTHENTICATION LOGIC
   ========================================================================= */
const authModal = document.getElementById('auth-modal');

function toggleAuthModal() {
    authModal.classList.toggle('active');
}

function handleAuth(event, type) {
    event.preventDefault(); 
    
    if(type === 'login') {
        const email = document.getElementById('login-email').value;
        const pass = document.getElementById('login-pass').value; // We don't really check pass in this mockup, but we grab it
        
        const exists = DB.users.find(u => u.email === email);
        if(exists) {
            STATE.currentUser = exists;
            localStorage.setItem('aeroscentDB_currentUser', JSON.stringify(exists));
            alert("Berhasil masuk sebagai " + exists.name);
            window.location.href = 'index.html';
        } else {
            alert("Email tidak ditemukan. Silakan buat akun terlebih dahulu.");
            return;
        }
    } else if(type === 'register') {
        const name = document.getElementById('reg-name').value;
        const email = document.getElementById('reg-email').value;
        const pass = document.getElementById('reg-pass').value;
        
        if(DB.users.find(u => u.email === email)) {
            alert("Email sudah terdaftar! Silakan masuk.");
            return;
        }
        
        const newUser = { id: 'UX-' + Math.floor(Math.random()*9000), name, email };
        DB.users.push(newUser);
        localStorage.setItem('aeroscentDB_users', JSON.stringify(DB.users));
        STATE.currentUser = newUser;
        localStorage.setItem('aeroscentDB_currentUser', JSON.stringify(newUser));
        alert("Akun berhasil dibuat! Selamat datang, " + name);
        window.location.href = 'index.html';
    }
    
    event.target.reset();
}

/* =========================================================================
   CART LOGIC
   ========================================================================= */
const cartModal = document.getElementById('cart-modal');
const cartBadge = document.getElementById('cart-count');
const cartContainer = document.getElementById('cart-container');
const cartTotalEl = document.getElementById('cart-total');

function toggleCart() {
    cartModal.classList.toggle('active');
}

function addToCart(qty) {
    const product = DB.products[0];
    
    let existingItem = STATE.cart.items.find(i => i.product.id === product.id);
    if(existingItem) {
        existingItem.qty += qty;
    } else {
        STATE.cart.items.push({ product: product, qty: qty });
    }
    
    renderCart();
    if(!cartModal.classList.contains('active')) {
        toggleCart();
    }
}

function updateItemQty(productId, delta) {
    let item = STATE.cart.items.find(i => i.product.id === productId);
    if(item) {
        item.qty += delta;
        if(item.qty <= 0) {
            STATE.cart.items = STATE.cart.items.filter(i => i.product.id !== productId);
        }
    }
    renderCart();
}

function renderCart() {
    let totalQty = 0;
    let totalPrice = 0;
    
    STATE.cart.items.forEach(item => {
        totalQty += item.qty;
        totalPrice += (item.qty * item.product.price);
    });
    
    STATE.cart.total = totalPrice;
    
    cartBadge.textContent = totalQty;
    cartTotalEl.textContent = "Rp " + totalPrice.toLocaleString('id-ID');
    
    cartContainer.innerHTML = '';
    
    if(STATE.cart.items.length === 0) {
        cartContainer.innerHTML = '<div class="empty-state">Keranjang Anda saat ini kosong.</div>';
    } else {
        STATE.cart.items.forEach(item => {
            const html = `
                <div class="cart-item" style="display: flex; flex-direction: column; align-items: center; text-align: center; border-bottom: 1px solid var(--border); padding-bottom: 1.5rem; margin-bottom: 1.5rem;">
                    <div style="flex:1; display: flex; flex-direction: column; align-items: center;">
                        <h4 class="cart-item-title" style="margin-bottom: 0.5rem; font-weight: 600;">${item.product.name}</h4>
                        <div style="color: var(--primary); font-weight: bold; margin-bottom: 1rem; font-size: 1.1rem;">Rp ${item.product.price.toLocaleString('id-ID')}</div>
                        <div style="display:flex; gap:10px; align-items:center;">
                            <button class="qty-btn" onclick="updateItemQty('${item.product.id}', -1)" style="width: 28px; height: 28px; border-radius: 4px; border: 1px solid var(--border); background: var(--surface-light); cursor: pointer;">-</button>
                            <span style="font-weight: 600; width: 24px;">${item.qty}</span>
                            <button class="qty-btn" onclick="updateItemQty('${item.product.id}', 1)" style="width: 28px; height: 28px; border-radius: 4px; border: 1px solid var(--border); background: var(--surface-light); cursor: pointer;">+</button>
                        </div>
                    </div>
                </div>
            `;
            cartContainer.insertAdjacentHTML('beforeend', html);
        });
    }
}

function processCheckout() {
    if(STATE.cart.items.length === 0) return;
    
    if(!STATE.currentUser) {
        alert("Silakan masuk untuk menyelesaikan pesanan Anda.");
        toggleCart();
        toggleAuthModal();
        return;
    }
    
    const orderRecord = {
        id: "ORD-" + Date.now(),
        userId: STATE.currentUser.id || "GUEST",
        items: [...STATE.cart.items],
        total: STATE.cart.total,
        status: "PROCESSING"
    };
    
    DB.orders.push(orderRecord);
    
    alert(`Pesanan Terkonfirmasi!\nID Pesanan: ${orderRecord.id}\nTotal: Rp ${STATE.cart.total.toLocaleString('id-ID')}\n\nTerima kasih telah berbelanja dengan AeroScent.`);
    
    STATE.cart.items = [];
    renderCart();
    toggleCart();
}

/* =========================================================================
   FEATURE MODAL LOGIC
   ========================================================================= */
const featureData = {
    'dual-air': {
        icon: 'wind',
        iconClass: 'icon-blue',
        title: 'Dual-Air Channel',
        desc: 'Advanced 360-degree thermodynamic system that distributes high-velocity warm air evenly throughout the interior of your footwear.',
        benefit: 'Dries wet shoes from the inside out in just 15 minutes without degrading materials.'
    },
    'uv-sterilization': {
        icon: 'shield-check',
        iconClass: 'icon-green',
        title: 'UV Sterilization',
        desc: 'Built-in Ultraviolet-C (UV-C) emitters designed to target sterilization wavelengths that are safe yet lethal to pathogens.',
        benefit: 'Eliminates 99.9% of odor-causing bacteria and fungi at the cellular level.'
    },
    'smart-thermal': {
        icon: 'cpu',
        iconClass: 'icon-purple',
        title: 'Smart Thermal Core',
        desc: 'Equipped with PTC (Positive Temperature Coefficient) logic safety system that constantly monitors and regulates temperature output.',
        benefit: 'Prevents damage or melting of sensitive shoe adhesives due to overheating.'
    }
};

const featureModalOverlay = document.getElementById('feature-modal-overlay');
const featureIcon = document.getElementById('feature-modal-icon');
const featureTitle = document.getElementById('feature-modal-title');
const featureDesc = document.getElementById('feature-modal-desc');
const featureBenefit = document.getElementById('feature-modal-benefit');

function openFeatureModal(featureId) {
    if(!featureModalOverlay || !featureData[featureId]) return;
    
    const data = featureData[featureId];
    
    // Update Content
    if(featureIcon) {
        featureIcon.innerHTML = `<i data-lucide="${data.icon}"></i>`;
    }
    if(featureTitle) featureTitle.textContent = data.title;
    if(featureDesc) featureDesc.textContent = data.desc;
    if(featureBenefit) featureBenefit.textContent = "Manfaat Utama: " + data.benefit;
    
    // Re-render lucide icons inside modal
    if(window.lucide) { lucide.createIcons(); }
    
    featureModalOverlay.classList.add('active');
}

function closeFeatureModal() {
    if(featureModalOverlay) {
        featureModalOverlay.classList.remove('active');
    }
}

// Ensure global functions are attached to window for inline HTML onclick handlers
window.toggleAccordion = toggleAccordion;
window.toggleAuthModal = toggleAuthModal;
window.switchAuthTab = switchAuthTab;
window.handleAuth = handleAuth;
window.logout = logout;
window.toggleCart = toggleCart;
window.addToCart = addToCart;
window.updateItemQty = updateItemQty;
window.processCheckout = processCheckout;
window.openFeatureModal = openFeatureModal;
window.closeFeatureModal = closeFeatureModal;

// Close modals when clicking outside
window.addEventListener('click', function(e) {
    const cartModalEl = document.getElementById('cart-modal');
    const featureModalEl = document.getElementById('feature-modal-overlay');
    
    if (cartModalEl && cartModalEl.classList.contains('active') && e.target === cartModalEl) {
        toggleCart();
    }
    if (featureModalEl && featureModalEl.classList.contains('active') && e.target === featureModalEl) {
        closeFeatureModal();
    }
});

// Init
document.addEventListener('DOMContentLoaded', () => {
    initAuth();
    
    // Optionally open the first accordion by default
    const firstAccordion = document.querySelector('.accordion-header');
    if(firstAccordion) toggleAccordion(firstAccordion);
    
    renderCart();
});
