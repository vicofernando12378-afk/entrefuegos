import React, { useState, useEffect } from 'react';
import { MenuItem, OrderItem, Order, OrderStatus } from './types';
import WelcomeScreen from './components/WelcomeScreen';
import MenuScreen from './components/MenuScreen';
import OrderStatusScreen from './components/OrderStatusScreen';
import KitchenScreen from './components/KitchenScreen';
import AdminScreen from './components/AdminScreen';
import CashierScreen from './components/CashierScreen';
import Navigation from './components/Navigation';
import { RESTAURANT_TITLE, WAITER_NAME } from './constants';
import BackgroundImage from './assets/restaurant-background.jpg.png';
import { db } from './firebase';
import { collection, getDoc, addDoc, updateDoc, deleteDoc, doc, onSnapshot, serverTimestamp } from 'firebase/firestore';

type View = 'welcome' | 'menu' | 'orderStatus' | 'kitchen' | 'admin' | 'caja';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>('welcome');
  const [activeOrderId, setActiveOrderId] = useState<string | null>(() => localStorage.getItem('activeOrderId'));
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [cart, setCart] = useState<OrderItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [tableNumber, setTableNumber] = useState(() => parseInt(localStorage.getItem('tableNumber') || (Math.floor(Math.random() * 20) + 1).toString()));
  const [isInitialLoadComplete, setIsInitialLoadComplete] = useState(false);

  const activeOrder = orders.find(o => o.id === activeOrderId) || null;

  useEffect(() => {
    if (activeOrderId) {
      localStorage.setItem('activeOrderId', activeOrderId);
    } else {
      localStorage.removeItem('activeOrderId');
    }
  }, [activeOrderId]);

  useEffect(() => {
    localStorage.setItem('tableNumber', tableNumber.toString());
  }, [tableNumber]);

  useEffect(() => {
    const unsubscribeMenu = onSnapshot(collection(db, "menuItems"), (snapshot) => {
        const items: MenuItem[] = snapshot.docs.map(doc => ({ id: doc.id, ...(doc.data() as Omit<MenuItem, 'id'>) }));
        setMenuItems(items);
        if (!isInitialLoadComplete) setIsInitialLoadComplete(true);
    }, (error) => console.error("Error fetching menuItems: ", error));

    const unsubscribeOrders = onSnapshot(collection(db, "orders"), (snapshot) => {
        const fetchedOrders: Order[] = snapshot.docs.map(doc => {
            const data = doc.data();
            const createdAt = data.createdAt?.toDate ? data.createdAt.toDate() : new Date();
            return { id: doc.id, ...data, createdAt } as Order;
        }).filter(order => order.items && Array.isArray(order.items));
        setOrders(fetchedOrders);
    }, (error) => console.error("Error fetching orders: ", error));

    return () => {
        unsubscribeMenu();
        unsubscribeOrders();
    };
  }, [isInitialLoadComplete]);

  const handleAddToCart = (item: MenuItem, customizations?: { cookingPreference?: string; notes?: string }) => {
    const cleanCookingPreference = customizations?.cookingPreference || '';
    const cleanNotes = customizations?.notes || '';
    const uniqueId = `${item.id}-${cleanCookingPreference}-${cleanNotes}`;

    setCart(prevCart => {
      const existingItemIndex = prevCart.findIndex(cartItem => cartItem.id === uniqueId);
      if (existingItemIndex > -1) {
        const updatedCart = [...prevCart];
        updatedCart[existingItemIndex].quantity += 1;
        return updatedCart;
      } else {
        const newItem: OrderItem = {
          ...item,
          id: uniqueId,
          quantity: 1,
          lineItemId: `cart-${Date.now()}`
        };
        if (cleanCookingPreference) newItem.cookingPreference = cleanCookingPreference;
        if (cleanNotes) newItem.notes = cleanNotes;
        return [...prevCart, newItem];
      }
    });
  };

  const updateCartItemQuantity = (lineItemId: string, quantity: number) => {
      setCart(prevCart => 
          quantity <= 0 
              ? prevCart.filter(item => item.lineItemId !== lineItemId) 
              : prevCart.map(item => (item.lineItemId === lineItemId ? { ...item, quantity } : item))
      );
  };

  const placeOrUpdateOrder = async () => {
    if (cart.length === 0) return;
    try {
      if (activeOrderId) {
        const orderDocRef = doc(db, "orders", activeOrderId);
        const orderDoc = await getDoc(orderDocRef);
        if (orderDoc.exists()) {
          const orderData = orderDoc.data();
          const existingItems: OrderItem[] = orderData.items || [];
          const newItems = cart.map(item => ({...item, isNew: true, lineItemId: `db-${Date.now()}-${Math.random()}`}));
          const updatedItems = [...existingItems, ...newItems];
          const newStatus: OrderStatus = (orderData.status === 'En preparación' || orderData.status === 'Listo') ? 'Modificado' : 'Recibido';
          await updateDoc(orderDocRef, {
            items: updatedItems,
            status: newStatus,
            total: (orderData.total || 0) + cart.reduce((acc, item) => acc + item.price * item.quantity, 0)
          });
        } else {
           await createNewOrder();
        }
      } else {
        await createNewOrder();
      }
      setCart([]);
      setCurrentView('orderStatus');
    } catch (error) {
        console.error("Error placing or updating order: ", error);
    }
  };

  const createNewOrder = async () => {
      const total = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);
      const newOrder = {
        tableNumber: tableNumber,
        items: cart.map(item => ({...item, isNew: true, lineItemId: `db-${Date.now()}-${Math.random()}`})),
        status: 'Recibido' as OrderStatus,
        createdAt: serverTimestamp(),
        waiter: WAITER_NAME,
        total: total,
      };
      const docRef = await addDoc(collection(db, "orders"), newOrder);
      setActiveOrderId(docRef.id);
  }

  const updateOrderStatus = async (orderId: string, status: OrderStatus, items?: OrderItem[]) => {
     try {
        const orderDocRef = doc(db, "orders", orderId);
        let updatePayload: any = { status };
        if (items) {
            updatePayload.items = items;
            const newTotal = items.reduce((acc, item) => acc + item.price * item.quantity, 0);
            updatePayload.total = newTotal;
        }

        if (status === 'En preparación') {
            const orderDoc = await getDoc(orderDocRef);
            if (orderDoc.exists()) {
                const updatedItems = (orderDoc.data().items || []).map((item: OrderItem) => ({ ...item, isNew: false }));
                updatePayload.items = updatedItems;
            }
        }
        await updateDoc(orderDocRef, updatePayload);
     } catch(e) { console.error("Error updating order status: ", e) }
  };
  
  const cancelOrder = (orderId: string) => {
      if (window.confirm('¿Estás seguro de que quieres cancelar este pedido?')) {
          updateOrderStatus(orderId, 'Cancelado');
      }
  }

  const cancelLastItems = async (orderId: string) => {
      const orderToUpdate = orders.find(o => o.id === orderId);
      if (!orderToUpdate) return;

      const itemsToKeep = orderToUpdate.items.filter(item => !item.isNew);
      if (window.confirm('¿Estás seguro de que quieres cancelar los últimos productos agregados?')) {
        await updateOrderStatus(orderId, 'Listo', itemsToKeep);
      }
  }

  const requestBill = (orderId: string) => updateOrderStatus(orderId, 'Cuenta solicitada');
  const requestAdminModification = (orderId: string) => updateOrderStatus(orderId, 'En revisión');

  const finalizeOrder = (orderId: string) => {
    updateOrderStatus(orderId, 'Facturado'); 
    if (orderId === activeOrderId) {
        startNewOrderSession();
    }
  };
  
  const resolveModification = async (orderId: string, updatedItems: OrderItem[]) => {
      try {
          const orderDocRef = doc(db, "orders", orderId);
          const orderDoc = await getDoc(orderDocRef);
          if (!orderDoc.exists()) {
              console.error("Order not found for modification resolution");
              return;
          }
          const originalStatus = orderDoc.data().status as OrderStatus;
          const newTotal = updatedItems.reduce((acc, item) => acc + item.price * item.quantity, 0);
          // If the order was sent for revision from the cashier, return it to the cashier.
          const newStatus: OrderStatus = originalStatus === 'En revisión' ? 'Cuenta solicitada' : 'Recibido';

          await updateDoc(orderDocRef, { items: updatedItems, status: newStatus, total: newTotal });
      } catch (e) { console.error("Error resolving modification: ", e); }
  };

  const addMenuItem = async (item: Omit<MenuItem, 'id'>) => {
    try { await addDoc(collection(db, "menuItems"), item); } catch (e) { console.error("Error adding menu item: ", e); }
  };

  const updateMenuItem = async (updatedItem: MenuItem) => {
    try { await updateDoc(doc(db, "menuItems", updatedItem.id), updatedItem); } catch (e) { console.error("Error updating menu item: ", e); }
  };
  
  const deleteMenuItem = async (itemId: string) => {
    try { await deleteDoc(doc(db, "menuItems", itemId)); } catch (e) { console.error("Error deleting menu item: ", e); }
  };

  const startNewOrderSession = () => {
    setActiveOrderId(null);
    setCart([]);
    setTableNumber(Math.floor(Math.random() * 20) + 1);
    setCurrentView('welcome');
  };

  const handleNavigate = (view: View) => setCurrentView(view);

  const renderView = () => {
    if (!isInitialLoadComplete) return <div className="text-center p-10 text-xl font-semibold">Cargando...</div>;

    switch (currentView) {
      case 'welcome': return <WelcomeScreen onEnter={() => setCurrentView('menu')} />;
      case 'menu':
        return <MenuScreen menuItems={menuItems} cart={cart} onAddToCart={handleAddToCart} onUpdateCartItemQuantity={updateCartItemQuantity} onPlaceOrder={placeOrUpdateOrder} activeOrder={activeOrder} onViewOrder={() => setCurrentView('orderStatus')} tableNumber={tableNumber} />;
      case 'orderStatus':
        return <OrderStatusScreen order={activeOrder} onAddMore={() => setCurrentView('menu')} onRequestBill={requestBill} onNewOrderSession={startNewOrderSession} onCancelOrder={cancelOrder} onCancelLastItems={cancelLastItems} onClose={() => setCurrentView('menu')} />;
      case 'kitchen': return <KitchenScreen orders={orders} onUpdateStatus={updateOrderStatus} />;
      case 'caja': return <CashierScreen orders={orders} onFinalizeOrder={finalizeOrder} onRequestAdminModification={requestAdminModification} onUpdateOrder={updateOrderStatus} />;
      case 'admin':
        return <AdminScreen menuItems={menuItems} orders={orders} onAddMenuItem={addMenuItem} onUpdateMenuItem={updateMenuItem} onDeleteMenuItem={deleteMenuItem} onResolveModification={resolveModification} onCancelOrder={cancelOrder} />;
      default: return <WelcomeScreen onEnter={() => setCurrentView('menu')} />;
    }
  };

  const appStyle: React.CSSProperties = { backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.7), rgba(0, 0, 0, 0.7)), url(${BackgroundImage})`, backgroundSize: 'cover', backgroundPosition: 'center', backgroundAttachment: 'fixed' };

  return (
    <div className="min-h-screen text-white" style={appStyle}>
       <div className="min-h-screen bg-black bg-opacity-50">
        <Navigation onNavigate={handleNavigate} activeView={currentView} />
        <main className="container mx-auto p-4 sm:p-6 lg:p-8 max-w-7xl">{renderView()}</main>
        <footer className="text-center p-4 text-xs text-gray-400 border-t border-gray-800 mt-8 bg-black bg-opacity-30">
          <p>&copy; {new Date().getFullYear()} {RESTAURANT_TITLE}.</p>
          <p className="mt-1">Powered by <a href="https://google.com" target="_blank" rel="noopener noreferrer" className="text-amber-400 hover:underline">Gemini</a></p>
        </footer>
      </div>
    </div>
  );
};

export default App;
