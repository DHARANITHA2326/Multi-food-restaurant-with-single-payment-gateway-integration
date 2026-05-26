// Application Configuration
const CONFIG = {
  API_URL: 'http://localhost:5000/api',
  ITEMS_PER_PAGE: 6,
  DELIVERY_FEE: 50,
  TAX_RATE: 0.05
};

// Application State
class AppState {
  constructor() {
    this.restaurants = [];
    this.filteredRestaurants = [];
    this.cart = JSON.parse(localStorage.getItem('cart')) || [];
    this.currentPage = 1;
    this.currentFilter = 'all';
    this.currentSort = 'name';
    this.searchQuery = '';
    this.isVegOnly = false;
    this.user = JSON.parse(localStorage.getItem('user')) || null;
  }

  saveCart() {
    localStorage.setItem('cart', JSON.stringify(this.cart));
  }

  saveUser() {
    localStorage.setItem('user', JSON.stringify(this.user));
  }

  clearCart() {
    this.cart = [];
    localStorage.removeItem('cart');
  }
}

// Utility Functions
class Utils {
  static formatCurrency(amount) {
    return `₹${amount.toFixed(0)}`;
  }

  static formatTime(minutes) {
    if (minutes < 60) return `${minutes} mins`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  }

  static debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  }

  static showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    
    const container = document.getElementById('toastContainer');
    container.appendChild(toast);
    
    setTimeout(() => {
      toast.remove();
    }, 5000);
  }

  static showLoading(show = true) {
    const spinner = document.getElementById('loadingSpinner');
    spinner.style.display = show ? 'block' : 'none';
  }
}

// API Service
class ApiService {
  static async request(endpoint, options = {}) {
    const url = `${CONFIG.API_URL}${endpoint}`;
    const config = {
      headers: {
        'Content-Type': 'application/json',
      },
      ...options
    };

    if (appState.user?.token) {
      config.headers.Authorization = `Bearer ${appState.user.token}`;
    }

    try {
      const response = await fetch(url, config);
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Something went wrong');
      }
      
      return data;
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  }

  static async getRestaurants(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    return this.request(`/restaurants?${queryString}`);
  }

  static async getRestaurant(id) {
    return this.request(`/restaurants/${id}`);
  }

  static async createOrder(orderData) {
    return this.request('/orders', {
      method: 'POST',
      body: JSON.stringify(orderData)
    });
  }

  static async trackOrder(orderId) {
    return this.request(`/orders/track/${orderId}`);
  }

  static async login(credentials) {
    return this.request('/users/login', {
      method: 'POST',
      body: JSON.stringify(credentials)
    });
  }

  static async register(userData) {
    return this.request('/users/register', {
      method: 'POST',
      body: JSON.stringify(userData)
    });
  }
}

// Restaurant Card Component
class RestaurantCard {
  constructor(restaurant) {
    this.restaurant = restaurant;
  }

  render() {
    const avgRating = this.restaurant.rating?.average || 0;
    const deliveryTime = this.restaurant.deliveryTime || 30;
    const isOpen = this.isRestaurantOpen();
    
    return `
      <div class="restaurant-card" data-id="${this.restaurant._id}">
        <div class="restaurant-image">
          🏪
        </div>
        <div class="restaurant-info">
          <div class="restaurant-header">
            <div>
              <h3 class="restaurant-name">${this.restaurant.name}</h3>
              <p class="restaurant-cuisine">${this.restaurant.cuisine?.join(', ') || 'Various'}</p>
            </div>
            <div class="restaurant-rating">
              <i class="fas fa-star"></i>
              ${avgRating.toFixed(1)}
            </div>
          </div>
          
          <div class="restaurant-meta">
            <span><i class="fas fa-clock"></i> ${deliveryTime} mins</span>
            <span><i class="fas fa-rupee-sign"></i> Min ₹${this.restaurant.minimumOrder || 100}</span>
            <span class="status ${isOpen ? 'open' : 'closed'}">
              ${isOpen ? '🟢 Open' : '🔴 Closed'}
            </span>
          </div>

          <div class="menu-preview">
            <div class="menu-items">
              ${this.renderMenuItems()}
            </div>
          </div>
          
          <button class="btn btn-primary view-menu-btn" onclick="restaurantManager.viewRestaurant('${this.restaurant._id}')">
            View Full Menu
          </button>
        </div>
      </div>
    `;
  }

