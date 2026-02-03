
export type ContentType = 'video' | 'manual' | 'link' | 'pdf' | 'image';

export interface ContentItem {
  id: string;
  title: string;
  type: ContentType;
  description?: string;
  link?: string;
  tags?: string[];
  fileName?: string; 
  fileSize?: string; 
}

export interface Category {
  id: string;
  title: string;
  description: string;
  themeColor: string;
  icon?: string;
  tags?: string[]; 
  items: ContentItem[];
}

export type UserRole = 'guest' | 'admin' | 'owner';

export interface ActivityLog {
  id: string;
  timestamp: string;
  user: UserRole;
  action: string;
  details: string;
}

export interface AuthSession {
  role: UserRole;
  isAuthenticated: boolean;
}

export interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

export interface ChatMessage {
  role: 'user' | 'model';
  parts: { text: string }[];
}
