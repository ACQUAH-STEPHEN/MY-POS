// Session Management
class AdminSession {
    constructor() {
        this.checkSession();
        this.setupEventListeners();
        this.updateDateTime();
        this.loadInventoryData();
    }

    checkSession() {
        const token = sessionStorage.getItem('adminToken');
        const username = sessionStorage.getItem('adminUsername');

        if (!token || !username) {
            window.location.href = 'admin-login.html';
            return;
        }

        document.getElementById('adminUsername').textContent = username;
        document.getElementById('displayUsername').textContent = username;
        document.getElementById('userAvatar').textContent = username.charAt(0).toUpperCase();
    }

    setupEventListeners() {
        // Navigation
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                if (e.target.closest('form')) return;

                const section = e.currentTarget.getAttribute('data-section');
                this.switchSection(section);

                document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
                e.currentTarget.classList.add('active');
            });
        });

        // Logout
        document.getElementById('logoutBtn').addEventListener('click', () => {
            if (confirm('Are you sure you want to logout?')) {
                sessionStorage.removeItem('adminToken');
                sessionStorage.removeItem('adminUsername');
                window.location.href = 'admin-login.html';
            }
        });

        // Product Form
        document.getElementById('productForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addProduct();
        });
    }

    switchSection(sectionId) {
        document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
        document.getElementById(sectionId).classList.add('active');
    }

    updateDateTime() {
        const updateTime = () => {
            const now = new Date();
            const dateStr = now.toLocaleDateString('en-US', {
                weekday: 'short',
                month: 'short',
                day: 'numeric',
                year: 'numeric'
            });
            const timeStr = now.toLocaleTimeString('en-US', {
                hour: '2-digit',
                minute: '2-digit'
            });

            document.getElementById('currentDate').textContent = dateStr;
            document.getElementById('currentTime').textContent = timeStr;
        };

        updateTime();
        setInterval(updateTime, 1000);
    }

    addProduct() {
        const product = {
            name: document.getElementById('productName').value,
            sku: document.getElementById('productSKU').value,
            category: document.getElementById('productCategory').value,
            price: parseFloat(document.getElementById('productPrice').value),
            stock: parseInt(document.getElementById('productStock').value),
            reorder: parseInt(document.getElementById('productReorder').value),
            description: document.getElementById('productDescription').value,
            id: Date.now()
        };

        let products = JSON.parse(localStorage.getItem('products')) || [];
        products.push(product);
        localStorage.setItem('products', JSON.stringify(products));

        this.showAlert('productAlert', `✓ Product "${product.name}" added successfully!`, 'success');
        document.getElementById('productForm').reset();
        this.loadInventoryData();

        setTimeout(() => {
            this.switchSection('inventory');
            document.querySelector('[data-section="inventory"]').click();
        }, 1500);
    }

    loadInventoryData() {
        const products = JSON.parse(localStorage.getItem('products')) || [];
        const tbody = document.getElementById('inventoryTable');

        if (products.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; padding: 40px; color: #999;">No products added yet.</td></tr>';
            document.getElementById('totalProducts').textContent = '0';
            return;
        }

        let lowStock = 0;
        tbody.innerHTML = products.map(product => {
            const isLowStock = product.stock <= product.reorder;
            if (isLowStock) lowStock++;

            return `
                <tr>
                    <td>${product.name}</td>
                    <td>${product.sku}</td>
                    <td>${product.category}</td>
                    <td>₵${product.price.toFixed(2)}</td>
                    <td>${product.stock}</td>
                    <td><span style="color: ${isLowStock ? '#e74c3c' : '#27ae60'}; font-weight: 600;">${isLowStock ? '⚠️ Low Stock' : '✓ In Stock'}</span></td>
                    <td>
                        <div class="action-buttons">
                            <button class="btn-small btn-edit" onclick="editProduct(${product.id})">Edit</button>
                            <button class="btn-small btn-delete" onclick="deleteProduct(${product.id})">Delete</button>
                        </div>
                    </td>
                </tr>
            `;
        }).join('');

        document.getElementById('totalProducts').textContent = products.length;
        document.getElementById('lowStockItems').textContent = lowStock;
    }

    showAlert(elementId, message, type) {
        const alert = document.getElementById(elementId);
        alert.textContent = message;
        alert.className = `alert show alert-${type}`;
        setTimeout(() => alert.classList.remove('show'), 3000);
    }
}

// Global functions
function deleteProduct(id) {
    if (confirm('Are you sure you want to delete this product?')) {
        let products = JSON.parse(localStorage.getItem('products')) || [];
        products = products.filter(p => p.id !== id);
        localStorage.setItem('products', JSON.stringify(products));
        session.loadInventoryData();
    }
}

function editProduct(id) {
    const products = JSON.parse(localStorage.getItem('products')) || [];
    const product = products.find(p => p.id === id);

    if (product) {
        document.getElementById('productName').value = product.name;
        document.getElementById('productSKU').value = product.sku;
        document.getElementById('productCategory').value = product.category;
        document.getElementById('productPrice').value = product.price;
        document.getElementById('productStock').value = product.stock;
        document.getElementById('productReorder').value = product.reorder;
        document.getElementById('productDescription').value = product.description;

        session.switchSection('add-product');
        document.querySelector('[data-section="add-product"]').click();
    }
}

// Initialize
let session;
window.addEventListener('load', () => {
    session = new AdminSession();
});

// Prevent back button after logout
window.addEventListener('popstate', () => {
    const token = sessionStorage.getItem('adminToken');
    if (!token) {
        window.location.href = 'admin-login.html';
    }
});