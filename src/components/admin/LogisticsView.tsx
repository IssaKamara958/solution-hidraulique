/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  InventoryItem,
  Partner,
  Site,
  StockMovement,
  StockMovementType,
  SupplierOrder,
  SupplierOrderStatus,
  UserRole,
} from '../../types';
import { hasPermission } from '../../services/permissions';
import {
  inventoryItemCreateSchema,
  stockMovementCreateSchema,
  supplierOrderCreateSchema,
} from '../../services/validation';
import {
  AlertTriangle,
  ArrowLeftRight,
  Boxes,
  Package,
  Plus,
  ShoppingCart,
  X,
} from 'lucide-react';

interface LogisticsViewProps {
  inventoryItems: InventoryItem[];
  stockMovements: StockMovement[];
  supplierOrders: SupplierOrder[];
  partners: Partner[];
  sites: Site[];
  currentRole: UserRole;
  onAddInventoryItem: (input: {
    sku: string;
    name: string;
    category: string;
    unit: string;
    quantityOnHand: number;
    minThreshold: number;
    unitCost: number;
    warehouseLocation: string;
  }) => Promise<void>;
  onRecordStockMovement: (input: {
    itemId: string;
    siteId?: string;
    movementType: StockMovementType;
    quantity: number;
    reason: string;
  }) => Promise<void>;
  onCreateSupplierOrder: (input: {
    orderNumber: string;
    partnerId: string;
    siteId?: string;
    category: string;
    itemsSummary: string;
    amount: number;
    expectedDeliveryDate?: string;
  }) => Promise<void>;
  onUpdateSupplierOrderStatus: (orderId: string, status: SupplierOrderStatus) => Promise<void>;
}

