import React, { useState, useEffect } from 'react';
import { 
  Menu, X, Home, Search, Truck, Warehouse, Tractor, 
  MessageSquare, User, TrendingUp, LogIn, LogOut, Loader2, MapPin, Plus, Sparkles, Phone
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { auth, googleProvider, db } from './firebase';
import { signInWithPopup, signOut, onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { UserProfile } from './types';

// Components
import MarketplaceView from './components/MarketplaceView';
import LogisticsView from './components/LogisticsView';
import TractorServicesView from './components/TractorServicesView';
import StorageView from './components/StorageView';
import IntelligenceView from './components/IntelligenceView';
import ProfileView from './components/ProfileView';
import ChatRoom from './components/ChatRoom';
import ConversationsView from './components/ConversationsView';
import AskAgroView from './components/AskAgroView';
import MobileMoneyModal from './components/MobileMoneyModal';

export default function App() {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('marketplace');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showListingModal, setShowListingModal] = useState(false);
  const [chatWithUserId, setChatWithUserId] = useState<string | null>(null);
  const [walletAction, setWalletAction] = useState<'deposit' | 'withdraw' | null>(null);
  const [balance, setBalance] = useState(0);
  const [agroChatHistory, setAgroChatHistory] = useState<any[]>([]);
  const [globalSearch, setGlobalSearch] = useState('');

  const handleGlobalSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!globalSearch.trim()) return;
    setAgroChatHistory(prev => [...prev, { role: 'user', content: globalSearch }]);
    setActiveTab('ask-agro');
    setGlobalSearch('');
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        const docRef = doc(db, 'users', firebaseUser.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setProfile(docSnap.data() as UserProfile);
        } else {
          // If profile doesn't exist, we'll redirect to profile setup in ProfileView
          setProfile(null);
        }
      } else {
        setProfile(null);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error("Login failed", error);
    }
  };

  const handleLogout = () => signOut(auth);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-stone-50">
        <Loader2 className="w-8 h-8 animate-spin text-green-600" />
      </div>
    );
  }

  const renderContent = () => {
    if (!user) {
      return (
        <div className="flex flex-col items-center justify-center min-h-[80vh] text-center px-4">
          <div className="w-20 h-20 bg-green-100 rounded-2xl flex items-center justify-center mb-6">
            <Tractor className="w-10 h-10 text-green-600" />
          </div>
          <h1 className="text-4xl font-bold mb-4">Welcome to AgroLink</h1>
          <p className="text-stone-600 max-w-md mb-8 text-lg">
            The complete agricultural ecosystem. Connect with farmers, 
            buyers, and service providers across the region.
          </p>
          <button 
            onClick={handleLogin}
            className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-8 py-4 rounded-xl font-semibold transition-all shadow-lg hover:shadow-green-200"
          >
            <LogIn className="w-5 h-5" />
            Sign in with Google
          </button>
        </div>
      );
    }

    if (user && !profile && activeTab !== 'profile') {
      return (
        <div className="flex flex-col items-center justify-center min-h-[80vh] text-center px-4">
          <h2 className="text-2xl font-bold mb-4">Complete Your Profile</h2>
          <p className="text-stone-600 mb-6">Please set up your account details to start using AgroLink.</p>
          <button 
            onClick={() => setActiveTab('profile')}
            className="bg-green-600 text-white px-6 py-3 rounded-xl font-semibold"
          >
            Go to Profile Setup
          </button>
        </div>
      );
    }

    switch (activeTab) {
      case 'marketplace': return <MarketplaceView onContact={(id) => { setChatWithUserId(id); setActiveTab('chat'); }} forcedShowAddModal={showListingModal} onModalClose={() => setShowListingModal(false)} />;
      case 'logistics': return <LogisticsView onContact={(id) => { setChatWithUserId(id); setActiveTab('chat'); }} />;
      case 'tractors': return <TractorServicesView onContact={(id) => { setChatWithUserId(id); setActiveTab('chat'); }} />;
      case 'storage': return <StorageView />;
      case 'intelligence': return <IntelligenceView />;
      case 'ask-agro': return <AskAgroView history={agroChatHistory} setHistory={setAgroChatHistory} />;
      case 'profile': return <ProfileView profile={profile} user={user} onUpdate={(p) => setProfile(p)} />;
      case 'chat': 
        return chatWithUserId ? (
          <ChatRoom currentUser={user} otherUserId={chatWithUserId} onBack={() => setChatWithUserId(null)} />
        ) : (
          <ConversationsView currentUser={user} onSelectConversation={(id) => setChatWithUserId(id)} />
        );
      default: return <MarketplaceView />;
    }
  };

  const navItems = [
    { id: 'marketplace', label: 'Marketplace', icon: Search },
    { id: 'logistics', label: 'Logistics', icon: Truck },
    { id: 'tractors', label: 'Tractor services', icon: Tractor },
    { id: 'storage', label: 'Storage', icon: Warehouse },
    { id: 'intelligence', label: 'Market intel', icon: TrendingUp },
    { id: 'ask-agro', label: 'Ask agro', icon: Sparkles },
    { id: 'profile', label: 'My profile', icon: User },
  ];

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-stone-50 overflow-hidden h-screen">
      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex flex-col w-64 bg-emerald-900 text-white shrink-0 h-full shadow-2xl z-40">
        <div className="p-6 mb-2">
          <div className="text-2xl font-black tracking-tighter flex items-center gap-2">
            <span className="bg-amber-400 text-emerald-900 px-2 rounded italic">Agro</span>
            Link EA
          </div>
          <p className="text-emerald-300 text-[10px] mt-1 font-bold tracking-widest uppercase">Regional Trade & Logistics</p>
        </div>
        
        <nav className="flex-1 px-4 space-y-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={activeTab === item.id ? 'sidebar-link-active w-full' : 'sidebar-link w-full'}
            >
              <item.icon className={`w-5 h-5 ${activeTab === item.id ? 'text-amber-400' : 'opacity-70'}`} />
              <span className="font-medium">{item.label}</span>
            </button>
          ))}
          
          <div className="pt-4 mt-4 border-t border-emerald-800">
            <button 
              onClick={() => {
                setActiveTab('marketplace');
                setShowListingModal(true);
              }}
              className="w-full bg-amber-400 text-emerald-900 px-4 py-3 rounded-xl font-black text-xs uppercase tracking-widest flex items-center gap-3 hover:bg-amber-300 transition-all shadow-lg shadow-amber-400/10"
            >
              <Plus className="w-5 h-5" />
              New Listing
            </button>
          </div>
        </nav>

        {user && (
          <div className="p-6 border-t border-emerald-800">
            <div className="bg-emerald-800/50 p-4 rounded-2xl text-sm mb-6 border border-emerald-700/50 shadow-inner">
              <p className="text-emerald-400 text-[10px] font-black uppercase tracking-widest mb-1 leading-none">E-Wallet Balance</p>
              <p className="text-2xl font-black text-amber-400 tracking-tighter mb-4">UGX {balance.toLocaleString()}</p>
              <div className="grid grid-cols-2 gap-2">
                <button 
                  onClick={() => setWalletAction('deposit')}
                  className="bg-emerald-700 hover:bg-emerald-600 text-white text-[10px] font-black py-2 rounded-lg transition-colors uppercase tracking-widest border border-emerald-600/50"
                >
                  Deposit
                </button>
                <button 
                   onClick={() => setWalletAction('withdraw')}
                   className="bg-emerald-900/40 hover:bg-emerald-900/60 text-emerald-300 text-[10px] font-black py-2 rounded-lg transition-colors uppercase tracking-widest border border-emerald-700/50"
                >
                  Withdraw
                </button>
              </div>
            </div>
            
            <div className="flex items-center gap-3 group">
              <div className="w-10 h-10 bg-amber-400 rounded-full flex items-center justify-center font-black text-emerald-900 shadow-lg shadow-amber-400/20">
                {profile?.fullName.charAt(0) || user.email?.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold truncate">{profile?.fullName || 'User'}</p>
                <p className="text-[10px] text-emerald-400 font-bold truncate capitalize">{(profile?.roles || []).join(' & ') || 'Farmer'} • {profile?.district || 'Mbarara'}</p>
              </div>
              <button 
                onClick={handleLogout}
                className="p-2 text-emerald-400 hover:text-white transition-colors"
                title="Sign out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </aside>

      {/* Main Container */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        {/* Header */}
        <header className="bg-white h-16 border-b border-stone-200 px-8 flex items-center justify-between shrink-0 sticky top-0 z-30 shadow-sm md:shadow-none">
          <div className="flex items-center gap-6 flex-1">
             <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="md:hidden p-2 text-stone-600">
               {isMenuOpen ? <X /> : <Menu />}
             </button>
             
             <div className="hidden lg:flex items-center gap-2 text-stone-500 bg-stone-100 px-3 py-1.5 rounded-full text-xs font-bold">
                <MapPin className="w-3 h-3 text-emerald-600" />
                {profile?.region || 'Western'} Region
             </div>

             <form onSubmit={handleGlobalSearch} className="flex-1 max-w-md hidden md:flex relative group">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-300 group-focus-within:text-emerald-500 transition-colors" />
                <input 
                  type="text" 
                  value={globalSearch}
                  onChange={(e) => setGlobalSearch(e.target.value)}
                  placeholder="Ask Agro anything (e.g. Grain prices in Gulu)..." 
                  className="w-full pl-11 pr-4 py-2 bg-stone-50 border border-stone-100 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all text-xs font-medium placeholder:text-stone-300"
                />
                <button type="submit" className="absolute right-2 top-1/2 -translate-y-1/2 bg-emerald-900 text-white p-1 rounded-lg opacity-0 group-focus-within:opacity-100 transition-opacity">
                  <Sparkles className="w-3 h-3" />
                </button>
             </form>
          </div>

          <div className="flex items-center gap-4">
             <button 
               onClick={() => setActiveTab('chat')}
               className={`p-2 relative transition-colors ${activeTab === 'chat' ? 'text-emerald-700' : 'text-stone-400 hover:text-emerald-700'}`}
             >
                <MessageSquare className="w-6 h-6" />
                <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white shadow-sm"></span>
             </button>
             <button 
               onClick={() => {
                 window.location.href = 'tel:+17159470640';
               }}
               className="bg-amber-400 text-emerald-900 px-6 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest shadow-lg shadow-amber-400/20 hover:bg-amber-300 transition-all flex items-center gap-2"
             >
                <Phone className="w-4 h-4" />
                <span>Call Agro</span>
             </button>
          </div>
        </header>

        {/* Mobile Sidebar Overlay */}
        <AnimatePresence>
          {isMenuOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.5 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsMenuOpen(false)}
                className="md:hidden fixed inset-0 bg-black z-40"
              />
              <motion.div
                initial={{ x: -264 }}
                animate={{ x: 0 }}
                exit={{ x: -264 }}
                className="md:hidden fixed inset-y-0 left-0 w-64 bg-emerald-900 z-50 flex flex-col h-full"
              >
                <div className="p-6">
                   <div className="text-2xl font-black tracking-tighter flex items-center gap-2 text-white">
                      <span className="bg-amber-400 text-emerald-900 px-2 rounded italic">Agro</span>
                      Link EA
                   </div>
                </div>
                <nav className="flex-1 p-4 space-y-1">
                  {navItems.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => {
                        setActiveTab(item.id);
                        setIsMenuOpen(false);
                      }}
                      className={activeTab === item.id ? 'sidebar-link-active w-full' : 'sidebar-link w-full'}
                    >
                      <item.icon className="w-5 h-5" />
                      {item.label}
                    </button>
                  ))}
                  {user && (
                    <button onClick={handleLogout} className="sidebar-link w-full text-red-400 hover:bg-red-900/20">
                      <LogOut className="w-5 h-5" />
                      Sign Out
                    </button>
                  )}
                </nav>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Views */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8">
          <div className="max-w-6xl mx-auto">
            {renderContent()}
          </div>
        </main>

        <AnimatePresence>
          {walletAction && (
            <MobileMoneyModal 
              type={walletAction}
              onClose={() => setWalletAction(null)}
              onSuccess={(amt) => {
                const type = walletAction; // preserve closure value
                if (type === 'deposit') {
                  setBalance(prev => prev + amt);
                } else {
                  setBalance(prev => prev - amt);
                }
              }}
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
