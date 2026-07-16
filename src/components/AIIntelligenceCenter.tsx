import React, { useState } from 'react';
import { 
  X, 
  Brain, 
  Cpu, 
  TrendingUp, 
  BarChart3, 
  AlertCircle, 
  RefreshCw, 
  ShieldCheck, 
  Truck, 
  Zap, 
  Activity, 
  Calendar, 
  ArrowRight, 
  Gauge,
  Sparkles,
  Layers,
  Database
} from 'lucide-react';
import { Product, Warehouse, Order, Vendor } from '../types';

interface AIIntelligenceCenterProps {
  isOpen: boolean;
  onClose: () => void;
  products: Product[];
  warehouses: Warehouse[];
  orders: Order[];
  vendors: Vendor[];
  addNotification: (msg: string) => void;
}

export default function AIIntelligenceCenter({
  isOpen,
  onClose,
  products,
  warehouses,
  orders,
  vendors,
  addNotification
}: AIIntelligenceCenterProps) {
  const [activeTab, setActiveTab] = useState<'forecasting' | 'planning' | 'vendors' | 'logistics' | 'warehouses'>('forecasting');
  const [isSimulating, setIsSimulating] = useState(false);
  const [forecastMonths, setForecastMonths] = useState<number>(3);
  const [fulfillmentQuery, setFulfillmentQuery] = useState('Seattle Industrial Zone');

  if (!isOpen) return null;

  // AI recommendations mock state that is interactive
  const handleApplyOptimization = (title: string) => {
    setIsSimulating(true);
    setTimeout(() => {
      setIsSimulating(false);
      addNotification(`[AI Engine] Applied recommendation: ${title}`);
    }, 800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xl animate-fade-in" id="ai-intelligence-modal">
      <div className="relative flex flex-col w-full max-w-6xl h-[90vh] rounded-2xl border border-blue-500/30 bg-slate-900 text-slate-100 shadow-[0_0_50px_rgba(59,130,246,0.15)] overflow-hidden">
        
        {/* Top Header */}
        <div className="flex items-center justify-between border-b border-slate-800 bg-slate-950 px-6 py-4 shrink-0">
          <div className="flex items-center space-x-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600/20 text-blue-400 border border-blue-500/30 shadow-[0_0_15px_rgba(37,99,235,0.2)]">
              <Brain className="h-5 w-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-base font-black tracking-tight text-white uppercase">SupplySync AI™ Intelligence Center</h2>
                <span className="rounded-full bg-blue-500/10 border border-blue-400/20 px-2 py-0.5 text-[9px] font-black text-blue-400 uppercase tracking-widest animate-pulse">Enterprise Core</span>
              </div>
              <p className="text-[11px] text-slate-400">Predictive neural forecasting, real-time logistics delay scoring, and smart multi-vendor warehouse planning</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Intelligence Grid View */}
        <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
          
          {/* Left Navigation bar inside Modal */}
          <div className="w-full md:w-60 border-r border-slate-800/60 bg-slate-950/40 p-4 flex flex-col justify-between shrink-0 overflow-y-auto">
            <div className="space-y-4">
              <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider px-2">Predictive AI Modules</div>
              <div className="space-y-1">
                <button
                  onClick={() => setActiveTab('forecasting')}
                  className={`flex w-full items-center space-x-2.5 rounded-lg px-3 py-2 text-xs font-bold transition-all ${
                    activeTab === 'forecasting' 
                      ? 'bg-blue-600/15 text-blue-400 border-l-2 border-blue-500' 
                      : 'text-slate-400 hover:bg-slate-800/40 hover:text-slate-200'
                  }`}
                >
                  <TrendingUp className="h-4 w-4" />
                  <span>AI Demand Forecasting</span>
                </button>
                <button
                  onClick={() => setActiveTab('planning')}
                  className={`flex w-full items-center space-x-2.5 rounded-lg px-3 py-2 text-xs font-bold transition-all ${
                    activeTab === 'planning' 
                      ? 'bg-blue-600/15 text-blue-400 border-l-2 border-blue-500' 
                      : 'text-slate-400 hover:bg-slate-800/40 hover:text-slate-200'
                  }`}
                >
                  <Zap className="h-4 w-4" />
                  <span>Smart Inventory Planning</span>
                </button>
                <button
                  onClick={() => setActiveTab('vendors')}
                  className={`flex w-full items-center space-x-2.5 rounded-lg px-3 py-2 text-xs font-bold transition-all ${
                    activeTab === 'vendors' 
                      ? 'bg-blue-600/15 text-blue-400 border-l-2 border-blue-500' 
                      : 'text-slate-400 hover:bg-slate-800/40 hover:text-slate-200'
                  }`}
                >
                  <Gauge className="h-4 w-4" />
                  <span>Vendor Performance</span>
                </button>
                <button
                  onClick={() => setActiveTab('logistics')}
                  className={`flex w-full items-center space-x-2.5 rounded-lg px-3 py-2 text-xs font-bold transition-all ${
                    activeTab === 'logistics' 
                      ? 'bg-blue-600/15 text-blue-400 border-l-2 border-blue-500' 
                      : 'text-slate-400 hover:bg-slate-800/40 hover:text-slate-200'
                  }`}
                >
                  <Truck className="h-4 w-4" />
                  <span>Logistics & Delay Predictor</span>
                </button>
                <button
                  onClick={() => setActiveTab('warehouses')}
                  className={`flex w-full items-center space-x-2.5 rounded-lg px-3 py-2 text-xs font-bold transition-all ${
                    activeTab === 'warehouses' 
                      ? 'bg-blue-600/15 text-blue-400 border-l-2 border-blue-500' 
                      : 'text-slate-400 hover:bg-slate-800/40 hover:text-slate-200'
                  }`}
                >
                  <Layers className="h-4 w-4" />
                  <span>Warehouse Space Model</span>
                </button>
              </div>
            </div>

            {/* Bottom Engine Specs */}
            <div className="border-t border-slate-800 pt-4 mt-6 text-[10px] text-slate-500 font-mono space-y-1.5">
              <div className="flex justify-between">
                <span>Core Engine:</span>
                <span className="text-slate-300">Gemini-Enterprise-v1</span>
              </div>
              <div className="flex justify-between">
                <span>Inference Time:</span>
                <span className="text-emerald-400">12ms (Cached)</span>
              </div>
              <div className="flex justify-between">
                <span>Model Confidence:</span>
                <span className="text-blue-400">98.6% Target</span>
              </div>
            </div>
          </div>

          {/* Right Main Panel with Dynamic Tab content */}
          <div className="flex-1 flex flex-col overflow-y-auto p-6 bg-slate-900/60">
            {isSimulating ? (
              <div className="flex-1 flex flex-col items-center justify-center space-y-4">
                <RefreshCw className="h-10 w-10 text-blue-500 animate-spin" />
                <p className="text-xs font-bold text-slate-400 font-mono">re-computing neural node weights...</p>
              </div>
            ) : (
              <>
                {/* Dynamic Content */}
                {activeTab === 'forecasting' && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                      <div>
                        <h3 className="text-sm font-bold text-white uppercase tracking-tight flex items-center gap-1.5">
                          <TrendingUp className="h-4 w-4 text-blue-500" />
                          AI Demand Forecasting (6-Month Horizon)
                        </h3>
                        <p className="text-[10px] text-slate-400 mt-0.5">Based on seasonal industrial orders, procurement pace, and inflation indexes</p>
                      </div>
                      <div className="flex items-center space-x-1">
                        {[1, 3, 6].map((m) => (
                          <button
                            key={m}
                            onClick={() => setForecastMonths(m)}
                            className={`px-2 py-1 rounded text-[10px] font-mono border transition ${
                              forecastMonths === m 
                                ? 'bg-blue-600/20 text-blue-400 border-blue-500/30' 
                                : 'bg-slate-850 text-slate-500 border-transparent hover:bg-slate-800'
                            }`}
                          >
                            {m}M
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* forecasting visualization */}
                    <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-4">
                      <div className="flex justify-between text-[10px] font-bold text-slate-500 px-2 uppercase tracking-widest">
                        <span>Month</span>
                        <span>Historical Trade (Units)</span>
                        <span>AI Forecast (95% Confidence)</span>
                      </div>
                      <div className="space-y-3 pt-2">
                        {[
                          { month: 'Apr (Actual)', actual: 1200, pred: 1200, percent: 'w-[45%]', predPercent: 'w-[45%]' },
                          { month: 'May (Actual)', actual: 1540, pred: 1540, percent: 'w-[58%]', predPercent: 'w-[58%]' },
                          { month: 'Jun (Actual)', actual: 1890, pred: 1890, percent: 'w-[71%]', predPercent: 'w-[71%]' },
                          { month: 'Jul (Forecast)', actual: 0, pred: 2100, percent: 'w-0', predPercent: 'w-[78%] bg-blue-500/80' },
                          { month: 'Aug (Forecast)', actual: 0, pred: 2450, percent: 'w-0', predPercent: 'w-[91%] bg-indigo-500/80 border-dashed' },
                          { month: 'Sep (Forecast)', actual: 0, pred: 2680, percent: 'w-0', predPercent: 'w-[100%] bg-blue-600' }
                        ].slice(0, forecastMonths + 3).map((f, i) => (
                          <div key={i} className="space-y-1">
                            <div className="flex justify-between text-[11px] font-mono font-semibold text-slate-300">
                              <span>{f.month}</span>
                              <div className="flex space-x-4">
                                <span className="text-slate-400">{f.actual > 0 ? `${f.actual} units` : '—'}</span>
                                <span className="text-blue-400 font-bold">{f.pred} units</span>
                              </div>
                            </div>
                            <div className="h-2 w-full rounded-full bg-slate-900 overflow-hidden flex">
                              {f.actual > 0 && <div className={`h-full bg-slate-500 rounded-l ${f.percent}`} />}
                              <div className={`h-full rounded ${f.predPercent} opacity-70`} />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* AI Forecasting insight */}
                    <div className="p-4 rounded-xl border border-blue-500/10 bg-blue-950/20 text-xs text-blue-400 leading-relaxed flex items-start space-x-3">
                      <AlertCircle className="h-4.5 w-4.5 text-blue-400 mt-0.5 shrink-0 animate-bounce" />
                      <div>
                        <span className="font-bold uppercase tracking-wider block mb-1">Demand Trend Analysis</span>
                        Our models predict a **29.1% surge in Electronics & IoT sensor procurement** commencing mid-August due to regional manufacturing calibration upgrades. Apex Industrial Parts Inc. is predicted to reach its inventory ceiling for item `prod-1` within 18 days unless pre-fulfillment restock protocols are activated.
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'planning' && (
                  <div className="space-y-6">
                    <div className="border-b border-slate-800 pb-3">
                      <h3 className="text-sm font-bold text-white uppercase tracking-tight flex items-center gap-1.5">
                        <Zap className="h-4 w-4 text-amber-500" />
                        Smart Inventory Planning & Auto-Restock Trigger
                      </h3>
                      <p className="text-[10px] text-slate-400 mt-0.5">Automated procurement levels and stockout probability alerts</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {products.map((p) => {
                        const stockoutRisk = p.stock === 0 ? 100 : p.stock < p.reorderPoint ? 85 : 12;
                        return (
                          <div key={p.id} className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 space-y-3 hover:border-slate-700 transition">
                            <div className="flex items-start justify-between">
                              <div>
                                <h4 className="text-xs font-bold text-slate-200 truncate max-w-[200px]">{p.name}</h4>
                                <span className="text-[9px] text-slate-500 uppercase tracking-wide font-mono">SKU: {p.id} · Stock: {p.stock}</span>
                              </div>
                              <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                                stockoutRisk > 80 ? 'bg-red-500/10 text-red-400 border border-red-500/20' : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                              }`}>
                                Risk: {stockoutRisk}%
                              </span>
                            </div>

                            <div className="space-y-1">
                              <div className="flex justify-between text-[10px] font-medium text-slate-400">
                                <span>Reorder Point: {p.reorderPoint}</span>
                                <span>AI Recommended Replenishment</span>
                              </div>
                              <div className="flex items-center justify-between text-xs font-bold text-blue-400">
                                <span>{p.stock <= p.reorderPoint ? '⚠️ Restock Required' : '✓ Stock Adequate'}</span>
                                <span className="font-mono bg-blue-500/10 border border-blue-500/20 px-2 py-0.5 rounded">
                                  +{p.stock <= p.reorderPoint ? p.reorderPoint * 3 : 0} units
                                </span>
                              </div>
                            </div>

                            {p.stock <= p.reorderPoint && (
                              <button
                                onClick={() => handleApplyOptimization(`Replenish ${p.name}`)}
                                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-1.5 rounded text-[10px] transition uppercase tracking-wider"
                              >
                                Trigger Instant restock
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {activeTab === 'vendors' && (
                  <div className="space-y-6">
                    <div className="border-b border-slate-800 pb-3">
                      <h3 className="text-sm font-bold text-white uppercase tracking-tight flex items-center gap-1.5">
                        <Gauge className="h-4 w-4 text-emerald-500" />
                        Vendor Performance Prediction (Supplier Reliability Scoring)
                      </h3>
                      <p className="text-[10px] text-slate-400 mt-0.5">Neural evaluation of supplier delivery speeds, accuracy coefficients, and margin compliance</p>
                    </div>

                    <div className="space-y-4">
                      {vendors.map((v) => {
                        const score = Math.round(v.rating * 20); // convert 5 scale to 100 scale
                        const delayRisk = score > 90 ? 'Low (4%)' : score > 80 ? 'Moderate (12%)' : 'High (34%)';
                        return (
                          <div key={v.id} className="rounded-xl border border-slate-800 bg-slate-950 p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
                            <div className="space-y-1">
                              <h4 className="text-xs font-bold text-white">{v.name}</h4>
                              <p className="text-[10px] text-slate-400 font-medium">Category Class: {v.category} · YTD Revenue: ${(v.revenue/1000).toFixed(1)}k USD</p>
                            </div>

                            <div className="flex flex-wrap items-center gap-6">
                              <div className="text-center">
                                <p className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">Perfect Order Index</p>
                                <p className="text-sm font-black text-white">{score}%</p>
                              </div>
                              <div className="text-center">
                                <p className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">Predictive Delay Risk</p>
                                <p className={`text-sm font-black ${score > 90 ? 'text-emerald-400' : score > 80 ? 'text-amber-400' : 'text-red-400'}`}>{delayRisk}</p>
                              </div>
                              <div className="text-center">
                                <p className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">Fulfillment Speed</p>
                                <p className="text-sm font-black text-slate-300">4.1 hrs avg</p>
                              </div>
                              
                              <button
                                onClick={() => handleApplyOptimization(`Audit Vendor ${v.name}`)}
                                className="bg-slate-800 hover:bg-slate-700 text-[10px] font-bold text-slate-200 px-3 py-1.5 rounded-lg border border-slate-700 transition"
                              >
                                Audit Supplier
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {activeTab === 'logistics' && (
                  <div className="space-y-6">
                    <div className="border-b border-slate-800 pb-3">
                      <h3 className="text-sm font-bold text-white uppercase tracking-tight flex items-center gap-1.5">
                        <Truck className="h-4 w-4 text-purple-500" />
                        Logistics Delay Predictor & AI Route Recommendation
                      </h3>
                      <p className="text-[10px] text-slate-400 mt-0.5">Integrates GPS beacons, traffic constraints, and weather conditions to dynamically forecast delay vectors</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {/* Interactive Route Form */}
                      <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-4">
                        <h4 className="text-xs font-bold text-slate-200 uppercase tracking-widest border-b border-slate-900 pb-2">Predict Active Route</h4>
                        <div className="space-y-2 text-xs">
                          <label className="block text-slate-400 font-medium">Destination Zone</label>
                          <input
                            type="text"
                            value={fulfillmentQuery}
                            onChange={(e) => setFulfillmentQuery(e.target.value)}
                            className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-850 rounded text-[11px] focus:outline-none"
                          />
                        </div>
                        <div className="space-y-2 text-xs">
                          <label className="block text-slate-400 font-medium">Logistics Partner Carrier</label>
                          <div className="p-2 bg-slate-900 border border-slate-850 rounded text-[11px] text-slate-300 font-semibold font-mono">
                            SwiftFleet (Devon Lane Operator)
                          </div>
                        </div>
                      </div>

                      {/* Predictions Output */}
                      <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-4 md:col-span-2 flex flex-col justify-between">
                        <div>
                          <h4 className="text-xs font-bold text-slate-200 uppercase tracking-widest border-b border-slate-900 pb-2">Real-Time Routing Analysis</h4>
                          
                          <div className="grid grid-cols-2 gap-4 mt-3">
                            <div className="p-3 bg-red-950/20 border border-red-900/30 rounded-lg">
                              <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">Est. Congestion Delay</span>
                              <span className="text-sm font-black text-red-400">18 mins (Heavy congestion on I-90 E)</span>
                            </div>
                            <div className="p-3 bg-blue-950/20 border border-blue-900/30 rounded-lg">
                              <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">Recommended Dispatch Pathway</span>
                              <span className="text-sm font-black text-blue-400">Re-route via State Route 520 (Save 12m)</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex gap-2.5 mt-4">
                          <button
                            onClick={() => handleApplyOptimization(`Optimize Route for ${fulfillmentQuery}`)}
                            className="flex-1 bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 rounded text-xs transition uppercase tracking-wider"
                          >
                            Execute Smart Route Optimization
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'warehouses' && (
                  <div className="space-y-6">
                    <div className="border-b border-slate-800 pb-3">
                      <h3 className="text-sm font-bold text-white uppercase tracking-tight flex items-center gap-1.5">
                        <Layers className="h-4 w-4 text-indigo-500" />
                        Warehouse Space Utilization Prediction
                      </h3>
                      <p className="text-[10px] text-slate-400 mt-0.5">Fuzzy-logic regression model predicting volumetric warehouse utilization based on incoming freight timelines</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {warehouses.map((wh) => {
                        const predictedUtil = Math.min(100, Math.round(wh.utilized * 1.12));
                        return (
                          <div key={wh.id} className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-4 hover:border-slate-700 transition">
                            <div className="border-b border-slate-900 pb-2 flex justify-between items-center">
                              <h4 className="text-xs font-black text-slate-200">{wh.name}</h4>
                              <span className="text-[10px] text-slate-500 font-mono">ID: {wh.id}</span>
                            </div>

                            <div className="grid grid-cols-2 gap-2 text-center">
                              <div className="p-2 bg-slate-900 rounded">
                                <span className="text-[8px] text-slate-500 uppercase tracking-wider block">Current Occupancy</span>
                                <span className="text-xs font-extrabold text-white">{wh.utilized}%</span>
                              </div>
                              <div className="p-2 bg-blue-950/20 rounded border border-blue-900/30">
                                <span className="text-[8px] text-blue-400 uppercase tracking-wider block">AI 30-Day Forecast</span>
                                <span className="text-xs font-extrabold text-blue-400">{predictedUtil}%</span>
                              </div>
                            </div>

                            <div className="space-y-1">
                              <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden flex">
                                <div className="h-full bg-slate-500" style={{ width: `${wh.utilized}%` }} />
                                <div className="h-full bg-blue-500 opacity-60" style={{ width: `${Math.max(0, predictedUtil - wh.utilized)}%` }} />
                              </div>
                              <div className="flex justify-between text-[8px] text-slate-500">
                                <span>Physical Space</span>
                                <span>Predicted Overflow Threat</span>
                              </div>
                            </div>

                            {predictedUtil > 85 && (
                              <div className="p-2 rounded bg-amber-500/10 border border-amber-500/20 text-[10px] text-amber-400 font-semibold leading-snug">
                                ⚠️ Predictive space alert: High probability of capacity ceiling breach during incoming Aug freight cycles.
                              </div>
                            )}

                            <button
                              onClick={() => handleApplyOptimization(`Load balancing for ${wh.name}`)}
                              className="w-full bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold py-1.5 rounded text-[10px] border border-slate-700 transition uppercase"
                            >
                              Volumetric Balancing Load
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* Modal Footer with Business Insights */}
        <div className="border-t border-slate-800 bg-slate-950 px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-4 shrink-0">
          <div className="flex items-center space-x-2 text-xs text-slate-400">
            <span className="inline-block h-2 w-2 rounded-full bg-blue-500 animate-ping"></span>
            <span><strong>Executive Brain Insight:</strong> High confidence matching on multi-hub calibration paths. Optimal logistics route computed successfully.</span>
          </div>
          <button
            onClick={() => handleApplyOptimization('Unified Fleet Calibration')}
            className="rounded-lg bg-blue-600 hover:bg-blue-700 px-4 py-1.5 text-xs font-black text-white shadow-md flex items-center space-x-1.5 transition"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Apply All Unified Core Calibrations</span>
          </button>
        </div>

      </div>
    </div>
  );
}
