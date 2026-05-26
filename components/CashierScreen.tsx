import React, { useState } from 'react';
import { Order, OrderItem } from '../types';
import { ExclamationTriangleIcon } from './icons/ExclamationTriangleIcon';
import FinalBillDetailModal from './FinalBillDetailModal';
import { CheckCircleIcon } from './icons/CheckCircleIcon';

interface CashierScreenProps {
  orders: Order[];
  onFinalizeOrder: (orderId: string) => void;
  onRequestAdminModification: (orderId: string) => void;
  onUpdateOrder: (orderId: string, status: Order['status'], items: OrderItem[]) => void;
}

const CashierOrderCard: React.FC<{ 
    order: Order, 
    onFinalizeOrder: () => void, 
    onConfirmAndDetail: () => void,
    onRequestAdminModification: () => void,
}> = ({ order, onFinalizeOrder, onConfirmAndDetail, onRequestAdminModification }) => {
    const total = order.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const isBillRequested = order.status === 'Cuenta solicitada';
    const isModified = order.status === 'Modificado';

    const cardBorder = isBillRequested ? 'border-amber-400 animate-pulse' : isModified ? 'border-yellow-500' : 'border-transparent';

    return (
        <div className={`bg-gray-800 rounded-lg p-4 shadow-lg border-2 ${cardBorder}`}>
            <div className="flex justify-between items-center border-b border-gray-700 pb-2 mb-3">
                <div>
                    <h3 className="font-bold text-xl text-white">Mesa: {order.tableNumber}</h3>
                    <p className="text-sm text-gray-400">Comanda: {order.id}</p>
                </div>
                <div className="text-right">
                   <p className="font-bold text-2xl text-amber-400">S/ {total.toFixed(2)}</p>
                   {isBillRequested && <p className="text-xs text-amber-400 font-semibold">CUENTA SOLICITADA</p>}
                   {isModified && (
                        <p className="text-xs text-yellow-500 font-semibold flex items-center gap-1 justify-end">
                            <ExclamationTriangleIcon className="h-4 w-4" />
                            MODIFICADO POR ADMIN
                        </p>
                    )}
                </div>
            </div>
            
            <details className="text-gray-400 text-sm cursor-pointer">
                <summary className="hover:text-white">Ver detalles ({order.items.length} items)</summary>
                <ul className="mt-2 pl-4 space-y-2 text-xs">
                  {order.items.map((item, index) => (
                      <li key={`${item.id}-${index}`} className="flex flex-col">
                          <div className="flex justify-between">
                              <span className="font-semibold">{item.name} (x{item.quantity})</span>
                              <span>S/ {(item.price * item.quantity).toFixed(2)}</span>
                          </div>
                          {item.cookingPreference && (
                            <p className="pl-2 text-amber-300/80">↳ Término: {item.cookingPreference}</p>
                          )}
                          {item.notes && (
                            <p className="pl-2 text-sky-300/80 italic">↳ Notas: {item.notes}</p>
                          )}
                      </li>
                  ))}
                </ul>
            </details>
            
            <div className="mt-4 space-y-2">
                {isModified ? (
                    <button
                        onClick={onConfirmAndDetail}
                        className="w-full bg-yellow-600 text-gray-900 font-bold py-2 rounded-lg hover:bg-yellow-500 transition-colors flex items-center justify-center gap-2"
                    >
                        <CheckCircleIcon className="h-5 w-5" />
                        Confirmar y Ver Detalle Final
                    </button>
                ) : isBillRequested ? (
                    <>
                        <button
                            onClick={onFinalizeOrder}
                            className="w-full bg-green-600 text-white font-bold py-2 rounded-lg hover:bg-green-500 transition-colors"
                        >
                            Finalizar y Cobrar
                        </button>
                         <button
                            onClick={onRequestAdminModification}
                            className="w-full bg-blue-600 text-white font-semibold py-2 rounded-lg hover:bg-blue-500 transition-colors text-sm"
                        >
                            Enviar a Admin para Modificación
                        </button>
                    </>
                ) : (
                     <p className="text-center text-gray-500 text-sm py-2">Esperando acción del cliente o cocina...</p>
                )}
            </div>
        </div>
    );
};


const CashierScreen: React.FC<CashierScreenProps> = ({ orders, onFinalizeOrder, onRequestAdminModification, onUpdateOrder }) => {
  const [detailOrder, setDetailOrder] = useState<Order | null>(null);
  
  const activeStatuses: Order['status'][] = ['Cuenta solicitada', 'Modificado', 'Listo', 'En preparación', 'Recibido'];
  const activeOrders = orders
    .filter(o => activeStatuses.includes(o.status))
    .sort((a, b) => activeStatuses.indexOf(a.status) - activeStatuses.indexOf(b.status));

  const handleConfirmAndDetail = (order: Order) => {
      setDetailOrder(order);
  }

  const handleFinalizeFromModal = () => {
      if(detailOrder) {
        onFinalizeOrder(detailOrder.id);
      }
      setDetailOrder(null);
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-amber-400 font-serif mb-6">Panel de Caja</h1>
      
       {activeOrders.length === 0 ? (
            <div className="text-center text-gray-500 pt-20">
                <p className="text-xl">No hay comandas activas en este momento.</p>
            </div>
       ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {activeOrders
                    .map(order => (
                        <CashierOrderCard 
                            key={order.id} 
                            order={order} 
                            onFinalizeOrder={() => onFinalizeOrder(order.id)}
                            onConfirmAndDetail={() => handleConfirmAndDetail(order)}
                            onRequestAdminModification={() => onRequestAdminModification(order.id)}
                        />
                ))}
            </div>
       )}

       {detailOrder && (
            <FinalBillDetailModal 
                order={detailOrder}
                onClose={() => setDetailOrder(null)}
                onConfirm={handleFinalizeFromModal}
            />
       )}
    </div>
  );
};

export default CashierScreen;
