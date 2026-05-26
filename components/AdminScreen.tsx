import React, { useState } from 'react';
import { MenuItem, Order, OrderItem, OrderStatus } from '../types';
import MenuItemForm from './MenuItemForm';
import EditOrderModal from './EditOrderModal';
import { PlusIcon } from './icons/PlusIcon';
import { PencilIcon } from './icons/PencilIcon';
import { TrashIcon } from './icons/TrashIcon';
import { ChevronDownIcon } from './icons/ChevronDownIcon';
import { ExclamationTriangleIcon } from './icons/ExclamationTriangleIcon'; // Import the warning icon

interface AdminScreenProps {
    menuItems: MenuItem[];
    orders: Order[];
    onAddMenuItem: (item: Omit<MenuItem, 'id'>) => void;
    onUpdateMenuItem: (item: MenuItem) => void;
    onDeleteMenuItem: (itemId: string) => void;
    onResolveModification: (orderId: string, updatedItems: OrderItem[]) => void;
    onCancelOrder: (orderId: string) => void;
}

const statusColors: Record<OrderStatus, string> = {
    'Recibido': 'bg-blue-500',
    'Modificado': 'bg-yellow-500',
    'En preparación': 'bg-orange-500',
    'Listo': 'bg-green-500',
    'En revisión': 'bg-purple-500',
    'Cuenta solicitada': 'bg-teal-500',
    'Facturado': 'bg-gray-600',
    'Cancelado': 'bg-red-700',
};

