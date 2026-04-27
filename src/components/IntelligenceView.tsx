import React, { useState, useEffect } from 'react';
import { TrendingUp, ArrowUpRight, ArrowDownRight, Map, Info, Loader2, Sparkles, AlertTriangle, ArrowRight } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { motion, AnimatePresence } from 'motion/react';

export default function IntelligenceView() {
  const [crop, setCrop] = useState('Maize');
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const crops = ['Maize', 'Beans', 'Rice', 'Coffee', 'Matooke', 'Simsim'];

  const [selectedOpportunity, setSelectedOpportunity] = useState<any>(null);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/regional-intelligence?crop=${crop}`)
      .then(res => res.json())
      .then(data => {
        setData(data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed to fetch intelligence data", err);
        setLoading(false);
      });
  }, [crop]);

  if (loading) return (
    <div className="flex flex-col items-center justify-center py-20 gap-4">
      <Loader2 className="animate-spin text-emerald-600 w-10 h-10" />
      <p className="text-stone-400 font-black text-[10px] uppercase tracking-widest">Loading Market Intel...</p>
    </div>
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <h1 className="text-3xl font-black flex items-center gap-2">
            <span className="w-2 h-8 bg-amber-400 rounded-full"></span> 
            Market Intel
          </h1>
          <div className="flex items-center gap-2 mt-1">
            <p className="text-stone-500 font-medium text-sm">Real-time data to help you maximize your income</p>
            <div className="group relative">
               <Info className="w-3.5 h-3.5 text-emerald-600 cursor-help" />
               <div className="absolute left-0 top-6 w-64 p-3 bg-white border border-stone-200 rounded-xl shadow-xl opacity-0 group-hover:opacity-100 pointer-events-none transition-all z-50">
                  <p className="text-[10px] text-stone-500 font-bold leading-relaxed">
                    <span className="text-emerald-700 uppercase">Intelligence Sources:</span> Aggregated from regional cooperatives and <span className="text-amber-600">AI-driven web crawling</span> via Gemini for real-time market accuracy.
                  </p>
               </div>
            </div>
          </div>
        </div>
        
        <div className="flex flex-wrap gap-2">
          {crops.map(c => (
            <button
              key={c}
              onClick={() => setCrop(c)}
              className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all ${
                crop === c 
                ? 'bg-emerald-900 text-white shadow-lg shadow-emerald-900/20' 
                : 'bg-white text-stone-400 border border-stone-100 hover:border-emerald-200'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Regional Price Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {data?.regions.map((region: any) => (
          <div key={region.name} className="bg-white p-6 rounded-2xl border border-stone-200 shadow-sm hover:border-emerald-200 transition-colors">
            <div className="text-stone-400 text-[10px] font-black uppercase tracking-widest mb-2">{region.name} Region</div>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs font-bold text-stone-500 mb-1">{region.produce} Avg.</div>
                <div className="text-2xl font-black text-stone-900 tracking-tighter">{region.avgPrice.toLocaleString()} <span className="text-[10px] font-bold text-stone-400">UGX</span></div>
              </div>
              {region.trend === 'up' ? (
                <div className="bg-emerald-50 p-2 rounded-xl text-emerald-600"><ArrowUpRight className="w-5 h-5" /></div>
              ) : region.trend === 'down' ? (
                <div className="bg-red-50 p-2 rounded-xl text-red-600"><ArrowDownRight className="w-5 h-5" /></div>
              ) : (
                <div className="bg-stone-50 p-2 rounded-xl text-stone-600"><TrendingUp className="w-5 h-5" /></div>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Price Chart */}
        <div className="lg:col-span-2 bg-white p-8 rounded-3xl border border-emerald-50 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-black flex items-center gap-2 uppercase tracking-tight">
               {crop} Price Trend (Central)
            </h3>
            <span className="text-[10px] font-black text-stone-300 uppercase tracking-widest">Updated 5m ago</span>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data?.priceHistory || []}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f5f5f5" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fill: '#a8a29e', fontSize: 10, fontWeight: 700}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#a8a29e', fontSize: 10, fontWeight: 700}} dx={-10} />
                <Tooltip 
                  contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', padding: '12px'}}
                  itemStyle={{fontWeight: 900, fontSize: '14px', color: '#064e3b'}}
                />
                <Line type="monotone" dataKey="price" stroke="#059669" strokeWidth={4} dot={{r: 6, fill: '#059669', strokeWidth: 2, stroke: '#fff'}} activeDot={{r: 8, stroke: '#fbbf24', strokeWidth: 4}} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Opportunity Card */}
        <div className="space-y-6">
          {data?.opportunities.map((opp: any, i: number) => (
            <div key={i} className="bg-emerald-900 text-white p-8 rounded-3xl shadow-xl border border-emerald-800 relative group overflow-hidden">
              <div className="absolute -right-4 -top-4 w-32 h-32 bg-amber-400/10 rounded-full blur-3xl group-hover:bg-amber-400/20 transition-all duration-500" />
              <div className="relative z-10">
                <h3 className="text-xl font-black mb-2 tracking-tighter">Arbitrage Alert</h3>
                <p className="text-emerald-300 text-xs font-medium leading-relaxed mb-8">{opp.recommendation}</p>
                
                <div className="pt-6 border-t border-emerald-800 flex items-center justify-between">
                  <div>
                    <p className="text-[10px] text-emerald-500 font-black uppercase tracking-widest mb-1">Profit Delta</p>
                    <p className="text-2xl font-black text-amber-400 tracking-tighter">+{opp.delta} <span className="text-xs">UGX/kg</span></p>
                  </div>
                  <button 
                    onClick={() => setSelectedOpportunity(opp)}
                    className="bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-wider transition-colors border border-white/10"
                  >
                    Details
                  </button>
                </div>
              </div>
            </div>
          ))}

          <div className="bg-white border border-stone-200 p-6 rounded-3xl border-l-4 border-l-amber-400">
            <div className="flex items-center gap-2 text-stone-900 font-black text-xs uppercase tracking-wider mb-2">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              Weather Advisory
            </div>
            <p className="text-stone-500 text-[11px] font-medium leading-relaxed">
              El Niño rains expected in the Lake Victoria basin next week. 
              Ensure harvested produce is moved to <span className="text-emerald-700 font-bold">dry storage</span> immediately.
            </p>
          </div>
        </div>
      </div>
      {/* Opportunity Detail Modal */}
      <AnimatePresence>
        {selectedOpportunity && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-emerald-900/60 backdrop-blur-sm" 
              onClick={() => setSelectedOpportunity(null)} 
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white rounded-3xl p-8 max-w-md w-full relative z-10 shadow-2xl"
            >
              <h3 className="text-2xl font-black mb-4 tracking-tighter text-emerald-900">Trade Analysis</h3>
              <p className="text-stone-600 font-medium mb-6 leading-relaxed">
                Our AI analysis suggests moving <span className="text-emerald-700 font-bold">{crop}</span> from 
                <span className="font-bold"> {selectedOpportunity.from}</span> to 
                <span className="font-bold"> {selectedOpportunity.to}</span>. 
                The current price gap is <span className="text-emerald-700 font-black">{selectedOpportunity.delta} UGX</span> per kilogram.
              </p>
              <div className="bg-emerald-50 p-4 rounded-2xl mb-8">
                <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-1">Recommended Action</p>
                <p className="text-sm font-bold text-emerald-900">{selectedOpportunity.recommendation}</p>
              </div>
              <button 
                onClick={() => setSelectedOpportunity(null)}
                className="w-full bg-emerald-900 text-white py-4 rounded-xl font-black uppercase tracking-widest text-xs"
              >
                Close Intelligence
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