  renderMenuItems() {
    if (!this.restaurant.items || this.restaurant.items.length === 0) {
      return '<p class="no-items">Menu coming soon...</p>';
    }

    return this.restaurant.items.slice(0, 3).map(item => `
      <div class="menu-item">
        <div class="item-info">
          <h4>${item.name} ${item.isVeg ? '🟢' : '🔴'}</h4>
          <p>${item.description || 'Delicious food item'}</p>
        </div>
        <div class="item-actions">
          <span class="item-price">${Utils.formatCurrency(item.price)}</span>
          <button class="add-btn" onclick="cartManager.addToCart('${this.restaurant._id}', '${item._id}')">
            Add +
          </button>
        </div>
      </div>
    `).join('');
  }

  isRestaurantOpen() {
    // Simplified check - in real app, this would check actual opening hours
    return this.restaurant.isActive !== false;
  }
}

// Cart Manager
class CartManager {
  constructor() {
    this.updateCartDisplay();
  }

  addToCart(restaurantId, itemId, quantity = 1) {
    const restaurant = appState.restaurants.find(r => r._id === restaurantId);
    if (!restaurant) return;

    const item = restaurant.items.find(i => i._id === itemId);
    if (!item) return;

    const existingItem = appState.cart.find(
      cartItem => cartItem.restaurantId === restaurantId && cartItem.itemId === itemId
    );

    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      appState.cart.push({
        restaurant: restaurant.name,
        restaurantId,
        item: item.name,
        itemId,
        price: item.price,
        quantity,
        isVeg: item.isVeg
      });
    }

    appState.saveCart();
    this.updateCartDisplay();
    Utils.showToast(`${item.name} added to cart`, 'success');
  }

  updateQuantity(restaurantId, itemId, newQuantity) {
    const cartItem = appState.cart.find(
      item => item.restaurantId === restaurantId && item.itemId === itemId
    );

    if (cartItem) {
      if (newQuantity <= 0) {
        this.removeFromCart(restaurantId, itemId);
      } else {
        cartItem.quantity = newQuantity;
        appState.saveCart();
        this.updateCartDisplay();
      }
    }
  }

  removeFromCart(restaurantId, itemId) {
    const index = appState.cart.findIndex(
      item => item.restaurantId === restaurantId && item.itemId === itemId
    );

    if (index > -1) {
      const removedItem = appState.cart.splice(index, 1)[0];
      appState.saveCart();
      this.updateCartDisplay();
      Utils.showToast(`${removedItem.item} removed from cart`, 'info');
    }
  }

  clearCart() {
    appState.clearCart();
    this.updateCartDisplay();
    Utils.showToast('Cart cleared', 'info');
  }

  updateCartDisplay() {
    const cartItemsContainer = document.getElementById('cartItems');
    const emptyCart = document.getElementById('emptyCart');
    const cartSummary = document.getElementById('cartSummary');

    if (appState.cart.length === 0) {
      emptyCart.style.display = 'block';
      cartSummary.style.display = 'none';
      cartItemsContainer.innerHTML = '';
      return;
    }

    emptyCart.style.display = 'none';
    cartSummary.style.display = 'block';

    // Render cart items
    cartItemsContainer.innerHTML = appState.cart.map(cartItem => `
      <div class="cart-item">
        <div class="cart-item-info">
          <h4>${cartItem.item} ${cartItem.isVeg ? '🟢' : '🔴'}</h4>
          <p class="cart-item-restaurant">${cartItem.restaurant}</p>
          <p class="cart-item-price">${Utils.formatCurrency(cartItem.price)} × ${cartItem.quantity}</p>
        </div>
        <div class="cart-item-actions">
          <div class="quantity-controls">
            <button class="quantity-btn" onclick="cartManager.updateQuantity('${cartItem.restaurantId}', '${cartItem.itemId}', ${cartItem.quantity - 1})">
              -
            </button>
            <span>${cartItem.quantity}</span>
            <button class="quantity-btn" onclick="cartManager.updateQuantity('${cartItem.restaurantId}', '${cartItem.itemId}', ${cartItem.quantity + 1})">
              +
            </button>
          </div>
          <button class="remove-btn" onclick="cartManager.removeFromCart('${cartItem.restaurantId}', '${cartItem.itemId}')">
            <i class="fas fa-trash"></i>
          </button>
        </div>
      </div>
    `).join('');

    // Calculate totals
    const subtotal = appState.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const deliveryFee = CONFIG.DELIVERY_FEE;
    const tax = Math.round(subtotal * CONFIG.TAX_RATE);
    const total = subtotal + deliveryFee + tax;

    // Update summary
    document.getElementById('subtotal').textContent = Utils.formatCurrency(subtotal);
    document.getElementById('deliveryFee').textContent = Utils.formatCurrency(deliveryFee);
    document.getElementById('tax').textContent = Utils.formatCurrency(tax);
    document.getElementById('total').textContent = Utils.formatCurrency(total);
  }

  getCartSummary() {
    const subtotal = appState.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const deliveryFee = CONFIG.DELIVERY_FEE;
    const tax = Math.round(subtotal * CONFIG.TAX_RATE);
    const total = subtotal + deliveryFee + tax;

    return { subtotal, deliveryFee, tax, total };
  }
}

