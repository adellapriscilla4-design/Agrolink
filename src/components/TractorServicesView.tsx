import React, { useState, useEffect } from 'react';
import { Tractor, Calendar, MapPin, Loader2, Star, CheckCircle, Plus, X, Trash2 } from 'lucide-react';
import { collection, query, getDocs, onSnapshot, orderBy, addDoc, doc, deleteDoc } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { AgriService } from '../types';
import { motion, AnimatePresence } from 'motion/react';

export default function TractorServicesView({ onContact }: { onContact?: (userId: string) => void }) {
  const [services, setServices] = useState<AgriService[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('Ploughing');
  const [showAddModal, setShowAddModal] = useState(false);
  const [newService, setNewService] = useState({
    serviceType: 'Ploughing',
    equipment: '',
    pricePerAcre: '',
    region: '',
    description: ''
  });

  const handleAddService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser) return;
    
    try {
      await addDoc(collection(db, 'agri_services'), {
        ...newService,
        pricePerAcre: Number(newService.pricePerAcre),
        userId: auth.currentUser.uid,
        userName: auth.currentUser.displayName || 'Unnamed Provider',
        status: 'active',
        createdAt: new Date().toISOString()
      });
      setShowAddModal(false);
      setNewService({
        serviceType: 'Ploughing',
        equipment: '',
        pricePerAcre: '',
        region: '',
        description: ''
      });
    } catch (error) {
      console.error("Error adding service:", error);
      alert("Failed to list service. Please try again.");
    }
  };

  const handleDeleteService = async (serviceId: string) => {
    if (!window.confirm("Delete this tractor service listing?")) return;
    try {
      await deleteDoc(doc(db, 'agri_services', serviceId));
    } catch (error) {
      console.error("Error deleting service:", error);
      alert("Failed to delete service.");
    }
  };

  useEffect(() => {
    const q = query(collection(db, 'agri_services'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setServices(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as AgriService)));
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const serviceCategories = [
    { name: 'Ploughing', icon: '🚜' },
    { name: 'Harrowing', icon: '🔗' },
    { name: 'Planting', icon: '🌱' },
    { name: 'Spraying', icon: '🚿' },
    { name: 'Harvesting', icon: '🌾' },
  ];

  const filteredServices = services.filter(s => 
    s.serviceType.toLowerCase() === activeCategory.toLowerCase()
  );

  return (
    <div>
      <div className="flex justify-between items-center mb-10">
        <div>
          <h1 className="text-3xl font-black flex items-center gap-2">
            <span className="w-2 h-8 bg-amber-400 rounded-full"></span> 
            Tractor Services
          </h1>
          <p className="text-stone-500 font-medium">Professional land preparation and machine services</p>
        </div>
        <button 
          onClick={() => {
            if (!auth.currentUser) {
              alert("Please sign in to list a tractor service.");
              return;
            }
            setShowAddModal(true);
          }}
          className="bg-emerald-900 text-white px-6 py-2.5 rounded-xl font-black text-xs uppercase tracking-widest shadow-lg shadow-emerald-900/10 hover:bg-emerald-800 transition-all flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          List Service
        </button>
      </div>

      {/* Hero Stats/Actions */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-10">
        {serviceCategories.map((cat) => (
          <div 
            key={cat.name} 
            onClick={() => setActiveCategory(cat.name)}
            className={`p-6 rounded-2xl border transition-all flex flex-col items-center gap-3 cursor-pointer group hover:shadow-lg ${
              activeCategory === cat.name ? 'bg-emerald-900 border-emerald-800 text-white shadow-xl shadow-emerald-900/20' : 'bg-white border-stone-100'
            }`}
          >
            <span className="text-3xl group-hover:scale-110 transition-transform">{cat.icon}</span>
            <span className={`text-[10px] font-black uppercase tracking-widest ${activeCategory === cat.name ? 'text-amber-400' : 'text-stone-400'}`}>{cat.name}</span>
          </div>
        ))}
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        <div className="flex-1 space-y-6">
          <h2 className="text-xl font-bold flex items-center gap-2">
             {activeCategory} Providers
          </h2>
          
          {loading ? (
             <div className="flex justify-center py-10"><Loader2 className="animate-spin text-emerald-600" /></div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredServices.map(service => (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  key={service.id} 
                  className="card-vibrant p-6 hover:border-emerald-500 group"
                >
                  <div className="flex justify-between items-start mb-6">
                    <div className="w-14 h-14 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-700 shadow-inner">
                      <Tractor className="w-8 h-8" />
                    </div>
                    <div className="flex items-center gap-1 bg-amber-50 text-amber-600 px-3 py-1 rounded-full text-xs font-black">
                      <Star className="w-3 h-3 fill-current" />
                      4.8
                    </div>
                  </div>
                  
                  <h3 className="text-xl font-black capitalize mb-1 group-hover:text-emerald-800 transition-colors">{service.serviceType} Service</h3>
                  <div className="flex items-center gap-1 text-[10px] font-bold text-stone-400 uppercase tracking-tight mb-6">
                    <MapPin className="w-3 h-3 text-emerald-500" />
                    {service.region}
                  </div>

                  <div className="space-y-3 mb-8">
                    <div className="flex items-center gap-2 text-xs font-medium text-stone-600">
                      <div className="w-5 h-5 bg-stone-100 rounded flex items-center justify-center"><CheckCircle className="w-3 h-3 text-emerald-500" /></div>
                      Equipment: {service.equipment || 'Standard Tractor'}
                    </div>
                    <div className="flex items-center gap-2 text-xs font-medium text-stone-600 font-bold">
                      <div className="w-5 h-5 bg-stone-100 rounded flex items-center justify-center"><Calendar className="w-3 h-3 text-amber-500" /></div>
                      Next Available: April 25
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-6 border-t border-stone-50">
                    <div>
                      <div className="text-2xl font-black text-emerald-900 tracking-tighter">
                        {service.pricePerAcre.toLocaleString()}
                      </div>
                      <div className="text-[10px] font-bold text-stone-400 uppercase">UGX / Acre</div>
                    </div>
                    <button 
                      onClick={() => service.userId && onContact?.(service.userId)}
                      className="bg-emerald-600 text-white px-6 py-3 rounded-xl text-xs font-black uppercase tracking-widest shadow-xl shadow-emerald-100 hover:bg-emerald-700 transition-all"
                    >
                      Book Now
                    </button>
                    {auth.currentUser?.uid === service.userId && (
                      <button 
                        onClick={() => handleDeleteService(service.id)}
                        className="p-3 text-stone-300 hover:text-red-500 transition-colors"
                        title="Delete Service"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    )}
                  </div>
                </motion.div>
              ))}

              {services.length === 0 && (
                 <div className="col-span-full py-20 text-center bg-white rounded-3xl border border-dashed border-stone-200">
                    <Tractor className="w-16 h-16 text-stone-100 mx-auto mb-4" />
                    <p className="text-stone-400 font-bold text-sm uppercase tracking-widest">No listings in your area yet.</p>
                 </div>
              )}
            </div>
          )}
        </div>

        <div className="w-full lg:w-80">
          <div className="bg-emerald-900 p-8 rounded-3xl text-white shadow-2xl sticky top-24">
            <h3 className="text-xl font-black mb-6 tracking-tighter flex items-center gap-2">
               Active Schedule
            </h3>
            <div className="space-y-4">
              <div className="p-4 bg-emerald-800 rounded-2xl border border-emerald-700 shadow-lg group hover:bg-emerald-700 transition-colors cursor-pointer">
                <div className="flex items-center justify-between mb-3">
                   <div className="bg-amber-400 text-emerald-900 text-[10px] font-black px-2 py-0.5 rounded uppercase">In Progress</div>
                   <div className="text-[10px] font-bold text-emerald-400">Apr 21</div>
                </div>
                <div className="text-lg font-bold">5 Acres Ploughing</div>
                <div className="text-xs text-emerald-300 mt-1">Mubiru Tractors • Buloba</div>
              </div>
              <p className="text-[10px] text-emerald-500 font-black text-center py-6 uppercase tracking-widest leading-relaxed">
                Check back later for <br/> new route updates
              </p>
            </div>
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
                <h2 className="text-2xl font-bold">List Machine Service</h2>
                <button onClick={() => setShowAddModal(false)} className="p-2 hover:bg-stone-100 rounded-full">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <form onSubmit={handleAddService} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-stone-400">Service Type</label>
                  <select 
                    className="w-full p-4 rounded-2xl border border-stone-100 bg-stone-50 font-bold outline-none focus:ring-1 ring-emerald-500"
                    value={newService.serviceType}
                    onChange={e => setNewService({...newService, serviceType: e.target.value})}
                  >
                    <option>🚜 Ploughing</option>
                    <option>🔗 Harrowing</option>
                    <option>🌱 Planting</option>
                    <option>🚿 Spraying</option>
                    <option>🌾 Harvesting</option>
                    <option>🗡️ Weeding</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-stone-400">Equipment / Model</label>
                  <input 
                    required 
                    type="text" 
                    placeholder="e.g. Massey Ferguson 375 (75HP)" 
                    className="w-full p-4 rounded-2xl border border-stone-100 bg-stone-50 font-bold outline-none focus:ring-1 ring-emerald-500"
                    value={newService.equipment}
                    onChange={e => setNewService({...newService, equipment: e.target.value})}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-stone-400">Price Per Acre (UGX)</label>
                    <input 
                      required 
                      type="number" 
                      placeholder="e.g. 120000" 
                      className="w-full p-4 rounded-2xl border border-stone-100 bg-stone-50 font-bold outline-none focus:ring-1 ring-emerald-500"
                      value={newService.pricePerAcre}
                      onChange={e => setNewService({...newService, pricePerAcre: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-stone-400">Service Region</label>
                    <input 
                      required 
                      type="text" 
                      placeholder="e.g. Gulu District" 
                      className="w-full p-4 rounded-2xl border border-stone-100 bg-stone-50 font-bold outline-none focus:ring-1 ring-emerald-500"
                      value={newService.region}
                      onChange={e => setNewService({...newService, region: e.target.value})}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-stone-400">Service Terms / Details</label>
                  <textarea 
                    placeholder="Describe your availability, minimum acreage, and any additional charges (e.g. fuel)..." 
                    className="w-full p-4 rounded-2xl border border-stone-100 bg-stone-50 font-bold outline-none focus:ring-1 ring-emerald-500 min-h-[100px]"
                    value={newService.description}
                    onChange={e => setNewService({...newService, description: e.target.value})}
                  />
                </div>

                <button 
                  type="submit" 
                  className="w-full bg-emerald-900 text-white font-black py-4 rounded-2xl shadow-xl shadow-emerald-900/20 hover:bg-emerald-800 transition-all uppercase tracking-widest text-sm"
                >
                  List My Tractor Service
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
