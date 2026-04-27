import React, { useState } from 'react';
import { X, Smartphone, ShieldCheck, ArrowRight, Loader2, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface MobileMoneyModalProps {
  type: 'deposit' | 'withdraw';
  onClose: () => void;
  onSuccess: (amount: number) => void;
}

export default function MobileMoneyModal({ type, onClose, onSuccess }: MobileMoneyModalProps) {
  const [amount, setAmount] = useState('');
  const [phone, setPhone] = useState('');
  const [step, setStep] = useState<'input' | 'processing' | 'success'>('input');
  
  const commissionRate = 0.07;
  const numAmount = Number(amount) || 0;
  const commission = type === 'deposit' ? 0 : numAmount * commissionRate;
  const finalAmount = type === 'deposit' ? numAmount : numAmount - commission;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStep('processing');
    
    // Simulate mobile money API call
    setTimeout(() => {
      setStep('success');
      setTimeout(() => {
        onSuccess(finalAmount);
        onClose();
      }, 2000);
    }, 2500);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-emerald-900/60 backdrop-blur-sm" 
      />
      
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className="bg-white rounded-[32px] w-full max-w-md relative z-10 overflow-hidden shadow-2xl"
      >
        <div className="p-8">
          <div className="flex justify-between items-start mb-6">
            <div className={`p-4 rounded-2xl ${type === 'deposit' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
               <Smartphone className="w-8 h-8" />
            </div>
            <button onClick={onClose} className="p-2 hover:bg-stone-100 rounded-full transition-colors text-stone-400">
               <X className="w-6 h-6" />
            </button>
          </div>

          <h2 className="text-3xl font-black tracking-tighter mb-2 capitalize">{type} Funds</h2>
          <p className="text-stone-500 font-medium text-sm mb-8">Securely move money using MTN or Airtel Mobile Money.</p>

          <AnimatePresence mode="wait">
            {step === 'input' && (
              <motion.form 
                key="input"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                onSubmit={handleSubmit} 
                className="space-y-6"
              >
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-stone-400 uppercase tracking-widest ml-1">Phone Number</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-black text-stone-400">+256</span>
                    <input 
                      required
                      type="tel" 
                      placeholder="772 000 000"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full pl-16 pr-4 py-4 bg-stone-50 border border-stone-100 rounded-2xl text-sm font-black outline-none focus:ring-1 ring-emerald-500 transition-all"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-stone-400 uppercase tracking-widest ml-1">Amount (UGX)</label>
                  <input 
                    required
                    type="number" 
                    placeholder="50,000"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full px-4 py-4 bg-stone-50 border border-stone-100 rounded-2xl text-sm font-black outline-none focus:ring-1 ring-emerald-500 transition-all font-mono"
                  />
                </div>

                <div className="bg-stone-50 p-6 rounded-2xl border border-stone-100 space-y-3">
                  <div className="flex justify-between items-center text-xs font-bold text-stone-500">
                     <span>Transaction Type</span>
                     <span className="text-stone-900 capitalize">{type}</span>
                  </div>
                  {type === 'withdraw' && (
                    <div className="flex justify-between items-center text-xs font-bold text-stone-500">
                       <span className="flex items-center gap-1">Commission (7%) <Info className="w-3 h-3 text-stone-300" /></span>
                       <span className="text-red-500">-{commission.toLocaleString()} UGX</span>
                    </div>
                  )}
                  <div className="pt-3 border-t border-stone-200 flex justify-between items-center bg-stone-100 -mx-6 px-6 -mb-6 py-4 rounded-b-2xl">
                     <span className="text-[10px] font-black uppercase tracking-widest text-stone-400">Net {type === 'deposit' ? 'Credit' : 'Payout'}</span>
                     <span className="text-xl font-black text-emerald-900">{finalAmount.toLocaleString()} UGX</span>
                  </div>
                </div>

                <button 
                  type="submit"
                  className={`w-full py-5 rounded-2xl font-black uppercase tracking-widest text-xs flex items-center justify-center gap-2 shadow-xl transition-all ${
                    type === 'deposit' ? 'bg-emerald-900 text-white shadow-emerald-900/10' : 'bg-amber-400 text-emerald-900 shadow-amber-400/20'
                  }`}
                >
                  Confirm {type}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </motion.form>
            )}

            {step === 'processing' && (
              <motion.div 
                key="processing"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="py-12 flex flex-col items-center justify-center text-center"
              >
                <div className="relative w-20 h-20 mb-8">
                  <div className="absolute inset-0 bg-emerald-100 rounded-full animate-ping opacity-20" />
                  <div className="relative w-20 h-20 bg-white border-2 border-emerald-500 rounded-full flex items-center justify-center">
                    <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
                  </div>
                </div>
                <h3 className="text-xl font-black tracking-tighter mb-2">Awaiting Confirmation</h3>
                <p className="text-stone-500 text-sm font-medium">Please check your phone and enter your Mobile Money PIN when prompted.</p>
              </motion.div>
            )}

            {step === 'success' && (
              <motion.div 
                key="success"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="py-12 flex flex-col items-center justify-center text-center"
              >
                <div className="w-20 h-20 bg-emerald-500 text-white rounded-full flex items-center justify-center mb-6 shadow-xl shadow-emerald-500/20">
                   <ShieldCheck className="w-10 h-10" />
                </div>
                <h3 className="text-xl font-black tracking-tighter mb-1">Transaction Successful!</h3>
                <p className="text-stone-500 text-sm font-medium">Your wallet balance will be updated instantly.</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
