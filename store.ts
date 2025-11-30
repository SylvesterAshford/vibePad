import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Note, Task, Idea, User, ChatMessage, ViewState } from './types';

interface StoreState {
  user: User;
  theme: 'light' | 'dark';
  currentView: ViewState;
  notes: Note[];
  tasks: Task[];
  ideas: Idea[];
  chatHistory: ChatMessage[];

  // Actions
  setUser: (user: User) => void;
  toggleTheme: () => void;
  setView: (view: ViewState) => void;
  
  addNote: (note: Note) => void;
  updateNote: (note: Note) => void;
  deleteNote: (id: string) => void;
  
  addTask: (task: Task) => void;
  toggleTask: (id: string) => void;
  deleteTask: (id: string) => void;
  
  addIdea: (idea: Idea) => void;
  updateIdea: (idea: Idea) => void;
  deleteIdea: (id: string) => void;
  
  addChatMessage: (message: ChatMessage) => void;
  clearChat: () => void;
  
  logout: () => void;
}

export const useStore = create<StoreState>()(
  persist(
    (set, get) => ({
      user: { name: '', isLoggedIn: false },
      theme: 'light',
      currentView: 'dashboard',
      notes: [],
      tasks: [],
      ideas: [],
      chatHistory: [],

      setUser: (user) => set({ user }),
      
      toggleTheme: () => {
        const currentTheme = get().theme;
        const newTheme = currentTheme === 'light' ? 'dark' : 'light';
        
        // Handle side-effect immediately for better UX
        if (newTheme === 'dark') {
          document.documentElement.classList.add('dark');
        } else {
          document.documentElement.classList.remove('dark');
        }
        
        set({ theme: newTheme });
      },

      setView: (view) => set({ currentView: view }),

      addNote: (note) => set((state) => ({ notes: [note, ...state.notes] })),
      updateNote: (note) => set((state) => ({ 
        notes: state.notes.map(n => n.id === note.id ? note : n) 
      })),
      deleteNote: (id) => set((state) => ({ 
        notes: state.notes.filter(n => n.id !== id) 
      })),

      addTask: (task) => set((state) => ({ tasks: [task, ...state.tasks] })),
      toggleTask: (id) => set((state) => ({ 
        tasks: state.tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t) 
      })),
      deleteTask: (id) => set((state) => ({ 
        tasks: state.tasks.filter(t => t.id !== id) 
      })),

      addIdea: (idea) => set((state) => ({ ideas: [idea, ...state.ideas] })),
      updateIdea: (idea) => set((state) => ({ 
        ideas: state.ideas.map(i => i.id === idea.id ? idea : i) 
      })),
      deleteIdea: (id) => set((state) => ({ 
        ideas: state.ideas.filter(i => i.id !== id) 
      })),

      addChatMessage: (message) => set((state) => ({ 
        chatHistory: [...state.chatHistory, message] 
      })),
      clearChat: () => set({ chatHistory: [] }),

      logout: () => {
        set({ 
          user: { name: '', isLoggedIn: false }, 
          currentView: 'dashboard'
        });
      }
    }),
    {
      name: 'vibepad-storage',
      // We handle the DOM update for theme on hydration
      onRehydrateStorage: () => (state) => {
        if (state) {
           if (state.theme === 'dark') {
             document.documentElement.classList.add('dark');
           } else {
             document.documentElement.classList.remove('dark');
           }
        }
      }
    }
  )
);