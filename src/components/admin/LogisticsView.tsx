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
} from 'lucide-react';
import {
  ActionButton,
  CommandModal,
  H2AlertBanner,
  H2Input,
  H2Select,
  H2Textarea,
  KpiCard,
  StatusBadge,
} from '../ui';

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
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--h2-text-primary)] tracking-tight">
            Logistique, Stocks &amp; Commandes Fournisseurs
          </h1>
          <p className="text-xs sm:text-sm text-[var(--h2-text-secondary)] mt-1">
            Suivi temps réel des tubages PVC, crépines, pompes solaires et approvisionnements chantiers.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          {canWriteInventory && (
            <ActionButton
              variant="secondary"
              size="sm"
              icon={<Plus className="w-4 h-4" />}
              onClick={() => {
                setFormError(null);
                setShowItemModal(true);
              }}
            >
              Nouvel Article
            </ActionButton>
          )}
          {canWriteMovements && (
            <ActionButton
              variant="primary"
              size="sm"
              icon={<ArrowLeftRight className="w-4 h-4" />}
              onClick={() => {
                setFormError(null);
                if (!movItemId && inventoryItems[0]?.id) setMovItemId(inventoryItems[0].id);
                setShowMovementModal(true);
              }}
            >
              Mouvement Stock
            </ActionButton>
          )}
          {canWriteOrders && (
            <ActionButton
              variant="outline"
              size="sm"
              icon={<ShoppingCart className="w-4 h-4 text-[var(--h2-accent-primary)]" />}
              onClick={() => {
                setFormError(null);
                if (!orderPartnerId && partners[0]?.id) setOrderPartnerId(partners[0].id);
                setShowOrderModal(true);
              }}
            >
              Commande Fournisseur
            </ActionButton>
          )}
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          title="Références en Stock"
          value={inventoryItems.length}
          unit="articles"
          subtitle="Matériels suivis en dépôt"
          icon={<Boxes className="w-5 h-5" />}
          status={{ tone: 'info', label: 'Catalogue' }}
        />

        <KpiCard
          title="Alertes Seuil Critique"
          value={lowStockCount}
          unit={lowStockCount > 1 ? 'alertes' : 'alerte'}
          subtitle="Articles sous seuil minimal"
          icon={<AlertTriangle className="w-5 h-5" />}
          status={{
            tone: lowStockCount > 0 ? 'warning' : 'nominal',
            label: lowStockCount > 0 ? 'À réapprovisionner' : 'Stock sain',
          }}
        />

        <KpiCard
          title="Valorisation Dépôt"
          value={totalValuation.toLocaleString('fr-FR')}
          unit="FCFA"
          subtitle="Coût d'achat unitaire pondéré"
          icon={<Package className="w-5 h-5" />}
          status={{ tone: 'nominal', label: 'Actif' }}
        />

        <KpiCard
          title="Commandes en Cours"
          value={activeOrdersCount}
          unit="actives"
          subtitle={`Sur ${supplierOrders.length} bons émis`}
          icon={<ShoppingCart className="w-5 h-5" />}
          status={{ tone: activeOrdersCount > 0 ? 'info' : 'neutral', label: 'Approvisionnement' }}
        />
      </div>

      {/* Sub-tabs */}
      <div className="h2-surface flex items-center gap-1.5 p-1.5 rounded-[var(--h2-radius-lg)] text-xs max-w-full overflow-x-auto sm:w-fit">
        <button
          type="button"
          onClick={() => setSubTab('stock')}
          className={`h2-focus-ring px-3 min-h-[36px] py-1.5 rounded-[var(--h2-radius-sm)] font-semibold cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
            subTab === 'stock'
              ? 'bg-[var(--h2-accent-primary)] text-[var(--h2-accent-ink)]'
              : 'text-[var(--h2-text-secondary)] hover:bg-[var(--h2-surface-2)] hover:text-[var(--h2-text-primary)]'
          }`}
        >
          Stock Matériel ({inventoryItems.length})
        </button>
        <button
          type="button"
          onClick={() => setSubTab('movements')}
          className={`h2-focus-ring px-3 min-h-[36px] py-1.5 rounded-[var(--h2-radius-sm)] font-semibold cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
            subTab === 'movements'
              ? 'bg-[var(--h2-accent-primary)] text-[var(--h2-accent-ink)]'
              : 'text-[var(--h2-text-secondary)] hover:bg-[var(--h2-surface-2)] hover:text-[var(--h2-text-primary)]'
          }`}
        >
          Mouvements Chantiers ({stockMovements.length})
        </button>
        <button
          type="button"
          onClick={() => setSubTab('orders')}
          className={`h2-focus-ring px-3 min-h-[36px] py-1.5 rounded-[var(--h2-radius-sm)] font-semibold cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
            subTab === 'orders'
              ? 'bg-[var(--h2-accent-primary)] text-[var(--h2-accent-ink)]'
              : 'text-[var(--h2-text-secondary)] hover:bg-[var(--h2-surface-2)] hover:text-[var(--h2-text-primary)]'
          }`}
        >
          Commandes Fournisseurs ({supplierOrders.length})
        </button>
      </div>

      {/* Tab 1: Stock Matériel */}
      {subTab === 'stock' && (
        <div className="h2-surface rounded-[var(--h2-radius-xl)] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[var(--h2-surface-2)] border-b border-[var(--h2-border-subtle)] text-[var(--h2-text-muted)] uppercase tracking-wider text-[11px] font-semibold">
                <tr>
                  <th className="py-3 px-4">SKU &amp; Article</th>
                  <th className="py-3 px-4">Catégorie &amp; Dépôt</th>
                  <th className="py-3 px-4 text-right">Disponible</th>
                  <th className="py-3 px-4 text-right">Seuil Alerte</th>
                  <th className="py-3 px-4 text-right">Coût Unitaire</th>
                  <th className="py-3 px-4 text-right">Valeur Stock</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--h2-border-subtle)]">
                {inventoryItems.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-[var(--h2-text-muted)]">
                      Aucun article enregistré en stock pour le moment.
                    </td>
                  </tr>
                ) : (
                  inventoryItems.map((item) => {
                    const isLow = item.quantityOnHand <= item.minThreshold;
                    const value = item.quantityOnHand * item.unitCost;
                    return (
                      <tr key={item.id} className="hover:bg-[var(--h2-surface-2)] transition-colors">
                        <td className="py-3.5 px-4">
                          <div className="font-bold text-[var(--h2-text-primary)]">{item.name}</div>
                          <div className="text-[11px] font-mono text-[var(--h2-text-muted)]">{item.sku}</div>
                        </td>
                        <td className="py-3.5 px-4 text-[var(--h2-text-secondary)]">
                          <div>{item.category}</div>
                          <div className="text-[11px] text-[var(--h2-text-muted)]">{item.warehouseLocation}</div>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <div className="font-mono tabular-nums font-bold inline-flex flex-col items-end gap-1">
                            <span
                              className={
                                isLow
                                  ? 'text-[var(--h2-status-warning)]'
                                  : 'text-[var(--h2-text-primary)]'
                              }
                            >
                              {item.quantityOnHand.toLocaleString('fr-FR')} {item.unit}
                            </span>
                            {isLow && <StatusBadge tone="warning" label="Réapprovisionner" />}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[var(--h2-text-muted)]">
                          {item.minThreshold} {item.unit}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[var(--h2-text-secondary)]">
                          {item.unitCost.toLocaleString('fr-FR')} F
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold text-[var(--h2-accent-primary)]">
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
        <div className="h2-surface rounded-[var(--h2-radius-xl)] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[var(--h2-surface-2)] border-b border-[var(--h2-border-subtle)] text-[var(--h2-text-muted)] uppercase tracking-wider text-[11px] font-semibold">
                <tr>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Article</th>
                  <th className="py-3 px-4">Chantier Affecté</th>
                  <th className="py-3 px-4">Motif</th>
                  <th className="py-3 px-4 text-right">Quantité</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--h2-border-subtle)]">
                {stockMovements.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-[var(--h2-text-muted)]">
                      Aucun mouvement de stock consigné pour le moment.
                    </td>
                  </tr>
                ) : (
                  stockMovements.map((m) => (
                    <tr key={m.id} className="hover:bg-[var(--h2-surface-2)] transition-colors">
                      <td className="py-3 px-4 font-mono tabular-nums text-[var(--h2-text-muted)]">
                        {new Date(m.createdAt).toLocaleDateString('fr-FR')}
                      </td>
                      <td className="py-3 px-4">
                        <StatusBadge
                          tone={m.movementType === 'in' ? 'nominal' : m.movementType === 'out' ? 'critical' : 'neutral'}
                          label={
                            m.movementType === 'in'
                              ? 'Entrée dépôt'
                              : m.movementType === 'out'
                                ? 'Sortie chantier'
                                : 'Ajustement'
                          }
                        />
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-semibold text-[var(--h2-text-primary)]">{m.itemName || 'Article'}</div>
                        {m.itemSku && (
                          <div className="text-[11px] font-mono text-[var(--h2-text-muted)]">{m.itemSku}</div>
                        )}
                      </td>
                      <td className="py-3 px-4 font-mono text-[var(--h2-text-secondary)]">
                        {m.siteCode || 'Dépôt central'}
                      </td>
                      <td className="py-3 px-4 text-[var(--h2-text-secondary)] max-w-xs truncate">{m.reason}</td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums font-bold text-[var(--h2-text-primary)]">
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
        <div className="h2-surface rounded-[var(--h2-radius-xl)] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[var(--h2-surface-2)] border-b border-[var(--h2-border-subtle)] text-[var(--h2-text-muted)] uppercase tracking-wider text-[11px] font-semibold">
                <tr>
                  <th className="py-3 px-4">N° Commande</th>
                  <th className="py-3 px-4">Fournisseur &amp; Détail</th>
                  <th className="py-3 px-4">Chantier</th>
                  <th className="py-3 px-4">Livraison Prévue</th>
                  <th className="py-3 px-4 text-right">Montant</th>
                  <th className="py-3 px-4">Statut</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--h2-border-subtle)]">
                {supplierOrders.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-[var(--h2-text-muted)]">
                      Aucun bon de commande fournisseur émis pour le moment.
                    </td>
                  </tr>
                ) : (
                  supplierOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-[var(--h2-surface-2)] transition-colors">
                      <td className="py-3.5 px-4 font-mono font-bold text-[var(--h2-text-primary)]">
                        <div>{order.orderNumber}</div>
                        <div className="text-[10px] font-normal text-[var(--h2-text-muted)]">{order.orderDate}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-[var(--h2-text-primary)]">{order.supplierName}</div>
                        <div className="text-[11px] text-[var(--h2-text-muted)] max-w-xs truncate">
                          {order.category} · {order.itemsSummary}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-[var(--h2-text-secondary)]">
                        {order.siteCode || 'Stock général'}
                      </td>
                      <td className="py-3.5 px-4 font-mono tabular-nums text-[var(--h2-text-muted)]">
                        {order.expectedDeliveryDate || '—'}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums font-bold text-[var(--h2-accent-primary)]">
                        {order.amount.toLocaleString('fr-FR')} FCFA
                      </td>
                      <td className="py-3.5 px-4">
                        <select
                          value={order.status}
                          disabled={!canWriteOrders}
                          aria-label={`Statut commande ${order.orderNumber}`}
                          onChange={(e) =>
                            onUpdateSupplierOrderStatus(order.id, e.target.value as SupplierOrderStatus)
                          }
                          className="h2-focus-ring text-[11px] font-semibold rounded-[var(--h2-radius-sm)] border border-[var(--h2-border-subtle)] bg-[var(--h2-surface-2)] text-[var(--h2-text-primary)] py-1.5 px-2.5 cursor-pointer disabled:opacity-60"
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
      <CommandModal
        isOpen={showItemModal}
        onClose={() => setShowItemModal(false)}
        size="md"
        title="Ajouter un Article au Stock"
        description="Référencement matériel en dépôt central ou chantier"
      >
        <form onSubmit={handleCreateItem} className="space-y-4">
          {formError && <H2AlertBanner tone="critical" title="Validation impossible" message={formError} />}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <H2Input
              label="Code SKU"
              type="text"
              required
              value={sku}
              onChange={(e) => setSku(e.target.value)}
              placeholder="Ex: PVC-125-6M"
              className="font-mono"
            />
            <H2Input
              label="Catégorie"
              type="text"
              required
              value={itemCategory}
              onChange={(e) => setItemCategory(e.target.value)}
            />
          </div>

          <H2Input
            label="Désignation du matériel"
            type="text"
            required
            value={itemName}
            onChange={(e) => setItemName(e.target.value)}
            placeholder="Ex: Tube PVC pression Ø125mm PN16 (6m)"
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <H2Input
              label="Stock initial"
              type="number"
              min={0}
              required
              value={quantityOnHand}
              onChange={(e) => setQuantityOnHand(Number(e.target.value))}
              className="font-mono"
            />
            <H2Input
              label="Unité"
              type="text"
              required
              value={itemUnit}
              onChange={(e) => setItemUnit(e.target.value)}
              placeholder="barre, mètre, kit..."
            />
            <H2Input
              label="Seuil d'alerte"
              type="number"
              min={0}
              required
              value={minThreshold}
              onChange={(e) => setMinThreshold(Number(e.target.value))}
              className="font-mono"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <H2Input
              label="Coût unitaire (FCFA)"
              type="number"
              min={0}
              value={unitCost}
              onChange={(e) => setUnitCost(Number(e.target.value))}
              className="font-mono"
            />
            <H2Input
              label="Lieu de stockage"
              type="text"
              required
              value={warehouseLocation}
              onChange={(e) => setWarehouseLocation(e.target.value)}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <ActionButton type="button" variant="secondary" size="sm" onClick={() => setShowItemModal(false)}>
              Annuler
            </ActionButton>
            <ActionButton type="submit" variant="primary" size="sm" loading={submitting}>
              Ajouter en Stock
            </ActionButton>
          </div>
        </form>
      </CommandModal>

      {/* Modal: Record Stock Movement */}
      <CommandModal
        isOpen={showMovementModal}
        onClose={() => setShowMovementModal(false)}
        size="sm"
        title="Enregistrer un Mouvement de Stock"
        description="Entrée réapprovisionnement, sortie chantier ou ajustement"
      >
        {inventoryItems.length === 0 ? (
          <div className="p-4 text-center space-y-4 text-xs text-[var(--h2-text-secondary)]">
            <p>Créez d&apos;abord au moins un article dans le catalogue de stock.</p>
            <ActionButton variant="secondary" size="sm" onClick={() => setShowMovementModal(false)}>
              Fermer
            </ActionButton>
          </div>
        ) : (
          <form onSubmit={handleCreateMovement} className="space-y-4">
            {formError && <H2AlertBanner tone="critical" title="Mouvement refusé" message={formError} />}

            <H2Select
              label="Article"
              required
              value={movItemId}
              onChange={(e) => setMovItemId(e.target.value)}
              options={inventoryItems.map((i) => ({
                value: i.id,
                label: `${i.sku} · ${i.name} (Dispo: ${i.quantityOnHand} ${i.unit})`,
              }))}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <H2Select
                label="Type de mouvement"
                required
                value={movType}
                onChange={(e) => setMovType(e.target.value as StockMovementType)}
                options={[
                  { value: 'out', label: 'Sortie chantier (-)' },
                  { value: 'in', label: 'Entrée réappro (+)' },
                  { value: 'adjustment', label: 'Ajustement inventaire (=)' },
                ]}
              />
              <H2Input
                label="Quantité"
                type="number"
                min={0.01}
                step="any"
                required
                value={movQty}
                onChange={(e) => setMovQty(Number(e.target.value))}
                className="font-mono"
              />
            </div>

            <H2Select
              label="Chantier Destinataire (Optionnel)"
              value={movSiteId}
              onChange={(e) => setMovSiteId(e.target.value)}
              options={[
                { value: '', label: 'Dépôt central / Hors chantier' },
                ...sites.map((s) => ({ value: s.id, label: `${s.code} - ${s.name}` })),
              ]}
            />

            <H2Input
              label="Motif / Bon de sortie"
              type="text"
              required
              value={movReason}
              onChange={(e) => setMovReason(e.target.value)}
              placeholder="Ex: Dotation tubage chantier Kayar..."
            />

            <div className="flex justify-end gap-2 pt-2">
              <ActionButton type="button" variant="secondary" size="sm" onClick={() => setShowMovementModal(false)}>
                Annuler
              </ActionButton>
              <ActionButton type="submit" variant="primary" size="sm" loading={submitting}>
                Valider le Mouvement
              </ActionButton>
            </div>
          </form>
        )}
      </CommandModal>

      {/* Modal: New Supplier Order */}
      <CommandModal
        isOpen={showOrderModal}
        onClose={() => setShowOrderModal(false)}
        size="md"
        title="Nouvelle Commande Fournisseur"
        description="Émission d'un bon de commande lié au réseau partenaires"
      >
        {partners.length === 0 ? (
          <div className="p-4 text-center space-y-4 text-xs text-[var(--h2-text-secondary)]">
            <p>
              Enregistrez d&apos;abord un fournisseur dans le module <strong>Réseau Partenaires</strong>.
            </p>
            <ActionButton variant="secondary" size="sm" onClick={() => setShowOrderModal(false)}>
              Compris
            </ActionButton>
          </div>
        ) : (
          <form onSubmit={handleCreateOrder} className="space-y-4">
            {formError && <H2AlertBanner tone="critical" title="Commande invalide" message={formError} />}

            <H2Select
              label="Fournisseur Partenaire"
              required
              value={orderPartnerId}
              onChange={(e) => setOrderPartnerId(e.target.value)}
              options={partners.map((pt) => ({
                value: pt.id,
                label: `${pt.companyName} (${pt.region})`,
              }))}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <H2Input
                label="Catégorie"
                type="text"
                required
                value={orderCategory}
                onChange={(e) => setOrderCategory(e.target.value)}
              />
              <H2Select
                label="Chantier Lié"
                value={orderSiteId}
                onChange={(e) => setOrderSiteId(e.target.value)}
                options={[
                  { value: '', label: 'Stock dépôt central' },
                  ...sites.map((s) => ({ value: s.id, label: `${s.code} - ${s.locality}` })),
                ]}
              />
            </div>

            <H2Textarea
              label="Détail de la commande"
              rows={2}
              required
              value={orderSummary}
              onChange={(e) => setOrderSummary(e.target.value)}
              placeholder="Ex: 15 barres PVC Ø125 + 1 pompe immergée 2.2 kW + 6 panneaux 550W"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <H2Input
                label="Montant TTC (FCFA)"
                type="number"
                min={0}
                required
                value={orderAmount}
                onChange={(e) => setOrderAmount(Number(e.target.value))}
                className="font-mono"
              />
              <H2Input
                label="Livraison souhaitée"
                type="date"
                value={orderExpectedDate}
                onChange={(e) => setOrderExpectedDate(e.target.value)}
                className="font-mono"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <ActionButton type="button" variant="secondary" size="sm" onClick={() => setShowOrderModal(false)}>
                Annuler
              </ActionButton>
              <ActionButton type="submit" variant="primary" size="sm" loading={submitting}>
                Créer le Bon
              </ActionButton>
            </div>
          </form>
        )}
      </CommandModal>
    </div>
  );
};
