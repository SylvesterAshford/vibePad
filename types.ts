export interface Note {
  id: string;
  title: string;
  content: string;
  tags: string[];
  imageUrl?: string;
  createdAt: number;
  updatedAt: number;
  summary?: string;
}

export interface Task {
  id: string;
  title: string;
  completed: boolean;
  priority: 'low' | 'medium' | 'high';
  dueDate?: number;
}

export interface Idea {
  id: string;
  content: string;
  impact: number; // 1-10
  effort: number; // 1-10
  vibeScore: number; // Calculated "Fun" value
  aiFeedback?: string;
  createdAt: number;
}

export interface User {
  name: string;
  isLoggedIn: boolean;
  avatarUrl?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

export type ViewState = 'dashboard' | 'notes' | 'tasks' | 'ideas' | 'chat';