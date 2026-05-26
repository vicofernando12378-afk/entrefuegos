import React, { useState } from 'react';
import { Order } from '../types';
import graciasVideo from '/assets/gracias.mp4';
import { XIcon } from './icons/XIcon'; // Import the X icon

interface OrderStatusScreenProps {
  order: Order | null;
  onAddMore: () => void;
  onRequestBill: (orderId: string) => void;
  onNewOrderSession: () => void;
  onCancelOrder: (orderId: string) => void;
  onCancelLastItems: (orderId: string) => void;
  onClose: () => void; // Add a new prop for closing the modal/view
}

const OrderStatusScreen: React.FC<OrderStatusScreenProps> = ({ order, onAddMore, onRequestBill, onNewOrderSession, onCancelOrder, onCancelLastItems, onClose }) => {
  const [isMuted, setIsMuted] = useState(true);

  if (!order) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-150px)] text-center bg-gray-800 p-8 rounded-lg shadow-xl">
        <h2 className="text-3xl font-bold font-cinzel mb-4 text-[#EADFC9]">No hay ninguna orden activa.</h2>
        <div className="flex flex-col gap-4 w-full max-w-xs">
          <button
            onClick={onAddMore}
            className="bg-amber-500 text-gray-900 font-bold py-3 px-8 rounded-lg text-lg hover:bg-amber-400 transition-colors font-cinzel"
          >
            CREAR NUEVA COMANDA
          </button>
          <button
            onClick={onClose} // Go back to the menu
            className="bg-gray-600 text-white font-bold py-2 px-6 rounded-lg hover:bg-gray-500 transition-colors"
          >
            Volver al Menú
          </button>
        </div>
      </div>
    );
  }

  if (order.status === 'Facturado' || order.status === 'Cuenta solicitada') {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-200px)] text-center bg-gray-900 p-8 rounded-lg shadow-xl relative overflow-hidden">
        <video autoPlay loop muted={isMuted} playsInline className="absolute top-0 left-0 w-full h-full object-cover opacity-30" src={graciasVideo} />
        <button onClick={() => setIsMuted(!isMuted)} className="absolute top-4 left-4 bg-amber-500 text-gray-900 font-bold py-2 px-4 rounded-lg text-md hover:bg-amber-400 transition-all shadow-lg transform hover:scale-105 z-20">
          {isMuted ? 'Activar Sonido' : 'Silenciar'}
        </button>
        <div className="relative z-10 flex flex-col items-center justify-center">
          <h2 className="text-4xl font-bold font-cinzel mb-4 text-[#EADFC9]">¡Gracias por tu visita!</h2>
          <p className="text-lg mb-8 font-light font-montserrat text-[#D1CBAF]">Esperamos que hayas disfrutado de la experiencia en Entrefuegos.</p>
          <button onClick={onNewOrderSession} className="bg-green-600 text-white font-bold py-3 px-8 rounded-lg text-lg hover:bg-green-500 transition-colors font-cinzel">
            INICIAR UNA NUEVA SESIÓN
          </button>
        </div>
      </div>
    );
  }

  const total = order.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const { title, message, showBillButton, isFinalState, canCancel } = getStatusContent(order.status);
  const hasNewItems = order.items.some(item => item.isNew);

  return (
    <div className="relative flex flex-col items-center justify-center min-h-[calc(100vh-200px)] text-center bg-gray-800 p-8 rounded-lg shadow-xl">
      {/* --- Close Button --- */}
      <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors flex items-center gap-2">
        <XIcon className="h-6 w-6" />
        <span className="font-semibold">Cerrar</span>
      </button>

      <h2 className="text-3xl font-bold font-cinzel mb-2 text-[#EADFC9]">{title}</h2>
      <p className="text-lg mb-4 font-light font-montserrat text-[#D1CBAF]">Comanda <span className="font-bold text-white">Nº {order.id.substring(0,5)}...</span></p>
      
      <div className="my-8 p-6 border-2 border-dashed border-gray-600 rounded-lg w-full max-w-md">
        <p className={`text-xl font-bold mb-6 ${order.status === 'Listo' ? 'text-green-400 animate-pulse' : ''}`}>
          <span className="font-light leading-normal text-[#D1CBAF]">{message}</span>
        </p>
        <div className="text-left space-y-3 mb-6">
          {order.items.map((item, index) => (
            <div key={`${item.id}-${index}`} className="border-b border-gray-700/50 pb-2 last:border-b-0">
              <div className="flex justify-between items-center">
                <span className={`font-cinzel text-white ${item.isNew ? 'text-yellow-300' : ''}`}>{item.name} <span className="text-gray-400 font-sans">x{item.quantity}</span>{item.isNew && <span className="text-yellow-400 text-xs ml-2 font-sans"> (Nuevo)</span>}</span>
                <span className="font-mono text-white">S/ {(item.price * item.quantity).toFixed(2)}</span>
              </div>
              {item.cookingPreference && <p className="text-amber-300/80 text-sm pl-2">↳ Término: {item.cookingPreference}</p>}
              {item.notes && <p className="text-sky-300/80 text-sm italic pl-2">↳ Notas: {item.notes}</p>}
            </div>
          ))}
        </div>
        <div className="border-t border-gray-600 pt-4 mt-4">
          <div className="flex justify-between items-center text-xl font-bold text-white">
            <span className="font-light">Total</span>
            <span className="font-mono">S/ {total.toFixed(2)}</span>
          </div>
        </div>
      </div>
      
      <div className="w-full max-w-sm space-y-4">
        {showBillButton && (
           <button onClick={() => onRequestBill(order.id)} className="bg-blue-600 text-white font-bold py-3 px-8 rounded-lg text-lg hover:bg-blue-500 transition-colors w-full font-cinzel">
              YA TERMINAMOS, PEDIR LA CUENTA
            </button>
        )}
        {!isFinalState && (
          <>
            <button onClick={onAddMore} className="bg-gray-600 text-white font-bold py-3 px-8 rounded-lg text-lg hover:bg-gray-500 transition-colors w-full font-cinzel">
                AGREGAR MÁS A MI PEDIDO
            </button>
            {canCancel && (
                hasNewItems && order.status === 'Modificado' ? (
                    <button onClick={() => onCancelLastItems(order.id)} className="bg-yellow-800 text-white font-semibold py-2 px-6 rounded-lg text-md hover:bg-yellow-700 transition-colors w-full border border-yellow-700 font-cinzel">
                        CANCELAR ÚLTIMOS AGREGADOS
                    </button>
                ) : (
                    <button onClick={() => onCancelOrder(order.id)} className="bg-red-800 text-white font-semibold py-2 px-6 rounded-lg text-md hover:bg-red-700 transition-colors w-full border border-red-700 font-cinzel">
                        CANCELAR PEDIDO
                    </button>
                )
            )}
          </>
        )}
      </div>

       <div className="mt-12 border-t border-gray-700 pt-6 w-full max-w-sm text-center">
          <p className="text-sm mb-2 font-light text-[#D1CBAF]">¿Deseas empezar de nuevo?</p>
          <button onClick={onNewOrderSession} className="text-gray-400 hover:text-white hover:bg-red-800/50 font-semibold py-2 px-4 rounded-lg transition-colors text-sm border border-transparent hover:border-red-700 font-cinzel">
              FINALIZAR SESIÓN Y EMPEZAR DE CERO
          </button>
      </div>
    </div>
  );
};

