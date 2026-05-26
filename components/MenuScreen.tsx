import React, { useState } from 'react';
import { MenuItem, Order, OrderItem } from '../types';
import MenuItemCard from './MenuItemCard';
import CartModal from './CartModal';
import CustomizationModal from './CustomizationModal';
import NotesModal from './NotesModal';
import { CartIcon } from './icons/CartIcon';

interface MenuScreenProps {
  menuItems: MenuItem[];
  cart: OrderItem[];
  activeOrder: Order | null;
  tableNumber: number;
  onAddToCart: (item: MenuItem, customizations?: { cookingPreference?: string; notes?: string }) => void;
  onUpdateCartItemQuantity: (itemId: string, quantity: number) => void;
  onPlaceOrder: () => void;
  onViewOrder: () => void;
}

const CATEGORY_ORDER = [
    { key: 'Entradas', display: 'Entradas' },
    { key: 'Acompañamientos', display: 'Acompañamientos' },
    { key: 'Cortes de Res', display: 'Cortes de Res' },
    { key: 'Otras Carnes', display: 'Otras Carnes' },
    { key: 'Bebidas', display: 'Bebidas' },
    { key: 'Postres', display: 'Postres' },
];

const MenuScreen: React.FC<MenuScreenProps> = ({ menuItems, cart, activeOrder, tableNumber, onAddToCart, onUpdateCartItemQuantity, onPlaceOrder, onViewOrder }) => {
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isInstructionsExpanded, setIsInstructionsExpanded] = useState(false);
  const [customizationItem, setCustomizationItem] = useState<MenuItem | null>(null);
  const [notesModalItem, setNotesModalItem] = useState<MenuItem | null>(null);

  const totalItemsInCart = cart.reduce((total, item) => total + item.quantity, 0);

  const groupedMenuItems = menuItems.reduce<Record<string, MenuItem[]>>((acc, item) => {
    const categoryGroup = item.category;
    if (!acc[categoryGroup]) acc[categoryGroup] = [];
    acc[categoryGroup].push(item);
    return acc;
  }, {});

  const fullInstructions = `Por favor selecciona tu orden. Cuando finalices, haz clic en el carrito para enviarla a nuestra cocina. Si luego de realizado un pedido vas a añadir más platos a tu orden, recuerda siempre hacer clic en el carrito para que sea procesada. ${activeOrder ? ' Para ver el estado de tu pedido o añadir más platos, haz clic en \"Ver Mi Pedido\".' : ''}`;
  const shortInstructions = "Elige tus platos y presiona el carrito para ordenar.";

  const handleAddToCartRequest = (item: MenuItem) => {
    if (item.category === 'Cortes de Res') {
      setCustomizationItem(item);
    } else {
      setNotesModalItem(item);
    }
  };

  const handleAddToCartWithCustomization = (item: MenuItem, customizations: { cookingPreference: string; notes: string }) => {
    onAddToCart(item, customizations);
    setCustomizationItem(null);
  };

  const handleAddToCartWithNotes = (item: MenuItem, notes: string) => {
    onAddToCart(item, { notes });
    setNotesModalItem(null);
  };

  return (
    <div>
      <header className="sticky top-0 z-10 py-4 bg-gray-900/80 backdrop-blur-md border-b border-gray-700/50">
        <div className="mb-4">
          <h1 className="text-4xl font-bold font-cinzel text-[#EADFC9]">NUESTRA CARTA</h1>
          <p className="text-lg font-light font-montserrat text-[#D1CBAF]">Mesa #{tableNumber}</p>
        </div>
        <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
          <div className="text-sm md:max-w-lg text-left font-light leading-normal text-[#D1CBAF]">
            <p className="hidden md:block">{fullInstructions}</p>
            <div className="md:hidden">
              <p>{isInstructionsExpanded ? fullInstructions : shortInstructions}</p>
              <button onClick={() => setIsInstructionsExpanded(!isInstructionsExpanded)} className="text-amber-400 font-bold text-xs mt-1">
                  {isInstructionsExpanded ? 'Ocultar' : 'Ver instrucciones'}
              </button>
            </div>
          </div>
          <div className="flex items-center justify-end gap-4 flex-shrink-0 w-full md:w-auto">
            {activeOrder && (
              <button onClick={onViewOrder} className="bg-amber-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-amber-500 transition-transform duration-300 ease-in-out shadow-lg font-cinzel text-sm">
                VER ESTADO DE MI PEDIDO
              </button>
            )}
            <button onClick={() => setIsCartOpen(true)} className="relative p-2 rounded-full hover:bg-gray-800/60 transition-colors" aria-label="Ver comanda">
              <CartIcon className="h-8 w-8 text-amber-300" />
              {totalItemsInCart > 0 && (
                <span className="absolute top-0 right-0 block h-6 w-6 rounded-full bg-red-600 text-white text-xs font-semibold flex items-center justify-center transform translate-x-1/3 -translate-y-1/3 border-2 border-gray-900">
                  {totalItemsInCart}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="pt-12">
        {CATEGORY_ORDER.map(({ key, display }) => {
            const items = groupedMenuItems[key];
            if (!items || items.length === 0) return null;
            return (
              <section key={key} id={key.toLowerCase()} className="mb-12 pt-4">
                <h2 className="text-3xl font-extrabold mb-6 pb-2 border-b-2 border-amber-500/50 font-cinzel tracking-wide text-[#EADFC9]">{display.toUpperCase()}</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {items.sort((a,b) => (a.price || 0) - (b.price || 0)).map(item => (
                    <MenuItemCard key={item.id} item={item} onAddToCart={() => handleAddToCartRequest(item)} />
                  ))}
                </div>
              </section>
            )
        })}
      </main>

      <CartModal isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} cartItems={cart} onUpdateQuantity={onUpdateCartItemQuantity} onPlaceOrder={onPlaceOrder} isUpdatingOrder={!!activeOrder} />

      {customizationItem && (
        <CustomizationModal
          isOpen={!!customizationItem}
          onClose={() => setCustomizationItem(null)}
          item={customizationItem}
          onAddToCart={handleAddToCartWithCustomization}
        />
      )}

      {notesModalItem && (
        <NotesModal 
          item={notesModalItem}
          onClose={() => setNotesModalItem(null)}
          onAddToCart={handleAddToCartWithNotes}
        />
      )}
    </div>
  );
};

export default MenuScreen;
