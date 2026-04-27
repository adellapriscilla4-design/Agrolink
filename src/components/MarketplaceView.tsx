import React, { useState, useEffect } from 'react';
import { 
  Search, Filter, Plus, MapPin, Tag, ArrowRight, 
  ChevronRight, ShoppingCart, Loader2, Image as ImageIcon,
  Phone, MessageSquare, ExternalLink, X as XIcon, AlertTriangle, Trash2
} from 'lucide-react';
import { collection, query, where, getDocs, orderBy, onSnapshot, addDoc, serverTimestamp, doc, getDoc, deleteDoc } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { Listing } from '../types';
import { motion, AnimatePresence } from 'motion/react';

export default function MarketplaceView({ onContact, forcedShowAddModal, onModalClose }: { 
  onContact?: (userId: string) => void,
  forcedShowAddModal?: boolean,
  onModalClose?: () => void
}) {
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);

  useEffect(() => {
    if (forcedShowAddModal) {
      setShowAddModal(true);
    }
  }, [forcedShowAddModal]);

  const handleCloseModal = () => {
    setShowAddModal(false);
    onModalClose?.();
  };

  const [selectedListing, setSelectedListing] = useState<Listing | null>(null);
  const [sellerPhone, setSellerPhone] = useState<string | null>(null);
  const [filterRegion, setFilterRegion] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Add Listing Form State
  const [newListing, setNewListing] = useState({
    title: '',
    category: 'Grains',
    price: '',
    unit: 'kg',
    quantity: '',
    region: 'Central',
    district: '',
    description: '',
    imageUrl: ''
  });

  useEffect(() => {
    if (selectedListing) {
      const fetchSeller = async () => {
        try {
          const profileDoc = await getDoc(doc(db, 'profiles', selectedListing.farmerId));
          if (profileDoc.exists()) {
            setSellerPhone(profileDoc.data().phoneNumber || null);
          }
        } catch (err) {
          console.error("Error fetching seller profile", err);
        }
      };
      fetchSeller();
    } else {
      setSellerPhone(null);
    }
  }, [selectedListing]);

  useEffect(() => {
    const q = query(collection(db, 'listings'), orderBy('createdAt', 'desc'));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Listing));
      setListings(docs);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleAddListing = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser) return;

    try {
      await addDoc(collection(db, 'listings'), {
        ...newListing,
        farmerId: auth.currentUser.uid,
        price: Number(newListing.price),
        quantity: Number(newListing.quantity),
        status: 'active',
        createdAt: new Date().toISOString()
      });
      handleCloseModal();
      setNewListing({
        title: '',
        category: 'Grains',
        price: '',
        unit: 'kg',
        quantity: '',
        region: 'Central',
        district: '',
        description: '',
        imageUrl: ''
      });
    } catch (error) {
      console.error("Failed to add listing", error);
    }
  };

  const handleDeleteListing = async (listingId: string) => {
    if (!window.confirm("Are you sure you want to delete this listing? This action cannot be undone.")) return;
    
    try {
      await deleteDoc(doc(db, 'listings', listingId));
    } catch (error) {
      console.error("Error deleting listing:", error);
      alert("Failed to delete listing. Please try again.");
    }
  };

  const filteredListings = listings.filter(item => {
    const matchesRegion = filterRegion === 'All' || item.region === filterRegion;
    const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         item.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesRegion && matchesSearch;
  });

  return (
    <div>
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-black flex items-center gap-2">
            <span className="w-2 h-8 bg-amber-400 rounded-full"></span> 
            Marketplace
          </h1>
          <p className="text-stone-500 font-medium text-sm">Buy and sell fresh produce across East Africa</p>
        </div>
        <button 
          onClick={() => {
            if (!auth.currentUser) {
              alert("Please sign in to create a listing.");
              return;
            }
            setShowAddModal(true);
          }}
          className="bg-emerald-900 text-white px-8 py-3 rounded-2xl font-black text-xs uppercase tracking-[0.2em] shadow-xl shadow-emerald-900/20 hover:bg-emerald-800 transition-all flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          New Listing
        </button>
      </div>

      {/* Filters & Search */}
      <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-sm mb-8 flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-3 w-5 h-5 text-stone-300" />
          <input 
            type="text" 
            placeholder="Search maize, beans, bananas..."
            className="w-full pl-12 pr-4 py-2 bg-stone-50 border border-stone-100 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 transition-all text-sm"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-stone-400" />
          <select 
            value={filterRegion}
            onChange={(e) => setFilterRegion(e.target.value)}
            className="bg-stone-50 border border-stone-100 px-4 py-2 rounded-xl outline-none text-sm font-bold text-stone-600"
          >
            <option>All Regions</option>
            <option>Central</option>
            <option>Eastern</option>
            <option>Western</option>
            <option>Northern</option>
          </select>
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredListings.map((item) => (
            <motion.div 
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              key={item.id} 
              className="card-vibrant overflow-hidden hover:shadow-xl hover:border-emerald-200 group"
            >
              <div className="h-48 bg-stone-100 relative overflow-hidden">
                {item.imageUrl ? (
                  <img src={item.imageUrl} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-stone-200 bg-emerald-50/30">
                    <ImageIcon className="w-12 h-12 mb-2" />
                    <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-300">AgroLink Image</span>
                  </div>
                )}
                <div className="absolute top-4 left-4 bg-emerald-900 border border-emerald-700 px-3 py-1 rounded-full text-[10px] font-black text-amber-400 uppercase tracking-wider shadow-lg">
                  {item.category}
                </div>
              </div>
              <div className="p-6">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-xl font-bold group-hover:text-emerald-700 transition-colors">{item.title}</h3>
                  <div className="text-right">
                    <div className="text-xl font-black text-emerald-800 tracking-tighter">
                      {item.price.toLocaleString()} <span className="text-[10px] uppercase font-bold text-stone-400">UGX/{item.unit}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-stone-500 text-xs font-bold mb-6">
                  <MapPin className="w-4 h-4 text-emerald-500" />
                  {item.district}, {item.region}
                </div>
                <div className="flex items-center justify-between pt-4 border-t border-stone-50">
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-bold text-stone-500 uppercase tracking-wide">{item.quantity} {item.unit} available</span>
                    {auth.currentUser?.uid === item.farmerId && (
                      <button 
                        onClick={() => handleDeleteListing(item.id)}
                        className="p-1.5 text-stone-300 hover:text-red-500 transition-colors"
                        title="Delete Listing"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                  <button 
                    onClick={() => setSelectedListing(item)}
                    className="flex items-center gap-1 text-emerald-700 font-black text-xs group-hover:translate-x-1 transition-transform uppercase"
                  >
                    Order Now
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Contact Modal */}
      <AnimatePresence>
        {selectedListing && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
             <motion.div 
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               exit={{ opacity: 0 }}
               onClick={() => setSelectedListing(null)}
               className="absolute inset-0 bg-emerald-900/40 backdrop-blur-sm"
             />
             <motion.div
               initial={{ opacity: 0, scale: 0.9, y: 20 }}
               animate={{ opacity: 1, scale: 1, y: 0 }}
               exit={{ opacity: 0, scale: 0.9, y: 20 }}
               className="bg-white w-full max-w-md rounded-3xl shadow-2xl relative z-10 overflow-hidden"
             >
                <div className="p-8 border-b border-stone-100">
                   <div className="flex justify-between items-start mb-6">
                      <div className="w-16 h-16 bg-amber-400 rounded-2xl flex items-center justify-center text-emerald-900 text-3xl font-black">
                         {selectedListing.title.charAt(0)}
                      </div>
                      <button onClick={() => setSelectedListing(null)} className="p-2 text-stone-400 hover:bg-stone-50 rounded-xl transition-colors">
                         <XIcon className="w-6 h-6" />
                      </button>
                   </div>
                   <h2 className="text-2xl font-black tracking-tight mb-1">Contact Seller</h2>
                   <p className="text-stone-400 text-xs font-bold uppercase tracking-widest italic">{selectedListing.title}</p>
                </div>

                <div className="p-8 space-y-4">
                   <div className="bg-amber-50 p-4 rounded-2xl border border-amber-100 mb-4">
                      <div className="flex gap-3 mb-2">
                         <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
                         <h4 className="text-[10px] font-black uppercase tracking-widest text-amber-900 mt-0.5">Safety Warning</h4>
                      </div>
                      <p className="text-[10px] text-amber-800 font-bold leading-relaxed">
                        Once the conversation leaves the app, AgroLink will not be responsible for any miscommunication or loss. ALWAYS verify the seller in person.
                      </p>
                   </div>

                   <button 
                     onClick={() => {
                        onContact?.(selectedListing.farmerId);
                        setSelectedListing(null);
                     }}
                     className="w-full flex items-center justify-between p-5 bg-emerald-900 text-white rounded-2xl hover:bg-emerald-800 transition-all group"
                   >
                      <div className="flex items-center gap-4">
                         <div className="bg-emerald-800 p-2 rounded-lg group-hover:bg-emerald-700"><MessageSquare className="w-5 h-5" /></div>
                         <span className="font-black text-sm uppercase tracking-widest">In-App Chat</span>
                      </div>
                      <Plus className="w-4 h-4 opacity-50" />
                   </button>

                   <a 
                     href={sellerPhone ? `tel:${sellerPhone}` : '#'}
                     className={`w-full flex items-center justify-between p-5 bg-white border border-stone-100 rounded-2xl hover:border-emerald-500 transition-all group ${!sellerPhone && 'opacity-50 cursor-not-allowed'}`}
                     onClick={(e) => !sellerPhone && e.preventDefault()}
                   >
                      <div className="flex items-center gap-4 text-stone-900">
                         <div className="bg-emerald-50 p-2 rounded-lg"><Phone className="w-5 h-5 text-emerald-600" /></div>
                         <div className="text-left">
                            <span className="font-black text-sm uppercase tracking-widest block">Call Seller</span>
                            {sellerPhone && <span className="text-[10px] font-bold text-stone-400">{sellerPhone}</span>}
                         </div>
                      </div>
                      <ExternalLink className="w-4 h-4 text-stone-300" />
                   </a>

                   <a 
                     href={sellerPhone ? `https://wa.me/${sellerPhone.replace(/[^0-9]/g, '')}` : '#'}
                     target="_blank"
                     rel="noopener noreferrer"
                     className={`w-full flex items-center justify-between p-5 bg-white border border-stone-100 rounded-2xl hover:border-emerald-500 transition-all group ${!sellerPhone && 'opacity-50 cursor-not-allowed'}`}
                     onClick={(e) => !sellerPhone && e.preventDefault()}
                   >
                      <div className="flex items-center gap-4 text-stone-900">
                         <div className="bg-green-50 p-2 rounded-lg text-green-600">
                           <MessageSquare className="w-5 h-5" />
                         </div>
                         <span className="font-black text-sm uppercase tracking-widest">WhatsApp</span>
                      </div>
                      <ExternalLink className="w-4 h-4 text-stone-300" />
                   </a>
                </div>
             </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Empty State */}
      {!loading && filteredListings.length === 0 && (
        <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-stone-300">
          <Tag className="w-12 h-12 text-stone-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-stone-600">No listings found</h3>
          <p className="text-stone-400">Try adjusting your filters or search terms</p>
        </div>
      )}

      {/* Add Listing Modal */}
      <AnimatePresence>
        {showAddModal && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={handleCloseModal}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="fixed inset-4 md:inset-auto md:top-[10%] md:left-1/2 md:-translate-x-1/2 md:w-[600px] bg-white rounded-3xl z-50 p-8 shadow-2xl overflow-y-auto max-h-[80vh]"
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">List Your Produce</h2>
                <button onClick={handleCloseModal} className="p-2 hover:bg-stone-100 rounded-full">
                  <X />
                </button>
              </div>

              <form onSubmit={handleAddListing} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-stone-400">Produce Name</label>
                    <input required type="text" placeholder="e.g. Yellow Maize" className="w-full p-4 rounded-2xl border border-stone-100 bg-stone-50 font-bold outline-none focus:ring-1 ring-emerald-500" value={newListing.title} onChange={e => setNewListing({...newListing, title: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-stone-400">Category</label>
                    <select className="w-full p-4 rounded-2xl border border-stone-100 bg-stone-50 font-bold outline-none focus:ring-1 ring-emerald-500" value={newListing.category} onChange={e => setNewListing({...newListing, category: e.target.value})}>
                      <option>🌽 Grains</option>
                      <option>🥔 Tubers & Roots</option>
                      <option>🍎 Fruits</option>
                      <option>🥦 Vegetables</option>
                      <option>🐄 Livestock</option>
                      <option>☕ Coffee & Tea</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Price (UGX)</label>
                    <input required type="number" placeholder="1000" className="w-full p-3 rounded-xl border" value={newListing.price} onChange={e => setNewListing({...newListing, price: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Unit</label>
                    <select className="w-full p-3 rounded-xl border" value={newListing.unit} onChange={e => setNewListing({...newListing, unit: e.target.value})}>
                      <option>kg</option>
                      <option>bag (50kg)</option>
                      <option>bunch</option>
                      <option>crate</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                   <div className="space-y-2">
                    <label className="text-sm font-medium">Quantity Available</label>
                    <input required type="number" placeholder="500" className="w-full p-3 rounded-xl border" value={newListing.quantity} onChange={e => setNewListing({...newListing, quantity: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Region</label>
                    <select className="w-full p-3 rounded-xl border" value={newListing.region} onChange={e => setNewListing({...newListing, region: e.target.value})}>
                      <option>Central</option>
                      <option>Eastern</option>
                      <option>Western</option>
                      <option>Northern</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Description</label>
                  <textarea rows={3} placeholder="Quality check details, variety name, etc." className="w-full p-3 rounded-xl border" value={newListing.description} onChange={e => setNewListing({...newListing, description: e.target.value})} />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Image URL</label>
                  <input type="url" placeholder="https://images.unsplash.com/photo-..." className="w-full p-3 rounded-xl border" value={newListing.imageUrl} onChange={e => setNewListing({...newListing, imageUrl: e.target.value})} />
                  <p className="text-[10px] text-stone-400 font-bold uppercase">Paste a link to an image of your produce</p>
                </div>

                <button type="submit" className="w-full bg-green-600 text-white font-bold py-4 rounded-xl shadow-lg ring-green-600 hover:bg-green-700">
                  Post Listing
                </button>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

const X = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
);
