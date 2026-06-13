import React, { useState, useMemo, useEffect, useRef } from 'react';
import { initializeApp } from 'firebase/app';
import { getAuth, signInWithCustomToken, signInAnonymously, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, collection, doc, setDoc, getDoc, updateDoc, deleteDoc, onSnapshot } from 'firebase/firestore';

// --- CUSTOM SVG ICONS FOR ABSOLUTE RELIABILITY ---
const Icons = {
  ShoppingBag: () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
    </svg>
  ),
  Package: () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
    </svg>
  ),
  BarChart: () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
    </svg>
  ),
  Settings: () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  ),
  Search: () => (
    <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
    </svg>
  ),
  Plus: () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
    </svg>
  ),
  Minus: () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 12H4" />
    </svg>
  ),
  Trash: () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
    </svg>
  ),
  AlertTriangle: () => (
    <svg className="w-4 h-4 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
    </svg>
  ),
  Printer: () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
    </svg>
  ),
  CheckCircle: () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  ),
  MapPin: () => (
    <svg className="w-4 h-4 mr-1 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  ),
  Phone: () => (
    <svg className="w-4 h-4 mr-1 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.94.725l.548 2.2a1 1 0 01-.321.988l-1.305.98a10.582 10.582 0 004.872 4.872l.98-1.305a1 1 0 01.988-.321l2.2.548a1 1 0 01.725.94V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
    </svg>
  ),
  Cloud: () => (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" />
    </svg>
  )
};

// --- IMAGES BY CATEGORY (FROM UNSPLASH) ---
const CATEGORY_IMAGES = {
  "Textiles": "https://images.unsplash.com/photo-1584184924103-e310d9dc85fc?auto=format&fit=crop&q=80&w=400",
  "Men's Wear": "https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&q=80&w=400",
  "Ladies' Wear": "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&q=80&w=400",
  "Kids' Wear": "https://images.unsplash.com/photo-1519457431-44ccd64a579b?auto=format&fit=crop&q=80&w=400"
};

// --- INITIAL INVENTORY SEED DATA ---
const INITIAL_PRODUCTS = [
  { id: "JK-1001", name: "Premium Banarasi Silk Saree", category: "Textiles", costPrice: 2800, sellingPrice: 4500, stock: 12 },
  { id: "JK-1002", name: "Pure Linen Mens Formal Shirt", category: "Men's Wear", costPrice: 650, sellingPrice: 1200, stock: 25 },
  { id: "JK-1003", name: "Designer Anarkali Salwar Suit", category: "Ladies' Wear", costPrice: 1100, sellingPrice: 1950, stock: 4 },
  { id: "JK-1004", name: "Cotton Kurta Pajama for Kids", category: "Kids' Wear", costPrice: 350, sellingPrice: 680, stock: 18 },
  { id: "JK-1005", name: "Casual Stretch Denim Jeans", category: "Men's Wear", costPrice: 800, sellingPrice: 1500, stock: 15 },
  { id: "JK-1006", name: "Pure Cotton Dhoti & Angavastram Set", category: "Textiles", costPrice: 450, sellingPrice: 850, stock: 30 },
  { id: "JK-1007", name: "Floral Summer Dress for Girls", category: "Kids' Wear", costPrice: 280, sellingPrice: 550, stock: 3 },
  { id: "JK-1008", name: "Embroidered Chanderi Dupatta", category: "Ladies' Wear", costPrice: 300, sellingPrice: 650, stock: 22 }
];

// --- INITIAL SALES SEED DATA ---
const INITIAL_SALES = [
  {
    id: "INV-5001",
    dateTime: new Date(new Date().setHours(10, 15)).toISOString(),
    customerName: "Ramesh Kumar",
    customerPhone: "9876543210",
    items: [
      { id: "JK-1002", name: "Pure Linen Mens Formal Shirt", price: 1200, quantity: 2 },
      { id: "JK-1005", name: "Casual Stretch Denim Jeans", price: 1500, quantity: 1 }
    ],
    subtotal: 3900,
    discountPercent: 10,
    total: 3510,
    paymentMethod: "Cash"
  },
  {
    id: "INV-5002",
    dateTime: new Date(new Date().setHours(12, 45)).toISOString(),
    customerName: "Priya Sundar",
    customerPhone: "9988776655",
    items: [
      { id: "JK-1001", name: "Premium Banarasi Silk Saree", price: 4500, quantity: 1 }
    ],
    subtotal: 4500,
    discountPercent: 5,
    total: 4275,
    paymentMethod: "UPI"
  }
];

// --- SECURE FIRESTORE PERSISTENCE CONFIGURATION ---
const appId = typeof __app_id !== 'undefined' ? __app_id : 'jk-textile-pos';
const hasFirebaseConfig = typeof __firebase_config !== 'undefined';

let app, auth, db;
if (hasFirebaseConfig) {
  try {
    const firebaseConfig = JSON.parse(__firebase_config);
    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);
  } catch (e) {
    console.error("Firebase Initialization Failure:", e);
  }
}

