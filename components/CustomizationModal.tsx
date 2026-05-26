import React, { useState, useEffect } from 'react';
import { MenuItem } from '../types';
import { XMarkIcon } from './icons/XMarkIcon';

interface CustomizationModalProps {
  isOpen: boolean;
  onClose: () => void;
  item: MenuItem | null;
  onAddToCart: (item: MenuItem, customizations: { cookingPreference: string; notes: string }) => void;
}

const COOKING_PREFERENCES = ['Termino Medio', '3/4', 'Cocido'];

const CustomizationModal: React.FC<CustomizationModalProps> = ({ isOpen, onClose, item, onAddToCart }) => {
  const [cookingPreference, setCookingPreference] = useState('Termino Medio');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (isOpen) {
      // Reset state when modal opens
      setCookingPreference('Termino Medio');
      setNotes('');
    }
  }, [isOpen]);

  if (!isOpen || !item) {
    return null;
  }

  const handleSubmit = () => {
    onAddToCart(item, { cookingPreference, notes });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex justify-center items-center z-50 p-4" onClick={onClose}>
      <div className="bg-gray-900 rounded-2xl shadow-2xl w-full max-w-md mx-auto p-6 border border-gray-700" onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold font-cinzel text-amber-300">Personaliza tu {item.name}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <XMarkIcon className="h-8 w-8" />
          </button>
        </div>

        <div className="space-y-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-200 mb-3">Término de Cocción</h3>
            <div className="flex flex-wrap gap-3">
              {COOKING_PREFERENCES.map(pref => (
                <button
                  key={pref}
                  onClick={() => setCookingPreference(pref)}
                  className={`px-4 py-2 rounded-lg font-semibold transition-colors duration-200 text-sm md:text-base w-full text-center ${cookingPreference === pref ? 'bg-amber-500 text-gray-900' : 'bg-gray-800 text-gray-300 hover:bg-gray-700'}`}>
                  {pref}
                </button>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold text-gray-200 mb-2">Notas Especiales</h3>
            <textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="Ej: sin sal, con poca pimienta, etc."
              className="w-full h-24 p-3 bg-gray-800 text-white rounded-lg border border-gray-600 focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition"
            />
          </div>
        </div>

        <div className="mt-8">
          <button
            onClick={handleSubmit}
            className="w-full bg-amber-600 text-white font-bold py-3 px-6 rounded-lg hover:bg-amber-500 transition-transform transform hover:scale-105 text-lg"
          >
            Añadir a la Orden
          </button>
        </div>
      </div>
    </div>
  );
};

export default CustomizationModal;
