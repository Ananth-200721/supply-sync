import React, { useState } from 'react';
import { 
  Truck, 
  MapPin, 
  Navigation, 
  Clock, 
  CheckCircle2, 
  Map, 
  Compass, 
  AlertTriangle, 
  ClipboardList, 
  Layers, 
  DollarSign, 
  ChevronRight,
  Phone,
  Search
} from 'lucide-react';
import { Order, Driver, User } from '../types';

interface LogisticsModuleProps {
  user: User;
  orders: Order[];
  drivers: Driver[];
  onUpdateDeliveryStatus: (orderId: string, status: 'Processing' | 'Warehoused' | 'In Transit' | 'Delivered', timelineNote?: string) => void;
  currentPage: string;
}

export default function LogisticsModule({
  user,
  orders,
  drivers,
  onUpdateDeliveryStatus,
  currentPage
}: LogisticsModuleProps) {
  // Find matching driver profile based on logged-in user details
  const myDriver = drivers.find(d => d.name === user.name) || drivers[0];
  const [deliverySearchQuery, setDeliverySearchQuery] = useState('');
  const [deliveryStatusFilter, setDeliveryStatusFilter] = useState('All');
  const [adoptedAiRoute, setAdoptedAiRoute] = useState(false);

  const allMyShipments = orders.filter(o => o.driverId === myDriver.id);
  const myShipments = allMyShipments.filter(o => {
    const matchesSearch = o.buyerName.toLowerCase().includes(deliverySearchQuery.toLowerCase()) || 
                          o.deliveryAddress.toLowerCase().includes(deliverySearchQuery.toLowerCase()) || 
                          o.id.toLowerCase().includes(deliverySearchQuery.toLowerCase());
    const matchesStatus = deliveryStatusFilter === 'All' || o.status === deliveryStatusFilter;
    return matchesSearch && matchesStatus;
  });

  const activeShipment = allMyShipments.find(o => o.status === 'In Transit');
  const assignedCount = allMyShipments.filter(o => o.status !== 'Delivered').length;
  const completedCount = allMyShipments.filter(o => o.status === 'Delivered').length;

  const [simulatedTransitProgress, setSimulatedTransitProgress] = useState(65);

  const handleStatusClick = (orderId: string, currentStatus: string) => {
    if (currentStatus === 'Warehoused') {
      onUpdateDeliveryStatus(
        orderId, 
        'In Transit', 
        `Cargo picked up from Terminal by carrier ${myDriver.name} on ${myDriver.vehicle}. GPS Beacon synchronized.`
      );
    } else if (currentStatus === 'In Transit') {
      onUpdateDeliveryStatus(
        orderId, 
        'Delivered', 
        `Delivered at destination address. Handed over to recipient. Electronic bill of lading signed by receiver.`
      );
    }
  };

  return (
    <div className="space-y-6">

      {/* SCREEN 1: LOGISTICS DASHBOARD */}
      {currentPage === 'dashboard' && (
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h1 className="text-2xl font-black text-slate-900 tracking-tight">Logistics Dispatch Center</h1>
              <p className="text-xs text-slate-500">Fleet Carrier dashboard for {myDriver.name} ({myDriver.vehicle})</p>
            </div>
            
            <div className="text-xs font-bold text-indigo-800 bg-indigo-50 border border-indigo-100 px-3 py-1 rounded-md">
              Device Tracking: GPS Active
            </div>
          </div>

          {/* KPIs */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Active Shipments</span>
                <div className="rounded-lg bg-indigo-50 p-2 text-indigo-600">
                  <Truck className="h-4 w-4" />
                </div>
              </div>
              <div className="mt-4">
                <h3 className="text-2xl font-black text-slate-900">{assignedCount} orders</h3>
                <p className="text-[10px] text-slate-400 mt-0.5">Assigned cargo in queue</p>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Completed Deliveries</span>
                <div className="rounded-lg bg-emerald-50 p-2 text-emerald-600">
                  <CheckCircle2 className="h-4 w-4" />
                </div>
              </div>
              <div className="mt-4">
                <h3 className="text-2xl font-black text-slate-900">{completedCount} tasks</h3>
                <p className="text-[10px] text-slate-400 mt-0.5">Successfully signed receipts</p>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Active Route Mileage</span>
                <div className="rounded-lg bg-blue-50 p-2 text-blue-600">
                  <Navigation className="h-4 w-4" />
                </div>
              </div>
              <div className="mt-4">
                <h3 className="text-2xl font-black text-slate-900">142 miles</h3>
                <p className="text-[10px] text-slate-400 mt-0.5">Estimated round-trip route index</p>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Estimated Carrier Payout</span>
                <div className="rounded-lg bg-amber-50 p-2 text-amber-600">
                  <DollarSign className="h-4 w-4" />
                </div>
              </div>
              <div className="mt-4">
                <h3 className="text-2xl font-black text-slate-900">${(completedCount * 145).toFixed(2)}</h3>
                <p className="text-[10px] text-slate-400 mt-0.5">Corporate logistical margins credit</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Visual Route map */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="text-sm font-bold text-slate-950">Active Transit Tracker Map</h3>
                <span className="text-[10px] text-slate-400 font-bold uppercase">Seattle Metro Loop</span>
              </div>

              {/* Animated Map visualization */}
              <div className="relative h-60 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center overflow-hidden">
                <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:16px_16px]" />
                
                {/* Simulated roads map */}
                <svg className="absolute inset-0 h-full w-full stroke-slate-800 stroke-2" fill="none">
                  <path d="M 50,50 L 150,50 L 150,150 L 350,150 L 350,220 L 500,220" />
                  <path d="M 150,50 L 400,50 L 400,120" />
                  <circle cx="150" cy="50" r="4" fill="#3b82f6" />
                  <circle cx="350" cy="150" r="4" fill="#3b82f6" />
                  <circle cx="500" cy="220" r="4" fill="#10b981" />
                </svg>

                {/* Animated truck nodes */}
                {activeShipment ? (
                  <div className="absolute flex flex-col items-center justify-center animate-pulse" style={{ left: '60%', top: '48%' }}>
                    <div className="px-2.5 py-1 rounded-md bg-indigo-600 text-[9px] font-bold text-white shadow-lg mb-1 whitespace-nowrap">
                      In Transit: #{activeShipment.id}
                    </div>
                    <div className="h-4 w-4 bg-indigo-500 rounded-full border-2 border-white animate-ping absolute" />
                    <Truck className="h-4 w-4 text-white z-10" />
                  </div>
                ) : (
                  <div className="text-center text-xs text-slate-500 p-4">
                    <Compass className="h-8 w-8 mx-auto text-slate-600 mb-2 animate-spin-slow" />
                    No active shipments on road currently. Use "Assigned Shipments" tab to pick up and start cargo transport!
                  </div>
                )}
              </div>
            </div>

            {/* active route info */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
              <h3 className="text-sm font-bold text-slate-950 border-b border-slate-100 pb-3">Active Cargo Dispatch</h3>
              {activeShipment ? (
                <div className="space-y-4">
                  <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-100 space-y-2">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Active Consignee</p>
                    <p className="text-xs font-bold text-slate-900">{activeShipment.buyerName}</p>
                    <p className="text-[10px] text-slate-500 leading-normal">{activeShipment.deliveryAddress}</p>
                  </div>

                  <div className="space-y-1 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Tracking Code</span>
                      <span className="font-mono font-bold text-slate-800">{activeShipment.trackingNumber}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Total Cargo Weight</span>
                      <span className="font-bold text-slate-800">420 lbs (Heavy)</span>
                    </div>
                  </div>

                  <button
                    onClick={() => handleStatusClick(activeShipment.id, 'In Transit')}
                    className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 rounded-lg text-xs font-bold text-white shadow-sm"
                  >
                    Mark as Delivered
                  </button>
                </div>
              ) : (
                <div className="text-center py-8 text-xs text-slate-400">
                  Ready for dispatches! Move cargo packages to Transit state.
                </div>
              )}
            </div>

          </div>

          {/* Delivery Analytics & Fleet Productivity Chart */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-3">
            <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3 mb-4">Carrier Transit Productivity (Daily Shipments Delivered YTD)</h3>
            <div className="h-44 w-full flex items-end justify-between pt-6 px-4 relative">
              <div className="absolute left-0 right-0 top-1/4 border-t border-slate-100" />
              <div className="absolute left-0 right-0 top-2/4 border-t border-slate-100" />
              <div className="absolute left-0 right-0 top-3/4 border-t border-slate-100" />

              {[
                { day: 'Mon', completed: 3, optimized: 4, ch: 'h-1/3', oh: 'h-2/5' },
                { day: 'Tue', completed: 5, optimized: 6, ch: 'h-2/5', oh: 'h-3/5' },
                { day: 'Wed', completed: 8, optimized: 10, ch: 'h-3/5', oh: 'h-5/6' },
                { day: 'Thu', completed: 12, optimized: 12, ch: 'h-5/6', oh: 'h-5/6 bg-indigo-500' },
                { day: 'Fri', completed: 14, optimized: 16, ch: 'h-full bg-blue-600', oh: 'h-full bg-indigo-500' },
                { day: 'Sat', completed: 4, optimized: 5, ch: 'h-1/4', oh: 'h-1/3' }
              ].map((col, idx) => (
                <div key={idx} className="flex flex-col items-center space-y-2 z-10 w-24">
                  <div className="flex items-end space-x-1.5 h-28 w-full justify-center">
                    {/* Completed Shipments Bar */}
                    <div className={`w-3 rounded-t-sm bg-blue-500 transition-all duration-500 ${col.ch}`} title={`Completed: ${col.completed}`} />
                    {/* Optimized Shipments Bar */}
                    <div className={`w-3 rounded-t-sm bg-indigo-400 transition-all duration-500 ${col.oh}`} title={`Optimized: ${col.optimized}`} />
                  </div>
                  <span className="text-[10px] text-slate-400 font-bold">{col.day}</span>
                </div>
              ))}
            </div>
            <div className="flex justify-center space-x-6 mt-4 pt-3 border-t border-slate-100 text-[10px] font-bold uppercase tracking-wider">
              <div className="flex items-center space-x-1.5 text-slate-500">
                <span className="h-2.5 w-2.5 rounded-sm bg-blue-500" />
                <span>Completed Shipments</span>
              </div>
              <div className="flex items-center space-x-1.5 text-slate-500">
                <span className="h-2.5 w-2.5 rounded-sm bg-indigo-400" />
                <span>Optimized Route Load</span>
              </div>
            </div>
          </div>

        </div>
      )}

      {/* SCREEN 2: ASSIGNED SHIPMENTS */}
      {currentPage === 'deliveries' && (
        <div className="space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">Assigned Logistical Shipments</h1>
            <p className="text-xs text-slate-500">Update shipping statuses and sync telemetry coordinates</p>
          </div>

          {/* Search & Filters */}
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <div className="relative flex-1 w-full">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search shipments by consignee buyer or address..."
                value={deliverySearchQuery}
                onChange={(e) => setDeliverySearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 bg-slate-50"
              />
            </div>
            
            <div className="flex gap-1.5 w-full md:w-auto">
              {['All', 'Warehoused', 'In Transit', 'Delivered'].map((status) => (
                <button
                  key={status}
                  onClick={() => setDeliveryStatusFilter(status)}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-bold border transition ${
                    deliveryStatusFilter === status
                      ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                      : 'bg-white border-slate-200 text-slate-400 hover:bg-slate-800 border-transparent'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>

          {myShipments.length === 0 ? (
            <div className="text-center py-12 rounded-xl bg-white border border-slate-200 text-slate-400 text-xs">
              No shipments currently assigned to you. Go to "Warehouse Portal" to dispatch some orders to driver Devon Lane.
            </div>
          ) : (
            <div className="space-y-4">
              {myShipments.map((o) => (
                <div key={o.id} className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-sm">
                  <div className="bg-slate-50 px-4 py-3 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                    <div>
                      <p className="font-bold text-slate-900">Cargo Waybill #{o.id}</p>
                      <p className="text-[10px] text-slate-400">Shipped from {o.warehouseName || 'Seattle Facility'}</p>
                    </div>

                    <div className="sm:text-right">
                      <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                        o.status === 'Delivered' ? 'bg-emerald-100 text-emerald-800' :
                        o.status === 'In Transit' ? 'bg-purple-100 text-purple-800' : 'bg-amber-100 text-amber-800'
                      }`}>
                        {o.status}
                      </span>
                    </div>
                  </div>

                  <div className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    {/* Destination details */}
                    <div className="space-y-1.5 flex-1">
                      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">Consignee Address</span>
                      <p className="text-xs font-bold text-slate-900">{o.buyerName}</p>
                      <p className="text-[10px] text-slate-500">{o.deliveryAddress}</p>
                    </div>

                    {/* Fulfill actions */}
                    {o.status !== 'Delivered' ? (
                      <button
                        onClick={() => handleStatusClick(o.id, o.status)}
                        className="rounded-lg bg-blue-600 hover:bg-blue-700 px-4.5 py-2 text-xs font-bold text-white shadow-sm flex items-center justify-center space-x-1.5 whitespace-nowrap self-end md:self-center"
                      >
                        {o.status === 'Warehoused' ? (
                          <>
                            <span>Initiate Cargo Pickup</span>
                            <ChevronRight className="h-4 w-4" />
                          </>
                        ) : (
                          <>
                            <span>Sign Handover Complete</span>
                            <CheckCircle2 className="h-4 w-4" />
                          </>
                        )}
                      </button>
                    ) : (
                      <div className="p-2.5 rounded bg-emerald-50 border border-emerald-150 flex items-center space-x-1.5 text-xs text-emerald-800">
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                        <span>Logistics Handover Verified</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* SCREEN 3: DELIVERY TRACKING */}
      {currentPage === 'tracking' && (
        <div className="space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">Active Delivery Way</h1>
            <p className="text-xs text-slate-500">Live coordinates, vehicle checklist, and carrier tracking logs</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Left: Road Directions Checklist & Map Route Recs (Lg: col-span-8) */}
            <div className="lg:col-span-8 space-y-6">
              
              {/* AI Route Recommendation & Delay Prediction Cockpit */}
              <div className="rounded-xl border border-blue-200 bg-gradient-to-br from-slate-900 to-indigo-950 text-white p-5 shadow-md space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <h3 className="text-sm font-bold flex items-center gap-1.5">
                    <Compass className="h-4.5 w-4.5 text-indigo-400 animate-spin-slow" />
                    AI Logistics Route Recommendations & Delay Predictions
                  </h3>
                  <span className="text-[9px] bg-indigo-500/25 text-indigo-300 border border-indigo-500/30 font-bold px-2.5 py-0.5 rounded-full uppercase font-sans">Neural Pilot</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Forecast Alert */}
                  <div className="p-3.5 rounded-lg bg-slate-800/80 border border-slate-700/80 space-y-1.5">
                    <div className="flex items-center text-amber-400 space-x-1.5 font-bold text-xs">
                      <AlertTriangle className="h-4 w-4" />
                      <span>Traffic Congestion Alert</span>
                    </div>
                    <p className="text-[11px] text-slate-300 leading-normal">
                      Deep neural spatial analysis predicts a **24-minute delay** on I-5 North freeway near Exit 42 due to terminal cargo bottlenecking.
                    </p>
                    <div className="text-[10px] font-mono font-bold text-red-400 bg-red-950/40 p-1.5 rounded inline-block mt-1">
                      Probability coefficient: 92% delay confidence
                    </div>
                  </div>

                  {/* Recommendation Action */}
                  <div className="p-3.5 rounded-lg bg-indigo-900/40 border border-indigo-700/40 flex flex-col justify-between">
                    <div>
                      <p className="text-xs font-bold text-slate-100 flex items-center gap-1.5">
                        <Map className="h-4 w-4 text-indigo-400" />
                        AI Recommended Bypass: Seattle Route Alpha
                      </p>
                      <p className="text-[11px] text-slate-300 mt-1">
                        Utilize state highway diversion route through valley to avoid delay entirely. Saves **18 miles** of active mileage wear.
                      </p>
                    </div>

                    <button
                      onClick={() => {
                        setAdoptedAiRoute(!adoptedAiRoute);
                        alert(adoptedAiRoute ? 'Returned to standard baseline highway logistics route.' : 'AI Recommended Route adopted! Navigating bypass Seattle Valley Highway. Transit time adjusted.');
                      }}
                      className={`mt-3 py-1.5 rounded text-xs font-bold transition flex items-center justify-center space-x-1 ${
                        adoptedAiRoute 
                          ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-md font-sans' 
                          : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow font-sans'
                      }`}
                    >
                      <span>{adoptedAiRoute ? '✓ AI Route Active (Bypass Approved)' : 'Adopt AI Route Bypass'}</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Waypoints checklist */}
              <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
                <h3 className="text-sm font-bold text-slate-950 flex items-center border-b border-slate-100 pb-3">
                  <Navigation className="h-4 w-4 text-indigo-600 mr-2 animate-bounce" />
                  <span>Simulated Carrier Waypoint Route {adoptedAiRoute && '(AI Valley Bypass Active)'}</span>
                </h3>

                <div className="space-y-4 pl-4 border-l-2 border-indigo-100">
                  <div className="relative pl-6">
                    <span className="absolute -left-[25px] top-0.5 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-emerald-100 text-emerald-800 text-[9px] font-black">✓</span>
                    <div className="text-xs">
                      <p className="font-bold text-slate-900">Depart Seattle Terminal Hub dock 4</p>
                      <p className="text-[10px] text-slate-400">Pallet cargo weight synchronized. Handover receipt recorded.</p>
                    </div>
                  </div>

                  {adoptedAiRoute ? (
                    <>
                      <div className="relative pl-6">
                        <span className="absolute -left-[25px] top-0.5 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-indigo-600 text-white text-[9px] font-black">2</span>
                        <div className="text-xs">
                          <p className="font-bold text-slate-900">Valley Bypass Route: Divert via WA-167 East</p>
                          <p className="text-[10px] text-slate-400">Distance: 8.5 miles. Traffic rating: Fast speed (0 delay)</p>
                        </div>
                      </div>
                      <div className="relative pl-6">
                        <span className="absolute -left-[25px] top-0.5 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-indigo-600 text-white text-[9px] font-black">3</span>
                        <div className="text-xs">
                          <p className="font-bold text-slate-900">Active Waypoint: Valley Highway Tunnel</p>
                          <p className="text-[10px] text-indigo-600 font-bold flex items-center">
                            <Clock className="h-3.5 w-3.5 mr-1" />
                            Arriving in 3 minutes (No delay recorded)
                          </p>
                        </div>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="relative pl-6">
                        <span className="absolute -left-[25px] top-0.5 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-indigo-600 text-white text-[9px] font-black">2</span>
                        <div className="text-xs">
                          <p className="font-bold text-slate-900">Merge onto I-5 North freeway loop</p>
                          <p className="text-[10px] text-slate-400">Distance: 12.4 miles. Warning: Bottlenecking ahead at Exit 42</p>
                        </div>
                      </div>
                      <div className="relative pl-6">
                        <span className="absolute -left-[25px] top-0.5 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-indigo-600 text-white text-[9px] font-black">3</span>
                        <div className="text-xs">
                          <p className="font-bold text-slate-900">Active Waypoint: Interstate Exit 42</p>
                          <p className="text-[10px] text-amber-600 font-bold flex items-center">
                            <Clock className="h-3.5 w-3.5 mr-1 animate-spin" />
                            Arriving in 26 minutes (Congestion delay registered)
                          </p>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Right: Vehicle Check & Real-time Status Gauges (Lg: col-span-4) */}
            <div className="lg:col-span-4 space-y-6">
              
              {/* Dynamic Vehicle Telemetry & Diagnostics */}
              <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
                <h3 className="text-sm font-bold text-slate-950 border-b border-slate-100 pb-3">Vehicle Status & Diagnostics</h3>
                
                {/* Visual SVG status gauges */}
                <div className="space-y-4">
                  
                  {/* Gauge 1: Fuel / Battery */}
                  <div>
                    <div className="flex justify-between text-xs font-bold mb-1">
                      <span className="text-slate-500">Fuel Level (Eco-Efficiency)</span>
                      <span className="text-emerald-600">84% Capacity</span>
                    </div>
                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                      <div className="bg-emerald-500 h-full rounded-full" style={{ width: '84%' }} />
                    </div>
                  </div>

                  {/* Gauge 2: Engine Temp */}
                  <div>
                    <div className="flex justify-between text-xs font-bold mb-1">
                      <span className="text-slate-500">Engine Block Temperature</span>
                      <span className="text-slate-700">198°F (Optimal)</span>
                    </div>
                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                      <div className="bg-blue-600 h-full rounded-full" style={{ width: '48%' }} />
                    </div>
                  </div>

                  {/* Gauge 3: Brake Pads */}
                  <div>
                    <div className="flex justify-between text-xs font-bold mb-1">
                      <span className="text-slate-500">Tire Pressure PSI index</span>
                      <span className="text-emerald-600">36.2 PSI (Aligned)</span>
                    </div>
                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                      <div className="bg-indigo-600 h-full rounded-full" style={{ width: '92%' }} />
                    </div>
                  </div>

                </div>
              </div>

              {/* Vehicle Checklist */}
              <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
                <h3 className="text-sm font-bold text-slate-950 border-b border-slate-100 pb-3">Vehicle Checklist</h3>
                <div className="space-y-2.5 text-xs">
                  {[
                    { title: 'Brake hydraulics check', ok: true },
                    { title: 'Tire pressure sensor sync', ok: true },
                    { title: 'Cargo strap load compliance', ok: true },
                    { title: 'GPS Beacon pinging', ok: true }
                  ].map((item, i) => (
                    <div key={i} className="flex items-center justify-between p-2 rounded bg-slate-50 border border-slate-100">
                      <span className="font-semibold text-slate-700">{item.title}</span>
                      <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-1.5 rounded">PASSED</span>
                    </div>
                  ))}
                </div>
              </div>

            </div>

          </div>
        </div>
      )}

    </div>
  );
}