// Helper function to avoid repeating switch statement
const getStatusContent = (status: string) => {
  switch (status) {
    case 'Recibido': return { title: "¡GRACIAS POR TU PEDIDO!", message: "Recibimos tu pedido. ¡Nuestros parrilleros ya están encendiendo las brasas!", canCancel: true };
    case 'Modificado': return { title: "¡PEDIDO ACTUALIZADO!", message: "Hemos actualizado tu pedido. En breve se reflejarán los cambios.", canCancel: true };
    case 'En preparación': return { title: "¡MANOS A LA OBRA!", message: "Tu pedido está siendo preparado con esmero.", canCancel: true };
    case 'En revisión': return { title: "PEDIDO EN REVISIÓN", message: "Un administrador está revisando la comanda. Gracias por tu paciencia.", canCancel: false };
    case 'Listo': return { title: "¡BUEN PROVECHO!", message: "¡LISTO! Ya nos acercamos con tus deliciosos platos.", canCancel: false, showBillButton: true };
    case 'Cancelado': return { title: "PEDIDO CANCELADO", message: "Tu pedido ha sido cancelado. Habla con nuestro personal si necesitas ayuda.", isFinalState: true, canCancel: false };
    default: return { title: `ESTADO: ${status.toUpperCase()}`, message: "", canCancel: false };
  }
};

export default OrderStatusScreen;
