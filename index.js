// Sample Product Database
const products = [
    { id: 1, name: 'Hammer', category: 'tools', price: 12.99, stock: 50, barcode: '123456789012' },
    { id: 2, name: 'Screwdriver Set', category: 'tools', price: 24.99, stock: 30, barcode: '123456789013' },
    { id: 3, name: 'Wrench Set', category: 'tools', price: 34.99, stock: 25, barcode: '123456789014' },
    { id: 4, name: 'Drill Bit Set', category: 'tools', price: 19.99, stock: 40, barcode: '123456789015' },
    { id: 5, name: 'Measuring Tape', category: 'tools', price: 8.99, stock: 60, barcode: '123456789016' },
    { id: 6, name: '2x4 Lumber (8ft)', category: 'materials', price: 6.99, stock: 100, barcode: '123456789017' },
    { id: 7, name: 'Plywood Sheet (4x8)', category: 'materials', price: 45.99, stock: 35, barcode: '123456789018' },
    { id: 8, name: 'Drywall Sheet', category: 'materials', price: 15.99, stock: 80, barcode: '123456789019' },
    { id: 9, name: 'Nails (1lb)', category: 'fasteners', price: 4.99, stock: 200, barcode: '123456789020' },
    { id: 10, name: 'Screws Assortment', category: 'fasteners', price: 9.99, stock: 150, barcode: '123456789021' },
    { id: 11, name: 'Bolts & Nuts Set', category: 'fasteners', price: 14.99, stock: 70, barcode: '123456789022' },
    { id: 12, name: 'Electrical Wire (50ft)', category: 'electrical', price: 22.99, stock: 45, barcode: '123456789023' },
    { id: 13, name: 'Light Switch', category: 'electrical', price: 3.99, stock: 120, barcode: '123456789024' },
    { id: 14, name: 'Outlet Box', category: 'electrical', price: 2.99, stock: 200, barcode: '123456789025' },
    { id: 15, name: 'LED Bulb', category: 'electrical', price: 7.99, stock: 150, barcode: '123456789026' },
];

let cart = [];
let currentCategory = 'all';

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    displayProducts(products);
    setupEventListeners();
    updateDateTime();
    setInterval(updateDateTime, 1000);

    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('service-worker.js')
            .then(reg => console.log('Service worker registered:', reg.scope))
            .catch(err => console.warn('Service worker failed:', err));
    }
});

function displayProducts(productsToDisplay) {
    const grid = document.getElementById('productsGrid');
    grid.innerHTML = '';

    productsToDisplay.forEach((product, index) => {
        const card = document.createElement('div');
        card.className = 'product-card';
        card.style.animation = `slideUp 0.4s ease ${index * 0.05}s both`;

        const stockStatus = product.stock < 10 ? 'low' : '';
        const icon = getCategoryIcon(product.category);

        card.innerHTML = `
            <div class="product-icon">${icon}</div>
            <div class="product-name">${product.name}</div>
            <div class="product-category">${product.category.charAt(0).toUpperCase() + product.category.slice(1)}</div>
            <div class="product-price">₵${product.price.toFixed(2)}</div>
            <div class="product-stock ${stockStatus}">Stock: ${product.stock}</div>
            <button class="add-btn" onclick="addToCart(${product.id})" ${product.stock === 0 ? 'disabled' : ''}>
                ${product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
            </button>
        `;
        grid.appendChild(card);
    });
}

function getCategoryIcon(category) {
    const icons = {
        'tools': '🔧',
        'materials': '🏗️',
        'fasteners': '⚙️',
        'electrical': '⚡'
    };
    return icons[category] || '📦';
}

function setupEventListeners() {
    // Search functionality
    document.getElementById('searchBox').addEventListener('input', (e) => {
        const search = e.target.value.toLowerCase();
        const filtered = products.filter(p =>
            p.name.toLowerCase().includes(search) &&
            (currentCategory === 'all' || p.category === currentCategory)
        );
        displayProducts(filtered);
    });

    // Category filters
    document.querySelectorAll('.category-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('.category-btn').forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            currentCategory = e.target.dataset.category;

            const search = document.getElementById('searchBox').value.toLowerCase();
            const filtered = products.filter(p =>
                (currentCategory === 'all' || p.category === currentCategory) &&
                p.name.toLowerCase().includes(search)
            );
            displayProducts(filtered);
        });
    });

    // Barcode scanner
    document.getElementById('barcodeBtn').addEventListener('click', openBarcodeScanner);

    // Keyboard shortcuts button
    document.getElementById('shortcutsBtn').addEventListener('click', openShortcutsModal);

    // Checkout
    document.getElementById('checkoutBtn').addEventListener('click', checkout);

    // Clear cart
    document.getElementById('clearCartBtn').addEventListener('click', clearCart);

    // Keyboard shortcuts
    document.addEventListener('keydown', handleKeyboardShortcuts);
}

