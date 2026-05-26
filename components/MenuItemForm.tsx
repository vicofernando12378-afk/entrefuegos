import React, { useState, useEffect } from 'react';
import { MenuItem } from '../types';
import { XMarkIcon } from './icons/XMarkIcon';

interface MenuItemFormProps {
  item: MenuItem | null;
  onClose: () => void;
  onAdd: (item: Omit<MenuItem, 'id' | 'image'>) => void;
  onUpdate: (item: MenuItem) => void;
}

const MenuItemForm: React.FC<MenuItemFormProps> = ({ item, onClose, onAdd, onUpdate }) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: 0,
    category: '',
  });

  useEffect(() => {
    if (item) {
      setFormData({
        name: item.name,
        description: item.description,
        price: item.price,
        category: item.category,
      });
    } else {
       setFormData({ name: '', description: '', price: 0, category: '' });
    }
  }, [item]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: name === 'price' ? parseFloat(value) || 0 : value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (item) {
      onUpdate({ ...item, ...formData });
    } else {
      onAdd(formData);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
      <div 
        className="bg-gray-800 rounded-lg shadow-xl w-full max-w-lg max-h-[90vh] flex flex-col"
      >
        <div className="flex justify-between items-center p-4 border-b border-gray-700">
          <h2 className="text-2xl font-bold text-amber-400 font-serif">{item ? 'Editar Plato' : 'Añadir Plato'}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto">
          <div>
            <label htmlFor="name" className="block mb-1 font-semibold">Nombre del Plato</label>
            <input type="text" id="name" name="name" value={formData.name} onChange={handleChange} required className="w-full bg-gray-700 p-2 rounded border border-gray-600 focus:outline-none focus:ring-2 focus:ring-amber-500" />
          </div>
          <div>
            <label htmlFor="description" className="block mb-1 font-semibold">Descripción</label>
            <textarea id="description" name="description" value={formData.description} onChange={handleChange} required rows={3} className="w-full bg-gray-700 p-2 rounded border border-gray-600 focus:outline-none focus:ring-2 focus:ring-amber-500"></textarea>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="price" className="block mb-1 font-semibold">Precio (S/)</label>
              <input type="number" id="price" name="price" value={formData.price} onChange={handleChange} required min="0" step="0.1" className="w-full bg-gray-700 p-2 rounded border border-gray-600 focus:outline-none focus:ring-2 focus:ring-amber-500" />
            </div>
            <div>
              <label htmlFor="category" className="block mb-1 font-semibold">Categoría</label>
              <input type="text" id="category" name="category" value={formData.category} onChange={handleChange} required className="w-full bg-gray-700 p-2 rounded border border-gray-600 focus:outline-none focus:ring-2 focus:ring-amber-500" />
            </div>
          </div>
          <div className="pt-4 flex justify-end gap-4">
            <button type="button" onClick={onClose} className="bg-gray-600 hover:bg-gray-500 text-white font-bold py-2 px-6 rounded-lg transition-colors">Cancelar</button>
            <button type="submit" className="bg-amber-500 hover:bg-amber-400 text-gray-900 font-bold py-2 px-6 rounded-lg transition-colors">{item ? 'Actualizar' : 'Guardar'}</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default MenuItemForm;
