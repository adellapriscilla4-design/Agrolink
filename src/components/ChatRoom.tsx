import React, { useState, useEffect, useRef } from 'react';
import { Send, AlertTriangle, ShieldCheck, Phone, Video, MoreVertical, Loader2 } from 'lucide-react';
import { collection, query, where, orderBy, onSnapshot, addDoc, serverTimestamp, doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { Message, UserProfile } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface ChatRoomProps {
  currentUser: { uid: string; displayName?: string };
  otherUserId: string;
  onBack?: () => void;
}

export default function ChatRoom({ currentUser, otherUserId, onBack }: ChatRoomProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [otherUser, setOtherUser] = useState<UserProfile | null>(null);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Derive a consistent conversation ID between two users
  const conversationId = [currentUser.uid, otherUserId].sort().join('_');

  useEffect(() => {
    // Fetch other user details
    const fetchUser = async () => {
      const uDoc = await getDoc(doc(db, 'users', otherUserId));
      if (uDoc.exists()) setOtherUser(uDoc.data() as UserProfile);
    };
    fetchUser();

    // Listen for messages
    const q = query(
      collection(db, 'messages'),
      where('conversationId', '==', conversationId),
      orderBy('createdAt', 'asc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      setMessages(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Message)));
      setLoading(false);
    });

    return () => unsubscribe();
  }, [conversationId, otherUserId]);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    try {
      await addDoc(collection(db, 'messages'), {
        conversationId,
        senderId: currentUser.uid,
        content: newMessage,
        createdAt: serverTimestamp()
      });
      setNewMessage('');
    } catch (error) {
      console.error("Error sending message:", error);
    }
  };

  return (
    <div className="flex flex-col h-full bg-stone-50 rounded-3xl overflow-hidden border border-stone-200">
      {/* Header */}
      <div className="bg-white p-4 border-b border-stone-100 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          {onBack && (
             <button onClick={onBack} className="md:hidden p-2 text-stone-400">
               <AlertTriangle className="rotate-180 w-5 h-5" />
             </button>
          )}
          <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center font-black text-emerald-700">
            {otherUser?.fullName.charAt(0) || '?'}
          </div>
          <div>
            <h3 className="font-black text-sm tracking-tight">{otherUser?.fullName || 'Loading...'}</h3>
            <p className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest flex items-center gap-1">
               <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span>
               Online
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {otherUser?.phoneNumber && (
             <a href={`tel:${otherUser.phoneNumber}`} className="p-2 text-stone-400 hover:text-emerald-600 transition-colors">
               <Phone className="w-5 h-5" />
             </a>
          )}
          <button className="p-2 text-stone-400">
            <MoreVertical className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Safety Notice */}
      <div className="bg-amber-50 p-3 flex gap-3 border-b border-amber-100 italic">
        <ShieldCheck className="w-5 h-5 text-amber-600 shrink-0" />
        <p className="text-[10px] text-amber-700 font-bold leading-tight">
          AgroLink Secure Chat: Once the conversation leaves the app (WhatsApp, Calls), 
          AgroLink will not be responsible for any miscommunication or loss.
        </p>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {loading ? (
           <div className="flex justify-center py-10"><Loader2 className="animate-spin text-emerald-600" /></div>
        ) : (
          messages.map((msg) => (
            <div 
              key={msg.id} 
              className={`flex ${msg.senderId === currentUser.uid ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`max-w-[80%] p-4 rounded-2xl text-sm font-medium shadow-sm ${
                msg.senderId === currentUser.uid 
                  ? 'bg-emerald-900 text-white rounded-br-none' 
                  : 'bg-white text-stone-800 border border-stone-100 rounded-bl-none'
              }`}>
                {msg.content}
              </div>
            </div>
          ))
        )}
        <div ref={scrollRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSendMessage} className="p-4 bg-white border-t border-stone-100 flex gap-3">
        <input 
          type="text" 
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          placeholder="Type your message..." 
          className="flex-1 bg-stone-50 border border-stone-100 rounded-xl px-4 py-3 text-sm font-bold outline-none focus:ring-1 ring-emerald-500"
        />
        <button 
          type="submit"
          disabled={!newMessage.trim()}
          className="bg-emerald-900 text-white p-3 rounded-xl hover:bg-emerald-800 disabled:opacity-50 transition-all shadow-lg shadow-emerald-900/10"
        >
          <Send className="w-5 h-5" />
        </button>
      </form>
    </div>
  );
}
