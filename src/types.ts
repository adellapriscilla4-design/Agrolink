export type UserRole = 'farmer' | 'buyer' | 'driver' | 'storage_provider' | 'service_provider';

export interface UserProfile {
  userId: string;
  fullName: string;
  email: string;
  phoneNumber?: string;
  roles: UserRole[];
  nin?: string;
  region: string;
  district: string;
  bio?: string;
  rating?: number;
  photoUrl?: string;
  createdAt: string;
}

export interface Listing {
  id: string;
  farmerId: string;
  title: string;
  category: string;
  description: string;
  price: number;
  unit: string;
  quantity: number;
  region: string;
  district: string;
  imageUrl?: string;
  status: 'active' | 'sold' | 'cancelled';
  createdAt: string;
}

export interface AgriService {
  id: string;
  providerId: string;
  serviceType: 'ploughing' | 'harrowing' | 'planting' | 'spraying' | 'harvesting';
  equipment: string;
  pricePerAcre: number;
  region: string;
  createdAt: string;
}

export interface Booking {
  id: string;
  customerId: string;
  providerId: string;
  serviceType: 'transport' | 'storage' | 'tractor';
  serviceId: string;
  date: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  totalPrice: number;
  createdAt: string;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  createdAt: any;
}

export interface Conversation {
  id: string;
  participants: string[];
  participantDetails: {
    [uid: string]: {
      fullName: string;
      role: string;
    }
  };
  lastMessage?: string;
  updatedAt: any;
}
