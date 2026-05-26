import React from 'react';
import { OrderItem } from '../types';
import { PlusIcon } from './icons/PlusIcon';
import { MinusIcon } from './icons/MinusIcon';
import { XMarkIcon } from './icons/XMarkIcon';

interface CartModalProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: OrderItem[];
  onUpdateQuantity: (itemId: string, quantity: number) => void;
  onPlaceOrder: () => void;
  isUpdatingOrder?: boolean;
}

const CartModal: React.FC<CartModalProps> = ({ isOpen, onClose, cartItems, onUpdateQuantity, onPlaceOrder, isUpdatingOrder }) => {
  if (!isOpen) return null;

  const subtotal = cartItems.reduce((total, item) => total + item.price * item.quantity, 0);

  const handlePlaceOrder = () => {
    onPlaceOrder();
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div 
        className="bg-gray-800 rounded-lg shadow-xl w-full max-w-md max-h-[90vh] flex flex-col" 
        onClick={e => e.stopPropagation()}
      >
        <div className="flex justify-between items-center p-4 border-b border-gray-700">
          <h2 className="text-2xl font-cinzel">Mi Comanda</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>

        <div className="p-4 overflow-y-auto flex-grow">
          {cartItems.length === 0 ? (
            <p className="text-center py-8" style={{ fontFamily: 'Montserrat', fontWeight: 300, lineHeight: 1.5, color: '#D1CBAF' }}>Tu comanda está vacía.</p>
          ) : (
            <ul className="divide-y divide-gray-700">
              {cartItems.map(item => (
                <li key={item.id} className="py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between">
                  <div className="flex-grow mb-2 sm:mb-0">
                    <p className="font-cinzel text-lg">{item.name}</p>
                    <p className="text-sm font-montserrat text-gray-400">S/ {item.price.toFixed(2)}</p>
                    {item.cookingPreference && (
                      <p className="text-xs text-amber-300 capitalize font-montserrat">Término: {item.cookingPreference}</p>
                    )}
                    {item.notes && (
                      <p className="text-xs text-sky-300 italic font-montserrat">Notas: {item.notes}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2 self-end sm:self-center">
                    <button onClick={() => onUpdateQuantity(item.id, item.quantity - 1)} className="p-1 rounded-full bg-gray-700 hover:bg-gray-600"><MinusIcon className="h-4 w-4" /></button>
                    <span className="w-8 text-center font-bold text-lg">{item.quantity}</span>
                    <button onClick={() => onUpdateQuantity(item.id, item.quantity + 1)} className="p-1 rounded-full bg-gray-700 hover:bg-gray-600"><PlusIcon className="h-4 w-4" /></button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {cartItems.length > 0 && (
          <div className="p-4 border-t border-gray-700">
            <div className="flex justify-between items-center mb-4">
              <span className="text-lg" style={{ fontFamily: 'Montserrat', fontWeight: 300 }}>Subtotal:</span>
              <span className="text-xl font-bold">S/ {subtotal.toFixed(2)}</span>
            </div>
            <button
              onClick={handlePlaceOrder}
              className="w-full bg-amber-500 text-gray-900 font-bold py-3 rounded-lg text-lg hover:bg-amber-400 transition-colors"
            >
              {isUpdatingOrder ? 'Añadir al Pedido' : 'Confirmar Pedido'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default CartModal;
