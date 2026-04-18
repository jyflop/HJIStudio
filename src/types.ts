export type Category = 'game' | 'app' | 'tool';
export type PriceType = 'free' | 'paid';

export interface UserProfile {
  uid: string;
  email: string;
  role: 'admin' | 'user';
  createdAt: string;
}

export interface ContentItem {
  id?: string;
  title: string;
  description: string;
  category: Category;
  price: PriceType;
  priceAmount?: number;
  thumbnailUrl: string;
  contentUrl: string;
  createdAt: any; // Firestore Timestamp
}

export interface Purchase {
  id?: string;
  userId: string;
  contentId: string;
  amount: number;
  purchasedAt: any; // Firestore Timestamp
}