export const LogisticsView: React.FC<LogisticsViewProps> = ({
  inventoryItems,
  stockMovements,
  supplierOrders,
  partners,
  sites,
  currentRole,
  onAddInventoryItem,
  onRecordStockMovement,
  onCreateSupplierOrder,
  onUpdateSupplierOrderStatus,
}) => {
  const [subTab, setSubTab] = useState<'stock' | 'movements' | 'orders'>('stock');
  const [showItemModal, setShowItemModal] = useState(false);
  const [showMovementModal, setShowMovementModal] = useState(false);
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const canWriteInventory = hasPermission(currentRole, 'inventory:write');
  const canWriteMovements = hasPermission(currentRole, 'stock_movements:write');
  const canWriteOrders = hasPermission(currentRole, 'supplier_orders:write');

  // New inventory item state
  const [sku, setSku] = useState('');
  const [itemName, setItemName] = useState('');
  const [itemCategory, setItemCategory] = useState('Tubages & Crépines');
  const [itemUnit, setItemUnit] = useState('barre');
  const [quantityOnHand, setQuantityOnHand] = useState<number>(0);
  const [minThreshold, setMinThreshold] = useState<number>(10);
  const [unitCost, setUnitCost] = useState<number>(25000);
  const [warehouseLocation, setWarehouseLocation] = useState('Dépôt Thiès');

  // Stock movement state
  const [movItemId, setMovItemId] = useState<string>(inventoryItems[0]?.id || '');
  const [movSiteId, setMovSiteId] = useState<string>('');
  const [movType, setMovType] = useState<StockMovementType>('out');
  const [movQty, setMovQty] = useState<number>(1);
  const [movReason, setMovReason] = useState('');

  // Supplier order state
  const [orderPartnerId, setOrderPartnerId] = useState<string>(partners[0]?.id || '');
  const [orderSiteId, setOrderSiteId] = useState<string>('');
  const [orderCategory, setOrderCategory] = useState('Pompes & Solaire');
  const [orderSummary, setOrderSummary] = useState('');
  const [orderAmount, setOrderAmount] = useState<number>(0);
  const [orderExpectedDate, setOrderExpectedDate] = useState('');

  const lowStockCount = inventoryItems.filter((i) => i.quantityOnHand <= i.minThreshold).length;
  const totalValuation = inventoryItems.reduce(
    (sum, i) => sum + Number(i.quantityOnHand) * Number(i.unitCost),
    0
  );
  const activeOrdersCount = supplierOrders.filter(
    (o) => o.status !== 'paid' && o.status !== 'cancelled'
  ).length;

  const handleCreateItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canWriteInventory) return;
    setFormError(null);

    const parsed = inventoryItemCreateSchema.safeParse({
      sku,
      name: itemName,
      category: itemCategory,
      unit: itemUnit,
      quantityOnHand: Number(quantityOnHand),
      minThreshold: Number(minThreshold),
      unitCost: Number(unitCost),
      warehouseLocation,
    });

    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message || 'Veuillez vérifier les champs saisis.');
      return;
    }

    try {
      setSubmitting(true);
      await onAddInventoryItem(parsed.data);
      setShowItemModal(false);
      setSku('');
      setItemName('');
      setQuantityOnHand(0);
    } catch (err: unknown) {
      setFormError(err instanceof Error ? err.message : "Erreur lors de l'ajout de l'article.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateMovement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canWriteMovements) return;
    setFormError(null);

    const effectiveItemId = movItemId || inventoryItems[0]?.id || '';
    const parsed = stockMovementCreateSchema.safeParse({
      itemId: effectiveItemId,
      siteId: movSiteId || undefined,
      movementType: movType,
      quantity: Number(movQty),
      reason: movReason,
    });

    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message || 'Mouvement invalide.');
      return;
    }

    const targetItem = inventoryItems.find((i) => i.id === effectiveItemId);
    if (targetItem && movType === 'out' && Number(movQty) > targetItem.quantityOnHand) {
      setFormError(
        `Stock insuffisant pour ${targetItem.name} (${targetItem.quantityOnHand} ${targetItem.unit} disponible(s)).`
      );
      return;
    }

    try {
      setSubmitting(true);
      await onRecordStockMovement(parsed.data);
      setShowMovementModal(false);
      setMovReason('');
      setMovQty(1);
    } catch (err: unknown) {
      setFormError(err instanceof Error ? err.message : 'Erreur lors du mouvement de stock.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canWriteOrders) return;
    setFormError(null);

    const effectivePartnerId = orderPartnerId || partners[0]?.id || '';
    const parsed = supplierOrderCreateSchema.safeParse({
      partnerId: effectivePartnerId,
      siteId: orderSiteId || undefined,
      category: orderCategory,
      itemsSummary: orderSummary,
      amount: Number(orderAmount),
      expectedDeliveryDate: orderExpectedDate || undefined,
    });

    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message || 'Veuillez vérifier la commande.');
      return;
    }

    const orderNumber = `CMD-${new Date().getFullYear()}-${String(supplierOrders.length + 1).padStart(4, '0')}`;

    try {
      setSubmitting(true);
      await onCreateSupplierOrder({
        orderNumber,
        ...parsed.data,
      });
      setShowOrderModal(false);
      setOrderSummary('');
      setOrderAmount(0);
    } catch (err: unknown) {
      setFormError(err instanceof Error ? err.message : 'Erreur lors de la création de la commande.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Logistique, Stocks &amp; Commandes Fournisseurs
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Suivi temps réel des tubages PVC, crépines, pompes solaires et approvisionnements chantiers.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          {canWriteInventory && (
            <button
              type="button"
              onClick={() => {
                setFormError(null);
                setShowItemModal(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>Nouvel Article</span>
            </button>
          )}
          {canWriteMovements && (
            <button
              type="button"
              onClick={() => {
                setFormError(null);
                if (!movItemId && inventoryItems[0]?.id) setMovItemId(inventoryItems[0].id);
                setShowMovementModal(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap"
            >
              <ArrowLeftRight className="w-4 h-4" />
              <span>Mouvement Stock</span>
            </button>
          )}
          {canWriteOrders && (
            <button
              type="button"
              onClick={() => {
                setFormError(null);
                if (!orderPartnerId && partners[0]?.id) setOrderPartnerId(partners[0].id);
                setShowOrderModal(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap"
            >
              <ShoppingCart className="w-4 h-4 text-teal-600" />
              <span>Commande Fournisseur</span>
            </button>
          )}
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200">
          <div className="flex items-center justify-between text-slate-500 text-[11px] font-semibold uppercase tracking-wider">
            <span>Références en Stock</span>
            <Boxes className="w-4 h-4 text-teal-600" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900 font-mono tabular-nums mt-1">
            {inventoryItems.length}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">Matériels suivis en dépôt</div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200">
          <div className="flex items-center justify-between text-slate-500 text-[11px] font-semibold uppercase tracking-wider">
            <span>Alertes Seuil Critique</span>
            <AlertTriangle className={`w-4 h-4 ${lowStockCount > 0 ? 'text-amber-600' : 'text-slate-400'}`} />
          </div>
          <div
            className={`text-2xl font-extrabold font-mono tabular-nums mt-1 ${
              lowStockCount > 0 ? 'text-amber-600' : 'text-slate-900'
            }`}
          >
            {lowStockCount}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">Articles sous seuil minimal</div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200">
          <div className="flex items-center justify-between text-slate-500 text-[11px] font-semibold uppercase tracking-wider">
            <span>Valorisation Dépôt</span>
            <Package className="w-4 h-4 text-teal-600" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900 font-mono tabular-nums mt-1">
            {totalValuation.toLocaleString('fr-FR')}{' '}
            <span className="text-xs font-sans font-normal text-slate-500">FCFA</span>
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">Coût d&apos;achat unitaire pondéré</div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200">
          <div className="flex items-center justify-between text-slate-500 text-[11px] font-semibold uppercase tracking-wider">
            <span>Commandes en Cours</span>
            <ShoppingCart className="w-4 h-4 text-slate-500" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900 font-mono tabular-nums mt-1">
            {activeOrdersCount}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">Sur {supplierOrders.length} bons émis</div>
        </div>
      </div>

      {/* Sub-tabs */}
      <div className="flex items-center gap-1.5 bg-white p-1.5 rounded-xl border border-slate-200 text-xs max-w-full overflow-x-auto sm:w-fit">
        <button
          type="button"
          onClick={() => setSubTab('stock')}
          className={`px-3 py-1.5 rounded-lg font-medium cursor-pointer whitespace-nowrap shrink-0 ${
            subTab === 'stock' ? 'bg-slate-900 text-white font-semibold' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Stock Matériel ({inventoryItems.length})
        </button>
        <button
          type="button"
          onClick={() => setSubTab('movements')}
          className={`px-3 py-1.5 rounded-lg font-medium cursor-pointer whitespace-nowrap shrink-0 ${
            subTab === 'movements' ? 'bg-slate-900 text-white font-semibold' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Mouvements Chantiers ({stockMovements.length})
        </button>
        <button
          type="button"
          onClick={() => setSubTab('orders')}
          className={`px-3 py-1.5 rounded-lg font-medium cursor-pointer whitespace-nowrap shrink-0 ${
            subTab === 'orders' ? 'bg-slate-900 text-white font-semibold' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Commandes Fournisseurs ({supplierOrders.length})
        </button>
      </div>

      {/* Tab 1: Stock Matériel */}
      {subTab === 'stock' && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider text-[11px] font-semibold">
                <tr>
                  <th className="py-3 px-4">SKU &amp; Article</th>
                  <th className="py-3 px-4">Catégorie &amp; Dépôt</th>
                  <th className="py-3 px-4 text-right">Disponible</th>
                  <th className="py-3 px-4 text-right">Seuil Alerte</th>
                  <th className="py-3 px-4 text-right">Coût Unitaire</th>
                  <th className="py-3 px-4 text-right">Valeur Stock</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {inventoryItems.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-slate-400">
                      Aucun article enregistré en stock pour le moment.
                    </td>
                  </tr>
                ) : (
                  inventoryItems.map((item) => {
                    const isLow = item.quantityOnHand <= item.minThreshold;
                    const value = item.quantityOnHand * item.unitCost;
                    return (
                      <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-3.5 px-4">
                          <div className="font-bold text-slate-900">{item.name}</div>
                          <div className="text-[11px] font-mono text-slate-500">{item.sku}</div>
                        </td>
                        <td className="py-3.5 px-4 text-slate-600">
                          <div>{item.category}</div>
                          <div className="text-[11px] text-slate-400">{item.warehouseLocation}</div>
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono tabular-nums font-bold">
                          <span className={isLow ? 'text-amber-600' : 'text-slate-900'}>
                            {item.quantityOnHand.toLocaleString('fr-FR')} {item.unit}
                          </span>
                          {isLow && (
                            <div className="text-[10px] font-sans font-semibold text-amber-600">
                              Réapprovisionner
                            </div>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-500">
                          {item.minThreshold} {item.unit}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-600">
                          {item.unitCost.toLocaleString('fr-FR')} F
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold text-slate-900">
                          {value.toLocaleString('fr-FR')} FCFA
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 2: Mouvements Chantiers */}
      {subTab === 'movements' && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider text-[11px] font-semibold">
                <tr>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Article</th>
                  <th className="py-3 px-4">Chantier Affecté</th>
                  <th className="py-3 px-4">Motif</th>
                  <th className="py-3 px-4 text-right">Quantité</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {stockMovements.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-slate-400">
                      Aucun mouvement de stock consigné pour le moment.
                    </td>
                  </tr>
                ) : (
                  stockMovements.map((m) => (
                    <tr key={m.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-4 font-mono tabular-nums text-slate-500">
                        {new Date(m.createdAt).toLocaleDateString('fr-FR')}
                      </td>
                      <td className="py-3 px-4 font-semibold">
                        <span
                          className={
                            m.movementType === 'in'
                              ? 'text-teal-700'
                              : m.movementType === 'out'
                                ? 'text-red-600'
                                : 'text-slate-700'
                          }
                        >
                          {m.movementType === 'in'
                            ? 'Entrée dépôt'
                            : m.movementType === 'out'
                              ? 'Sortie chantier'
                              : 'Ajustement'}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-900">{m.itemName || 'Article'}</div>
                        {m.itemSku && <div className="text-[11px] font-mono text-slate-400">{m.itemSku}</div>}
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-600">{m.siteCode || 'Dépôt central'}</td>
                      <td className="py-3 px-4 text-slate-600 max-w-xs truncate">{m.reason}</td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums font-bold text-slate-900">
                        {m.movementType === 'in' ? '+' : m.movementType === 'out' ? '-' : '='}
                        {m.quantity}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: Commandes Fournisseurs */}
      {subTab === 'orders' && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider text-[11px] font-semibold">
                <tr>
                  <th className="py-3 px-4">N° Commande</th>
                  <th className="py-3 px-4">Fournisseur &amp; Détail</th>
                  <th className="py-3 px-4">Chantier</th>
                  <th className="py-3 px-4">Livraison Prévue</th>
                  <th className="py-3 px-4 text-right">Montant</th>
                  <th className="py-3 px-4">Statut</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {supplierOrders.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-slate-400">
                      Aucun bon de commande fournisseur émis pour le moment.
                    </td>
                  </tr>
                ) : (
                  supplierOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                        <div>{order.orderNumber}</div>
                        <div className="text-[10px] font-normal text-slate-400">{order.orderDate}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-slate-900">{order.supplierName}</div>
                        <div className="text-[11px] text-slate-500 max-w-xs truncate">
                          {order.category} · {order.itemsSummary}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-slate-600">{order.siteCode || 'Stock général'}</td>
                      <td className="py-3.5 px-4 font-mono text-slate-500">
                        {order.expectedDeliveryDate || '—'}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums font-bold text-slate-900">
                        {order.amount.toLocaleString('fr-FR')} FCFA
                      </td>
                      <td className="py-3.5 px-4">
                        <select
                          value={order.status}
                          disabled={!canWriteOrders}
                          onChange={(e) =>
                            onUpdateSupplierOrderStatus(order.id, e.target.value as SupplierOrderStatus)
                          }
                          className="text-[11px] font-semibold rounded-md border border-slate-200 bg-white py-1 px-2 focus:outline-none cursor-pointer disabled:opacity-60"
                        >
                          <option value="draft">Brouillon</option>
                          <option value="ordered">Commandée</option>
                          <option value="received">Réceptionnée</option>
                          <option value="paid">Payée</option>
                          <option value="cancelled">Annulée</option>
                        </select>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal: New Inventory Item */}
      {showItemModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="relative bg-white rounded-2xl shadow-2xl max-w-lg w-full border border-slate-200 p-6 my-8">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <h3 className="text-base font-bold text-slate-900">Ajouter un Article au Stock</h3>
              <button
                type="button"
                onClick={() => setShowItemModal(false)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateItem} className="space-y-3.5 text-xs">
              {formError && (
                <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-red-700 font-medium">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Code SKU *
                  </label>
                  <input
                    type="text"
                    required
                    value={sku}
                    onChange={(e) => setSku(e.target.value)}
                    placeholder="Ex: PVC-125-6M"
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Catégorie *
                  </label>
                  <input
                    type="text"
                    required
                    value={itemCategory}
                    onChange={(e) => setItemCategory(e.target.value)}
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Désignation du matériel *
                </label>
                <input
                  type="text"
                  required
                  value={itemName}
                  onChange={(e) => setItemName(e.target.value)}
                  placeholder="Ex: Tube PVC pression Ø125mm PN16 (6m)"
                  className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Stock initial *
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={quantityOnHand}
                    onChange={(e) => setQuantityOnHand(Number(e.target.value))}
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Unité *
                  </label>
                  <input
                    type="text"
                    required
                    value={itemUnit}
                    onChange={(e) => setItemUnit(e.target.value)}
                    placeholder="barre, mètre, kit..."
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Seuil d&apos;alerte *
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={minThreshold}
                    onChange={(e) => setMinThreshold(Number(e.target.value))}
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Coût unitaire (FCFA)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={unitCost}
                    onChange={(e) => setUnitCost(Number(e.target.value))}
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Lieu de stockage
                  </label>
                  <input
                    type="text"
                    required
                    value={warehouseLocation}
                    onChange={(e) => setWarehouseLocation(e.target.value)}
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowItemModal(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-lg font-semibold cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white rounded-lg font-semibold cursor-pointer"
                >
                  {submitting ? 'Enregistrement...' : 'Ajouter en Stock'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Record Stock Movement */}
      {showMovementModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="relative bg-white rounded-2xl shadow-2xl max-w-md w-full border border-slate-200 p-6 my-8">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <h3 className="text-base font-bold text-slate-900">Enregistrer un Mouvement de Stock</h3>
              <button
                type="button"
                onClick={() => setShowMovementModal(false)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {inventoryItems.length === 0 ? (
              <div className="p-4 text-center space-y-3 text-xs text-slate-600">
                <p>Créez d&apos;abord au moins un article dans le catalogue de stock.</p>
                <button
                  type="button"
                  onClick={() => setShowMovementModal(false)}
                  className="px-4 py-2 bg-slate-900 text-white rounded-lg font-semibold cursor-pointer"
                >
                  Fermer
                </button>
              </div>
            ) : (
              <form onSubmit={handleCreateMovement} className="space-y-3.5 text-xs">
                {formError && (
                  <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-red-700 font-medium">
                    {formError}
                  </div>
                )}

                <div>
                  <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Article *
                  </label>
                  <select
                    value={movItemId}
                    onChange={(e) => setMovItemId(e.target.value)}
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs"
                  >
                    {inventoryItems.map((i) => (
                      <option key={i.id} value={i.id}>
                        {i.sku} · {i.name} (Dispo: {i.quantityOnHand} {i.unit})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                      Type de mouvement *
                    </label>
                    <select
                      value={movType}
                      onChange={(e) => setMovType(e.target.value as StockMovementType)}
                      className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs"
                    >
                      <option value="out">Sortie chantier (-)</option>
                      <option value="in">Entrée réappro (+)</option>
                      <option value="adjustment">Ajustement inventaire (=)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                      Quantité *
                    </label>
                    <input
                      type="number"
                      min={0.01}
                      step="any"
                      required
                      value={movQty}
                      onChange={(e) => setMovQty(Number(e.target.value))}
                      className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Chantier Destinataire (Optionnel)
                  </label>
                  <select
                    value={movSiteId}
                    onChange={(e) => setMovSiteId(e.target.value)}
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs"
                  >
                    <option value="">Dépôt central / Hors chantier</option>
                    {sites.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.code} - {s.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Motif / Bon de sortie *
                  </label>
                  <input
                    type="text"
                    required
                    value={movReason}
                    onChange={(e) => setMovReason(e.target.value)}
                    placeholder="Ex: Dotation tubage chantier Kayar..."
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowMovementModal(false)}
                    className="px-4 py-2 bg-slate-100 text-slate-700 rounded-lg font-semibold cursor-pointer"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-4 py-2 bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white rounded-lg font-semibold cursor-pointer"
                  >
                    {submitting ? 'Validation...' : 'Valider le Mouvement'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Modal: New Supplier Order */}
      {showOrderModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="relative bg-white rounded-2xl shadow-2xl max-w-md w-full border border-slate-200 p-6 my-8">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <h3 className="text-base font-bold text-slate-900">Nouvelle Commande Fournisseur</h3>
              <button
                type="button"
                onClick={() => setShowOrderModal(false)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {partners.length === 0 ? (
              <div className="p-4 text-center space-y-3 text-xs text-slate-600">
                <p>
                  Enregistrez d&apos;abord un fournisseur dans le module <strong>Réseau Partenaires</strong>.
                </p>
                <button
                  type="button"
                  onClick={() => setShowOrderModal(false)}
                  className="px-4 py-2 bg-slate-900 text-white rounded-lg font-semibold cursor-pointer"
                >
                  Compris
                </button>
              </div>
            ) : (
              <form onSubmit={handleCreateOrder} className="space-y-3.5 text-xs">
                {formError && (
                  <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-red-700 font-medium">
                    {formError}
                  </div>
                )}

                <div>
                  <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Fournisseur Partenaire *
                  </label>
                  <select
                    value={orderPartnerId}
                    onChange={(e) => setOrderPartnerId(e.target.value)}
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs"
                  >
                    {partners.map((pt) => (
                      <option key={pt.id} value={pt.id}>
                        {pt.companyName} ({pt.region})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                      Catégorie *
                    </label>
                    <input
                      type="text"
                      required
                      value={orderCategory}
                      onChange={(e) => setOrderCategory(e.target.value)}
                      className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                      Chantier Lié
                    </label>
                    <select
                      value={orderSiteId}
                      onChange={(e) => setOrderSiteId(e.target.value)}
                      className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs"
                    >
                      <option value="">Stock dépôt central</option>
                      {sites.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.code} - {s.locality}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Détail de la commande *
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={orderSummary}
                    onChange={(e) => setOrderSummary(e.target.value)}
                    placeholder="Ex: 15 barres PVC Ø125 + 1 pompe immergée 2.2 kW + 6 panneaux 550W"
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                      Montant TTC (FCFA) *
                    </label>
                    <input
                      type="number"
                      min={0}
                      required
                      value={orderAmount}
                      onChange={(e) => setOrderAmount(Number(e.target.value))}
                      className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                      Livraison souhaitée
                    </label>
                    <input
                      type="date"
                      value={orderExpectedDate}
                      onChange={(e) => setOrderExpectedDate(e.target.value)}
                      className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs font-mono"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowOrderModal(false)}
                    className="px-4 py-2 bg-slate-100 text-slate-700 rounded-lg font-semibold cursor-pointer"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-4 py-2 bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white rounded-lg font-semibold cursor-pointer"
                  >
                    {submitting ? 'Création...' : 'Créer le Bon'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
