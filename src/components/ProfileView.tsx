import React, { useState, useRef } from 'react';
import { User, MapPin, Phone, Briefcase, Info, Save, Loader2, CheckCircle, Camera, RotateCw, Trash2, Fingerprint } from 'lucide-react';
import { UserProfile, UserRole } from '../types';
import { doc, setDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { User as FirebaseUser } from 'firebase/auth';
import { motion, AnimatePresence } from 'motion/react';

interface ProfileViewProps {
  profile: UserProfile | null;
  user: FirebaseUser;
  onUpdate: (profile: UserProfile) => void;
}

export default function ProfileView({ profile, user, onUpdate }: ProfileViewProps) {
  const [loading, setLoading] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const [cameraLoading, setCameraLoading] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [formData, setFormData] = useState<Partial<UserProfile>>(
    profile || {
      fullName: user.displayName || '',
      email: user.email || '',
      roles: ['farmer'],
      nin: '',
      region: 'Central',
      district: 'Kampala',
      bio: '',
      phoneNumber: '',
      photoUrl: ''
    }
  );

  const roles: { id: UserRole; label: string; description: string }[] = [
    { id: 'farmer', label: 'Farmer', description: 'Sell produce and hire services' },
    { id: 'buyer', label: 'Buyer', description: 'Purchase agricultural goods' },
    { id: 'driver', label: 'Driver', description: 'Provide logistics and transport' },
    { id: 'storage_provider', label: 'Storage', description: 'Let out storage space' },
    { id: 'service_provider', label: 'Service Provider', description: 'Tractor and farm services' },
  ];

  const toggleRole = (roleId: UserRole) => {
    setFormData(prev => {
      const currentRoles = prev.roles || [];
      if (currentRoles.includes(roleId)) {
        if (currentRoles.length > 1) {
          return { ...prev, roles: currentRoles.filter(r => r !== roleId) };
        }
        return prev;
      }
      return { ...prev, roles: [...currentRoles, roleId] };
    });
  };

  const startCamera = async () => {
    setShowCamera(true);
    setCameraLoading(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'user' },
        audio: false 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Camera error:", err);
      alert("Please allow camera access to take a profile photo.");
      setShowCamera(false);
    } finally {
      setCameraLoading(false);
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
    }
    setShowCamera(false);
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext('2d');
      if (context) {
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg');
        setFormData({ ...formData, photoUrl: dataUrl });
        stopCamera();
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const updatedProfile = {
        ...formData,
        userId: user.uid,
        createdAt: profile?.createdAt || new Date().toISOString()
      } as UserProfile;
      
      await setDoc(doc(db, 'users', user.uid), updatedProfile);
      onUpdate(updatedProfile);
    } catch (error) {
      console.error("Failed to update profile", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto py-10">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="card-vibrant p-10 relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-50 rounded-full -mr-16 -mt-16" />
        
        <div className="relative z-10">
          <div className="flex items-center gap-6 mb-12">
            <div className="relative group">
              <div className="w-24 h-24 bg-emerald-100 rounded-3xl flex items-center justify-center text-4xl shadow-xl shadow-amber-100 font-black text-emerald-900 border-4 border-white overflow-hidden">
                {formData.photoUrl ? (
                  <img src={formData.photoUrl} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  formData.fullName?.charAt(0) || '?'
                )}
              </div>
              <button 
                type="button"
                onClick={startCamera}
                className="absolute -bottom-2 -right-2 p-2 bg-amber-400 text-emerald-900 rounded-xl shadow-lg border-2 border-white hover:bg-amber-300 transition-all"
              >
                <Camera className="w-4 h-4" />
              </button>
            </div>
            <div>
              <h1 className="text-3xl font-black tracking-tighter">Identity Hub</h1>
              <p className="text-stone-400 font-bold text-[10px] uppercase tracking-widest">Verify & Manage your AgroLink Presence</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-10">
            {/* General Information */}
            <section className="space-y-6">
              <h2 className="text-xs font-black uppercase tracking-widest text-emerald-800 flex items-center gap-2">
                <Info className="w-4 h-4 text-amber-500" />
                Personal Verification
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-stone-400 uppercase tracking-widest ml-1">Full Name</label>
                  <input
                    required
                    type="text"
                    value={formData.fullName}
                    onChange={e => setFormData({ ...formData, fullName: e.target.value })}
                    className="w-full bg-stone-50 border border-stone-100 px-4 py-4 rounded-xl text-sm font-bold focus:ring-2 focus:ring-emerald-500 outline-none transition-all placeholder:text-stone-300"
                    placeholder="Adella Priscilla"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-stone-400 uppercase tracking-widest ml-1">Phone Number</label>
                  <div className="relative">
                    <Phone className="absolute left-4 top-4.5 w-4 h-4 text-emerald-600" />
                    <input
                      required
                      type="tel"
                      value={formData.phoneNumber}
                      onChange={e => setFormData({ ...formData, phoneNumber: e.target.value })}
                      className="w-full pl-12 pr-4 py-4 bg-stone-50 border border-stone-100 rounded-xl text-sm font-bold focus:ring-2 focus:ring-emerald-500 outline-none transition-all placeholder:text-stone-300"
                      placeholder="+256 700 000 000"
                    />
                  </div>
                </div>
                <div className="space-y-2 col-span-full">
                  <label className="text-[10px] font-black text-stone-400 uppercase tracking-widest ml-1">National ID Number (NIN)</label>
                  <div className="relative">
                    <Fingerprint className="absolute left-4 top-4.5 w-4 h-4 text-emerald-600" />
                    <input
                      required
                      type="text"
                      maxLength={14}
                      value={formData.nin}
                      onChange={e => setFormData({ ...formData, nin: e.target.value.toUpperCase() })}
                      className="w-full pl-12 pr-4 py-4 bg-stone-50 border border-stone-100 rounded-xl font-mono text-sm font-bold focus:ring-2 focus:ring-emerald-500 outline-none transition-all placeholder:text-stone-300 tracking-widest"
                      placeholder="CM000000000XXX"
                    />
                  </div>
                  <p className="text-[9px] text-stone-400 font-bold ml-1">This is required for platform-wide trust and financial transactions.</p>
                </div>
              </div>
            </section>

            {/* Location */}
            <section className="space-y-6">
              <h2 className="text-xs font-black uppercase tracking-widest text-emerald-800 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-amber-500" />
                Regional Operational Hub
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-stone-400 uppercase tracking-widest ml-1">Region</label>
                  <select
                    value={formData.region}
                    onChange={e => setFormData({ ...formData, region: e.target.value })}
                    className="w-full bg-stone-50 border border-stone-100 px-4 py-4 rounded-xl text-sm font-bold focus:ring-2 focus:ring-emerald-500 outline-none transition-all cursor-pointer"
                  >
                    <option>Central</option>
                    <option>Eastern</option>
                    <option>Western</option>
                    <option>Northern</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-stone-400 uppercase tracking-widest ml-1">Primary District</label>
                  <input
                    required
                    type="text"
                    value={formData.district}
                    onChange={e => setFormData({ ...formData, district: e.target.value })}
                    className="w-full bg-stone-50 border border-stone-100 px-4 py-4 rounded-xl text-sm font-bold focus:ring-2 focus:ring-emerald-500 outline-none transition-all placeholder:text-stone-300"
                    placeholder="e.g. Mbarara, Gulu, Jinja"
                  />
                </div>
              </div>
            </section>

            {/* Role Selection (Multi) */}
            <section className="space-y-6">
              <div className="flex justify-between items-end">
                <h2 className="text-xs font-black uppercase tracking-widest text-emerald-800 flex items-center gap-2">
                  <Briefcase className="w-4 h-4 text-amber-500" />
                  Ecosystem Roles
                </h2>
                <span className="text-[10px] bg-emerald-100 text-emerald-700 font-black px-2 py-1 rounded">Select Multiple</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {roles.map(role => {
                  const isSelected = (formData.roles || []).includes(role.id);
                  return (
                    <button
                      key={role.id}
                      type="button"
                      onClick={() => toggleRole(role.id)}
                      className={`p-5 text-left rounded-2xl border-2 transition-all relative group overflow-hidden ${
                        isSelected 
                          ? 'border-emerald-600 bg-emerald-50/50 shadow-inner' 
                          : 'border-stone-100 bg-white hover:border-emerald-200 shadow-sm'
                      }`}
                    >
                      <div className="relative z-10">
                        <div className={`text-[10px] font-black uppercase tracking-tight mb-1 truncate ${isSelected ? 'text-emerald-700' : 'text-stone-900'}`}>{role.label}</div>
                        <div className="text-[9px] font-bold text-stone-400 leading-tight line-clamp-2">{role.description}</div>
                      </div>
                      {isSelected && (
                        <div className="absolute top-1 right-1">
                          <CheckCircle className="w-4 h-4 text-emerald-600" />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Bio */}
            <section className="space-y-2">
              <label className="text-[10px] font-black text-stone-400 uppercase tracking-widest ml-1">About Your Operations</label>
              <textarea
                rows={4}
                value={formData.bio}
                onChange={e => setFormData({ ...formData, bio: e.target.value })}
                className="w-full bg-stone-50 border border-stone-100 px-4 py-4 rounded-xl text-sm font-bold focus:ring-2 focus:ring-emerald-500 outline-none transition-all placeholder:text-stone-300 h-32"
                placeholder="Share your experience, product capacity, or specialization..."
              />
            </section>

            <div className="flex justify-end pt-6">
              <button
                disabled={loading}
                type="submit"
                className="w-full bg-emerald-900 hover:bg-emerald-800 disabled:bg-stone-300 text-white py-5 rounded-2xl font-black text-[11px] uppercase tracking-widest transition-all shadow-2xl shadow-emerald-900/20 flex items-center justify-center gap-3 active:scale-[0.98]"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
                Sync Identity & Secure Profile
              </button>
            </div>
          </form>
        </div>
      </motion.div>

      {/* Camera Capture Modal */}
      <AnimatePresence>
        {showCamera && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-emerald-900/90 backdrop-blur-md"
              onClick={stopCamera}
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white w-full max-w-xl rounded-3xl p-6 relative z-10 overflow-hidden shadow-2xl"
            >
              <h2 className="text-xl font-black mb-6 flex items-center gap-3">
                <Camera className="w-6 h-6 text-amber-500" />
                Live Digital Proof
              </h2>
              
              <div className="relative aspect-video bg-stone-900 rounded-2xl overflow-hidden mb-6">
                {cameraLoading && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Loader2 className="w-8 h-8 animate-spin text-white" />
                  </div>
                )}
                <video 
                  ref={videoRef} 
                  autoPlay 
                  playsInline 
                  className="w-full h-full object-cover" 
                />
                <canvas ref={canvasRef} className="hidden" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <button 
                  onClick={stopCamera}
                  className="py-4 rounded-xl border-2 border-stone-100 font-black text-xs uppercase tracking-widest text-stone-400 hover:bg-stone-50"
                >
                  Cancel
                </button>
                <button 
                  onClick={capturePhoto}
                  className="py-4 rounded-xl bg-emerald-900 text-white font-black text-xs uppercase tracking-widest shadow-xl shadow-emerald-900/20 hover:bg-emerald-800"
                >
                  Take Identity Photo
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
