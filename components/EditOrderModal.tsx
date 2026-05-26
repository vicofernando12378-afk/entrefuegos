import React, { useState, useEffect } from 'react';
import { Order, OrderItem } from '../types';
import { XMarkIcon } from './icons/XMarkIcon';
import { TrashIcon } from './icons/TrashIcon';

interface EditOrderModalProps {
  order: Order;
  onClose: () => void;
  onSave: (updatedItems: OrderItem[]) => void;
}

const EditOrderModal: React.FC<EditOrderModalProps> = ({ order, onClose, onSave }) => {
  const [items, setItems] = useState<OrderItem[]>([]);

  useEffect(() => {
    // Deep copy to avoid mutating the original order object directly
    setItems(JSON.parse(JSON.stringify(order.items)));
  }, [order]);

  const handleItemChange = (itemId: number, field: 'quantity' | 'price', value: number) => {
    setItems(currentItems =>
      currentItems.map(item =>
        item.id === itemId ? { ...item, [field]: value } : item
      )
    );
  };

  const handleRemoveItem = (itemId: number) => {
      setItems(currentItems => currentItems.filter(item => item.id !== itemId));
  };
  
  const originalTotal = order.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const newTotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(items);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
      <div 
        className="bg-gray-800 rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col"
      >
        <div className="flex justify-between items-center p-4 border-b border-gray-700">
          <h2 className="text-2xl font-bold text-amber-400 font-serif">Editar Comanda #{order.id}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 flex-grow overflow-y-auto">
            <div className="space-y-4">
                {items.map(item => (
                    <div key={item.id} className="grid grid-cols-12 gap-3 items-center bg-gray-700/50 p-3 rounded-lg">
                        <p className="col-span-4 font-semibold">{item.name}</p>
                        <div className="col-span-3">
                            <label className="text-xs text-gray-400">Cantidad</label>
                            <input 
                                type="number"
                                value={item.quantity}
                                onChange={(e) => handleItemChange(item.id, 'quantity', parseInt(e.target.value) || 0)}
                                className="w-full bg-gray-900 p-2 rounded border border-gray-600 focus:outline-none focus:ring-2 focus:ring-amber-500"
                                min="0"
                            />
                        </div>
                        <div className="col-span-3">
                            <label className="text-xs text-gray-400">Precio Unit. (S/)</label>
                             <input 
                                type="number"
                                value={item.price}
                                onChange={(e) => handleItemChange(item.id, 'price', parseFloat(e.target.value) || 0)}
                                className="w-full bg-gray-900 p-2 rounded border border-gray-600 focus:outline-none focus:ring-2 focus:ring-amber-500"
                                min="0"
                                step="0.01"
                            />
                        </div>
                        <p className="col-span-1 text-right font-semibold">
                            S/ {(item.price * item.quantity).toFixed(2)}
                        </p>
                        <div className="col-span-1 text-right">
                           <button type="button" onClick={() => handleRemoveItem(item.id)} className="text-red-500 hover:text-red-400" aria-label="Exonerar cobro">
                                <TrashIcon className="h-5 w-5" />
                           </button>
                        </div>
                    </div>
                ))}
            </div>
        </form>

        <div className="p-4 border-t border-gray-700">
            <div className="flex justify-between items-center mb-4 text-lg">
                <div>
                    <span>Total Original: </span>
                    <span className="font-semibold text-gray-400 line-through">S/ {originalTotal.toFixed(2)}</span>
                </div>
                 <div>
                    <span>Nuevo Total: </span>
                    <span className="font-bold text-2xl text-amber-400">S/ {newTotal.toFixed(2)}</span>
                </div>
            </div>
            <div className="flex justify-end gap-4">
                <button type="button" onClick={onClose} className="bg-gray-600 hover:bg-gray-500 text-white font-bold py-2 px-6 rounded-lg transition-colors">Cancelar</button>
                <button type="button" onClick={handleSubmit} className="bg-amber-500 hover:bg-amber-400 text-gray-900 font-bold py-2 px-6 rounded-lg transition-colors">Guardar Cambios</button>
            </div>
        </div>

      </div>
    </div>
  );
};

export default EditOrderModal;