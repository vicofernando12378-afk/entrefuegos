import React from 'react';
import { MenuItem } from '../types';
import { PlusIcon } from './icons/PlusIcon';

interface MenuItemCardProps {
  item: MenuItem;
  onAddToCart: (item: MenuItem) => void;
}

const MenuItemCard: React.FC<MenuItemCardProps> = ({ item, onAddToCart }) => {
  // Reemplaza .jpg con .png en la URL de la imagen si es necesario
  const imageUrl = item.image.includes('.jpg') ? item.image.replace(/\.jpg$/, '.png') : item.image;

  return (
    <div className="group relative bg-gray-900/50 rounded-xl overflow-hidden shadow-lg hover:shadow-amber-500/30 transition-all duration-300 ease-in-out transform hover:-translate-y-1 border border-gray-700/50">
      <div className="overflow-hidden aspect-w-16 aspect-h-9">
        <img 
          src={imageUrl} 
          alt={item.name} 
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-in-out"
          // Añadimos un fallback por si la imagen no carga
          onError={(e) => { e.currentTarget.src = 'https://via.placeholder.com/400x225.png?text=Imagen+no+disponible'; }}
        />
      </div>
      <div className="p-5">
        <h3 className="text-xl font-cinzel truncate" style={{ color: '#EADFC9' }}>{item.name}</h3>
        <p className="text-sm mt-1 mb-4 h-10" style={{ fontFamily: 'Montserrat', fontWeight: 300, lineHeight: 1.5, color: '#D1CBAF' }}>{item.description}</p>
        
        <div className="flex justify-between items-center mt-4 pt-4 border-t border-gray-700/50">
          <p className="text-2xl font-semibold">S/ {item.price.toFixed(2)}</p>
          <button 
            onClick={() => onAddToCart(item)}
            className="flex items-center gap-2 bg-amber-500 text-gray-900 font-bold rounded-full py-2 px-4 hover:bg-amber-400 transition-all duration-300 transform hover:scale-105 shadow-md hover:shadow-amber-400/50"
            aria-label={`Agregar ${item.name} a la comanda`}
          >
            <PlusIcon className="h-5 w-5" />
            <span>Agregar</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default MenuItemCard;