export default function App() {
  // --- STATE VARIABLES ---
  const [activeTab, setActiveTab] = useState('pos');
  const [products, setProducts] = useState(INITIAL_PRODUCTS);
  const [sales, setSales] = useState(INITIAL_SALES);
  
  // Settings & Shop Profile
  const [shopName, setShopName] = useState("JK textile and readymades");
  const [shopAddress, setShopAddress] = useState("bajar street, kalasapakkam, thiruvanamalai");
  const [shopPhones, setShopPhones] = useState("999478629, 9994012589");
  const [upiId, setUpiId] = useState("999478629@okaxis");
  const [customQrCode, setCustomQrCode] = useState(null);

  // Authentication status
  const [user, setUser] = useState(null);
  const [syncStatus, setSyncStatus] = useState('Offline Mode');

  // POS Interaction States
  const [cart, setCart] = useState([]);
  const [discountPercent, setDiscountPercent] = useState(0);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [posSearch, setPosSearch] = useState('');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState('All');

  // Inventory CRUD Form state
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [inventorySearch, setInventorySearch] = useState('');
  const [inventoryCategoryFilter, setInventoryCategoryFilter] = useState('All');

  // Filter and printable receipt states
  const [dashboardFilter, setDashboardFilter] = useState('Today');
  const [currentReceipt, setCurrentReceipt] = useState(null);
  const [toasts, setToasts] = useState([]);

  // --- INTERACTIVE TOAST POPUP TRIGGER ---
  const triggerToast = (message, type = 'success') => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  // --- FIREBASE SECURITY AUTH (RULE 3) ---
  useEffect(() => {
    if (!hasFirebaseConfig || !auth) {
      setSyncStatus('Local Memory');
      return;
    }

    const initAuth = async () => {
      try {
        setSyncStatus('Connecting...');
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
        setSyncStatus('Connected');
      } catch (err) {
        console.error("Firebase Auth Exception:", err);
        setSyncStatus('Sync Interrupted');
        triggerToast('Could not link secure profile. Running locally.', 'error');
      }
    };

    initAuth();
    const unsubscribe = onAuthStateChanged(auth, setUser);
    return () => unsubscribe();
  }, []);

  // --- PERSISTENCE REAL-TIME SYNCHRONIZATIONS (RULE 1, 2 & 3) ---

  // 1. Sync Products (Inventory)
  useEffect(() => {
    if (!user || !db) return;

    setSyncStatus('Syncing Stock...');
    const productsColRef = collection(db, 'artifacts', appId, 'users', user.uid, 'products');

    const unsubscribe = onSnapshot(productsColRef, (snapshot) => {
      if (snapshot.empty) {
        // Pre-seed clean items database
        INITIAL_PRODUCTS.forEach(async (p) => {
          await setDoc(doc(db, 'artifacts', appId, 'users', user.uid, 'products', p.id), p);
        });
      } else {
        const fetchedProducts = [];
        snapshot.forEach((doc) => {
          fetchedProducts.push(doc.data());
        });
        fetchedProducts.sort((a, b) => a.id.localeCompare(b.id));
        setProducts(fetchedProducts);
        setSyncStatus('Cloud Synced');
      }
    }, (error) => {
      console.error("Firestore loading products failure:", error);
      triggerToast('Could not load inventory items from cloud database.', 'error');
    });

    return () => unsubscribe();
  }, [user]);

  // 2. Sync Sales Ledger
  useEffect(() => {
    if (!user || !db) return;

    setSyncStatus('Syncing Ledger...');
    const salesColRef = collection(db, 'artifacts', appId, 'users', user.uid, 'sales');

    const unsubscribe = onSnapshot(salesColRef, (snapshot) => {
      if (snapshot.empty) {
        // Seed initial history
        INITIAL_SALES.forEach(async (s) => {
          await setDoc(doc(db, 'artifacts', appId, 'users', user.uid, 'sales', s.id), s);
        });
      } else {
        const fetchedSales = [];
        snapshot.forEach((doc) => {
          fetchedSales.push(doc.data());
        });
        fetchedSales.sort((a, b) => new Date(b.dateTime) - new Date(a.dateTime));
        setSales(fetchedSales);
        setSyncStatus('Cloud Synced');
      }
    }, (error) => {
      console.error("Firestore loading sales ledger failure:", error);
      triggerToast('Could not retrieve transactional history.', 'error');
    });

    return () => unsubscribe();
  }, [user]);

  // 3. Sync Store configuration profile
  useEffect(() => {
    if (!user || !db) return;

    setSyncStatus('Syncing Profile...');
    const settingsDocRef = doc(db, 'artifacts', appId, 'users', user.uid, 'settings', 'store');

    const unsubscribe = onSnapshot(settingsDocRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        if (data.shopName) setShopName(data.shopName);
        if (data.shopAddress) setShopAddress(data.shopAddress);
        if (data.shopPhones) setShopPhones(data.shopPhones);
        if (data.upiId) setUpiId(data.upiId);
        if (data.customQrCode !== undefined) setCustomQrCode(data.customQrCode);
        setSyncStatus('Cloud Synced');
      } else {
        // Create settings template profile document
        setDoc(settingsDocRef, {
          shopName: "JK textile and readymades",
          shopAddress: "bajar street, kalasapakkam, thiruvanamalai",
          shopPhones: "999478629, 9994012589",
          upiId: "999478629@okaxis",
          customQrCode: null
        });
      }
    }, (error) => {
      console.error("Firestore settings sync error:", error);
    });

    return () => unsubscribe();
  }, [user]);


  // --- INVENTORY LOGIC (CRUD WITH FIRESTORE PERSISTENCE) ---
  const handleSaveProduct = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const name = formData.get('name').trim();
    const category = formData.get('category');
    const costPrice = parseFloat(formData.get('costPrice'));
    const sellingPrice = parseFloat(formData.get('sellingPrice'));
    const stock = parseInt(formData.get('stock'));

    if (!name || isNaN(costPrice) || isNaN(sellingPrice) || isNaN(stock)) {
      triggerToast('Please fill out all required fields correctly', 'error');
      return;
    }

    if (!user || !db) {
      // Local demo operations
      if (editingProduct) {
        setProducts(prev => prev.map(p => p.id === editingProduct.id ? { ...p, name, category, costPrice, sellingPrice, stock } : p));
        triggerToast(`Updated "${name}" locally.`);
      } else {
        const nextId = `JK-${Math.floor(1000 + Math.random() * 9000)}`;
        setProducts(prev => [{ id: nextId, name, category, costPrice, sellingPrice, stock }, ...prev]);
        triggerToast(`Added "${name}" locally.`);
      }
      setIsProductModalOpen(false);
      setEditingProduct(null);
      return;
    }

    try {
      if (editingProduct) {
        const updatedProd = {
          id: editingProduct.id,
          name,
          category,
          costPrice,
          sellingPrice,
          stock
        };
        await setDoc(doc(db, 'artifacts', appId, 'users', user.uid, 'products', editingProduct.id), updatedProd);
        triggerToast(`Product "${name}" updated in database.`);
      } else {
        const nextIdNum = Math.max(...products.map(p => parseInt(p.id.split('-')[1]) || 1000)) + 1;
        const nextId = `JK-${nextIdNum}`;
        const newProduct = {
          id: nextId,
          name,
          category,
          costPrice,
          sellingPrice,
          stock
        };
        await setDoc(doc(db, 'artifacts', appId, 'users', user.uid, 'products', nextId), newProduct);
        triggerToast(`Registered new product "${name}" under cloud database.`);
      }
      setIsProductModalOpen(false);
      setEditingProduct(null);
    } catch (err) {
      console.error(err);
      triggerToast('Could not save product change to database.', 'error');
    }
  };

  const handleDeleteProduct = async (productId, name) => {
    if (!user || !db) {
      setProducts(prev => prev.filter(p => p.id !== productId));
      setCart(prev => prev.filter(item => item.product.id !== productId));
      triggerToast(`Removed "${name}" locally.`, 'warning');
      return;
    }

    try {
      await deleteDoc(doc(db, 'artifacts', appId, 'users', user.uid, 'products', productId));
      setCart(prev => prev.filter(item => item.product.id !== productId));
      triggerToast(`Product "${name}" successfully deleted from the cloud database.`, 'warning');
    } catch (err) {
      console.error(err);
      triggerToast('Failed to delete selected product.', 'error');
    }
  };

  // --- POS CART ACTIONS ---
  const addToCart = (product) => {
    if (product.stock <= 0) {
      triggerToast(`"${product.name}" is out of stock!`, 'error');
      return;
    }

    const cartItem = cart.find((item) => item.product.id === product.id);
    const currentQtyInCart = cartItem ? cartItem.quantity : 0;

    if (currentQtyInCart >= product.stock) {
      triggerToast(`Cannot exceed current stock level (${product.stock}).`, 'warning');
      return;
    }

    setCart((prevCart) => {
      const existing = prevCart.find((item) => item.product.id === product.id);
      if (existing) {
        return prevCart.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      } else {
        return [...prevCart, { product, quantity: 1 }];
      }
    });

    triggerToast(`"${product.name}" added.`);
  };

  const updateCartQuantity = (productId, change) => {
    const productObj = products.find((p) => p.id === productId);
    if (!productObj) return;

    setCart((prevCart) => {
      const item = prevCart.find((i) => i.product.id === productId);
      if (!item) return prevCart;

      const newQty = item.quantity + change;
      if (newQty <= 0) {
        return prevCart.filter((i) => i.product.id !== productId);
      }

      if (newQty > productObj.stock) {
        triggerToast(`In-stock quantity limit reached (${productObj.stock} pcs).`, 'warning');
        return prevCart;
      }

      return prevCart.map((i) =>
        i.product.id === productId ? { ...i, quantity: newQty } : i
      );
    });
  };

  const removeFromCart = (productId) => {
    setCart((prevCart) => prevCart.filter((i) => i.product.id !== productId));
    triggerToast('Item removed from cart.', 'warning');
  };

  const clearCart = () => {
    setCart([]);
    setDiscountPercent(0);
    setCustomerName('');
    setCustomerPhone('');
    triggerToast('Invoice cart has been cleared.', 'warning');
  };

  // Dynamic Math Summarizers
  const cartSubtotal = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.product.sellingPrice * item.quantity, 0);
  }, [cart]);

  const discountAmount = useMemo(() => {
    return Math.round((cartSubtotal * discountPercent) / 100);
  }, [cartSubtotal, discountPercent]);

  const cartGrandTotal = useMemo(() => {
    return Math.max(0, cartSubtotal - discountAmount);
  }, [cartSubtotal, discountAmount]);

  // UPI dynamically formatted address payload
  const computedUpiQrUrl = useMemo(() => {
    const merchantName = encodeURIComponent(shopName);
    const amountStr = cartGrandTotal.toFixed(2);
    const transactionNote = encodeURIComponent("JK Textiles POS Payment");
    const upiUri = `upi://pay?pa=${upiId}&pn=${merchantName}&am=${amountStr}&cu=INR&tn=${transactionNote}`;
    return `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(upiUri)}`;
  }, [upiId, cartGrandTotal, shopName]);


  // --- TRANSACTION CHECKOUT (CLOUD INVENTORY SYNCRONIZATION) ---
  const handleCheckout = async () => {
    if (cart.length === 0) {
      triggerToast('Invoice cart contains no items!', 'error');
      return;
    }

    // Double-check stock availability
    for (let item of cart) {
      const currentInvProduct = products.find((p) => p.id === item.product.id);
      if (!currentInvProduct || currentInvProduct.stock < item.quantity) {
        triggerToast(`Insufficient quantity for "${item.product.name}".`, 'error');
        return;
      }
    }

    const receiptId = `INV-${Math.floor(1000 + Math.random() * 9000)}`;
    const currentTime = new Date().toISOString();

    const invoiceData = {
      id: receiptId,
      dateTime: currentTime,
      customerName: customerName.trim() || 'Walk-in Customer',
      customerPhone: customerPhone.trim() || 'N/A',
      items: cart.map((item) => ({
        id: item.product.id,
        name: item.product.name,
        price: item.product.sellingPrice,
        quantity: item.quantity
      })),
      subtotal: cartSubtotal,
      discountPercent: discountPercent,
      total: cartGrandTotal,
      paymentMethod: paymentMethod
    };

    if (!user || !db) {
      // Local fallback execution
      setProducts(prev => prev.map(p => {
        const itemInCart = cart.find(item => item.product.id === p.id);
        return itemInCart ? { ...p, stock: Math.max(0, p.stock - itemInCart.quantity) } : p;
      }));
      setSales(prev => [invoiceData, ...prev]);
      setCurrentReceipt(invoiceData);
      setCart([]);
      setDiscountPercent(0);
      setCustomerName('');
      setCustomerPhone('');
      triggerToast(`Local bill ${receiptId} issued successfully!`);
      return;
    }

    try {
      // 1. Post ledger sales doc
      await setDoc(doc(db, 'artifacts', appId, 'users', user.uid, 'sales', receiptId), invoiceData);

      // 2. Reduce and save updated stocks per product code
      for (let item of cart) {
        const productRef = doc(db, 'artifacts', appId, 'users', user.uid, 'products', item.product.id);
        const currentInvProduct = products.find((p) => p.id === item.product.id);
        if (currentInvProduct) {
          await updateDoc(productRef, {
            stock: Math.max(0, currentInvProduct.stock - item.quantity)
          });
        }
      }

      setCurrentReceipt(invoiceData);
      setCart([]);
      setDiscountPercent(0);
      setCustomerName('');
      setCustomerPhone('');
      triggerToast(`Invoice ${receiptId} synced and completed!`);
    } catch (err) {
      console.error(err);
      triggerToast('Database transactional error. Could not complete checkout.', 'error');
    }
  };


  // --- SETTINGS INTERFACE MANAGEMENT ACTIONS ---
  const handleSaveSettings = async () => {
    if (!user || !db) {
      triggerToast('Profile updated locally in memory.', 'success');
      return;
    }

    try {
      const settingsDocRef = doc(db, 'artifacts', appId, 'users', user.uid, 'settings', 'store');
      await setDoc(settingsDocRef, {
        shopName,
        shopAddress,
        shopPhones,
        upiId,
        customQrCode
      });
      triggerToast('Branding configurations saved securely!');
    } catch (err) {
      console.error(err);
      triggerToast('Could not save shop profile to Firestore database.', 'error');
    }
  };

  const handleQrUpload = async (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64Data = reader.result;
        setCustomQrCode(base64Data);

        if (user && db) {
          try {
            const settingsDocRef = doc(db, 'artifacts', appId, 'users', user.uid, 'settings', 'store');
            await setDoc(settingsDocRef, {
              shopName,
              shopAddress,
              shopPhones,
              upiId,
              customQrCode: base64Data
            });
            triggerToast('Custom QR uploaded and synced to cloud!');
          } catch (err) {
            console.error(err);
          }
        } else {
          triggerToast('Shop UPI QR updated successfully.');
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleResetQr = async () => {
    setCustomQrCode(null);
    if (user && db) {
      try {
        const settingsDocRef = doc(db, 'artifacts', appId, 'users', user.uid, 'settings', 'store');
        await setDoc(settingsDocRef, {
          shopName,
          shopAddress,
          shopPhones,
          upiId,
          customQrCode: null
        });
        triggerToast('Dynamic UPI QR code restored.');
      } catch (err) {
        console.error(err);
      }
    } else {
      triggerToast('Dynamic UPI QR code restored.');
    }
  };

  // --- FILTERS & INTERACTION MEMORIES (RULE 2) ---
  const filteredPOSProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesSearch = product.name.toLowerCase().includes(posSearch.toLowerCase()) ||
                            product.id.toLowerCase().includes(posSearch.toLowerCase());
      const matchesCategory = selectedCategoryFilter === 'All' || product.category === selectedCategoryFilter;
      return matchesSearch && matchesCategory;
    });
  }, [products, posSearch, selectedCategoryFilter]);

  const filteredInventoryProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesSearch = product.name.toLowerCase().includes(inventorySearch.toLowerCase()) ||
                            product.id.toLowerCase().includes(inventorySearch.toLowerCase());
      const matchesCategory = inventoryCategoryFilter === 'All' || product.category === inventoryCategoryFilter;
      return matchesSearch && matchesCategory;
    });
  }, [products, inventorySearch, inventoryCategoryFilter]);

  const reportSales = useMemo(() => {
    const now = new Date();
    const todayStr = now.toDateString();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    return sales.filter((sale) => {
      const saleDate = new Date(sale.dateTime);
      if (dashboardFilter === 'Today') {
        return saleDate.toDateString() === todayStr;
      } else if (dashboardFilter === 'Month') {
        return saleDate.getMonth() === currentMonth && saleDate.getFullYear() === currentYear;
      } else { // 'Year'
        return saleDate.getFullYear() === currentYear;
      }
    });
  }, [sales, dashboardFilter]);

  const dashboardStats = useMemo(() => {
    let totalRevenue = 0;
    let totalItemsSold = 0;
    let cashSales = 0;
    let upiSales = 0;
    let totalCost = 0;

    reportSales.forEach((sale) => {
      totalRevenue += sale.total;
      if (sale.paymentMethod === 'Cash') {
        cashSales += sale.total;
      } else {
        upiSales += sale.total;
      }

      sale.items.forEach((item) => {
        totalItemsSold += item.quantity;
        const origProd = products.find(p => p.id === item.id) || INITIAL_PRODUCTS.find(p => p.id === item.id);
        if (origProd) {
          totalCost += origProd.costPrice * item.quantity;
        }
      });
    });

    const netProfit = totalRevenue - totalCost;

    return {
      totalRevenue,
      totalItemsSold,
      cashSales,
      upiSales,
      netProfit
    };
  }, [reportSales, products]);

  const triggerPrintReceipt = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col antialiased">
      
      {/* Top Banner & Shop Header */}
      <header className="bg-gradient-to-r from-emerald-700 to-teal-800 text-white shadow-md print:hidden">
        <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight flex items-center gap-2">
              <span className="p-2 bg-emerald-600 rounded-lg text-white shadow-inner">JK</span>
              <span>{shopName}</span>
            </h1>
            <p className="text-emerald-100 text-xs sm:text-sm mt-1 flex flex-wrap items-center gap-x-4">
              <span><Icons.MapPin /> {shopAddress}</span>
              <span><Icons.Phone /> {shopPhones}</span>
            </p>
          </div>
          <div className="flex items-center gap-2 self-start md:self-auto bg-teal-900/40 p-2 rounded-lg border border-teal-600/30">
            <span className="text-emerald-400"><Icons.Cloud /></span>
            <span className="text-xs font-semibold tracking-wider text-emerald-100 uppercase">
              {syncStatus} {user && `(${user.uid.slice(0, 6)})`}
            </span>
          </div>
        </div>
      </header>

      {/* Main Navigation Tabs */}
      <nav className="bg-white border-b border-slate-200 sticky top-0 z-10 shadow-sm print:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-2 overflow-x-auto py-2">
            <button
              onClick={() => setActiveTab('pos')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all shrink-0 ${
                activeTab === 'pos'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Icons.ShoppingBag />
              POS Billing Cart
              {cart.length > 0 && (
                <span className="bg-rose-500 text-white text-xs px-2 py-0.5 rounded-full font-bold animate-bounce">
                  {cart.reduce((sum, i) => sum + i.quantity, 0)}
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveTab('inventory')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all shrink-0 ${
                activeTab === 'inventory'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Icons.Package />
              Product Inventory
              {products.filter(p => p.stock < 5).length > 0 && (
                <span className="bg-amber-500 text-white text-xs px-1.5 py-0.5 rounded-full font-bold">
                  {products.filter(p => p.stock < 5).length} Warning
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all shrink-0 ${
                activeTab === 'dashboard'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Icons.BarChart />
              Sales & Reports
            </button>
            <button
              onClick={() => setActiveTab('settings')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all shrink-0 ${
                activeTab === 'settings'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Icons.Settings />
              Settings
            </button>
          </div>
        </div>
      </nav>

      {/* Main Screen Layout Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:px-6 lg:px-8 py-6 print:p-0">
        
        {/* ==================== 1. POS TAB ==================== */}
        {activeTab === 'pos' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start print:hidden">
            
            {/* Catalog Grid (8 Columns) */}
            <div className="lg:col-span-7 xl:col-span-8 space-y-6">
              
              {/* Filter and Search Box */}
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 space-y-4">
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="relative flex-1">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Icons.Search />
                    </span>
                    <input
                      type="text"
                      placeholder="Search dress items by code or name..."
                      value={posSearch}
                      onChange={(e) => setPosSearch(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
                    />
                  </div>
                  
                  {/* Category Fast Filters */}
                  <select
                    value={selectedCategoryFilter}
                    onChange={(e) => setSelectedCategoryFilter(e.target.value)}
                    className="border border-slate-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
                  >
                    <option value="All">All Categories</option>
                    <option value="Textiles">Textiles</option>
                    <option value="Men's Wear">Men's Wear</option>
                    <option value="Ladies' Wear">Ladies' Wear</option>
                    <option value="Kids' Wear">Kids' Wear</option>
                  </select>
                </div>

                {/* Category Selection Pills */}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {['All', 'Textiles', "Men's Wear", "Ladies' Wear", "Kids' Wear"].map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategoryFilter(cat)}
                      className={`px-3 py-1 text-xs font-semibold rounded-full transition-all ${
                        selectedCategoryFilter === cat
                          ? 'bg-emerald-100 text-emerald-800 border-emerald-300 border'
                          : 'bg-slate-50 text-slate-600 border border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Products Fast-Clicking Catalog Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
                {filteredPOSProducts.length > 0 ? (
                  filteredPOSProducts.map((product) => {
                    const isLowStock = product.stock < 5;
                    const isOutOfStock = product.stock === 0;
                    const itemsInCartCount = cart.find(i => i.product.id === product.id)?.quantity || 0;

                    return (
                      <div
                        key={product.id}
                        onClick={() => !isOutOfStock && addToCart(product)}
                        className={`group bg-white rounded-xl overflow-hidden shadow-sm border transition-all cursor-pointer select-none flex flex-col justify-between relative ${
                          isOutOfStock 
                            ? 'opacity-60 border-slate-200 cursor-not-allowed' 
                            : 'border-slate-200 hover:border-emerald-500 hover:shadow-md hover:-translate-y-0.5 active:scale-95'
                        }`}
                      >
                        {/* Category Background Images */}
                        <div className="h-28 w-full bg-slate-100 relative overflow-hidden">
                          <img 
                            src={CATEGORY_IMAGES[product.category] || CATEGORY_IMAGES['Textiles']} 
                            alt={product.category}
                            className="w-full h-full object-cover transition-transform group-hover:scale-110 duration-300"
                          />
                          <div className="absolute top-2 left-2 bg-black/60 backdrop-blur-sm text-white text-[10px] px-2 py-0.5 rounded font-mono font-medium">
                            {product.id}
                          </div>
                          {itemsInCartCount > 0 && (
                            <div className="absolute top-2 right-2 bg-emerald-600 text-white font-bold text-xs w-6 h-6 rounded-full flex items-center justify-center border-2 border-white shadow-lg">
                              {itemsInCartCount}
                            </div>
                          )}
                          
                          {isOutOfStock ? (
                            <div className="absolute inset-0 bg-slate-900/60 flex items-center justify-center">
                              <span className="bg-red-600 text-white font-bold text-xs uppercase tracking-wider px-3 py-1 rounded">Out Of Stock</span>
                            </div>
                          ) : isLowStock ? (
                            <div className="absolute bottom-2 left-2 bg-amber-500 text-slate-900 font-bold text-[9px] px-1.5 py-0.5 rounded flex items-center gap-1 shadow">
                              <Icons.AlertTriangle /> {product.stock} Left
                            </div>
                          ) : null}
                        </div>

                        {/* Content Area */}
                        <div className="p-3 flex-1 flex flex-col justify-between">
                          <div className="space-y-1">
                            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block">{product.category}</span>
                            <h3 className="font-bold text-slate-800 text-sm line-clamp-2 leading-snug group-hover:text-emerald-700 transition-colors">
                              {product.name}
                            </h3>
                          </div>
                          <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between">
                            <span className="text-base font-extrabold text-emerald-700">₹{product.sellingPrice}</span>
                            {!isOutOfStock && (
                              <span className="text-[10px] text-emerald-600 font-bold bg-emerald-50 px-2 py-1 rounded-md group-hover:bg-emerald-600 group-hover:text-white transition-all">
                                + Cart
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="col-span-full py-16 bg-white rounded-xl border border-dashed border-slate-300 text-center text-slate-500">
                    <p className="text-base font-medium">No clothes products match your query.</p>
                  </div>
                )}
              </div>
            </div>

            {/* Cart Billing Sidebar (4 Columns) */}
            <div className="lg:col-span-5 xl:col-span-4 bg-white rounded-xl shadow-md border border-slate-200 overflow-hidden flex flex-col">
              
              {/* Header */}
              <div className="bg-slate-950 p-4 text-white flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Icons.ShoppingBag />
                  <span className="font-bold">Active Invoice Cart</span>
                </div>
                {cart.length > 0 && (
                  <button 
                    onClick={clearCart}
                    className="text-slate-400 hover:text-rose-400 text-xs font-semibold underline"
                  >
                    Clear All
                  </button>
                )}
              </div>

              {/* Customer Info Form */}
              <div className="p-4 bg-slate-50 border-b border-slate-200 space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">Customer Details</h4>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[10px] font-bold text-slate-600 block mb-1">Customer Name</label>
                    <input
                      type="text"
                      placeholder="e.g. Ramesh Kumar"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="w-full px-2.5 py-1.5 border border-slate-200 rounded text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-600 block mb-1">Phone Number</label>
                    <input
                      type="text"
                      placeholder="e.g. 999478629"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      className="w-full px-2.5 py-1.5 border border-slate-200 rounded text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500"
                    />
                  </div>
                </div>
              </div>

              {/* Cart List Container */}
              <div className="flex-1 divide-y divide-slate-100 max-h-[350px] overflow-y-auto p-2">
                {cart.length > 0 ? (
                  cart.map((item) => (
                    <div key={item.product.id} className="p-2 flex items-center justify-between gap-2 hover:bg-slate-50 rounded transition-all">
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold text-slate-800 truncate">{item.product.name}</p>
                        <p className="text-[10px] text-slate-400 font-semibold">{item.product.id} • ₹{item.product.sellingPrice} each</p>
                      </div>
                      
                      {/* Quantity Toggles */}
                      <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-md shrink-0">
                        <button
                          onClick={() => updateCartQuantity(item.product.id, -1)}
                          className="w-5 h-5 flex items-center justify-center bg-white text-slate-700 hover:bg-rose-50 hover:text-rose-600 rounded shadow-sm text-xs"
                        >
                          -
                        </button>
                        <span className="w-6 text-center text-xs font-bold text-slate-800">{item.quantity}</span>
                        <button
                          onClick={() => updateCartQuantity(item.product.id, 1)}
                          className="w-5 h-5 flex items-center justify-center bg-white text-slate-700 hover:bg-emerald-50 hover:text-emerald-600 rounded shadow-sm text-xs"
                        >
                          +
                        </button>
                      </div>

                      {/* Total Item Cost */}
                      <div className="text-right min-w-[70px] shrink-0">
                        <p className="text-xs font-extrabold text-slate-900">₹{item.product.sellingPrice * item.quantity}</p>
                        <button
                          onClick={() => removeFromCart(item.product.id)}
                          className="text-[9px] text-rose-500 hover:underline font-semibold"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="py-12 text-center text-slate-400">
                    <p className="text-xs font-semibold">Your Billing Cart is empty.</p>
                    <p className="text-[10px] mt-1">Tap clothes products from the catalog to add items instantly.</p>
                  </div>
                )}
              </div>

              {/* Live Discount & Summary Area */}
              <div className="border-t border-slate-200 bg-slate-50 p-4 space-y-4">
                
                {/* Dynamic Discount Box */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-bold text-slate-600 flex items-center gap-1">
                      Discount % (Real-time Markdown)
                    </label>
                    {discountPercent > 0 && (
                      <button 
                        onClick={() => setDiscountPercent(0)} 
                        className="text-[10px] text-rose-500 hover:underline"
                      >
                        Clear Discount
                      </button>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min="0"
                      max="100"
                      placeholder="0"
                      value={discountPercent || ''}
                      onChange={(e) => {
                        const val = Math.max(0, Math.min(100, parseInt(e.target.value) || 0));
                        setDiscountPercent(val);
                      }}
                      className="w-24 px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-bold text-center focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                    <div className="flex-1 flex gap-1">
                      {[5, 10, 15, 20].map((pct) => (
                        <button
                          key={pct}
                          onClick={() => setDiscountPercent(pct)}
                          className={`flex-1 py-1 text-[10px] font-bold rounded border ${
                            discountPercent === pct
                              ? 'bg-emerald-600 text-white border-emerald-600'
                              : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          {pct}%
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Subtotals & Taxes */}
                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between text-slate-600 font-semibold">
                    <span>Subtotal:</span>
                    <span>₹{cartSubtotal}</span>
                  </div>
                  {discountPercent > 0 && (
                    <div className="flex justify-between text-rose-600 font-semibold">
                      <span>Applied Discount ({discountPercent}%):</span>
                      <span>-₹{discountAmount}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-slate-400 font-semibold text-[10px] border-b border-dashed border-slate-200 pb-1.5">
                    <span>GST (0% - Direct Billing):</span>
                    <span>₹0.00</span>
                  </div>
                  <div className="flex justify-between text-slate-900 font-extrabold text-base pt-1">
                    <span>Grand Payable Amount:</span>
                    <span className="text-emerald-700">₹{cartGrandTotal}</span>
                  </div>
                </div>

                {/* Mode Of Payment Selector */}
                <div className="space-y-1.5 pt-1.5 border-t border-slate-200">
                  <label className="text-xs font-bold text-slate-700 block">Mode Of Payment</label>
                  <div className="grid grid-cols-2 gap-2">
                    <label className={`flex items-center justify-center gap-2 p-2.5 rounded-lg border cursor-pointer transition-all ${
                      paymentMethod === 'Cash'
                        ? 'border-emerald-600 bg-emerald-50/50 text-emerald-800 ring-1 ring-emerald-500'
                        : 'border-slate-200 bg-white hover:bg-slate-100 text-slate-700'
                    }`}>
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="Cash"
                        checked={paymentMethod === 'Cash'}
                        onChange={() => setPaymentMethod('Cash')}
                        className="sr-only"
                      />
                      <span className="text-xs font-bold">💵 Cash Pay</span>
                    </label>

                    <label className={`flex items-center justify-center gap-2 p-2.5 rounded-lg border cursor-pointer transition-all ${
                      paymentMethod === 'UPI'
                        ? 'border-emerald-600 bg-emerald-50/50 text-emerald-800 ring-1 ring-emerald-500'
                        : 'border-slate-200 bg-white hover:bg-slate-100 text-slate-700'
                    }`}>
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="UPI"
                        checked={paymentMethod === 'UPI'}
                        onChange={() => setPaymentMethod('UPI')}
                        className="sr-only"
                      />
                      <span className="text-xs font-bold">📱 UPI Transfer</span>
                    </label>
                  </div>
                </div>

                {/* UPI QR Code Interface */}
                {paymentMethod === 'UPI' && cartGrandTotal > 0 && (
                  <div className="p-3 bg-white border border-dashed border-emerald-500 rounded-lg text-center space-y-2">
                    <p className="text-[10px] font-bold text-emerald-700 tracking-wider uppercase">Scan to pay ₹{cartGrandTotal}</p>
                    <div className="flex justify-center">
                      <img 
                        src={customQrCode || computedUpiQrUrl} 
                        alt="UPI Payment QR Code" 
                        className="w-32 h-32 object-contain border border-slate-200 p-1 bg-white rounded"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = "https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=error";
                        }}
                      />
                    </div>
                    <p className="text-[9px] text-slate-400">Merchant UPI: <span className="font-mono text-slate-600">{upiId}</span></p>
                  </div>
                )}

                {/* Checkout CTA */}
                <button
                  onClick={handleCheckout}
                  disabled={cart.length === 0}
                  className={`w-full py-3.5 px-4 rounded-xl font-bold text-white text-sm shadow transition-all ${
                    cart.length > 0
                      ? 'bg-emerald-600 hover:bg-emerald-700 active:scale-95'
                      : 'bg-slate-300 cursor-not-allowed'
                  }`}
                >
                  Confirm Checkout & Print Receipt (No GST)
                </button>

              </div>
            </div>

          </div>
        )}

        {/* ==================== 2. INVENTORY (CRUD) TAB ==================== */}
        {activeTab === 'inventory' && (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 space-y-6 print:hidden">
            
            {/* Action Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">JK Dress Stock & Catalog Inventory</h2>
                <p className="text-xs text-slate-500">Edit, remove or insert clothes collections in real-time.</p>
              </div>
              <button
                onClick={() => {
                  setEditingProduct(null);
                  setIsProductModalOpen(true);
                }}
                className="inline-flex items-center gap-1 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-lg transition-all"
              >
                <Icons.Plus /> Add New Apparel
              </button>
            </div>

            {/* Quick Search & Filters */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              <div className="md:col-span-8 relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Icons.Search />
                </span>
                <input
                  type="text"
                  placeholder="Filter stock by code or apparel name..."
                  value={inventorySearch}
                  onChange={(e) => setInventorySearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div className="md:col-span-4">
                <select
                  value={inventoryCategoryFilter}
                  onChange={(e) => setInventoryCategoryFilter(e.target.value)}
                  className="w-full border border-slate-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
                >
                  <option value="All">All Categories</option>
                  <option value="Textiles">Textiles</option>
                  <option value="Men's Wear">Men's Wear</option>
                  <option value="Ladies' Wear">Ladies' Wear</option>
                  <option value="Kids' Wear">Kids' Wear</option>
                </select>
              </div>
            </div>

            {/* Responsive Desktop Table */}
            <div className="overflow-x-auto rounded-lg border border-slate-100">
              <table className="w-full text-left text-sm border-collapse">
                <thead className="bg-slate-50 text-slate-600 uppercase text-[10px] tracking-wider font-extrabold border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-3">Product ID</th>
                    <th className="px-6 py-3">Apparel Name</th>
                    <th className="px-6 py-3">Category</th>
                    <th className="px-6 py-3 text-right">Cost Price</th>
                    <th className="px-6 py-3 text-right">Selling Price</th>
                    <th className="px-6 py-3 text-center">In-Stock Qty</th>
                    <th className="px-6 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {filteredInventoryProducts.length > 0 ? (
                    filteredInventoryProducts.map((p) => {
                      const isLowStock = p.stock < 5;
                      const isOutOfStock = p.stock === 0;

                      return (
                        <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                          <td className="px-6 py-4 font-mono text-xs font-bold text-slate-600">{p.id}</td>
                          <td className="px-6 py-4">
                            <span className="font-bold text-slate-900 block">{p.name}</span>
                          </td>
                          <td className="px-6 py-4">
                            <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-slate-100 text-slate-800">
                              {p.category}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right font-medium">₹{p.costPrice}</td>
                          <td className="px-6 py-4 text-right font-extrabold text-emerald-700">₹{p.sellingPrice}</td>
                          <td className="px-6 py-4 text-center">
                            {isOutOfStock ? (
                              <span className="px-2 py-0.5 text-[10px] font-extrabold text-red-700 bg-red-100 rounded-full uppercase tracking-wider">
                                Out of Stock
                              </span>
                            ) : isLowStock ? (
                              <span className="px-2 py-0.5 text-[10px] font-extrabold text-amber-700 bg-amber-100 rounded-full uppercase tracking-wider inline-flex items-center gap-1">
                                <Icons.AlertTriangle /> Low ({p.stock})
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 text-xs font-bold text-emerald-800 bg-emerald-50 rounded-full">
                                {p.stock} units
                              </span>
                            )}
                          </td>
                          <td className="px-6 py-4 text-right space-x-2">
                            <button
                              onClick={() => {
                                setEditingProduct(p);
                                setIsProductModalOpen(true);
                              }}
                              className="text-xs text-blue-600 hover:text-blue-800 font-bold hover:underline"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDeleteProduct(p.id, p.name)}
                              className="text-xs text-rose-600 hover:text-rose-800 font-bold hover:underline"
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan="7" className="py-16 text-center text-slate-400 font-semibold">
                        No garments or fabrics inside database matching search.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

          </div>
        )}

        {/* ==================== 3. ADMIN / PERFORMANCE TAB ==================== */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6 print:hidden">
            
            {/* Header Dashboard Controls */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Shop Business Performance Summary</h2>
                <p className="text-xs text-slate-500">Real-time tracking of JK Textile sales analytics.</p>
              </div>
              <div className="flex bg-slate-100 p-1.5 rounded-lg border border-slate-200">
                {['Today', 'Month', 'Year'].map((filter) => (
                  <button
                    key={filter}
                    onClick={() => setDashboardFilter(filter)}
                    className={`px-4 py-1.5 rounded text-xs font-bold transition-all ${
                      dashboardFilter === filter
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    {filter === 'Today' ? "Today's Sales" : filter === 'Month' ? 'This Month' : 'This Year'}
                  </button>
                ))}
              </div>
            </div>

            {/* Business Performance Metric Tiles */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Total Revenue</span>
                <span className="text-2xl sm:text-3xl font-black text-slate-900">₹{dashboardStats.totalRevenue}</span>
                <div className="text-[10px] text-emerald-600 font-bold bg-emerald-50 px-2 py-0.5 rounded-md w-max">
                  Direct Income
                </div>
              </div>

              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Net Profit</span>
                <span className="text-2xl sm:text-3xl font-black text-emerald-700">₹{dashboardStats.netProfit}</span>
                <div className="text-[10px] text-teal-600 font-bold bg-teal-50 px-2 py-0.5 rounded-md w-max">
                  Revenue - Cost
                </div>
              </div>

              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Quantity Dispatched</span>
                <span className="text-2xl sm:text-3xl font-black text-slate-900">{dashboardStats.totalItemsSold}</span>
                <div className="text-[10px] text-slate-500 font-bold bg-slate-100 px-2 py-0.5 rounded-md w-max">
                  Pieces Sold
                </div>
              </div>

              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Transactions</span>
                <span className="text-2xl sm:text-3xl font-black text-slate-900">{reportSales.length}</span>
                <div className="text-[10px] text-indigo-600 font-bold bg-indigo-50 px-2 py-0.5 rounded-md w-max">
                  Total Orders
                </div>
              </div>

            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Payment Mode Analytics */}
              <div className="lg:col-span-4 bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between space-y-4">
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">Revenue Payment Breakdown</h3>
                  <p className="text-[10px] text-slate-400">Comparing cash collection versus digital UPI.</p>
                </div>
                
                <div className="space-y-4 flex-1 flex flex-col justify-center">
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-bold text-slate-700">
                      <span>💵 Cash Received</span>
                      <span>₹{dashboardStats.cashSales}</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-4 overflow-hidden">
                      <div 
                        className="bg-emerald-500 h-full transition-all duration-500"
                        style={{ width: `${dashboardStats.totalRevenue > 0 ? (dashboardStats.cashSales / dashboardStats.totalRevenue) * 100 : 0}%` }}
                      ></div>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-bold text-slate-700">
                      <span>📱 UPI Digital</span>
                      <span>₹{dashboardStats.upiSales}</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-4 overflow-hidden">
                      <div 
                        className="bg-teal-600 h-full transition-all duration-500"
                        style={{ width: `${dashboardStats.totalRevenue > 0 ? (dashboardStats.upiSales / dashboardStats.totalRevenue) * 100 : 0}%` }}
                      ></div>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 text-[11px] text-slate-400 flex justify-between items-center">
                  <span>Transactions under review</span>
                  <span className="font-mono text-emerald-600 font-extrabold">No GST Applied</span>
                </div>
              </div>

              {/* Transactions Log */}
              <div className="lg:col-span-8 bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">Filtered Sales Log History</h3>
                  <p className="text-[10px] text-slate-400">Detailed overview of generated sales during selected interval.</p>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead className="bg-slate-50 text-slate-500 font-extrabold uppercase text-[9px] border-b border-slate-100">
                      <tr>
                        <th className="px-4 py-2.5">Invoice ID</th>
                        <th className="px-4 py-2.5">Timestamp</th>
                        <th className="px-4 py-2.5">Customer Name</th>
                        <th className="px-4 py-2.5">Articles Count</th>
                        <th className="px-4 py-2.5">Method</th>
                        <th className="px-4 py-2.5 text-right">Invoice Net</th>
                        <th className="px-4 py-2.5 text-right">View</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-600">
                      {reportSales.length > 0 ? (
                        reportSales.map((sale) => (
                          <tr key={sale.id} className="hover:bg-slate-50 transition-all">
                            <td className="px-4 py-3 font-mono font-bold text-slate-900">{sale.id}</td>
                            <td className="px-4 py-3 text-[11px]">{new Date(sale.dateTime).toLocaleString()}</td>
                            <td className="px-4 py-3 font-semibold text-slate-800">{sale.customerName}</td>
                            <td className="px-4 py-3 text-center font-semibold">{sale.items.reduce((sum, i) => sum + i.quantity, 0)}</td>
                            <td className="px-4 py-3">
                              <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                                sale.paymentMethod === 'Cash' 
                                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' 
                                  : 'bg-teal-50 text-teal-800 border border-teal-200'
                              }`}>
                                {sale.paymentMethod}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-right font-extrabold text-slate-900">₹{sale.total}</td>
                            <td className="px-4 py-3 text-right">
                              <button 
                                onClick={() => setCurrentReceipt(sale)}
                                className="text-emerald-600 hover:text-emerald-800 font-bold hover:underline"
                              >
                                Reprint
                              </button>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="7" className="py-12 text-center text-slate-400 font-semibold">
                            No billing actions registered during this date range.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>

          </div>
        )}

        {/* ==================== 4. SETTINGS TAB ==================== */}
        {activeTab === 'settings' && (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 max-w-2xl mx-auto space-y-6 print:hidden">
            
            <div>
              <h2 className="text-lg font-bold text-slate-900">Shop System & UPI QR Configuration</h2>
              <p className="text-xs text-slate-500">Edit your store branding information and QR configurations here.</p>
            </div>

            <div className="space-y-4">
              
              {/* Shop Name */}
              <div>
                <label className="text-xs font-extrabold text-slate-700 block mb-1">Shop Name</label>
                <input
                  type="text"
                  value={shopName}
                  onChange={(e) => setShopName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              {/* Shop Address */}
              <div>
                <label className="text-xs font-extrabold text-slate-700 block mb-1">Shop Address</label>
                <input
                  type="text"
                  value={shopAddress}
                  onChange={(e) => setShopAddress(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              {/* Contact Numbers */}
              <div>
                <label className="text-xs font-extrabold text-slate-700 block mb-1">Contact Number (Comma separated)</label>
                <input
                  type="text"
                  value={shopPhones}
                  onChange={(e) => setShopPhones(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              {/* Taxation Rule */}
              <div className="p-3 bg-amber-50 rounded-lg border border-amber-200">
                <p className="text-xs font-bold text-amber-800 flex items-center gap-1.5">
                  <Icons.AlertTriangle /> Active Taxation Rule: Direct Billing
                </p>
                <p className="text-[11px] text-amber-700 mt-0.5">
                  The system enforces GST-free checkout invoices. No GST calculations are processed on sales records or thermal invoices.
                </p>
              </div>

              {/* Dynamic QR / Custom Upload */}
              <div className="pt-4 border-t border-slate-100 space-y-4">
                <h3 className="text-sm font-bold text-slate-900">UPI QR Integration Configuration</h3>
                
                <div>
                  <label className="text-xs font-extrabold text-slate-700 block mb-1">Store UPI ID</label>
                  <input
                    type="text"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    placeholder="example@okaxis"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                  <p className="text-[10px] text-slate-400 mt-1">This ID is dynamically injected to automatically render custom dynamic scan QR codes on the screen.</p>
                </div>

                {/* Upload Section */}
                <div className="space-y-3">
                  <label className="text-xs font-extrabold text-slate-700 block">Custom Store QR Code Image (File Upload)</label>
                  
                  <div className="flex flex-col sm:flex-row items-center gap-4">
                    <label className="w-full sm:w-auto px-4 py-3 border border-dashed border-slate-300 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:bg-slate-50 text-slate-600 transition-all text-center">
                      <span className="text-xs font-bold text-emerald-600">Select Image File</span>
                      <span className="text-[10px] text-slate-400 mt-0.5">PNG, JPG or WebP</span>
                      <input 
                        type="file" 
                        accept="image/*" 
                        onChange={handleQrUpload} 
                        className="hidden" 
                      />
                    </label>
                    
                    {customQrCode ? (
                      <div className="flex items-center gap-3 bg-emerald-50 border border-emerald-200 p-2.5 rounded-lg">
                        <img src={customQrCode} alt="Custom uploaded shop QR code" className="w-16 h-16 object-contain border bg-white rounded" />
                        <div>
                          <span className="text-xs font-bold text-emerald-800 block">Custom Code Active</span>
                          <button 
                            type="button" 
                            onClick={handleResetQr}
                            className="text-[10px] text-rose-500 font-bold hover:underline mt-0.5 block"
                          >
                            Revert to Auto-QR Generator
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="text-slate-400 text-xs italic">
                        No image uploaded. System is currently leveraging automatic real-time dynamic QR generation.
                      </div>
                    )}
                  </div>
                </div>

              </div>

              {/* Save Settings Profile CTA */}
              <div className="pt-4 border-t border-slate-100 flex justify-end">
                <button
                  onClick={handleSaveSettings}
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-lg shadow-md transition-all active:scale-95"
                >
                  Save Store Profile Changes
                </button>
              </div>

            </div>

          </div>
        )}

      </main>

      {/* ==================== INVENTORY ADD/EDIT MODAL ==================== */}
      {isProductModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 print:hidden animate-fade-in">
          <div className="bg-white rounded-xl shadow-xl border border-slate-200 max-w-md w-full overflow-hidden">
            
            {/* Header */}
            <div className="bg-slate-900 text-white px-5 py-4 flex items-center justify-between">
              <span className="font-bold text-sm">
                {editingProduct ? `Edit Apparel Product Details (${editingProduct.id})` : 'Register New Apparel Unit'}
              </span>
              <button 
                onClick={() => {
                  setIsProductModalOpen(false);
                  setEditingProduct(null);
                }}
                className="text-slate-400 hover:text-white font-bold"
              >
                ✕
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSaveProduct} className="p-5 space-y-4">
              
              {/* Product Name */}
              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">Product Name *</label>
                <input
                  type="text"
                  name="name"
                  defaultValue={editingProduct ? editingProduct.name : ''}
                  required
                  placeholder="e.g. Premium Cotton Shirt"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              {/* Product Category */}
              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">Product Category *</label>
                <select
                  name="category"
                  defaultValue={editingProduct ? editingProduct.category : 'Textiles'}
                  required
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
                >
                  <option value="Textiles">Textiles</option>
                  <option value="Men's Wear">Men's Wear</option>
                  <option value="Ladies' Wear">Ladies' Wear</option>
                  <option value="Kids' Wear">Kids' Wear</option>
                </select>
              </div>

              {/* Pricing Rules */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-600 block mb-1">Cost Price (₹) *</label>
                  <input
                    type="number"
                    name="costPrice"
                    min="0"
                    step="0.01"
                    defaultValue={editingProduct ? editingProduct.costPrice : ''}
                    required
                    placeholder="0.00"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-600 block mb-1">Selling Price (₹) *</label>
                  <input
                    type="number"
                    name="sellingPrice"
                    min="0"
                    step="0.01"
                    defaultValue={editingProduct ? editingProduct.sellingPrice : ''}
                    required
                    placeholder="0.00"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              {/* Stock Qty */}
              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">Initial Stock Qty *</label>
                <input
                  type="number"
                  name="stock"
                  min="0"
                  defaultValue={editingProduct ? editingProduct.stock : ''}
                  required
                  placeholder="0"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              {/* CTA buttons */}
              <div className="flex gap-3 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsProductModalOpen(false);
                    setEditingProduct(null);
                  }}
                  className="px-4 py-2 border border-slate-200 rounded-lg text-slate-600 text-xs font-bold hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg shadow"
                >
                  {editingProduct ? 'Save Changes' : 'Register Product'}
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

      {/* ==================== THERMAL RECEIPT MODAL ==================== */}
      {currentReceipt && (
        <div className="fixed inset-0 bg-slate-900/70 z-50 overflow-y-auto flex items-start justify-center p-4 pt-10 print:static print:bg-white print:p-0 animate-fade-in">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-200 max-w-sm w-full overflow-hidden print:shadow-none print:border-none print:rounded-none">
            
            {/* Header */}
            <div className="bg-slate-950 p-4 text-white flex items-center justify-between print:hidden">
              <span className="font-bold text-xs flex items-center gap-1.5">
                <Icons.CheckCircle /> Invoice Ready ({currentReceipt.id})
              </span>
              <div className="flex items-center gap-1.5">
                <button 
                  onClick={triggerPrintReceipt}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-3 py-1.5 rounded text-xs flex items-center gap-1"
                >
                  <Icons.Printer /> Print
                </button>
                <button 
                  onClick={() => setCurrentReceipt(null)}
                  className="text-slate-400 hover:text-white text-xs px-2 py-1"
                >
                  Close
                </button>
              </div>
            </div>

            {/* Printable Thermal Receipt */}
            <div className="p-6 bg-white font-mono text-[11px] text-slate-800 leading-normal" id="printable-invoice">
              
              <div className="text-center space-y-1 pb-4 border-b border-dashed border-slate-300">
                <h2 className="text-sm font-extrabold tracking-tight uppercase">{shopName}</h2>
                <p className="text-[10px] text-slate-500 uppercase leading-snug">{shopAddress}</p>
                <p className="text-[10px] text-slate-500">PH: {shopPhones}</p>
                <p className="text-[9px] font-bold text-slate-600 mt-2">CASH MEMO (TAX INVOICE-FREE)</p>
              </div>

              {/* Invoice Specs */}
              <div className="py-3 space-y-1 text-slate-600 border-b border-dashed border-slate-300">
                <div className="flex justify-between">
                  <span>BILL NO: {currentReceipt.id}</span>
                  <span>DATE: {new Date(currentReceipt.dateTime).toLocaleDateString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>TIME: {new Date(currentReceipt.dateTime).toLocaleTimeString()}</span>
                  <span className="font-bold text-slate-900">MOP: {currentReceipt.paymentMethod}</span>
                </div>
                <div className="pt-1.5">
                  <p className="font-bold text-slate-900">BUYER: {currentReceipt.customerName}</p>
                  <p>MOBILE: {currentReceipt.customerPhone}</p>
                </div>
              </div>

              {/* Items List */}
              <div className="py-3 space-y-2 border-b border-dashed border-slate-300">
                <div className="grid grid-cols-12 font-bold text-slate-900 pb-1 border-b border-slate-200">
                  <span className="col-span-6">ITEM NAME</span>
                  <span className="col-span-2 text-center">QTY</span>
                  <span className="col-span-4 text-right">RATE</span>
                </div>

                {currentReceipt.items.map((item, idx) => (
                  <div key={idx} className="grid grid-cols-12 text-slate-700">
                    <div className="col-span-6">
                      <span className="block font-bold">{item.name}</span>
                      <span className="text-[9px] text-slate-400 font-normal">{item.id}</span>
                    </div>
                    <span className="col-span-2 text-center">{item.quantity}</span>
                    <span className="col-span-4 text-right font-bold">₹{item.price * item.quantity}</span>
                  </div>
                ))}
              </div>

              {/* Pricing Math */}
              <div className="py-3 space-y-1 border-b border-dashed border-slate-300 font-bold">
                <div className="flex justify-between">
                  <span>ITEMS SUB-TOTAL:</span>
                  <span>₹{currentReceipt.subtotal}</span>
                </div>
                {currentReceipt.discountPercent > 0 && (
                  <div className="flex justify-between text-slate-700">
                    <span>DISCOUNT ({currentReceipt.discountPercent}%):</span>
                    <span>-₹{Math.round((currentReceipt.subtotal * currentReceipt.discountPercent) / 100)}</span>
                  </div>
                )}
                <div className="flex justify-between text-slate-500 font-normal text-[9px]">
                  <span>GST CHARGES (0.0%):</span>
                  <span>₹0.00</span>
                </div>
                <div className="flex justify-between text-sm font-black text-slate-900 border-t border-dashed border-slate-200 pt-1.5">
                  <span>NET PAYABLE TOTAL:</span>
                  <span>₹{currentReceipt.total}</span>
                </div>
              </div>

              {/* UPI Instant QR Code */}
              {currentReceipt.paymentMethod === 'UPI' && (
                <div className="py-4 text-center space-y-1 flex flex-col items-center justify-center border-b border-dashed border-slate-300">
                  <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">SCAN COMPLETED TRANSFER QR</span>
                  <img 
                    src={customQrCode || `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(`upi://pay?pa=${upiId}&pn=${encodeURIComponent(shopName)}&am=${currentReceipt.total}&cu=INR`)}`} 
                    alt="Scan UPI To Pay" 
                    className="w-24 h-24 p-1 border border-slate-200 bg-white" 
                  />
                  <span className="text-[8px] text-slate-400 font-mono select-all">UPI: {upiId}</span>
                </div>
              )}

              <div className="text-center pt-4 space-y-1">
                <p className="font-extrabold text-[10px]">THANK YOU! VISIT AGAIN</p>
                <p className="text-[8px] text-slate-400">Sold goods cannot be returned without original memo receipt verification.</p>
                <p className="text-[8px] text-slate-500">System Handled by: JK textile and readymades POS</p>
              </div>

            </div>

          </div>
        </div>
      )}

      {/* ==================== NOTIFICATIONS SLIDER ==================== */}
      <div className="fixed bottom-4 right-4 z-[9999] flex flex-col gap-2 max-w-sm w-full pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`p-3.5 rounded-lg shadow-lg text-white font-bold text-xs flex items-center justify-between gap-3 pointer-events-auto animate-slide-in ${
              toast.type === 'error'
                ? 'bg-rose-600 border border-rose-700'
                : toast.type === 'warning'
                ? 'bg-amber-500 border border-amber-600 text-slate-900'
                : 'bg-emerald-600 border border-emerald-700'
            }`}
          >
            <span>{toast.message}</span>
            <button 
              onClick={() => setToasts((prev) => prev.filter((t) => t.id !== toast.id))} 
              className="text-[10px] opacity-80 hover:opacity-100 font-black"
            >
              ✕
            </button>
          </div>
        ))}
      </div>

      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #printable-invoice, #printable-invoice * {
            visibility: visible;
          }
          #printable-invoice {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            max-width: 100% !important;
            padding: 0 !important;
            margin: 0 !important;
          }
        }
        
        @keyframes slide-in {
          from { transform: translateY(1rem); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        .animate-slide-in {
          animation: slide-in 0.2s ease-out forwards;
        }

        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .animate-fade-in {
          animation: fade-in 0.15s ease-out forwards;
        }
      `}</style>

    </div>
  );
}