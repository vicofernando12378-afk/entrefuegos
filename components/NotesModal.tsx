import React, { useState } from 'react';
import { MenuItem } from '../types';

interface NotesModalProps {
  item: MenuItem;
  onClose: () => void;
  onAddToCart: (item: MenuItem, notes: string) => void;
}

const NotesModal: React.FC<NotesModalProps> = ({ item, onClose, onAddToCart }) => {
  const [notes, setNotes] = useState('');

  const handleSubmit = () => {
    onAddToCart(item, notes);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex justify-center items-center z-50">
      <div className="bg-gray-800 rounded-xl shadow-2xl p-8 w-full max-w-lg border border-amber-500/20">
        <h2 className="text-3xl font-bold font-serif text-amber-300 mb-4">Añadir Notas para:</h2>
        <p className="text-xl text-white mb-6 font-semibold">{item.name}</p>
        
        <div className="mb-6">
          <label htmlFor="notes" className="block text-lg font-medium text-gray-300 mb-2">Notas especiales:</label>
          <textarea
            id="notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full h-24 p-3 bg-gray-900 border border-gray-600 rounded-lg text-white focus:ring-2 focus:ring-amber-500 focus:outline-none transition"
            placeholder="Ej: poca sal, sin picante, etc."
          ></textarea>
        </div>

        <div className="flex justify-end gap-4">
          <button onClick={onClose} className="py-2 px-6 bg-gray-600 text-white font-semibold rounded-lg hover:bg-gray-500 transition-colors">
            Cancelar
          </button>
          <button onClick={handleSubmit} className="py-2 px-6 bg-green-600 text-white font-bold rounded-lg hover:bg-green-500 transition-colors shadow-lg">
            Añadir al Pedido
          </button>
        </div>
      </div>
    </div>
  );
};

export default NotesModal;
