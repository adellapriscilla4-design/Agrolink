import React, { useState, useEffect } from 'react';
import { collection, query, where, orderBy, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';
import { Message, UserProfile } from '../types';
import { MessageSquare, Loader2, ChevronRight, Search } from 'lucide-react';
import { motion } from 'motion/react';

interface ConversationsViewProps {
  currentUser: { uid: string };
  onSelectConversation: (otherUserId: string) => void;
}

export default function ConversationsView({ currentUser, onSelectConversation }: ConversationsViewProps) {
  const [conversations, setConversations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // In a production app, we'd have a 'conversations' collection.
    // For now, we'll derive active conversations from 'messages'
    // To keep it simple for this prototype, we'll fetch messages where current user is sender OR receiver
    const q = query(
      collection(db, 'messages'),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const msgs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as any));
      
      // Filter for messages involving current user
      const userMsgs = msgs.filter(m => m.senderId === currentUser.uid || m.conversationId.includes(currentUser.uid));
      
      // Group by conversation
      const convosMap = new Map();
      userMsgs.forEach(m => {
        const uids = m.conversationId.split('_');
        const otherId = uids.find((id: string) => id !== currentUser.uid);
        if (otherId && !convosMap.has(otherId)) {
          convosMap.set(otherId, {
            otherUserId: otherId,
            lastMessage: m.content,
            updatedAt: m.createdAt
          });
        }
      });

      setConversations(Array.from(convosMap.values()));
      setLoading(false);
    });

    return () => unsubscribe();
  }, [currentUser.uid]);

  return (
    <div className="max-w-2xl mx-auto py-6">
      <div className="mb-8">
        <h1 className="text-3xl font-black flex items-center gap-2">
          <span className="w-2 h-8 bg-amber-400 rounded-full"></span> 
          Messages
        </h1>
        <p className="text-stone-500 font-medium">Coordinate logistics and trade securely</p>
      </div>

      <div className="bg-white rounded-3xl border border-stone-200 shadow-sm overflow-hidden min-h-[400px]">
        <div className="p-4 bg-stone-50/50 border-b border-stone-100 flex items-center gap-3">
           <Search className="w-4 h-4 text-stone-400" />
           <input type="text" placeholder="Search conversations..." className="bg-transparent text-sm font-bold outline-none flex-1" />
        </div>

        {loading ? (
          <div className="flex justify-center py-20"><Loader2 className="animate-spin text-emerald-600" /></div>
        ) : conversations.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center px-6">
             <div className="w-16 h-16 bg-emerald-50 rounded-2xl flex items-center justify-center mb-4">
                <MessageSquare className="w-8 h-8 text-emerald-200" />
             </div>
             <h3 className="text-lg font-black text-stone-800 mb-1 tracking-tight">No messages yet</h3>
             <p className="text-stone-400 text-[11px] font-bold uppercase tracking-widest max-w-xs">
               Start a conversation with a seller or service provider from the marketplace.
             </p>
          </div>
        ) : (
          <div className="divide-y divide-stone-50">
            {conversations.map((convo) => (
              <button
                key={convo.otherUserId}
                onClick={() => onSelectConversation(convo.otherUserId)}
                className="w-full flex items-center gap-4 p-6 hover:bg-emerald-50/30 transition-all text-left group"
              >
                <div className="w-12 h-12 bg-amber-400 rounded-2xl flex flex-col items-center justify-center font-black text-emerald-900 shadow-lg shadow-amber-400/10">
                  {convo.otherUserId.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                   <div className="flex justify-between items-start mb-1">
                      <h4 className="font-black text-stone-800 tracking-tight flex items-center gap-2 capitalize">
                        User {convo.otherUserId.substring(0, 5)}
                        <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span>
                      </h4>
                      <span className="text-[10px] font-black text-stone-300 uppercase tracking-tighter">
                        {convo.updatedAt ? new Date(convo.updatedAt.toDate()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '...'}
                      </span>
                   </div>
                   <p className="text-stone-500 text-xs font-medium truncate group-hover:text-emerald-700 transition-colors">
                     {convo.lastMessage}
                   </p>
                </div>
                <ChevronRight className="w-4 h-4 text-stone-200 group-hover:text-amber-400 transition-colors group-hover:translate-x-1" />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