function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    const cartItem = cart.find(item => item.id === productId);

    if (cartItem) {
        if (cartItem.quantity < product.stock) {
            cartItem.quantity++;
        }
    } else {
        cart.push({ ...product, quantity: 1 });
    }

    updateCart();
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    updateCart();
}

function updateQuantity(productId, delta) {
    const cartItem = cart.find(item => item.id === productId);
    if (cartItem) {
        cartItem.quantity += delta;
        if (cartItem.quantity <= 0) {
            removeFromCart(productId);
        } else if (cartItem.quantity > cartItem.stock) {
            cartItem.quantity = cartItem.stock;
        }
        updateCart();
    }
}

function updateCart() {
    const cartItemsDiv = document.getElementById('cartItems');
    const checkoutBtn = document.getElementById('checkoutBtn');

    if (cart.length === 0) {
        cartItemsDiv.innerHTML = '<div class="cart-empty">Your cart is empty</div>';
        checkoutBtn.disabled = true;
    } else {
        checkoutBtn.disabled = false;
        cartItemsDiv.innerHTML = cart.map((item, index) => `
            <div class="cart-item" style="animation: slideUp 0.3s ease ${index * 0.05}s both;">
                <div class="cart-item-info">
                    <div class="cart-item-name">${item.name}</div>
                    <div class="cart-item-price">₵${(item.price * item.quantity).toFixed(2)}</div>
                </div>
                <div class="cart-item-controls">
                    <div class="qty-control">
                        <button class="qty-btn" onclick="updateQuantity(${item.id}, -1)">−</button>
                        <div class="qty-display">${item.quantity}</div>
                        <button class="qty-btn" onclick="updateQuantity(${item.id}, 1)">+</button>
                    </div>
                    <button class="remove-btn" onclick="removeFromCart(${item.id})">×</button>
                </div>
            </div>
        `).join('');
    }

    updateTotals();
}

function updateTotals() {
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const total = subtotal; // No tax

    document.getElementById('subtotal').textContent = `₵${subtotal.toFixed(2)}`;
    document.getElementById('total').textContent = `₵${total.toFixed(2)}`;
}

function checkout() {
    if (cart.length === 0) return;

    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const total = subtotal; // No tax

    const receipt = `
        <div class="receipt-header">
            ⚒️ HARDWARE STORE
            <br>📦 Receipt
        </div>
        <div class="receipt-items">
            ${cart.map(item => `
                <div class="receipt-item">
                    <span>${item.quantity}x ${item.name}</span>
                    <span>₵${(item.price * item.quantity).toFixed(2)}</span>
                </div>
            `).join('')}
        </div>
        <div class="receipt-totals">
            <div class="receipt-total">
                <span>Subtotal:</span>
                <span>₵${subtotal.toFixed(2)}</span>
            </div>
            <div class="receipt-total" style="font-size: 16px;">
                <span>TOTAL:</span>
                <span>₵${total.toFixed(2)}</span>
            </div>
            <div style="text-align: center; margin-top: 15px; font-size: 12px; color: #999;">
                ${new Date().toLocaleString()}
                <br>✨ Thank you for your purchase!
            </div>
        </div>
    `;

    document.getElementById('receiptContent').innerHTML = receipt;
    document.getElementById('receiptModal').classList.add('active');

    // Reset cart after checkout
    setTimeout(() => {
        cart = [];
        updateCart();
    }, 500);
}

function closeReceipt() {
    document.getElementById('receiptModal').classList.remove('active');
}

function clearCart() {
    if (confirm('Are you sure you want to clear the cart?')) {
        cart = [];
        updateCart();
    }
}

function updateDateTime() {
    const now = new Date();
    document.getElementById('currentDate').textContent = now.toLocaleDateString();
    document.getElementById('currentTime').textContent = now.toLocaleTimeString();
}

// Barcode Scanner Functions
let scannerStream = null;
let scannerInterval = null;

function openBarcodeScanner() {
    document.getElementById('barcodeModal').classList.add('active');
    startCamera();
}

function closeBarcodeScanner() {
    document.getElementById('barcodeModal').classList.remove('active');
    stopCamera();
}

function startCamera() {
    const video = document.getElementById('barcodeVideo');
    const canvas = document.getElementById('barcodeCanvas');
    const ctx = canvas.getContext('2d');

    navigator.mediaDevices.getUserMedia({
        video: {
            facingMode: 'environment', // Use back camera on mobile
            width: { ideal: 640 },
            height: { ideal: 480 }
        }
    })
    .then(stream => {
        scannerStream = stream;
        video.srcObject = stream;
        video.play();

        // Start scanning
        scannerInterval = setInterval(() => {
            if (video.readyState === video.HAVE_ENOUGH_DATA) {
                canvas.width = video.videoWidth;
                canvas.height = video.videoHeight;
                ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

                const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
                const code = jsQR(imageData.data, imageData.width, imageData.height);

                if (code) {
                    processScannedBarcode(code.data);
                }
            }
        }, 500);
    })
    .catch(err => {
        console.error('Camera access denied:', err);
        alert('Camera access is required for barcode scanning. Please allow camera access and try again.');
        closeBarcodeScanner();
    });
}