// Restaurant Manager
class RestaurantManager {
  async loadRestaurants() {
    try {
      Utils.showLoading(true);
      
      const params = {
        page: appState.currentPage,
        limit: CONFIG.ITEMS_PER_PAGE,
        sortBy: appState.currentSort
      };

      if (appState.currentFilter !== 'all') {
        if (appState.currentFilter === 'veg') {
          params.isVeg = true;
        } else {
          params.cuisine = appState.currentFilter;
        }
      }

      if (appState.searchQuery) {
        params.search = appState.searchQuery;
      }

      if (appState.isVegOnly) {
        params.isVeg = true;
      }

      const response = await ApiService.getRestaurants(params);
      appState.restaurants = response.data;
      
      this.renderRestaurants();
      this.renderPagination(response.pagination);
      
    } catch (error) {
      Utils.showToast('Failed to load restaurants', 'error');
      console.error('Error loading restaurants:', error);
    } finally {
      Utils.showLoading(false);
    }
  }

  renderRestaurants() {
    const container = document.getElementById('restaurants');
    
    if (appState.restaurants.length === 0) {
      container.innerHTML = `
        <div class="no-results">
          <i class="fas fa-search"></i>
          <h3>No restaurants found</h3>
          <p>Try adjusting your filters or search criteria</p>
        </div>
      `;
      return;
    }

    container.innerHTML = appState.restaurants
      .map(restaurant => new RestaurantCard(restaurant).render())
      .join('');
  }

  renderPagination(pagination) {
    const container = document.getElementById('pagination');
    
    if (pagination.totalPages <= 1) {
      container.innerHTML = '';
      return;
    }

    let paginationHTML = '';
    
    // Previous button
    if (pagination.hasPrev) {
      paginationHTML += `
        <button onclick="restaurantManager.changePage(${pagination.currentPage - 1})">
          <i class="fas fa-chevron-left"></i> Previous
        </button>
      `;
    }

    // Page numbers
    const startPage = Math.max(1, pagination.currentPage - 2);
    const endPage = Math.min(pagination.totalPages, pagination.currentPage + 2);

    for (let i = startPage; i <= endPage; i++) {
      paginationHTML += `
        <button class="${i === pagination.currentPage ? 'active' : ''}" 
                onclick="restaurantManager.changePage(${i})">
          ${i}
        </button>
      `;
    }

    // Next button
    if (pagination.hasNext) {
      paginationHTML += `
        <button onclick="restaurantManager.changePage(${pagination.currentPage + 1})">
          Next <i class="fas fa-chevron-right"></i>
        </button>
      `;
    }

    container.innerHTML = paginationHTML;
  }

  changePage(page) {
    appState.currentPage = page;
    this.loadRestaurants();
  }

