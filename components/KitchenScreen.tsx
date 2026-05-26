import React from 'react';
import { Order, OrderItem, OrderStatus } from '../types';
import { CheckCircleIcon } from './icons/CheckCircleIcon';
import { ChevronRightIcon } from './icons/ChevronRightIcon';

interface KitchenScreenProps {
    orders: Order[];
    onUpdateStatus: (orderId: string, status: OrderStatus) => void;
}

// Función para determinar el nombre a mostrar para un ítem
const getItemDisplayName = (item: OrderItem, allItems: OrderItem[]): string => {
    const isTrulyNew = item.isNew;
    const olderExists = allItems.some(i => i.id === item.id && !i.isNew);

    if (isTrulyNew && olderExists) {
        return `NUEVA (${item.name})`;
    }
    return item.name;
};

const OrderCard: React.FC<{ order: Order; onUpdateStatus: KitchenScreenProps['onUpdateStatus']; nextStatus: OrderStatus | null }> = ({ order, onUpdateStatus, nextStatus }) => {
    // Mapear los items para agruparlos visualmente si es necesario, pero tratar cada uno como una línea
    const displayItems = order.items.map(item => ({
        ...item,
        displayName: getItemDisplayName(item, order.items)
    }));

    return (
        <div className="bg-gray-800 rounded-lg shadow-xl p-6 mb-6 transform hover:scale-105 transition-transform duration-300 ease-in-out border border-gray-700">
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-2xl font-bold font-serif text-amber-300">Mesa {order.table}</h3>
                <span className="text-sm text-gray-400">ID: {order.id.substring(0, 6)}</span>
            </div>
            <ul className="space-y-3 mb-6">
                {displayItems.map(item => (
                    <li 
                        key={item.lineItemId} // Usar el ID de línea único como clave
                        className={`flex justify-between items-center p-2 rounded-md ${item.isNew ? 'bg-amber-500/10' : ''}`}
                    >
                        <span className={`text-gray-200 ${item.isNew ? 'font-bold text-lg text-amber-400' : ''}`}>
                            {item.displayName}
                        </span>
                        <span className={`font-semibold px-3 py-1 text-sm rounded-full ${item.isNew ? 'text-amber-200 bg-amber-600/50' : 'text-gray-300 bg-gray-700'}`}>
                            x{item.quantity}
                        </span>
                    </li>
                ))}
            </ul>
            {nextStatus && (
                <button 
                    onClick={() => onUpdateStatus(order.id, nextStatus)}
                    className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-green-600 text-white font-bold rounded-lg hover:bg-green-500 transition-colors shadow-lg"
                >
                    {nextStatus === 'En preparación' && 'Empezar Preparación'}
                    {nextStatus === 'Listo' && 'Marcar como Listo'}
                    <ChevronRightIcon className="h-5 w-5" />
                </button>
            )}
        </div>
    );
};

const OrderColumn: React.FC<{ title: string; orders: Order[]; onUpdateStatus: KitchenScreenProps['onUpdateStatus']; nextStatus: OrderStatus | null }> = ({ title, orders, onUpdateStatus, nextStatus }) => (
    <div className="bg-gray-900/80 rounded-2xl p-6 w-full lg:w-1/3 shadow-inner">
        <h2 className="text-3xl font-bold text-center mb-8 font-serif text-amber-400 border-b-2 border-amber-500/30 pb-4">{title}</h2>
        <div>
            {orders.length > 0 
                ? orders.sort((a,b) => a.createdAt.getTime() - b.createdAt.getTime()).map(order => <OrderCard key={order.id} order={order} onUpdateStatus={onUpdateStatus} nextStatus={nextStatus} />)
                : <div className="flex flex-col items-center text-center text-gray-500 mt-10">
                    <CheckCircleIcon className="h-16 w-16 text-green-500 mb-4" />
                    <p className="text-xl font-semibold">Todo en orden</p>
                    <p>No hay pedidos pendientes.</p>
                  </div>
            }
        </div>
    </div>
);

const KitchenScreen: React.FC<KitchenScreenProps> = ({ orders, onUpdateStatus }) => {
    const receivedOrders = orders.filter(o => o.status === 'Recibido' || o.status === 'Modificado');
    const inPreparationOrders = orders.filter(o => o.status === 'En preparación');
    const readyOrders = orders.filter(o => o.status === 'Listo');

    return (
        <div className="flex flex-col lg:flex-row gap-8 min-h-screen">
            <OrderColumn title="Recibido" orders={receivedOrders} onUpdateStatus={onUpdateStatus} nextStatus="En preparación" />
            <OrderColumn title="En Preparación" orders={inPreparationOrders} onUpdateStatus={onUpdateStatus} nextStatus="Listo" />
            <OrderColumn title="Listo para Servir" orders={readyOrders} onUpdateStatus={onUpdateStatus} nextStatus={null} />
        </div>
    );
};

export default KitchenScreen;
