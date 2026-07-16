import React, { useState } from 'react';
import { 
  Warehouse, 
  Boxes, 
  Send, 
  Truck, 
  TrendingUp, 
  Layers, 
  MapPin, 
  AlertTriangle, 
  CheckCircle2, 
  ArrowRight, 
  Grid, 
  ShieldAlert,
  Compass,
  Search
} from 'lucide-react';
import { Order, Warehouse as WarehouseType, Driver, Product } from '../types';

interface WarehouseModuleProps {
  orders: Order[];
  warehouses: WarehouseType[];
  drivers: Driver[];
  products: Product[];
  onDispatchOrder: (orderId: string, driverId: string) => void;
  onAuditBayStock: (productId: string, stockChange: number) => void;
  currentPage: string;
}

export default function WarehouseModule({
  orders,
  warehouses,
  drivers,
  products,
  onDispatchOrder,
  onAuditBayStock,
  currentPage
}: WarehouseModuleProps) {
  const [selectedWarehouseId, setSelectedWarehouseId] = useState<string>('wh-1'); // Seattle by default
  const [assignDriverId, setAssignDriverId] = useState<string>(drivers[0]?.id || '');
  const [auditQtyChange, setAuditQtyChange] = useState<string>('10');
  const [binSearchQuery, setBinSearchQuery] = useState('');
  const [binAisleFilter, setBinAisleFilter] = useState('All');

  // Interactive Stock In / Stock Out logger states
  const [movementType, setMovementType] = useState<'in' | 'out'>('in');
  const [movementProductId, setMovementProductId] = useState('prod-1');
  const [movementQty, setMovementQty] = useState('50');

  // AI-Assisted Slotting Optimization state
  const [slotSwapped, setSlotSwapped] = useState(false);
  const [activeAisleOptimizing, setActiveAisleOptimizing] = useState<string>('A-01');

  // Filter orders routed to the selected warehouse with status 'Warehoused'
  const activeWarehouse = warehouses.find(w => w.id === selectedWarehouseId) || warehouses[0];
  const warehouseOrders = orders.filter(o => o.warehouseId === selectedWarehouseId);
  const pendingDispatch = warehouseOrders.filter(o => o.status === 'Warehoused');

  // Simulated layout coordinate bins for products in Seattle Warehouse
  const initialStorageBins = [
    { aisle: 'A-01', bay: 'Bay 03', productId: 'prod-1', name: 'Industrial Grade IoT Temp Sensor', stock: 120 },
    { aisle: 'A-02', bay: 'Bay 12', productId: 'prod-2', name: 'Heavy Duty Steel Pallet Jack', stock: 14 },
    { aisle: 'B-04', bay: 'Bay 07', productId: 'prod-3', name: 'Reinforced Shipping Boxes (Pack of 50)', stock: 240 },
    { aisle: 'C-09', bay: 'Bay 22', productId: 'prod-4', name: 'High-Vis Safety Vest & Hard Hat Combo', stock: 45 },
    { aisle: 'D-11', bay: 'Bay 01', productId: 'prod-7', name: 'Laser Scanning Barcode Reader', stock: 60 },
  ];

  const mockStorageBins = initialStorageBins.filter(b => {
    const matchesSearch = b.name.toLowerCase().includes(binSearchQuery.toLowerCase()) || b.productId.toLowerCase().includes(binSearchQuery.toLowerCase());
    const matchesAisle = binAisleFilter === 'All' || b.aisle.startsWith(binAisleFilter);
    return matchesSearch && matchesAisle;
  });

  const totalStockInWarehouse = initialStorageBins.reduce((sum, b) => sum + b.stock, 0);

  return (
    <div className="space-y-6">

      {/* SCREEN 1: WAREHOUSE DASHBOARD */}
      {currentPage === 'dashboard' && (
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h1 className="text-2xl font-black text-slate-900 tracking-tight">Warehouse Operations Command</h1>
              <p className="text-xs text-slate-500">Telemetry controls and distribution units tracking</p>
            </div>
            
            {/* Warehouse switcher */}
            <div className="flex items-center space-x-2">
              <span className="text-xs font-bold text-slate-500 uppercase">Select Hub Site:</span>
              <select
                value={selectedWarehouseId}
                onChange={(e) => {
                  setSelectedWarehouseId(e.target.value);
                  // Update default driver if changed
                }}
                className="px-3 py-1.5 border border-slate-300 rounded-lg text-xs bg-white font-semibold text-slate-700"
              >
                {warehouses.map(wh => (
                  <option key={wh.id} value={wh.id}>{wh.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* KPIs */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Unit Capacity Fill</span>
                <div className="rounded-lg bg-amber-50 p-2 text-amber-600">
                  <Warehouse className="h-4 w-4" />
                </div>
              </div>
              <div className="mt-4">
                <h3 className="text-2xl font-black text-slate-900">{activeWarehouse.utilized}%</h3>
                {/* Progress bar */}
                <div className="w-full bg-slate-100 rounded-full h-1.5 mt-2">
                  <div 
                    className="bg-amber-500 h-1.5 rounded-full transition-all duration-500" 
                    style={{ width: `${activeWarehouse.utilized}%` }}
                  />
                </div>
                <p className="text-[9px] text-slate-400 mt-1.5">Max capacity: {activeWarehouse.capacity} pallets</p>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Queue for Dispatch</span>
                <div className="rounded-lg bg-blue-50 p-2 text-blue-600">
                  <Send className="h-4 w-4" />
                </div>
              </div>
              <div className="mt-4">
                <h3 className="text-2xl font-black text-slate-900">{pendingDispatch.length} packages</h3>
                <p className="text-[10px] text-slate-400 mt-0.5">Assigned and routed orders to pack</p>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Storage SKU count</span>
                <div className="rounded-lg bg-indigo-50 p-2 text-indigo-600">
                  <Boxes className="h-4 w-4" />
                </div>
              </div>
              <div className="mt-4">
                <h3 className="text-2xl font-black text-slate-900">{mockStorageBins.length} categories</h3>
                <p className="text-[10px] text-slate-400 mt-0.5">Stored inside aisle layouts</p>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm bg-gradient-to-br from-blue-50/20 to-indigo-50/20">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Completed Dispatches</span>
                <div className="rounded-lg bg-emerald-50 p-2 text-emerald-600">
                  <CheckCircle2 className="h-4 w-4" />
                </div>
              </div>
              <div className="mt-4">
                <h3 className="text-2xl font-black text-slate-900">{activeWarehouse.dispatchesCount}</h3>
                <p className="text-[10px] text-slate-400 mt-0.5">Shipped outbound cargo units YTD</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Active Hub details */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2 space-y-4">
              <h3 className="text-sm font-bold text-slate-950 border-b border-slate-100 pb-3">Hub Facilities Overview</h3>
              <div className="p-4 bg-slate-50 border border-slate-100 rounded-xl space-y-3">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-500 font-medium">Physical Depot Address</span>
                  <span className="font-bold text-slate-900 flex items-center">
                    <MapPin className="h-3.5 w-3.5 text-blue-500 mr-1" />
                    {activeWarehouse.location}
                  </span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-500 font-medium">Operations Manager</span>
                  <span className="font-bold text-slate-900">{activeWarehouse.manager}</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-500 font-medium">Outbound Terminal Status</span>
                  <span className="inline-flex items-center rounded-full bg-emerald-100 px-2.5 py-0.5 text-[9px] font-bold text-emerald-800">
                    Terminal Active (4 Bays Loading)
                  </span>
                </div>
              </div>

              {/* Warehouse storage visualization map */}
              <div className="space-y-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Simulated Aisle Grid</span>
                <div className="grid grid-cols-5 gap-2 text-center text-[10px] font-mono">
                  {['Aisle A', 'Aisle B', 'Aisle C', 'Aisle D', 'Loading Dock'].map((g, i) => (
                    <div key={i} className="rounded-lg p-3 border border-slate-200 bg-slate-50 text-slate-700 font-bold flex flex-col justify-between h-20">
                      <span>{g}</span>
                      <span className="text-[9px] text-blue-600 font-sans">
                        {i === 0 ? '76% Full' : i === 1 ? '54% Full' : i === 2 ? '12% Low' : i === 3 ? '95% Critical' : 'Active'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Logistics drivers ready */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
              <h3 className="text-sm font-bold text-slate-950 border-b border-slate-100 pb-3">Standby Logistics Drivers</h3>
              <p className="text-xs text-slate-500">Carriers available inside the local distribution zone</p>
              
              <div className="space-y-3.5">
                {drivers.map(drv => (
                  <div key={drv.id} className="p-3 bg-slate-50 rounded-lg border border-slate-100 flex items-center justify-between text-xs">
                    <div>
                      <p className="font-bold text-slate-900">{drv.name}</p>
                      <p className="text-[10px] text-slate-500">{drv.vehicle} ({drv.vehicleNumber})</p>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                      drv.status === 'Idle' ? 'bg-emerald-100 text-emerald-800' :
                      drv.status === 'Delivering' ? 'bg-purple-100 text-purple-800' : 'bg-slate-100 text-slate-800'
                    }`}>
                      {drv.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Outbound Dispatches & Throughput Chart */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-3">
              <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3 mb-4">Depot Hourly Throughput Index (Outbound vs Inbound Pallets)</h3>
              <div className="h-48 w-full flex items-end justify-between pt-6 px-4 relative">
                <div className="absolute left-0 right-0 top-1/4 border-t border-slate-100" />
                <div className="absolute left-0 right-0 top-2/4 border-t border-slate-100" />
                <div className="absolute left-0 right-0 top-3/4 border-t border-slate-100" />

                {[
                  { time: '08:00', inbound: 45, outbound: 30, inh: 'h-1/3', outh: 'h-1/5' },
                  { time: '10:00', inbound: 90, outbound: 65, inh: 'h-2/3', outh: 'h-2/5' },
                  { time: '12:00', inbound: 120, outbound: 110, inh: 'h-5/6', outh: 'h-4/5' },
                  { time: '14:00', inbound: 75, outbound: 130, inh: 'h-2/4', outh: 'h-full bg-blue-500' },
                  { time: '16:00', inbound: 60, outbound: 95, inh: 'h-2/5', outh: 'h-2/3' },
                  { time: '18:00', inbound: 20, outbound: 45, inh: 'h-1/6', outh: 'h-1/3' }
                ].map((col, idx) => (
                  <div key={idx} className="flex flex-col items-center space-y-2 z-10 w-24">
                    <div className="flex items-end space-x-1.5 h-32 w-full justify-center">
                      {/* Inbound Bar */}
                      <div className={`w-3 rounded-t-sm bg-indigo-400 transition-all duration-500 ${col.inh}`} title={`Inbound: ${col.inbound} pallets`} />
                      {/* Outbound Bar */}
                      <div className={`w-3 rounded-t-sm bg-amber-500 transition-all duration-500 ${col.outh}`} title={`Outbound: ${col.outbound} pallets`} />
                    </div>
                    <span className="text-[10px] text-slate-400 font-bold">{col.time}</span>
                  </div>
                ))}
              </div>
              <div className="flex justify-center space-x-6 mt-4 pt-3 border-t border-slate-100 text-[10px] font-bold uppercase tracking-wider">
                <div className="flex items-center space-x-1.5 text-slate-500">
                  <span className="h-2.5 w-2.5 rounded-sm bg-indigo-400" />
                  <span>Inbound Freight</span>
                </div>
                <div className="flex items-center space-x-1.5 text-slate-500">
                  <span className="h-2.5 w-2.5 rounded-sm bg-amber-500" />
                  <span>Outbound Dispatches</span>
                </div>
              </div>
            </div>

          </div>

          {/* SECOND ROW: STOCK IN/OUT & AI SLOTTING HEATMAP */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Left Col: Stock In / Stock Out form (Lg: col-span-5) */}
            <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-5 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                    <Boxes className="h-4 w-4 text-indigo-600" />
                    Interactive Pallet Logging (Stock In / Out)
                  </h3>
                  <span className="text-[9px] bg-slate-100 text-slate-600 font-bold px-2 py-0.5 rounded-full uppercase">Staging</span>
                </div>

                <form onSubmit={(e) => {
                  e.preventDefault();
                  const qty = parseInt(movementQty) || 0;
                  if (qty <= 0) return;
                  if (movementType === 'in') {
                    onAuditBayStock(movementProductId, qty);
                    alert(`Freight Staged successfully! Stocked In +${qty} units.`);
                  } else {
                    onAuditBayStock(movementProductId, -qty);
                    alert(`Freight Dispatched successfully! Stocked Out -${qty} units.`);
                  }
                }} className="space-y-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Log Movement Direction</label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setMovementType('in')}
                        className={`py-1.5 rounded-lg border text-xs font-bold transition ${
                          movementType === 'in' 
                            ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm' 
                            : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
                        }`}
                      >
                        Stock In (Inbound Entry)
                      </button>
                      <button
                        type="button"
                        onClick={() => setMovementType('out')}
                        className={`py-1.5 rounded-lg border text-xs font-bold transition ${
                          movementType === 'out' 
                            ? 'bg-amber-500 border-amber-500 text-white shadow-sm' 
                            : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
                        }`}
                      >
                        Stock Out (Outbound Pick)
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Cargo Item Specification</label>
                    <select
                      value={movementProductId}
                      onChange={(e) => setMovementProductId(e.target.value)}
                      className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs bg-white font-semibold text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    >
                      {products.map(p => (
                        <option key={p.id} value={p.id}>{p.name} (Qty: {p.stock} units)</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Batch Pallet Quantity</label>
                    <input
                      type="number"
                      required
                      min="1"
                      value={movementQty}
                      onChange={(e) => setMovementQty(e.target.value)}
                      placeholder="e.g. 50"
                      className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-blue-500 bg-slate-50 focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className={`w-full py-2 rounded-lg text-white font-bold text-xs transition flex items-center justify-center space-x-1.5 shadow ${
                      movementType === 'in' ? 'bg-indigo-600 hover:bg-indigo-700' : 'bg-amber-500 hover:bg-amber-600'
                    }`}
                  >
                    <span>Execute Physical {movementType === 'in' ? 'Stock In' : 'Stock Out'}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </form>
              </div>
            </div>

            {/* Right Col: AI Slotting & Space Heatmap (Lg: col-span-7) */}
            <div className="lg:col-span-7 rounded-xl border border-blue-200 bg-slate-900 text-white p-5 shadow-lg flex flex-col justify-between font-sans">
              <div>
                <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
                  <h3 className="text-sm font-bold flex items-center gap-1.5">
                    <Grid className="h-4.5 w-4.5 text-indigo-400 animate-pulse" />
                    AI-Assisted Storage Slotting Heatmap
                  </h3>
                  <span className="text-[9px] bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 font-bold px-2 py-0.5 rounded-full uppercase">AI Spatial Model</span>
                </div>

                <p className="text-xs text-slate-300 leading-normal mb-4">
                  Visual coordinate allocation based on real-time sensory inputs. Slot density limits are regulated to maintain optimal climate control.
                </p>

                {/* Simulated 3D grid layout map of Racks */}
                <div className="space-y-3 mb-4">
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Storage Racks Heatmap Representation:</p>
                  <div className="grid grid-cols-4 gap-2.5">
                    {[
                      { rack: 'Aisle A (IoT)', state: slotSwapped ? 'Medium (55%)' : 'High (85%)', color: slotSwapped ? 'bg-indigo-600' : 'bg-red-500' },
                      { rack: 'Aisle B (Heavy)', state: slotSwapped ? 'High (78%)' : 'Medium (34%)', color: slotSwapped ? 'bg-amber-500' : 'bg-indigo-600' },
                      { rack: 'Aisle C (Boxes)', state: 'Low (12%)', color: 'bg-indigo-950 border border-slate-800' },
                      { rack: 'Aisle D (Safety)', state: 'Optimal (45%)', color: 'bg-emerald-600' }
                    ].map((rk, i) => (
                      <div key={i} className="p-3 rounded-lg bg-slate-800 border border-slate-700 flex flex-col justify-between h-20">
                        <span className="text-[10px] font-bold text-slate-300">{rk.rack}</span>
                        <div className="flex items-center space-x-1.5">
                          <span className={`h-2.5 w-2.5 rounded-full ${rk.color}`} />
                          <span className="text-[9px] font-mono text-slate-400 font-bold">{rk.state}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* ML slotting dynamic text advice */}
                <div className="p-3 rounded-lg bg-slate-800 border border-slate-700 text-xs text-indigo-200 leading-relaxed flex items-start space-x-2">
                  <span className="text-base text-indigo-400 font-bold">💡</span>
                  <div>
                    <span className="font-bold text-white block mb-0.5">Humidity Alert in Seattle Bay 03</span>
                    {slotSwapped ? (
                      <p className="text-[11px] text-slate-400">Recommendation implemented. IoT sensors migrated to optimized thermal environment in Aisle B-04 Bay 08.</p>
                    ) : (
                      <p className="text-[11px] text-slate-400">High sensory humidity detected at Seattle Aisle A-01 (IoT Sensors). Swap pallet positions with Aisle B-04 to prolong equipment shelflife by 18%.</p>
                    )}
                  </div>
                </div>
              </div>

              {!slotSwapped && (
                <button
                  onClick={() => {
                    setSlotSwapped(true);
                    alert('AI Slotting & Layout Swapping Initiated! Heavy IoT sensors moved to dry sector Aisle B-04. Heatmap recalculated.');
                  }}
                  className="mt-4 flex w-full items-center justify-center space-x-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 py-2 text-xs font-bold text-white transition shadow"
                >
                  <span>Execute AI Humidity-Dry Swapping</span>
                  <ArrowRight className="h-3 w-3" />
                </button>
              )}
            </div>

          </div>

        </div>
      )}

      {/* SCREEN 2: BAYS INVENTORY AUDIT */}
      {currentPage === 'inventory' && (
        <div className="space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">Bays Inventory Audits</h1>
            <p className="text-xs text-slate-500">Inspect physical coordinate storage coordinates and adjust stock counts directly</p>
          </div>

          {/* Search & Filters */}
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <div className="relative flex-1 w-full">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search storage bins by item name or SKU..."
                value={binSearchQuery}
                onChange={(e) => setBinSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 bg-slate-50"
              />
            </div>
            
            <div className="flex gap-1.5 w-full md:w-auto">
              {['All', 'A', 'B', 'C', 'D'].map((aisle) => (
                <button
                  key={aisle}
                  onClick={() => setBinAisleFilter(aisle)}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-bold border transition ${
                    binAisleFilter === aisle
                      ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                      : 'bg-white border-slate-200 text-slate-400 hover:bg-slate-800 border-transparent'
                  }`}
                >
                  {aisle === 'All' ? 'All Aisles' : `Aisle ${aisle}`}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-sm">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 font-bold text-slate-500 text-[10px] uppercase tracking-wider">
                  <th className="p-4">Location Coordinates</th>
                  <th className="p-4">Cargo Item Name</th>
                  <th className="p-4">SKU Code</th>
                  <th className="p-4">Qty in Bin</th>
                  <th className="p-4 text-right">Coordinate Adjustments</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {mockStorageBins.map((bin, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/50 transition">
                    <td className="p-4">
                      <span className="font-mono font-bold text-slate-900 bg-indigo-50 border border-indigo-100 px-2 py-1 rounded">
                        {bin.aisle} · {bin.bay}
                      </span>
                    </td>
                    <td className="p-4 font-semibold text-slate-900">{bin.name}</td>
                    <td className="p-4 font-mono text-slate-400">{bin.productId}</td>
                    <td className="p-4 font-bold text-slate-800">{bin.stock} units</td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end space-x-1.5">
                        <button
                          onClick={() => onAuditBayStock(bin.productId, -5)}
                          className="px-2 py-1 bg-slate-100 border border-slate-200 rounded text-[10px] font-bold text-slate-600 hover:bg-slate-200"
                        >
                          Audit Deduct (-5)
                        </button>
                        <button
                          onClick={() => onAuditBayStock(bin.productId, 10)}
                          className="px-2 py-1 bg-blue-50 border border-blue-100 rounded text-[10px] font-bold text-blue-600 hover:bg-blue-100"
                        >
                          Audit Add (+10)
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SCREEN 3: DISPATCH QUEUE */}
      {currentPage === 'dispatch-queue' && (
        <div className="space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">Active Dispatch Queue</h1>
            <p className="text-xs text-slate-500">Assemble packages, print shipping bills, and assign transport drivers</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-b border-slate-100 pb-4">
            <span className="text-xs font-bold text-slate-500 uppercase">Select Hub to Filter Queue:</span>
            <div className="flex gap-2">
              {warehouses.map(wh => (
                <button
                  key={wh.id}
                  onClick={() => setSelectedWarehouseId(wh.id)}
                  className={`px-3 py-1.5 border rounded-lg text-xs font-semibold ${
                    selectedWarehouseId === wh.id 
                      ? 'bg-blue-600 text-white shadow-sm border-blue-600' 
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {wh.name}
                </button>
              ))}
            </div>
          </div>

          {pendingDispatch.length === 0 ? (
            <div className="text-center py-12 rounded-xl bg-white border border-slate-200 text-slate-400 text-xs">
              No orders pending dispatch inside this warehouse hub. Placed orders must be routed here by the seller first.
            </div>
          ) : (
            <div className="space-y-4">
              {pendingDispatch.map((o) => (
                <div key={o.id} className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-sm">
                  {/* Queue order info */}
                  <div className="bg-slate-50 px-4 py-3 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                    <div>
                      <p className="font-bold text-slate-900">Cargo Package Order #{o.id}</p>
                      <p className="text-[10px] text-slate-500">Dest: {o.deliveryAddress} · Placed on {o.date}</p>
                    </div>
                    <div className="font-medium sm:text-right">
                      <span className="inline-flex items-center rounded bg-amber-100 text-amber-800 px-2 py-0.5 font-bold uppercase text-[9px]">
                        Awaiting Driver Assignment
                      </span>
                    </div>
                  </div>

                  {/* Dispatch configuration */}
                  <div className="p-4 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                    {/* Item details */}
                    <div className="md:col-span-6 space-y-1">
                      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">Cargo Manifest</span>
                      <div className="space-y-0.5">
                        {o.items.map((it, i) => (
                          <p key={i} className="text-xs text-slate-700 font-semibold">
                            - {it.name} <span className="text-slate-400">(x{it.quantity} units)</span>
                          </p>
                        ))}
                      </div>
                    </div>

                    {/* Driver and dispatch */}
                    <div className="md:col-span-6 bg-slate-50 p-3 rounded-lg border border-slate-100 flex flex-col sm:flex-row sm:items-center gap-3">
                      <div className="flex-1 space-y-0.5">
                        <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center">
                          <Truck className="h-3.5 w-3.5 text-blue-600 mr-1" />
                          Assign Transport Driver
                        </label>
                        <select
                          value={assignDriverId}
                          onChange={(e) => setAssignDriverId(e.target.value)}
                          className="w-full px-2.5 py-1 border border-slate-300 rounded text-xs bg-white font-semibold"
                        >
                          <option value="">-- Choose Carrier --</option>
                          {drivers.map(drv => (
                            <option key={drv.id} value={drv.id}>
                              {drv.name} ({drv.vehicle} - {drv.status})
                            </option>
                          ))}
                        </select>
                      </div>

                      <button
                        onClick={() => onDispatchOrder(o.id, assignDriverId)}
                        disabled={!assignDriverId}
                        className="rounded-lg bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed px-4 py-2 text-xs font-bold text-white shadow-sm flex items-center justify-center space-x-1 whitespace-nowrap self-end"
                      >
                        <span>Pack & Dispatch Cargo</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

    </div>
  );
}
