import React, { useState, useEffect } from 'react';
import { Warehouse, MapPin, Thermometer, Box, Loader2, Calendar, Plus, X, Trash2 } from 'lucide-react';
import { collection, query, getDocs, onSnapshot, orderBy, addDoc, doc, deleteDoc } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { motion, AnimatePresence } from 'motion/react';

export default function StorageView() {
  const [listings, setListings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newStorage, setNewStorage] = useState({
    type: 'Dry Storage',
    capacity: '',
    capacityUnit: 'Metric Tons',
    pricePerUnit: '',
    billingCycle: 'Month',
    region: '',
    description: ''
  });

  const handleAddStorage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser) return;
    
    try {
      await addDoc(collection(db, 'storage_listings'), {
        ...newStorage,
        pricePerUnit: Number(newStorage.pricePerUnit),
        capacity: Number(newStorage.capacity),
        userId: auth.currentUser.uid,
        userName: auth.currentUser.displayName || 'Unnamed Operator',
        status: 'active',
        createdAt: new Date().toISOString()
      });
      setShowAddModal(false);
      setNewStorage({
        type: 'Dry Storage',
        capacity: '',
        capacityUnit: 'Metric Tons',
        pricePerUnit: '',
        billingCycle: 'Month',
        region: '',
        description: ''
      });
    } catch (error) {
      console.error("Error adding storage:", error);
      alert("Failed to list warehouse. Please try again.");
    }
  };

  const handleDeleteListing = async (listingId: string) => {
    if (!window.confirm("Delete this storage listing?")) return;
    try {
      await deleteDoc(doc(db, 'storage_listings', listingId));
    } catch (error) {
      console.error("Error deleting storage:", error);
      alert("Failed to delete storage listing.");
    }
  };

  useEffect(() => {
    const q = query(collection(db, 'storage_listings'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setListings(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  return (
    <div>
      <div className="flex justify-between items-center mb-10">
        <div>
          <h1 className="text-3xl font-black flex items-center gap-2">
            <span className="w-2 h-8 bg-amber-400 rounded-full"></span> 
            Storage & Warehousing
          </h1>
          <p className="text-stone-500 font-medium">Safe storage facilities to preserve your harvest value</p>
        </div>
        <button 
          onClick={() => {
            if (!auth.currentUser) {
              alert("Please sign in to list a storage facility.");
              return;
            }
            setShowAddModal(true);
          }}
          className="bg-emerald-900 text-white px-6 py-2.5 rounded-xl font-black text-xs uppercase tracking-widest shadow-lg shadow-emerald-900/10 hover:bg-emerald-800 transition-all flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          List Warehouse
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-3 space-y-6">
          <h2 className="text-xl font-bold flex items-center gap-2 mb-4">
             Storage Facilities
          </h2>

          {loading ? (
             <div className="flex justify-center py-10"><Loader2 className="animate-spin text-emerald-600" /></div>
          ) : (
            <div className="space-y-4">
              {listings.map(storage => (
                 <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  key={storage.id} 
                  className="card-vibrant p-6 flex flex-col md:flex-row items-center gap-6 hover:border-emerald-500 transition-all group"
                >
                  <div className={`w-24 h-24 rounded-2xl flex flex-col items-center justify-center shadow-inner ${storage.type === 'cold' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}`}>
                    {storage.type === 'cold' ? <Thermometer className="w-8 h-8" /> : <Box className="w-8 h-8" />}
                    <span className="text-[10px] font-black uppercase mt-1 tracking-widest">{storage.type}</span>
                  </div>
                  
                  <div className="flex-1">
                    <h3 className="text-xl font-black mb-1 group-hover:text-emerald-800 transition-colors capitalize">Regional Warehouse Terminal</h3>
                    <div className="text-[10px] font-bold text-stone-400 flex items-center gap-1 mb-4 uppercase tracking-tight">
                      <MapPin className="w-3 h-3 text-emerald-500" />
                      {storage.region}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <span className="bg-stone-100 text-stone-600 text-[10px] px-3 py-1 rounded-lg font-black uppercase tracking-wider">Capacity: {storage.capacity} {storage.capacityUnit}</span>
                      <span className="bg-emerald-50 text-emerald-700 text-[10px] px-3 py-1 rounded-lg font-black uppercase tracking-wider">24/7 Security</span>
                    </div>
                  </div>

                  <div className="text-center md:text-right w-full md:w-auto pt-4 md:pt-0 border-t md:border-t-0 border-stone-100">
                    <div className="text-2xl font-black text-emerald-900 tracking-tighter">{storage.pricePerUnit.toLocaleString()} <span className="text-[10px]">UGX</span></div>
                    <div className="text-[10px] font-bold text-stone-400 mb-4 uppercase tracking-tight">per {storage.capacityUnit} / {storage.billingCycle}</div>
                    <button className="w-full md:w-auto bg-emerald-600 text-white px-8 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest shadow-lg shadow-emerald-100 hover:bg-emerald-700 transition-all">
                      Reserve
                    </button>
                    {auth.currentUser?.uid === storage.userId && (
                      <button 
                        onClick={() => handleDeleteListing(storage.id)}
                        className="w-full md:w-auto flex items-center justify-center gap-1 text-red-500 font-bold text-[10px] uppercase mt-2 p-1 hover:bg-red-50 rounded transition-colors"
                      >
                        <Trash2 className="w-3 h-3" />
                        Delete Space
                      </button>
                    )}
                  </div>
                </motion.div>
              ))}

              {listings.length === 0 && (
                 <div className="p-12 text-center bg-white rounded-3xl border border-dashed border-stone-200">
                    <Warehouse className="w-16 h-16 text-stone-100 mx-auto mb-4" />
                    <p className="text-stone-400 font-bold text-sm uppercase tracking-widest leading-relaxed">No listings found in <br/>this district.</p>
                 </div>
              )}
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="bg-white p-8 rounded-3xl border border-emerald-50 shadow-sm border-t-4 border-t-emerald-600">
            <h3 className="text-sm font-black mb-6 flex items-center gap-2 uppercase tracking-widest">
              Check Space
            </h3>
            <div className="space-y-4">
               <div>
                <label className="text-[10px] font-black text-stone-400 uppercase tracking-widest">Start Date</label>
                <input type="date" className="w-full mt-1 p-3 rounded-xl border border-stone-100 bg-stone-50 text-xs font-bold outline-none focus:ring-1 ring-emerald-500" />
               </div>
               <div>
                <label className="text-[10px] font-black text-stone-400 uppercase tracking-widest">Duration</label>
                <select className="w-full mt-1 p-3 rounded-xl border border-stone-100 bg-stone-50 text-xs font-bold outline-none focus:ring-1 ring-emerald-500">
                  <option>1 Month</option>
                  <option>3 Months</option>
                  <option>6 Months</option>
                </select>
               </div>
               <button className="w-full bg-emerald-900 text-white font-black py-4 rounded-xl mt-4 text-[10px] uppercase tracking-widest hover:bg-emerald-800 transition-colors">
                Apply Filters
               </button>
            </div>
          </div>

          <div className="bg-amber-400 text-emerald-900 p-8 rounded-3xl shadow-xl border border-amber-300">
            <h3 className="text-lg font-black mb-2 tracking-tighter uppercase">Market Tip</h3>
            <p className="text-emerald-900/80 text-[11px] font-bold leading-relaxed">
              Storing your grain can help you reach <b>Kampala</b> prices during the dry season.
            </p>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 flex items-center justify-center p-4 z-50">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAddModal(false)}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white w-full max-w-lg rounded-3xl p-8 shadow-2xl relative z-50 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">List Storage Facility</h2>
                <button onClick={() => setShowAddModal(false)} className="p-2 hover:bg-stone-100 rounded-full">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <form onSubmit={handleAddStorage} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-stone-400">Storage Type</label>
                  <select 
                    className="w-full p-4 rounded-2xl border border-stone-100 bg-stone-50 font-bold outline-none focus:ring-1 ring-emerald-500"
                    value={newStorage.type}
                    onChange={e => setNewStorage({...newStorage, type: e.target.value})}
                  >
                    <option>🏢 Dry Storage / Warehouse</option>
                    <option>❄️ Cold Storage / Refrigerated</option>
                    <option>🌾 Silo Storage</option>
                    <option>📦 Small Unit / Lock-up</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-stone-400">Total Capacity</label>
                    <input 
                      required 
                      type="number" 
                      placeholder="e.g. 50" 
                      className="w-full p-4 rounded-2xl border border-stone-100 bg-stone-50 font-bold outline-none focus:ring-1 ring-emerald-500"
                      value={newStorage.capacity}
                      onChange={e => setNewStorage({...newStorage, capacity: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-stone-400">Unit</label>
                    <select 
                      className="w-full p-4 rounded-2xl border border-stone-100 bg-stone-50 font-bold outline-none focus:ring-1 ring-emerald-500"
                      value={newStorage.capacityUnit}
                      onChange={e => setNewStorage({...newStorage, capacityUnit: e.target.value})}
                    >
                      <option>Metric Tons</option>
                      <option>Bags (100kg)</option>
                      <option>Square Meters</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-stone-400">Price (UGX)</label>
                    <input 
                      required 
                      type="number" 
                      placeholder="e.g. 5000" 
                      className="w-full p-4 rounded-2xl border border-stone-100 bg-stone-50 font-bold outline-none focus:ring-1 ring-emerald-500"
                      value={newStorage.pricePerUnit}
                      onChange={e => setNewStorage({...newStorage, pricePerUnit: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-stone-400">Per</label>
                    <select 
                      className="w-full p-4 rounded-2xl border border-stone-100 bg-stone-50 font-bold outline-none focus:ring-1 ring-emerald-500"
                      value={newStorage.billingCycle}
                      onChange={e => setNewStorage({...newStorage, billingCycle: e.target.value})}
                    >
                      <option>Month</option>
                      <option>Week</option>
                      <option>Day</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-stone-400">Region / Location</label>
                  <input 
                    required 
                    type="text" 
                    placeholder="e.g. Jinja / Industry Area" 
                    className="w-full p-4 rounded-2xl border border-stone-100 bg-stone-50 font-bold outline-none focus:ring-1 ring-emerald-500"
                    value={newStorage.region}
                    onChange={e => setNewStorage({...newStorage, region: e.target.value})}
                  />
                </div>

                <button 
                  type="submit" 
                  className="w-full bg-emerald-900 text-white font-black py-4 rounded-2xl shadow-xl shadow-emerald-900/20 hover:bg-emerald-800 transition-all uppercase tracking-widest text-sm"
                >
                  List Storage Facility
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