const ActiveOrderRow: React.FC<{ order: Order, onEdit: (order: Order) => void, onCancel: (orderId: string) => void }> = ({ order, onEdit, onCancel }) => {
    const [isExpanded, setIsExpanded] = useState(false);
    const total = order.items.reduce((sum, item) => sum + item.price * item.quantity, 0);

    return (
        <>
            <tr className="border-b border-gray-700 bg-gray-800 hover:bg-gray-700/50">
                <td className="p-4 font-mono text-xs">...{order.id.slice(-6)}</td>
                <td className="p-4 font-semibold">{order.tableNumber}</td>
                <td className="p-4 text-gray-400">{order.waiter}</td>
                <td className="p-4"><span className={`px-2 py-1 text-xs font-bold rounded-full text-white ${statusColors[order.status] || 'bg-gray-500'}`}>{order.status}</span></td>
                <td className="p-4 font-mono">S/ {total.toFixed(2)}</td>
                <td className="p-4 text-right flex items-center justify-end gap-3">
                    <button onClick={() => onEdit(order)} className="text-blue-400 hover:text-blue-300 font-semibold flex items-center gap-1"><PencilIcon className="h-5 w-5" /> Editar</button>
                    <button onClick={() => onCancel(order.id)} className="text-red-500 hover:text-red-400 font-semibold flex items-center gap-1"><TrashIcon className="h-5 w-5" /> Cancelar</button>
                    <button onClick={() => setIsExpanded(!isExpanded)} className="p-1 rounded-full hover:bg-gray-600">
                        <ChevronDownIcon className={`h-6 w-6 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                    </button>
                </td>
            </tr>
            {isExpanded && (
                <tr className="bg-gray-900/50">
                    <td colSpan={6} className="p-4">
                        <div className="pl-8 pr-4">
                            <h4 className="text-md font-semibold text-amber-400 mb-2">Detalle de la Comanda:</h4>
                            <ul className="list-disc list-inside space-y-2 text-gray-300">
                                {order.items.map((item, index) => (
                                    <li key={`${item.id}-${index}`}>
                                        <span className="font-semibold">{item.name}</span> (x{item.quantity})
                                        {item.cookingPreference && <span className="text-sm text-gray-400 italic"> - {item.cookingPreference}</span>}
                                        {item.notes && <span className="text-sm text-gray-400 italic"> - "{item.notes}"</span>}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </td>
                </tr>
            )}
        </>
    );
};

const AdminScreen: React.FC<AdminScreenProps> = ({ menuItems, orders, onAddMenuItem, onUpdateMenuItem, onDeleteMenuItem, onResolveModification, onCancelOrder }) => {
    const [adminView, setAdminView] = useState<'active' | 'menu' | 'modifications' | 'history'>('active');
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
    const [editingOrder, setEditingOrder] = useState<Order | null>(null);

    const handleOpenFormForEdit = (item: MenuItem) => {
        setEditingItem(item);
        setIsFormOpen(true);
    };
    
    const handleOpenFormForAdd = () => {
        // Temporarily disable this function
        // setEditingItem(null);
        // setIsFormOpen(true);
    };

    const handleDeleteMenuItem = (itemId: string) => {
        if(window.confirm('¿Estás seguro de que quieres eliminar este plato del menú?')) {
            onDeleteMenuItem(itemId);
        }
    }

    const handleCancelOrder = (orderId: string) => {
        if (window.confirm('¿Estás seguro de que quieres CANCELAR esta comanda? Esta acción no se puede deshacer.')) {
            onCancelOrder(orderId);
        }
    }

    const handleSaveOrder = (updatedItems: OrderItem[]) => {
        if (editingOrder) {
            onResolveModification(editingOrder.id, updatedItems);
        }
        setEditingOrder(null);
    };
    
    const activeOrders = orders.filter(o => o.status !== 'Facturado' && o.status !== 'Cancelado');
    const ordersForModification = orders.filter(o => o.status === 'En revisión');
    const closedOrders = orders.filter(o => o.status === 'Facturado' || o.status === 'Cancelado');

    const renderOrderTable = (orderList: Order[], title: string, emptyMessage: string, showActions: boolean) => (
        <div>
            <h2 className="text-3xl font-bold text-amber-400 font-serif mb-6">{title} ({orderList.length})</h2>
            <div className="bg-gray-800 rounded-lg shadow-lg overflow-x-auto">
                <table className="w-full text-left">
                    <thead className="border-b border-gray-700">
                        <tr>
                            <th className="p-4">Comanda ID</th>
                            <th className="p-4">Mesa</th>
                            <th className="p-4">Mozo</th>
                            <th className="p-4">Estado</th>
                            <th className="p-4">Total</th>
                            <th className="p-4">Fecha</th>
                            {showActions && <th className="p-4 text-right">Acciones</th>}
                        </tr>
                    </thead>
                    <tbody>
                        {orderList.length === 0 ? (
                            <tr><td colSpan={showActions ? 7 : 6} className="text-center p-8 text-gray-500">{emptyMessage}</td></tr>
                        ) : (
                            orderList.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()).map(order => (
                                <tr key={order.id} className="border-b border-gray-700 hover:bg-gray-700/50">
                                    <td className="p-4 font-mono text-xs">...{order.id.slice(-6)}</td>
                                    <td className="p-4 font-semibold">{order.tableNumber}</td>
                                    <td className="p-4 text-gray-400">{order.waiter}</td>
                                    <td className="p-4"><span className={`px-2 py-1 text-xs font-bold rounded-full text-white ${statusColors[order.status] || 'bg-gray-500'}`}>{order.status}</span></td>
                                    <td className="p-4 font-mono">S/ {order.total.toFixed(2)}</td>
                                    <td className="p-4 text-gray-400 text-sm">{order.createdAt.toLocaleString()}</td>
                                    {showActions && (
                                        <td className="p-4 text-right">
                                            <button onClick={() => setEditingOrder(order)} className="text-blue-400 hover:text-blue-300 font-semibold flex items-center gap-1 justify-end">
                                                Resolver <PencilIcon className="h-5 w-5" />
                                            </button>
                                        </td>
                                    )}
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );

    return (
        <div>
            <div className="mb-6 flex justify-center border-b border-gray-700 flex-wrap">
                <button onClick={() => setAdminView('active')} className={`px-6 py-3 font-semibold transition-colors ${adminView === 'active' ? 'text-amber-400 border-b-2 border-amber-400' : 'text-gray-400 hover:text-white'}`}>Comandas Activas</button>
                <button onClick={() => setAdminView('menu')} className={`px-6 py-3 font-semibold transition-colors ${adminView === 'menu' ? 'text-amber-400 border-b-2 border-amber-400' : 'text-gray-400 hover:text-white'}`}>Gestionar Menú</button>
                <button onClick={() => setAdminView('modifications')} className={`relative px-6 py-3 font-semibold transition-colors ${adminView === 'modifications' ? 'text-amber-400 border-b-2 border-amber-400' : 'text-gray-400 hover:text-white'}`}>
                    Modificaciones
                    {ordersForModification.length > 0 && <span className="absolute top-1 right-1 h-5 w-5 rounded-full bg-red-600 text-white text-xs flex items-center justify-center">{ordersForModification.length}</span>}
                </button>
                <button onClick={() => setAdminView('history')} className={`px-6 py-3 font-semibold transition-colors ${adminView === 'history' ? 'text-amber-400 border-b-2 border-amber-400' : 'text-gray-400 hover:text-white'}`}>Historial</button>
            </div>

            {adminView === 'active' && (
                <div>
                    <h2 className="text-3xl font-bold text-amber-400 font-serif mb-6">Comandas Activas ({activeOrders.length})</h2>
                     <div className="bg-gray-800 rounded-lg shadow-lg overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="border-b border-gray-700">
                                <tr>
                                    <th className="p-4">Comanda ID</th>
                                    <th className="p-4">Mesa</th>
                                    <th className="p-4">Mozo</th>
                                    <th className="p-4">Estado</th>
                                    <th className="p-4">Total</th>
                                    <th className="p-4 text-right">Acciones</th>
                                </tr>
                            </thead>
                            <tbody>
                                {activeOrders.length === 0 ? (
                                    <tr><td colSpan={6} className="text-center p-8 text-gray-500">No hay comandas activas en este momento.</td></tr>
                                ) : (
                                    activeOrders
                                        .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
                                        .map(order => <ActiveOrderRow key={order.id} order={order} onEdit={setEditingOrder} onCancel={handleCancelOrder} />)
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {adminView === 'menu' && (
                 <div>
                    <div className="flex justify-between items-center mb-6">
                        <h1 className="text-3xl font-bold text-amber-400 font-serif">Administrar Menú</h1>
                        <button 
                            onClick={handleOpenFormForAdd} 
                            className="bg-gray-500 text-gray-300 font-bold py-2 px-4 rounded-lg flex items-center gap-2 cursor-not-allowed"
                            disabled
                        >
                            <PlusIcon className="h-5 w-5" />Añadir Plato
                        </button>
                    </div>
                    <div className="bg-red-800 border-l-4 border-red-500 text-white p-4 mb-6 rounded-r-lg shadow-lg">
                        <div className="flex items-center">
                            <ExclamationTriangleIcon className="h-6 w-6 mr-3" />
                            <div>
                                <p className="font-bold">Función en mantenimiento</p>
                                <p>Por favor, no agregar nuevos platos al menú en este momento. La funcionalidad está siendo actualizada.</p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-gray-800 rounded-lg shadow-lg overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="border-b border-gray-700">
                                <tr>
                                    <th className="p-4">Nombre</th>
                                    <th className="p-4">Categoría</th>
                                    <th className="p-4">Precio</th>
                                    <th className="p-4 text-right">Acciones</th>
                                </tr>
                            </thead>
                            <tbody>
                                {menuItems.map(item => (
                                    <tr key={item.id} className="border-b border-gray-700 hover:bg-gray-700/50">
                                        <td className="p-4 font-semibold">{item.name}</td>
                                        <td className="p-4 text-gray-400">{item.category}</td>
                                        <td className="p-4 font-mono">S/ {item.price.toFixed(2)}</td>
                                        <td className="p-4 flex justify-end gap-3">
                                            <button onClick={() => handleOpenFormForEdit(item)} className="text-blue-400 hover:text-blue-300" aria-label="Editar">
                                                <PencilIcon className="h-5 w-5" />
                                            </button>
                                            <button onClick={() => handleDeleteMenuItem(item.id)} className="text-red-500 hover:text-red-400" aria-label="Eliminar">
                                                <TrashIcon className="h-5 w-5" />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
            
            {adminView === 'modifications' && renderOrderTable(ordersForModification, 'Comandas para Modificación', 'No hay comandas pendientes de modificación.', true)}

            {adminView === 'history' && renderOrderTable(closedOrders, 'Historial de Comandas', 'No hay comandas en el historial.', false)}

            {isFormOpen && <MenuItemForm item={editingItem} onClose={() => { setIsFormOpen(false); setEditingItem(null); }} onAdd={onAddMenuItem} onUpdate={onUpdateMenuItem} />}
            {editingOrder && <EditOrderModal order={editingOrder} onClose={() => setEditingOrder(null)} onSave={handleSaveOrder} />}
        </div>
    );
};

export default AdminScreen;
