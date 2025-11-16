
export interface User {
  id: number;
  name: string;
  email: string;
  credits: number;
  createdAt: string;
  role: 'user' | 'admin';
}

export interface PaymentRequest {
  id: number;
  userId: number;
  user?: { name: string; email: string };
  plan: string;
  amount: number;
  utrCode: string;
  date: string;
  note?: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

export interface CreditHistory {
  id: number;
  userId: number;
  amount: number;
  type: 'added' | 'deducted';
  reason: string;
  createdAt: string;
}

export interface ImageHistory {
  id: number;
  userId: number;
  prompt: string;
  imageUrls: string[];
  createdAt: string;
}

export const CreditPlans = {
  '50': 199,
  '100': 299,
  '200': 499,
};