  filterRestaurants(filter) {
    appState.currentFilter = filter;
    appState.currentPage = 1;
    this.loadRestaurants();
    
    // Update filter tabs
    document.querySelectorAll('.filter-tab').forEach(tab => {
      tab.classList.remove('active');
    });
    document.querySelector(`[data-filter="${filter}"]`).classList.add('active');
  }

  sortRestaurants(sortBy) {
    appState.currentSort = sortBy;
    appState.currentPage = 1;
    this.loadRestaurants();
  }

  searchRestaurants(query) {
    appState.searchQuery = query.trim();
    appState.currentPage = 1;
    this.loadRestaurants();
  }

  toggleVegOnly(isVegOnly) {
    appState.isVegOnly = isVegOnly;
    appState.currentPage = 1;
    this.loadRestaurants();
  }

  async viewRestaurant(restaurantId) {
    try {
      const response = await ApiService.getRestaurant(restaurantId);
      const restaurant = response.data;
      
      this.showRestaurantModal(restaurant);
    } catch (error) {
      Utils.showToast('Failed to load restaurant details', 'error');
    }
  }

  showRestaurantModal(restaurant) {
    const modal = document.getElementById('restaurantModal');
    const nameElement = document.getElementById('restaurantName');
    const detailsElement = document.getElementById('restaurantDetails');

    nameElement.textContent = restaurant.name;
    
    detailsElement.innerHTML = `
      <div class="restaurant-detail-header">
        <div class="restaurant-detail-image">🏪</div>
        <div class="restaurant-detail-info">
          <p class="cuisine">${restaurant.cuisine?.join(', ') || 'Various'}</p>
          <p class="rating">
            <i class="fas fa-star"></i> 
            ${restaurant.rating?.average?.toFixed(1) || 'New'} 
            (${restaurant.rating?.count || 0} reviews)
          </p>
          <p class="delivery-info">
            <i class="fas fa-clock"></i> ${restaurant.deliveryTime || 30} mins • 
            <i class="fas fa-rupee-sign"></i> ₹${restaurant.deliveryFee || 50} delivery fee
          </p>
        </div>
      </div>
      
      <div class="restaurant-menu">
        <h3>Menu</h3>
        <div class="menu-categories">
          ${this.renderRestaurantMenu(restaurant)}
        </div>
      </div>
    `;

    modal.style.display = 'block';
  }

