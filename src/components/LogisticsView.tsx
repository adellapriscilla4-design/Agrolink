import React, { useState, useEffect } from 'react';
import { Truck, MapPin, Plus, Loader2, Navigation, IndianRupee, Banknote, X, Trash2 } from 'lucide-react';
import { collection, query, getDocs, addDoc, onSnapshot, orderBy, doc, deleteDoc } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { motion, AnimatePresence } from 'motion/react';

export default function LogisticsView({ onContact }: { onContact?: (userId: string) => void }) {
  const [services, setServices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'transport_services'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setServices(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const [vehicle, setVehicle] = useState('Boda Boda');
  const [distance, setDistance] = useState('');
  const [fuelPrice, setFuelPrice] = useState('6500'); // Default UGX per liter
  const [estimatedCost, setEstimatedCost] = useState<number | null>(null);

  const [showAddModal, setShowAddModal] = useState(false);
  const [newService, setNewService] = useState({
    vehicleType: 'Boda Boda',
    capacity: '',
    basePrice: '',
    region: '',
    description: ''
  });

  const handleAddService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser) return;
    
    try {
      await addDoc(collection(db, 'transport_services'), {
        ...newService,
        userId: auth.currentUser.uid,
        userName: auth.currentUser.displayName || 'Unknown Driver',
        status: 'active',
        createdAt: new Date().toISOString()
      });
      setShowAddModal(false);
      setNewService({
        vehicleType: 'Boda Boda',
        capacity: '',
        basePrice: '',
        region: '',
        description: ''
      });
    } catch (error) {
      console.error("Error adding service:", error);
      alert("Failed to list service. Please try again.");
    }
  };

  const handleDeleteService = async (serviceId: string) => {
    if (!window.confirm("Delete this transport listing?")) return;
    try {
      await deleteDoc(doc(db, 'transport_services', serviceId));
    } catch (error) {
      console.error("Error deleting service:", error);
      alert("Failed to delete service.");
    }
  };

  const calculateCost = () => {
    const d = parseFloat(distance);
    const f = parseFloat(fuelPrice);
    if (isNaN(d) || isNaN(f)) return;

    let base = 0;
    let fuelConsumptionFactor = 0; // Fuel liters per 100km

    if (vehicle === 'Boda Boda') {
      base = 1000;
      fuelConsumptionFactor = 3; 
    } else if (vehicle === 'Small Truck (1-3 Tons)') {
      base = 5000;
      fuelConsumptionFactor = 12;
    } else {
      base = 12000;
      fuelConsumptionFactor = 25;
    }

    // Cost logic: Base + (Fuel Cost + Maintenance Margin)
    const fuelCostPerKm = (f * fuelConsumptionFactor) / 100;
    const maintenanceMargin = fuelCostPerKm * 1.5; // 150% of fuel as other costs
    
    setEstimatedCost(Math.round(base + (fuelCostPerKm + maintenanceMargin) * d));
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-black flex items-center gap-2">
            <span className="w-2 h-8 bg-amber-400 rounded-full"></span> 
            Logistics & Transport
          </h1>
          <p className="text-stone-500 font-medium">Find reliable transport for your harvest across EA</p>
        </div>
        <button 
          onClick={() => {
            if (!auth.currentUser) {
              alert("Please sign in to register as a transporter.");
              return;
            }
            setShowAddModal(true);
          }}
          className="bg-emerald-900 text-white px-6 py-2.5 rounded-xl font-black text-xs uppercase tracking-widest shadow-lg shadow-emerald-900/10 hover:bg-emerald-800 transition-all flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          List Vehicle
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
        <div className="lg:col-span-2 space-y-6">
          <h2 className="text-xl font-bold flex items-center gap-2 mb-4">
             Logistics Providers
          </h2>
          
          {loading ? (
            <div className="flex justify-center py-10"><Loader2 className="animate-spin text-emerald-600" /></div>
          ) : (
            <div className="space-y-4">
              {services.length === 0 ? (
                <div className="p-12 text-center bg-white rounded-2xl border border-dashed border-stone-200 text-stone-400">
                  No registered transporters in your area yet.
                </div>
              ) : (
                services.map(service => (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    key={service.id} 
                    className="card-vibrant p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:border-emerald-200"
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-16 h-16 rounded-xl flex items-center justify-center ${service.vehicleType?.toLowerCase().includes('boda') ? 'bg-amber-50' : 'bg-emerald-50'}`}>
                        <Truck className={`w-8 h-8 ${service.vehicleType?.toLowerCase().includes('boda') ? 'text-amber-600' : 'text-emerald-700'}`} />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-black text-lg capitalize">{service.vehicleType} Service</span>
                          <span className="text-[10px] bg-emerald-100 text-emerald-700 font-black px-2 py-0.5 rounded uppercase tracking-wider">Active</span>
                        </div>
                        <div className="text-xs text-stone-500 font-bold flex items-center gap-1 mt-1">
                          <MapPin className="w-3 h-3 text-emerald-500" />
                          Base: {service.region}
                        </div>
                        <div className="text-[10px] text-stone-400 font-bold mt-1 uppercase tracking-tight">Capacity: {service.capacity}kg</div>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2 w-full md:w-auto">
                      <div className="text-right">
                        <div className="text-2xl font-black text-emerald-900 tracking-tighter">{Number(service.basePrice || 5000).toLocaleString()} UGX</div>
                        <div className="text-[10px] font-bold text-stone-400 uppercase">Base Price + Per KM</div>
                      </div>
                      <button 
                        onClick={() => service.userId && onContact?.(service.userId)}
                        className="bg-emerald-600 text-white px-6 py-2 rounded-lg font-black text-xs uppercase tracking-wider w-full md:w-auto hover:bg-emerald-700 transition-colors"
                      >
                        Request Quote
                      </button>
                      {auth.currentUser?.uid === service.userId && (
                        <button 
                          onClick={() => handleDeleteService(service.id)}
                          className="w-full md:w-auto flex items-center justify-center gap-1 text-red-500 font-bold text-[10px] uppercase p-1 hover:bg-red-50 rounded transition-colors"
                        >
                          <Trash2 className="w-3 h-3" />
                          End Service
                        </button>
                      )}
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="bg-emerald-900 text-white p-8 rounded-3xl shadow-2xl relative overflow-hidden">
            <div className="absolute -right-4 -top-4 w-24 h-24 bg-amber-400/10 rounded-full blur-2xl" />
            <Navigation className="w-10 h-10 mb-6 text-amber-400 opacity-80" />
            <h3 className="text-2xl font-black mb-2 tracking-tighter">Delivery Estimator</h3>
            <p className="text-emerald-300 text-sm mb-8 font-medium">Estimate your shipping costs across East African borders.</p>
            
            <div className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">Vehicle Type</label>
                <select 
                  value={vehicle}
                  onChange={(e) => setVehicle(e.target.value)}
                  className="w-full bg-emerald-800 border-emerald-700 rounded-xl text-sm p-4 text-white focus:ring-1 ring-amber-400 outline-none"
                >
                  <option>Boda Boda</option>
                  <option>Small Truck (1-3 Tons)</option>
                  <option>Large Lorry (5-10 Tons)</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">Base Fuel Price (UGX/L)</label>
                <input 
                  type="number" 
                  placeholder="6500" 
                  value={fuelPrice}
                  onChange={(e) => setFuelPrice(e.target.value)}
                  className="w-full bg-emerald-800 border-emerald-700 rounded-xl text-sm p-3 placeholder-emerald-600 text-white outline-none focus:ring-1 ring-amber-400" 
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">Distance (KM)</label>
                <input 
                  type="number" 
                  placeholder="50" 
                  value={distance}
                  onChange={(e) => setDistance(e.target.value)}
                  className="w-full bg-emerald-800 border-emerald-700 rounded-xl text-sm p-3 placeholder-emerald-600 text-white outline-none focus:ring-1 ring-amber-400" 
                />
              </div>

              {estimatedCost !== null && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="p-4 bg-amber-400 rounded-2xl text-emerald-900 text-center"
                >
                  <p className="text-[10px] font-black uppercase tracking-widest leading-none mb-1">Estimated Cost</p>
                  <p className="text-2xl font-black tracking-tighter">{estimatedCost.toLocaleString()} UGX</p>
                </motion.div>
              )}

              <button 
                onClick={calculateCost}
                className="w-full bg-amber-400 text-emerald-900 font-black py-4 rounded-xl mt-4 shadow-lg hover:bg-amber-300 transition-all uppercase tracking-widest text-xs"
              >
                Calculate Cost
              </button>
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-emerald-100 shadow-sm border-l-4 border-l-amber-400">
            <h3 className="text-sm font-black mb-2 text-stone-900 uppercase tracking-wider">Logistics Tip</h3>
            <p className="text-stone-500 text-xs font-medium leading-relaxed">
              Consolidate your shipments with neighboring farmers to reduce transport costs by up to <span className="text-emerald-600 font-bold">30%</span>.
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
                <h2 className="text-2xl font-bold">List Transport Service</h2>
                <button onClick={() => setShowAddModal(false)} className="p-2 hover:bg-stone-100 rounded-full">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <form onSubmit={handleAddService} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-stone-400">Vehicle Type</label>
                  <select 
                    className="w-full p-4 rounded-2xl border border-stone-100 bg-stone-50 font-bold outline-none focus:ring-1 ring-emerald-500"
                    value={newService.vehicleType}
                    onChange={e => setNewService({...newService, vehicleType: e.target.value})}
                  >
                    <option>🏍️ Boda Boda</option>
                    <option>🛻 Small Truck (1-3 Tons)</option>
                    <option>🚛 Medium Truck (5-10 Tons)</option>
                    <option>🚚 Large Trailer (20+ Tons)</option>
                    <option>🚜 Tractor Haulage</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-stone-400">Capacity (KG)</label>
                    <input 
                      required 
                      type="number" 
                      placeholder="e.g. 500" 
                      className="w-full p-4 rounded-2xl border border-stone-100 bg-stone-50 font-bold outline-none focus:ring-1 ring-emerald-500"
                      value={newService.capacity}
                      onChange={e => setNewService({...newService, capacity: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-stone-400">Base Price (UGX)</label>
                    <input 
                      required 
                      type="number" 
                      placeholder="e.g. 15000" 
                      className="w-full p-4 rounded-2xl border border-stone-100 bg-stone-50 font-bold outline-none focus:ring-1 ring-emerald-500"
                      value={newService.basePrice}
                      onChange={e => setNewService({...newService, basePrice: e.target.value})}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-stone-400">Service Region / Base</label>
                  <input 
                    required 
                    type="text" 
                    placeholder="e.g. Mbarara Town / Central Region" 
                    className="w-full p-4 rounded-2xl border border-stone-100 bg-stone-50 font-bold outline-none focus:ring-1 ring-emerald-500"
                    value={newService.region}
                    onChange={e => setNewService({...newService, region: e.target.value})}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-stone-400">Short Description</label>
                  <textarea 
                    placeholder="Describe your vehicle and availability..." 
                    className="w-full p-4 rounded-2xl border border-stone-100 bg-stone-50 font-bold outline-none focus:ring-1 ring-emerald-500 min-h-[100px]"
                    value={newService.description}
                    onChange={e => setNewService({...newService, description: e.target.value})}
                  />
                </div>

                <button 
                  type="submit" 
                  className="w-full bg-emerald-900 text-white font-black py-4 rounded-2xl shadow-xl shadow-emerald-900/20 hover:bg-emerald-800 transition-all uppercase tracking-widest text-sm"
                >
                  List My Transport Service
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
