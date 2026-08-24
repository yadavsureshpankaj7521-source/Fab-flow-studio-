import React, { useState, useMemo } from 'react';
import {
  Boxes,
  AlertTriangle,
  Plus,
  Search,
  Filter,
  ArrowUpDown,
  TrendingDown,
  PackageCheck,
  PackageX,
  RefreshCw,
  Edit2,
  Trash2,
  CheckCircle2,
  X,
  ExternalLink,
  ChevronRight,
  Sparkles,
  Download,
  Upload,
  Layers,
  Zap,
  ShoppingBag,
  DollarSign,
  AlertCircle,
  BellRing,
} from 'lucide-react';
import { InventoryItem, LanguageMode } from '../types';

interface InventoryManagerProps {
  language: LanguageMode;
}

const INITIAL_INVENTORY: InventoryItem[] = [
  {
    id: 'inv-1',
    materialName: 'Cast Acrylic Sheet (Clear 3mm)',
    category: 'Cast Acrylic',
    currentStock: 4,
    unit: 'Sheets',
    minThreshold: 8,
    unitCost: 1450,
    currency: '₹',
    supplier: 'Apex Polymers Delhi',
    locationBin: 'Rack A-02 (Flat)',
    lastRestockedDate: '2026-08-10',
    dimensions: '1220 x 2440 mm (4x8 ft)',
    notes: 'High demand for edge-lit LED night lamps & acrylic trophies.',
  },
  {
    id: 'inv-2',
    materialName: 'Cast Acrylic Sheet (Black Glossy 3mm)',
    category: 'Cast Acrylic',
    currentStock: 12,
    unit: 'Sheets',
    minThreshold: 6,
    unitCost: 1650,
    currency: '₹',
    supplier: 'Apex Polymers Delhi',
    locationBin: 'Rack A-03 (Flat)',
    lastRestockedDate: '2026-08-15',
    dimensions: '1220 x 2440 mm (4x8 ft)',
    notes: 'Used for 3D sign base backing & trophy plinths.',
  },
  {
    id: 'inv-3',
    materialName: 'Gold Mirror Cast Acrylic (2mm)',
    category: 'Cast Acrylic',
    currentStock: 2,
    unit: 'Sheets',
    minThreshold: 5,
    unitCost: 2200,
    currency: '₹',
    supplier: 'Shree Acrylics Mumbai',
    locationBin: 'Rack A-05 (Mirror Shelf)',
    lastRestockedDate: '2026-07-28',
    dimensions: '1220 x 1830 mm (4x6 ft)',
    notes: 'CRITICAL: Cut with mirror face DOWN in laser to avoid reflection flashback into CO2 optics.',
  },
  {
    id: 'inv-4',
    materialName: 'Calibrated Birch Plywood (4mm)',
    category: 'Wood & MDF',
    currentStock: 18,
    unit: 'Sheets',
    minThreshold: 10,
    unitCost: 850,
    currency: '₹',
    supplier: 'Greenply Crafts Dist.',
    locationBin: 'Rack W-01 (Vertical)',
    lastRestockedDate: '2026-08-18',
    dimensions: '1220 x 2440 mm (4x8 ft)',
    notes: 'Zero void core for clean laser fretwork and jigsaw puzzles.',
  },
  {
    id: 'inv-5',
    materialName: 'Interior Moisture-Resistant MDF (6mm)',
    category: 'Wood & MDF',
    currentStock: 3,
    unit: 'Sheets',
    minThreshold: 10,
    unitCost: 550,
    currency: '₹',
    supplier: 'Action TESA Hub',
    locationBin: 'Rack W-04 (Flat)',
    lastRestockedDate: '2026-08-05',
    dimensions: '1220 x 2440 mm (4x8 ft)',
    notes: 'High density core for 3D CNC carving & mandir jali screens.',
  },
  {
    id: 'inv-6',
    materialName: 'Oracal 651 Permanent Outdoor Vinyl (Gloss White)',
    category: 'Vinyl & Film',
    currentStock: 15,
    unit: 'Meters',
    minThreshold: 25,
    unitCost: 120,
    currency: '₹',
    supplier: 'Orafol India Direct',
    locationBin: 'Roll Cart V-01',
    lastRestockedDate: '2026-08-01',
    dimensions: '610mm x 50m Roll',
    notes: 'Vehicle graphics & outdoor shopfront lettering.',
  },
  {
    id: 'inv-7',
    materialName: 'Direct-to-Film (DTF) Double Matte PET Film',
    category: 'Vinyl & Film',
    currentStock: 8,
    unit: 'Meters',
    minThreshold: 20,
    unitCost: 180,
    currency: '₹',
    supplier: 'Colorjet Supplies',
    locationBin: 'Roll Cart DTF-01',
    lastRestockedDate: '2026-08-12',
    dimensions: '600mm x 100m Roll',
    notes: 'High-release coating for hot/cold peel textile printing.',
  },
  {
    id: 'inv-8',
    materialName: 'Solid Beech Wood LED Light Base (150mm Oval with USB)',
    category: 'Printing Blanks',
    currentStock: 14,
    unit: 'Pieces',
    minThreshold: 25,
    unitCost: 220,
    currency: '₹',
    supplier: 'FabTech Imports Surat',
    locationBin: 'Bin B-12',
    lastRestockedDate: '2026-08-16',
    dimensions: '150 x 45 x 30 mm (Slot: 3.2mm)',
    notes: 'Warm white LEDs + touch dimmer button.',
  },
  {
    id: 'inv-9',
    materialName: 'Aluminium Composite Panel (ACP 3mm Brush Silver)',
    category: 'Metal & Composites',
    currentStock: 7,
    unit: 'Sheets',
    minThreshold: 4,
    unitCost: 1350,
    currency: '₹',
    supplier: 'Aludecor Hub',
    locationBin: 'Rack M-01',
    lastRestockedDate: '2026-08-14',
    dimensions: '1220 x 2440 mm',
    notes: 'Architectural signage & CNC v-groove bending.',
  },
  {
    id: 'inv-10',
    materialName: 'Solid Carbide 1-Flute Spiral Endmill (3.175mm / 1/8")',
    category: 'Consumables & Tooling',
    currentStock: 3,
    unit: 'Bits',
    minThreshold: 8,
    unitCost: 350,
    currency: '₹',
    supplier: 'Amana Tool Distributor',
    locationBin: 'Tool Chest Drawer 2',
    lastRestockedDate: '2026-07-20',
    dimensions: '1/8" Shank, 12mm CEL, Upcut',
    notes: 'Best for acrylic & aluminum cutting with zero chip weld.',
  },
];

