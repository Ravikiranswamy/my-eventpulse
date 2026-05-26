export interface Event {
  id: string;
  name: string;
  description: string;
  type: 'Tech & Business' | 'Entertainment' | 'Networking' | 'Culture' | 'Learning' | 'Corporate' | 'Wedding' | 'Birthday' | 'Conferences' | 'Workshops' | 'Concerts';
  location: string;
  address: string;
  image: string;
  startDate: string;
  endDate: string;
  maxCapacity: number;
  registeredCount: number;
  price: number; // in ₹
  contactEmail: string;
  contactPhone: string;
  isLive?: boolean;
  creatorId?: string;
}

export interface Registration {
  id: string;
  eventId: string;
  status: 'Confirmed' | 'Waitlisted' | 'Cancelled';
  date: string;
  rating?: number; // 1-5
  userId?: string;
  userName?: string;
  userEmail?: string;
}

export interface User {
  name: string;
  email: string;
  isPremium: boolean;
  avatar: string;
  uid?: string;
}

export type ViewType = 'landing' | 'browse' | 'create' | 'user-dashboard' | 'admin-dashboard';
