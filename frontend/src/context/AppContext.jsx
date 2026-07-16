import React, { createContext, useState, useEffect, useContext } from 'react';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  // Theme State (Dark / Light Mode)
  const [darkMode, setDarkMode] = useState(() => {
    const savedTheme = localStorage.getItem('theme');
    return savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches);
  });

  // Cart State
  const [cartItems, setCartItems] = useState(() => {
    const savedCart = localStorage.getItem('cart');
    return savedCart ? JSON.parse(savedCart) : [];
  });

  // Wishlist State
  const [wishlist, setWishlist] = useState(() => {
    const savedWishlist = localStorage.getItem('wishlist');
    return savedWishlist ? JSON.parse(savedWishlist) : [];
  });

  // Coupon / Discount State
  const [couponCode, setCouponCode] = useState('');
  const [discountPercent, setDiscountPercent] = useState(0);

  // Toast Notifications State
  const [toasts, setToasts] = useState([]);

  // Theme Sync
  useEffect(() => {
    const root = window.document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [darkMode]);

  // Cart Local Storage Persistence
  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cartItems));
  }, [cartItems]);

  // Wishlist Local Storage Persistence
  useEffect(() => {
    localStorage.setItem('wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  // Toast Trigger Helper
  const addToast = (message, type = 'info', duration = 3000) => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);

    setTimeout(() => {
      removeToast(id);
    }, duration);
  };

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  };

  // Cart Management
  const addToCart = (product, quantity = 1, weight = '100g') => {
    setCartItems((prevItems) => {
      const existingItemIndex = prevItems.findIndex(
        (item) => item.product === product._id && item.weight === weight
      );

      let newItems;
      if (existingItemIndex > -1) {
        newItems = [...prevItems];
        newItems[existingItemIndex].qty = Math.min(product.stock, newItems[existingItemIndex].qty + quantity);
        addToast(`Updated quantity of ${product.name} in cart!`, 'info');
      } else {
        newItems = [
          ...prevItems,
          {
            product: product._id,
            name: product.name,
            image: product.image,
            price: product.price,
            qty: quantity,
            weight: weight,
            stock: product.stock,
          },
        ];
        addToast(`Added ${product.name} (${weight}) to cart!`, 'success');
      }
      return newItems;
    });
  };

  const updateCartQty = (productId, qty, weight) => {
    setCartItems((prevItems) =>
      prevItems.map((item) =>
        item.product === productId && item.weight === weight
          ? { ...item, qty: Math.max(1, Math.min(item.stock, qty)) }
          : item
      )
    );
  };

  const removeFromCart = (productId, weight) => {
    setCartItems((prevItems) => {
      const removedItem = prevItems.find(item => item.product === productId && item.weight === weight);
      if (removedItem) {
        addToast(`Removed ${removedItem.name} from cart.`, 'info');
      }
      return prevItems.filter((item) => !(item.product === productId && item.weight === weight));
    });
  };

  const clearCart = () => {
    setCartItems([]);
  };

  // Wishlist Management
  const toggleWishlist = (product) => {
    setWishlist((prevWishlist) => {
      const isExist = prevWishlist.some((item) => item._id === product._id);
      if (isExist) {
        addToast(`Removed ${product.name} from wishlist.`, 'info');
        return prevWishlist.filter((item) => item._id !== product._id);
      } else {
        addToast(`Added ${product.name} to wishlist!`, 'success');
        return [...prevWishlist, product];
      }
    });
  };

  const isProductInWishlist = (productId) => {
    return wishlist.some((item) => item._id === productId);
  };

  // Coupon Logic
  const applyCoupon = (code) => {
    if (code.toUpperCase() === 'CHOCO10') {
      setCouponCode('CHOCO10');
      setDiscountPercent(10);
      addToast('Coupon "CHOCO10" applied! 10% discount added.', 'success');
      return true;
    } else {
      addToast('Invalid coupon code.', 'error');
      return false;
    }
  };

  const removeCoupon = () => {
    setCouponCode('');
    setDiscountPercent(0);
    addToast('Coupon code removed.', 'info');
  };

  // Calculations
  const getSubtotal = () => {
    return cartItems.reduce((acc, item) => acc + item.price * item.qty, 0);
  };

  const getDiscountAmount = () => {
    return (getSubtotal() * discountPercent) / 100;
  };

  const getDeliveryCharge = () => {
    const subtotal = getSubtotal();
    if (subtotal === 0) return 0;
    return subtotal > 50 ? 0 : 5.0; // Free delivery over $50
  };

  const getTotal = () => {
    return Math.max(0, getSubtotal() - getDiscountAmount() + getDeliveryCharge());
  };

  return (
    <AppContext.Provider
      value={{
        darkMode,
        setDarkMode,
        cartItems,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        wishlist,
        toggleWishlist,
        isProductInWishlist,
        couponCode,
        discountPercent,
        applyCoupon,
        removeCoupon,
        toasts,
        addToast,
        removeToast,
        getSubtotal,
        getDiscountAmount,
        getDeliveryCharge,
        getTotal,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