export const InventoryManager: React.FC<InventoryManagerProps> = ({ language }) => {
  const [items, setItems] = useState<InventoryItem[]>(() => {
    const saved = localStorage.getItem('fabflow_inventory_stock');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return INITIAL_INVENTORY;
      }
    }
    return INITIAL_INVENTORY;
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [stockStatusFilter, setStockStatusFilter] = useState<'All' | 'LowStock' | 'Adequate'>('All');
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [adjustmentItemId, setAdjustmentItemId] = useState<string | null>(null);
  const [adjustmentDelta, setAdjustmentDelta] = useState<number>(1);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Save to localStorage whenever items change
  const saveInventory = (newItems: InventoryItem[]) => {
    setItems(newItems);
    localStorage.setItem('fabflow_inventory_stock', JSON.stringify(newItems));
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Low stock calculation
  const lowStockItems = useMemo(() => {
    return items.filter((item) => item.currentStock <= item.minThreshold);
  }, [items]);

  const totalValuation = useMemo(() => {
    return items.reduce((sum, item) => sum + item.currentStock * item.unitCost, 0);
  }, [items]);

  const totalSKUs = items.length;

  const categories = useMemo(() => {
    const set = new Set(items.map((i) => i.category));
    return ['All', ...Array.from(set)];
  }, [items]);

  // Filtered Items
  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchesSearch =
        item.materialName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.supplier.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.locationBin.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
      const isLow = item.currentStock <= item.minThreshold;
      const matchesStatus =
        stockStatusFilter === 'All' ||
        (stockStatusFilter === 'LowStock' && isLow) ||
        (stockStatusFilter === 'Adequate' && !isLow);

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [items, searchQuery, selectedCategory, stockStatusFilter]);

  // Quick Stock Adjustment (+/-)
  const handleQuickAdjust = (id: string, delta: number) => {
    const updated = items.map((item) => {
      if (item.id === id) {
        const nextStock = Math.max(0, item.currentStock + delta);
        return {
          ...item,
          currentStock: nextStock,
          lastRestockedDate: delta > 0 ? new Date().toISOString().split('T')[0] : item.lastRestockedDate,
        };
      }
      return item;
    });
    saveInventory(updated);
    showToast(
      delta > 0
        ? `Added ${delta} to stock!`
        : `Deducted ${Math.abs(delta)} from stock.`
    );
  };

  // Handle Form Save (New or Edit)
  const handleSaveItem = (itemToSave: InventoryItem) => {
    let updated: InventoryItem[];
    if (items.some((i) => i.id === itemToSave.id)) {
      updated = items.map((i) => (i.id === itemToSave.id ? itemToSave : i));
      showToast(`Updated "${itemToSave.materialName}" successfully!`);
    } else {
      updated = [itemToSave, ...items];
      showToast(`Added new item "${itemToSave.materialName}" to inventory!`);
    }
    saveInventory(updated);
    setEditingItem(null);
    setIsAddingNew(false);
  };

  // Delete Item
  const handleDeleteItem = (id: string) => {
    if (window.confirm('Are you sure you want to delete this inventory item?')) {
      const updated = items.filter((i) => i.id !== id);
      saveInventory(updated);
      showToast('Item deleted from inventory.');
    }
  };

  // Export Purchase Order / Low Stock Reorder List
  const handleExportReorderList = () => {
    if (lowStockItems.length === 0) {
      alert('All items are adequately stocked! No reorders required.');
      return;
    }

    const reorderReport = lowStockItems
      .map((item) => {
        const requiredQty = Math.max(item.minThreshold * 2 - item.currentStock, item.minThreshold);
        const estCost = requiredQty * item.unitCost;
        return `• ${item.materialName} [${item.category}]\n  Current Stock: ${item.currentStock} ${item.unit} | Min Reorder Level: ${item.minThreshold} ${item.unit}\n  Suggested Order: ${requiredQty} ${item.unit} @ ${item.currency}${item.unitCost} = ${item.currency}${estCost.toLocaleString()}\n  Supplier: ${item.supplier} | Bin: ${item.locationBin}\n`;
      })
      .join('\n');

    const fullReport = `FABFLOW STUDIO - LOW STOCK PURCHASE REORDER INDENT\nGenerated Date: ${new Date().toLocaleDateString()}\n---------------------------------------------------\n\n${reorderReport}\nTotal Low Stock SKUs: ${lowStockItems.length}\nAction: Please send purchase enquiry to suppliers listed above.`;

    navigator.clipboard.writeText(fullReport);
    alert('Low Stock Purchase Indent copied to clipboard! You can now paste and send to suppliers on WhatsApp or Email.');
  };

  return (
    <div id="inventory-manager" className="space-y-6 animate-fadeIn">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-20 right-6 z-50 bg-neutral-900 border border-amber-500/50 text-white px-4 py-2.5 rounded-2xl shadow-2xl flex items-center gap-2 text-xs font-semibold animate-bounce">
          <Sparkles className="w-4 h-4 text-amber-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* TOP HEADER & STATS SUMMARY (iOS Dark Glass Style) */}
      <div className="bg-neutral-950/80 backdrop-blur-2xl border border-white/10 rounded-3xl p-5 sm:p-6 shadow-2xl relative overflow-hidden">
        <div className="absolute -top-16 -right-16 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-white/10 relative z-10">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-semibold uppercase tracking-wider mb-2">
              <Boxes className="w-3.5 h-3.5" />
              <span>
                {language === 'hi'
                  ? 'मटीरियल स्टॉक व इन्वेंट्री मैनेजमेंट'
                  : language === 'hinglish'
                  ? 'Material Stock & Low Stock Alert Center'
                  : 'Material Inventory & Stock Control'}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight flex items-center gap-2">
              <span>
                {language === 'hi'
                  ? 'रियल-टाइम वर्कशॉप इन्वेंट्री'
                  : 'Workshop Stock & Auto Low-Stock Alerts'}
              </span>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                Live Synced
              </span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-2xl">
              {language === 'hi'
                ? 'ऐक्रेलिक शीट, प्लाईवुड, विनाइल रोल, DTF फिल्म और CNC बिट्स का लाइव स्टॉक ट्रैक करें। जब भी क्वांटिटी थ्रेशोल्ड से कम होगी, ऑटो अलर्ट जनरेट होगा।'
                : 'Track raw sheet stock, vinyl rolls, DTF consumables, and CNC bits. Set user-defined minimum thresholds to trigger automated Low-Stock procurement alerts.'}
            </p>
          </div>

          {/* Top Actions: Add New Item & Export Low Stock Reorder List */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              id="export-low-stock-btn"
              onClick={handleExportReorderList}
              className={`ios-button px-3.5 py-2 rounded-2xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                lowStockItems.length > 0
                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40 hover:bg-rose-500/30 shadow-lg shadow-rose-500/10'
                  : 'bg-neutral-900 border border-white/10 text-slate-400 hover:text-slate-200'
              }`}
              title="Copy Low Stock Purchase Order to clipboard"
            >
              <BellRing className="w-3.5 h-3.5 text-rose-400" />
              <span>
                {language === 'hi'
                  ? `रीऑर्डर इंडेंट (${lowStockItems.length})`
                  : `Reorder Indent (${lowStockItems.length} Low)`}
              </span>
            </button>

            <button
              id="add-inventory-item-btn"
              onClick={() => {
                setEditingItem({
                  id: `inv-${Date.now()}`,
                  materialName: '',
                  category: 'Cast Acrylic',
                  currentStock: 10,
                  unit: 'Sheets',
                  minThreshold: 5,
                  unitCost: 1200,
                  currency: '₹',
                  supplier: '',
                  locationBin: 'Rack A-01',
                  lastRestockedDate: new Date().toISOString().split('T')[0],
                  dimensions: '1220 x 2440 mm',
                  notes: '',
                });
                setIsAddingNew(true);
              }}
              className="ios-button px-4 py-2 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs flex items-center gap-1.5 transition-all shadow-lg shadow-amber-500/20 cursor-pointer"
            >
              <Plus className="w-4 h-4 text-slate-950" />
              <span>{language === 'hi' ? '+ नया मटीरियल जोड़ें' : '+ Add Stock Item'}</span>
            </button>
          </div>
        </div>

        {/* 4 iOS KPI Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-4">
          <div className="p-3.5 rounded-2xl bg-black/50 border border-white/10 flex items-center justify-between">
            <div>
              <span className="text-[11px] text-slate-400 block font-medium">Total Tracked SKUs</span>
              <span className="text-lg sm:text-xl font-black text-white">{totalSKUs} Types</span>
            </div>
            <div className="w-9 h-9 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
              <Boxes className="w-4 h-4" />
            </div>
          </div>

          <div
            onClick={() => setStockStatusFilter('LowStock')}
            className={`p-3.5 rounded-2xl border flex items-center justify-between cursor-pointer transition-all ${
              lowStockItems.length > 0
                ? 'bg-rose-950/40 border-rose-500/40 ring-1 ring-rose-500/20 hover:bg-rose-900/40'
                : 'bg-black/50 border-white/10'
            }`}
          >
            <div>
              <span className="text-[11px] text-rose-300 block font-semibold flex items-center gap-1">
                <AlertTriangle className="w-3 h-3 text-rose-400" />
                Low Stock Alerts
              </span>
              <span className="text-lg sm:text-xl font-black text-rose-400">
                {lowStockItems.length} Materials
              </span>
            </div>
            <div className="w-9 h-9 rounded-xl bg-rose-500/20 border border-rose-500/30 flex items-center justify-center text-rose-400">
              <TrendingDown className="w-4 h-4" />
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-black/50 border border-white/10 flex items-center justify-between">
            <div>
              <span className="text-[11px] text-slate-400 block font-medium">Healthy Stock</span>
              <span className="text-lg sm:text-xl font-black text-emerald-400">
                {totalSKUs - lowStockItems.length} SKUs
              </span>
            </div>
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <PackageCheck className="w-4 h-4" />
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-black/50 border border-white/10 flex items-center justify-between">
            <div>
              <span className="text-[11px] text-slate-400 block font-medium">Stock Valuation</span>
              <span className="text-lg sm:text-xl font-black text-amber-400 font-mono">
                ₹{totalValuation.toLocaleString()}
              </span>
            </div>
            <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
        </div>
      </div>

      {/* LOW STOCK BANNER ALERT (Triggered Automatically) */}
      {lowStockItems.length > 0 && (
        <div className="p-4 rounded-3xl bg-rose-950/60 border border-rose-500/40 backdrop-blur-xl shadow-xl animate-fadeIn flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-2xl bg-rose-500/20 border border-rose-500/30 flex items-center justify-center shrink-0 mt-0.5">
              <AlertCircle className="w-4 h-4 text-rose-400" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-rose-200 flex items-center gap-2">
                <span>
                  {language === 'hi'
                    ? `⚠️ लो स्टॉक चेतावनी: ${lowStockItems.length} मटीरियल थ्रेशोल्ड से नीचे हैं!`
                    : `⚠️ Automated Alert: ${lowStockItems.length} Materials are at or below minimum reorder threshold!`}
                </span>
              </h4>
              <p className="text-xs text-rose-300/80 mt-0.5">
                {language === 'hi'
                  ? 'कृपया समय पर सप्लायर से नया स्टॉक आर्डर करें ताकि लेजर/CNC प्रोडक्शन न रुके।'
                  : 'Items falling below your user threshold: ' +
                    lowStockItems.map((i) => `${i.materialName} (${i.currentStock}/${i.minThreshold} ${i.unit})`).join(', ')}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 w-full md:w-auto">
            <button
              onClick={handleExportReorderList}
              className="ios-button w-full md:w-auto px-3.5 py-1.5 rounded-xl bg-rose-500 hover:bg-rose-400 text-slate-950 font-extrabold text-xs flex items-center justify-center gap-1.5 transition-all shadow-md"
            >
              <ShoppingBag className="w-3.5 h-3.5 text-slate-950" />
              <span>Copy Supplier Indent</span>
            </button>
          </div>
        </div>
      )}

      {/* FILTER & SEARCH BAR */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-neutral-950/90 border border-white/10 p-3 rounded-2xl">
        {/* Search Input */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              language === 'hi'
                ? 'मटीरियल का नाम, सप्लायर या रैक लोकेशन खोजें...'
                : 'Search material name, supplier, or bin location...'
            }
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-black/60 border border-white/10 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-500/60"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Category Pills & Stock Status Dropdown */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Category Filter */}
          <div className="flex items-center bg-black/60 border border-white/10 rounded-xl px-2 py-1 text-xs">
            <Filter className="w-3 h-3 text-slate-400 mr-1.5" />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="bg-transparent text-slate-200 text-xs focus:outline-none cursor-pointer"
            >
              {categories.map((c) => (
                <option key={c} value={c} className="bg-neutral-900 text-slate-100">
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* Stock Status Filter */}
          <div className="flex items-center bg-black/60 border border-white/10 rounded-xl p-1 text-xs">
            {(
              [
                { id: 'All', label: 'All Items' },
                { id: 'LowStock', label: '⚠️ Low Stock Only' },
                { id: 'Adequate', label: '✅ Healthy' },
              ] as const
            ).map((s) => (
              <button
                key={s.id}
                onClick={() => setStockStatusFilter(s.id)}
                className={`ios-button px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${
                  stockStatusFilter === s.id
                    ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* INVENTORY ITEMS TABLE & CARDS */}
      <div className="bg-neutral-950/80 backdrop-blur-2xl border border-white/10 rounded-3xl overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-neutral-900/90 text-slate-400 font-semibold border-b border-white/10 uppercase tracking-wider text-[10px]">
                <th className="py-3.5 px-4">Material & Category</th>
                <th className="py-3.5 px-4 text-center">Stock Level vs Threshold</th>
                <th className="py-3.5 px-4 text-center">Stock Status</th>
                <th className="py-3.5 px-4 text-right">Unit Rate</th>
                <th className="py-3.5 px-4">Storage Bin & Supplier</th>
                <th className="py-3.5 px-4 text-center">Quick Adjust</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-500">
                    <Boxes className="w-8 h-8 mx-auto text-slate-600 mb-2" />
                    <p className="text-sm font-semibold text-slate-400">No matching inventory items found</p>
                    <p className="text-xs text-slate-500 mt-1">Try resetting your filters or search query.</p>
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => {
                  const isLow = item.currentStock <= item.minThreshold;
                  const isCritical = item.currentStock <= Math.ceil(item.minThreshold * 0.5);
                  const stockPercent = Math.min(100, Math.round((item.currentStock / (item.minThreshold * 2)) * 100));

                  return (
                    <tr
                      key={item.id}
                      id={`inventory-row-${item.id}`}
                      className={`hover:bg-white/[0.02] transition-colors ${
                        isLow ? 'bg-rose-950/20' : ''
                      }`}
                    >
                      {/* Material Name & Category */}
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-100 text-xs sm:text-sm flex items-center gap-1.5">
                          {item.materialName}
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-neutral-800 text-slate-300 border border-white/10">
                            {item.category}
                          </span>
                          {item.dimensions && (
                            <span className="text-[10px] text-slate-400">{item.dimensions}</span>
                          )}
                        </div>
                      </td>

                      {/* Stock Level with Visual Progress Bar */}
                      <td className="py-3.5 px-4 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <span className={`text-sm font-black ${isLow ? 'text-rose-400' : 'text-slate-100'}`}>
                            {item.currentStock}
                          </span>
                          <span className="text-slate-400 text-xs">/ {item.minThreshold} {item.unit} min</span>
                        </div>
                        {/* Miniature Progress Bar */}
                        <div className="w-24 mx-auto mt-1.5 h-1.5 bg-neutral-800 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all ${
                              isCritical
                                ? 'bg-rose-500'
                                : isLow
                                ? 'bg-amber-500'
                                : 'bg-emerald-500'
                            }`}
                            style={{ width: `${stockPercent}%` }}
                          />
                        </div>
                      </td>

                      {/* Status Badge */}
                      <td className="py-3.5 px-4 text-center">
                        {isCritical ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-rose-500/20 text-rose-300 border border-rose-500/40 animate-pulse">
                            <AlertTriangle className="w-3 h-3 text-rose-400" />
                            CRITICAL LOW
                          </span>
                        ) : isLow ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-amber-500/20 text-amber-300 border border-amber-500/40">
                            <TrendingDown className="w-3 h-3 text-amber-400" />
                            LOW STOCK
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                            <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                            ADEQUATE
                          </span>
                        )}
                      </td>

                      {/* Unit Price & Stock Value */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="font-bold text-slate-200">
                          {item.currency}{item.unitCost.toLocaleString()} <span className="text-[10px] text-slate-400 font-normal">/{item.unit.slice(0, -1)}</span>
                        </div>
                        <div className="text-[10px] text-slate-400 mt-0.5">
                          Total: {item.currency}{(item.currentStock * item.unitCost).toLocaleString()}
                        </div>
                      </td>

                      {/* Storage Location & Supplier */}
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-slate-300 flex items-center gap-1">
                          📍 <span>{item.locationBin}</span>
                        </div>
                        <div className="text-[11px] text-slate-400 mt-0.5">
                          🏢 {item.supplier || 'Standard Vendor'}
                        </div>
                      </td>

                      {/* Quick Adjust Buttons (-1 / +1 / +5) */}
                      <td className="py-3.5 px-4 text-center">
                        <div className="inline-flex items-center gap-1 bg-black/60 border border-white/10 p-1 rounded-xl">
                          <button
                            onClick={() => handleQuickAdjust(item.id, -1)}
                            disabled={item.currentStock <= 0}
                            className="w-6 h-6 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-slate-300 font-bold flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                            title="Deduct 1 piece"
                          >
                            -1
                          </button>
                          <button
                            onClick={() => handleQuickAdjust(item.id, 1)}
                            className="w-6 h-6 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-slate-300 font-bold flex items-center justify-center cursor-pointer"
                            title="Add 1 piece"
                          >
                            +1
                          </button>
                          <button
                            onClick={() => handleQuickAdjust(item.id, 5)}
                            className="px-1.5 h-6 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 font-bold text-[10px] flex items-center justify-center border border-amber-500/30 cursor-pointer"
                            title="Restock +5 units"
                          >
                            +5
                          </button>
                        </div>
                      </td>

                      {/* Edit / Delete Actions */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => {
                              setEditingItem(item);
                              setIsAddingNew(false);
                            }}
                            className="p-1.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
                            title="Edit Item Details & Threshold"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteItem(item.id)}
                            className="p-1.5 rounded-xl bg-neutral-800 hover:bg-rose-950 text-slate-400 hover:text-rose-300 transition-colors cursor-pointer"
                            title="Delete Item"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* EDIT / ADD NEW INVENTORY MODAL (iOS Popover Style) */}
      {editingItem && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-neutral-900 border border-white/20 rounded-3xl max-w-xl w-full p-6 shadow-2xl animate-fadeIn space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Boxes className="w-4 h-4 text-amber-400" />
                <span>
                  {isAddingNew ? 'Add New Material to Inventory' : `Edit: ${editingItem.materialName}`}
                </span>
              </h3>
              <button
                onClick={() => setEditingItem(null)}
                className="p-1 rounded-full text-slate-400 hover:text-white hover:bg-neutral-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              {/* Material Name */}
              <div className="sm:col-span-2 space-y-1">
                <label className="text-slate-300 font-semibold block">Material Name</label>
                <input
                  type="text"
                  value={editingItem.materialName}
                  onChange={(e) => setEditingItem({ ...editingItem, materialName: e.target.value })}
                  placeholder="e.g. Cast Acrylic Sheet (Clear 3mm)"
                  className="w-full p-2.5 rounded-xl bg-black/60 border border-white/15 text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              {/* Category */}
              <div className="space-y-1">
                <label className="text-slate-300 font-semibold block">Category</label>
                <select
                  value={editingItem.category}
                  onChange={(e) => setEditingItem({ ...editingItem, category: e.target.value })}
                  className="w-full p-2.5 rounded-xl bg-black/60 border border-white/15 text-white focus:outline-none focus:border-amber-500 cursor-pointer"
                >
                  <option value="Cast Acrylic">Cast Acrylic</option>
                  <option value="Wood & MDF">Wood & MDF</option>
                  <option value="Vinyl & Film">Vinyl & Film</option>
                  <option value="Metal & Composites">Metal & Composites</option>
                  <option value="Printing Blanks">Printing Blanks</option>
                  <option value="Consumables & Tooling">Consumables & Tooling</option>
                </select>
              </div>

              {/* Unit Type */}
              <div className="space-y-1">
                <label className="text-slate-300 font-semibold block">Unit Type</label>
                <select
                  value={editingItem.unit}
                  onChange={(e) => setEditingItem({ ...editingItem, unit: e.target.value as any })}
                  className="w-full p-2.5 rounded-xl bg-black/60 border border-white/15 text-white focus:outline-none focus:border-amber-500 cursor-pointer"
                >
                  <option value="Sheets">Sheets</option>
                  <option value="Sq. Ft.">Sq. Ft.</option>
                  <option value="Meters">Meters</option>
                  <option value="Pieces">Pieces</option>
                  <option value="Rolls">Rolls</option>
                  <option value="Bottles">Bottles</option>
                  <option value="Bits">Bits</option>
                </select>
              </div>

              {/* Current Stock */}
              <div className="space-y-1">
                <label className="text-slate-300 font-semibold block">Current In-Stock Quantity</label>
                <input
                  type="number"
                  min={0}
                  value={editingItem.currentStock}
                  onChange={(e) =>
                    setEditingItem({ ...editingItem, currentStock: Math.max(0, parseFloat(e.target.value) || 0) })
                  }
                  className="w-full p-2.5 rounded-xl bg-black/60 border border-white/15 text-white font-bold focus:outline-none focus:border-amber-500"
                />
              </div>

              {/* Min Alert Threshold */}
              <div className="space-y-1">
                <label className="text-rose-300 font-semibold block flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
                  Min Alert Threshold (Low Stock Limit)
                </label>
                <input
                  type="number"
                  min={1}
                  value={editingItem.minThreshold}
                  onChange={(e) =>
                    setEditingItem({ ...editingItem, minThreshold: Math.max(1, parseFloat(e.target.value) || 1) })
                  }
                  className="w-full p-2.5 rounded-xl bg-rose-950/30 border border-rose-500/40 text-rose-200 font-bold focus:outline-none focus:border-rose-400"
                />
              </div>

              {/* Unit Cost */}
              <div className="space-y-1">
                <label className="text-slate-300 font-semibold block">Unit Cost ({editingItem.currency})</label>
                <input
                  type="number"
                  min={0}
                  value={editingItem.unitCost}
                  onChange={(e) =>
                    setEditingItem({ ...editingItem, unitCost: Math.max(0, parseFloat(e.target.value) || 0) })
                  }
                  className="w-full p-2.5 rounded-xl bg-black/60 border border-white/15 text-amber-300 font-bold focus:outline-none focus:border-amber-500"
                />
              </div>

              {/* Dimensions */}
              <div className="space-y-1">
                <label className="text-slate-300 font-semibold block">Dimensions / Spec</label>
                <input
                  type="text"
                  value={editingItem.dimensions || ''}
                  onChange={(e) => setEditingItem({ ...editingItem, dimensions: e.target.value })}
                  placeholder="e.g. 1220 x 2440 mm (4x8 ft)"
                  className="w-full p-2.5 rounded-xl bg-black/60 border border-white/15 text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              {/* Storage Rack/Bin */}
              <div className="space-y-1">
                <label className="text-slate-300 font-semibold block">Storage Rack / Bin Location</label>
                <input
                  type="text"
                  value={editingItem.locationBin}
                  onChange={(e) => setEditingItem({ ...editingItem, locationBin: e.target.value })}
                  placeholder="e.g. Rack A-02"
                  className="w-full p-2.5 rounded-xl bg-black/60 border border-white/15 text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              {/* Supplier */}
              <div className="space-y-1">
                <label className="text-slate-300 font-semibold block">Supplier / Vendor</label>
                <input
                  type="text"
                  value={editingItem.supplier}
                  onChange={(e) => setEditingItem({ ...editingItem, supplier: e.target.value })}
                  placeholder="e.g. Apex Polymers Delhi"
                  className="w-full p-2.5 rounded-xl bg-black/60 border border-white/15 text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              {/* Notes */}
              <div className="sm:col-span-2 space-y-1">
                <label className="text-slate-300 font-semibold block">Operational Notes / Precautions</label>
                <textarea
                  rows={2}
                  value={editingItem.notes || ''}
                  onChange={(e) => setEditingItem({ ...editingItem, notes: e.target.value })}
                  placeholder="e.g. High demand for upcoming wedding season orders."
                  className="w-full p-2.5 rounded-xl bg-black/60 border border-white/15 text-white focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            {/* Modal Buttons */}
            <div className="flex items-center justify-end gap-2 pt-3 border-t border-white/10">
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="px-4 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-slate-300 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!editingItem.materialName.trim()) {
                    alert('Please enter a material name.');
                    return;
                  }
                  handleSaveItem(editingItem);
                }}
                className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-amber-500/20 cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-slate-950" />
                <span>Save to Inventory</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
