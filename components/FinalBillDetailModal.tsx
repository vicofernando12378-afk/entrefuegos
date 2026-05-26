import React from 'react';
import { Order } from '../types';
import { XMarkIcon } from './icons/XMarkIcon';

interface FinalBillDetailModalProps {
  order: Order;
  onClose: () => void;
  onConfirm: () => void;
}

const FinalBillDetailModal: React.FC<FinalBillDetailModalProps> = ({ order, onClose, onConfirm }) => {
  const total = order.items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const handleConfirm = () => {
    onConfirm();
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
      <div 
        className="bg-gray-800 rounded-lg shadow-xl w-full max-w-lg max-h-[90vh] flex flex-col"
      >
        <div className="flex justify-between items-center p-4 border-b border-gray-700">
          <h2 className="text-2xl font-bold text-amber-400 font-serif">Detalle Final de Comanda</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>
        
        <div className="p-6 flex-grow overflow-y-auto">
            <div className="mb-4 grid grid-cols-2 gap-2 text-sm text-gray-400">
                <p><strong>Comanda:</strong> {order.id}</p>
                <p><strong>Mesa:</strong> {order.table}</p>
                <p><strong>Mozo:</strong> {order.waiter}</p>
                <p><strong>Fecha:</strong> {order.createdAt.toLocaleString()}</p>
            </div>
            
            <div className="bg-gray-900/50 rounded-lg">
                <table className="w-full text-left">
                    <thead className="border-b border-gray-700 text-sm text-gray-300">
                        <tr>
                            <th className="p-3">Producto</th>
                            <th className="p-3 text-center">Cant.</th>
                            <th className="p-3 text-right">P. Unit.</th>
                            <th className="p-3 text-right">Subtotal</th>
                        </tr>
                    </thead>
                    <tbody>
                        {order.items.map(item => (
                            <tr key={item.id} className="border-b border-gray-700/50">
                                <td className="p-3 font-semibold">{item.name}</td>
                                <td className="p-3 text-center">{item.quantity}</td>
                                <td className="p-3 text-right">S/ {item.price.toFixed(2)}</td>
                                <td className="p-3 text-right font-semibold">S/ {(item.price * item.quantity).toFixed(2)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>

        <div className="p-4 border-t border-gray-700">
            <div className="flex justify-end items-center mb-4 text-lg">
                <span className="text-xl">Total Final a Cobrar: </span>
                <span className="font-bold text-3xl text-amber-400 ml-4">S/ {total.toFixed(2)}</span>
            </div>
            <div className="flex justify-end gap-4">
                <button type="button" onClick={onClose} className="bg-gray-600 hover:bg-gray-500 text-white font-bold py-2 px-6 rounded-lg transition-colors">Cancelar</button>
                <button type="button" onClick={handleConfirm} className="bg-green-600 hover:bg-green-500 text-white font-bold py-2 px-6 rounded-lg transition-colors">Cerrar y Archivar</button>
            </div>
        </div>

      </div>
    </div>
  );
};

export default FinalBillDetailModal;