function stopCamera() {
    if (scannerStream) {
        scannerStream.getTracks().forEach(track => track.stop());
        scannerStream = null;
    }
    if (scannerInterval) {
        clearInterval(scannerInterval);
        scannerInterval = null;
    }
}

function processScannedBarcode(barcodeData) {
    const product = products.find(p => p.barcode === barcodeData);

    if (product) {
        addToCart(product.id);
        showScanSuccess(product.name);

        // Add success animation
        document.querySelector('.scanner-container').classList.add('scan-success');
        setTimeout(() => {
            document.querySelector('.scanner-container').classList.remove('scan-success');
        }, 600);

        // Close scanner after successful scan
        setTimeout(() => {
            closeBarcodeScanner();
        }, 1000);
    } else {
        showScanError('Product not found. Try manual entry.');
    }
}

function showScanSuccess(productName) {
    // Create success notification
    const notification = document.createElement('div');
    notification.className = 'scan-notification success';
    notification.innerHTML = `✅ ${productName} added to cart!`;
    document.body.appendChild(notification);

    setTimeout(() => {
        notification.remove();
    }, 2000);
}

function showScanError(message) {
    const notification = document.createElement('div');
    notification.className = 'scan-notification error';
    notification.innerHTML = `❌ ${message}`;
    document.body.appendChild(notification);

    setTimeout(() => {
        notification.remove();
    }, 3000);
}

function showManualBarcodeEntry() {
    closeBarcodeScanner();
    document.getElementById('manualBarcodeModal').classList.add('active');
    document.getElementById('manualBarcodeInput').focus();
}

function closeManualBarcodeEntry() {
    document.getElementById('manualBarcodeModal').classList.remove('active');
    document.getElementById('manualBarcodeInput').value = '';
}

function processManualBarcode() {
    const barcode = document.getElementById('manualBarcodeInput').value.trim();
    if (barcode) {
        processScannedBarcode(barcode);
        closeManualBarcodeEntry();
    }
}

function openShortcutsModal() {
    document.getElementById('shortcutsModal').classList.add('active');
}

function closeShortcutsModal() {
    document.getElementById('shortcutsModal').classList.remove('active');
}

// Keyboard Shortcuts
function handleKeyboardShortcuts(e) {
    // F1 for shortcuts help
    if (e.key === 'F1') {
        e.preventDefault();
        openShortcutsModal();
        return;
    }

    // F2 for barcode scanner
    if (e.key === 'F2') {
        e.preventDefault();
        openBarcodeScanner();
        return;
    }

    // Ctrl+Enter for checkout
    if (e.ctrlKey && e.key === 'Enter') {
        e.preventDefault();
        if (cart.length > 0) {
            checkout();
        }
        return;
    }

    // Ctrl+C for clear cart
    if (e.ctrlKey && e.key === 'c') {
        e.preventDefault();
        if (cart.length > 0 && confirm('Clear cart? (Ctrl+C)')) {
            clearCart();
        }
        return;
    }

    // Number keys for quick product selection (Alt+1-9)
    const keyNum = parseInt(e.key);
    if (e.key >= '1' && e.key <= '9' && e.altKey) {
        e.preventDefault();
        const productIndex = keyNum - 1;
        if (products[productIndex]) {
            addToCart(products[productIndex].id);
            showScanSuccess(products[productIndex].name);
        }
    }
}

// Add notification styles dynamically
const notificationStyles = `
.scan-notification {
    position: fixed;
    top: 20px;
    right: 20px;
    padding: 15px 20px;
    border-radius: 10px;
    color: white;
    font-weight: 600;
    z-index: 10000;
    animation: slideInRight 0.3s ease;
}

.scan-notification.success {
    background: linear-gradient(135deg, #27ae60 0%, #2ecc71 100%);
    box-shadow: 0 8px 20px rgba(39, 174, 96, 0.3);
}

.scan-notification.error {
    background: linear-gradient(135deg, #e74c3c 0%, #c0392b 100%);
    box-shadow: 0 8px 20px rgba(231, 76, 60, 0.3);
}

@keyframes slideInRight {
    from {
        transform: translateX(100%);
        opacity: 0;
    }
    to {
        transform: translateX(0);
        opacity: 1;
    }
}
`;

const styleSheet = document.createElement('style');
styleSheet.textContent = notificationStyles;
document.head.appendChild(styleSheet);

// All inventory functions removed - use admin dashboard instead