  renderRestaurantMenu(restaurant) {
    if (!restaurant.items || restaurant.items.length === 0) {
      return '<p>Menu coming soon...</p>';
    }

    // Group items by category
    const categories = restaurant.items.reduce((acc, item) => {
      const category = item.category || 'other';
      if (!acc[category]) acc[category] = [];
      acc[category].push(item);
      return acc;
    }, {});

    return Object.entries(categories).map(([category, items]) => `
      <div class="menu-category">
        <h4>${category.replace('-', ' ').toUpperCase()}</h4>
        <div class="category-items">
          ${items.map(item => `
            <div class="menu-item-detailed">
              <div class="item-info">
                <h5>${item.name} ${item.isVeg ? '🟢' : '🔴'}</h5>
                <p class="item-description">${item.description || 'Delicious food item'}</p>
                <div class="item-meta">
                  <span class="prep-time"><i class="fas fa-clock"></i> ${item.preparationTime || 20} mins</span>
                  ${item.spiceLevel ? `<span class="spice-level">🌶️ ${item.spiceLevel}</span>` : ''}
                </div>
              </div>
              <div class="item-actions">
                <span class="item-price">${Utils.formatCurrency(item.price)}</span>
                <button class="add-btn" onclick="cartManager.addToCart('${restaurant._id}', '${item._id}')">
                  Add to Cart +
                </button>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `).join('');
  }
}

// Checkout Manager
class CheckoutManager {
  showCheckoutModal() {
    if (appState.cart.length === 0) {
      Utils.showToast('Your cart is empty', 'warning');
      return;
    }

    const modal = document.getElementById('checkoutModal');
    this.populateCheckoutSummary();
    modal.style.display = 'block';
  }

  populateCheckoutSummary() {
    const container = document.getElementById('checkoutCartItems');
    const totalElement = document.getElementById('checkoutTotal');

    container.innerHTML = appState.cart.map(item => `
      <div class="checkout-item">
        <span>${item.item} × ${item.quantity}</span>
        <span>${Utils.formatCurrency(item.price * item.quantity)}</span>
      </div>
    `).join('');

    const { total } = cartManager.getCartSummary();
    totalElement.textContent = Utils.formatCurrency(total);
  }

  async processOrder(formData) {
    try {
      Utils.showLoading(true);

      const orderData = {
        customer: {
          name: formData.get('name'),
          phone: formData.get('phone'),
          email: formData.get('email') || undefined
        },
        deliveryAddress: {
          street: formData.get('street'),
          city: formData.get('city'),
          state: formData.get('state'),
          zipCode: formData.get('zipCode'),
          deliveryInstructions: formData.get('deliveryInstructions') || undefined
        },
        items: appState.cart.map(item => ({
          restaurantId: item.restaurantId,
          itemId: item.itemId,
          quantity: item.quantity
        })),
        paymentMethod: formData.get('paymentMethod') || 'cash',
        orderNotes: formData.get('orderNotes') || undefined
      };

      const response = await ApiService.createOrder(orderData);
      
      this.showOrderConfirmation(response.data);
      cartManager.clearCart();
      
      // Close checkout modal
      document.getElementById('checkoutModal').style.display = 'none';
      
    } catch (error) {
      Utils.showToast(error.message || 'Failed to place order', 'error');
    } finally {
      Utils.showLoading(false);
    }
  }

  showOrderConfirmation(orderData) {
    const modal = document.getElementById('orderConfirmationModal');
    
    document.getElementById('confirmedOrderId').textContent = orderData.orderId;
    
    if (orderData.estimatedDeliveryTime) {
      const deliveryTime = new Date(orderData.estimatedDeliveryTime);
      document.getElementById('estimatedTime').textContent = deliveryTime.toLocaleTimeString();
    } else {
      document.getElementById('estimatedTime').textContent = '30-45 minutes';
    }

    modal.style.display = 'block';
  }
}

// Initialize Application
const appState = new AppState();
const cartManager = new CartManager();
const restaurantManager = new RestaurantManager();
const checkoutManager = new CheckoutManager();

// Event Listeners
document.addEventListener('DOMContentLoaded', () => {
  // Load initial data
  restaurantManager.loadRestaurants();

  // Search functionality
  const searchInput = document.getElementById('searchInput');
  const debouncedSearch = Utils.debounce((query) => {
    restaurantManager.searchRestaurants(query);
  }, 500);

  searchInput.addEventListener('input', (e) => {
    debouncedSearch(e.target.value);
  });

  // Filter tabs
  document.querySelectorAll('.filter-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      restaurantManager.filterRestaurants(tab.dataset.filter);
    });
  });

  // Sort dropdown
  document.getElementById('sortBy').addEventListener('change', (e) => {
    restaurantManager.sortRestaurants(e.target.value);
  });

  // Veg only toggle
  document.getElementById('vegOnly').addEventListener('change', (e) => {
    restaurantManager.toggleVegOnly(e.target.checked);
  });

  // Cart actions
  document.getElementById('clearCart').addEventListener('click', () => {
    if (confirm('Are you sure you want to clear your cart?')) {
      cartManager.clearCart();
    }
  });

  document.getElementById('checkoutBtn').addEventListener('click', () => {
    checkoutManager.showCheckoutModal();
  });

  // Checkout form
  document.getElementById('checkoutForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    await checkoutManager.processOrder(formData);
  });

  // Modal close buttons
  document.querySelectorAll('.modal .close').forEach(closeBtn => {
    closeBtn.addEventListener('click', (e) => {
      e.target.closest('.modal').style.display = 'none';
    });
  });

  // Close modals when clicking outside
  window.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal')) {
      e.target.style.display = 'none';
    }
  });

  // Order confirmation actions
  document.getElementById('continueShoppingBtn').addEventListener('click', () => {
    document.getElementById('orderConfirmationModal').style.display = 'none';
  });

  document.getElementById('cancelCheckout').addEventListener('click', () => {
    document.getElementById('checkoutModal').style.display = 'none';
  });
});
