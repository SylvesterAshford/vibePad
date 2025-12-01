import React, { useState, useEffect, useRef } from 'react';
import { 
  Layout, 
  FileText, 
  CheckSquare, 
  Lightbulb, 
  MessageSquare, 
  LogOut, 
  Sun, 
  Moon, 
  Plus,
  Trash2,
  Wand2,
  Sparkles,
  Send,
  Loader2,
  ChevronRight,
  Image as ImageIcon,
  Mic,
  X
} from 'lucide-react';
import { Note, Task, Idea, ChatMessage, ViewState } from './types';
import { Button, Input, Card, Badge, Modal } from './components/SharedUI';
import { GeminiService } from './services/geminiService';
import { useStore } from './store';

// --- Sub-Components (Connected to Store) ---

// 1. Login Component
const LoginScreen = () => {
  const [name, setName] = useState('');
  const setUser = useStore((state) => state.setUser);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (name) {
      setUser({ 
        name, 
        isLoggedIn: true, 
        avatarUrl: `https://ui-avatars.com/api/?name=${name}&background=3981F6&color=fff&rounded=true` 
      });
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-100 via-white to-sky-100 dark:from-slate-900 dark:via-slate-800 dark:to-blue-950 p-6">
      <div className="w-full max-w-md space-y-8 rounded-3xl bg-white/70 p-10 shadow-2xl backdrop-blur-xl dark:bg-slate-900/70 ring-1 ring-white/50 border border-white/20">
        <div className="text-center">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-tr from-primary-500 to-sky-400 text-white shadow-lg shadow-primary-500/30 transform rotate-3 transition-transform hover:rotate-6">
            <Sparkles className="h-10 w-10" />
          </div>
          <h2 className="mt-8 text-4xl font-black text-slate-800 dark:text-white tracking-tight">VibePad</h2>
          <p className="mt-3 text-lg text-slate-500 dark:text-slate-400 font-medium">Your AI-powered creative space</p>
        </div>
        <form className="mt-10 space-y-6" onSubmit={handleLogin}>
          <div className="space-y-2">
            <label htmlFor="name" className="text-sm font-semibold text-slate-700 dark:text-slate-300 ml-1">What should we call you?</label>
            <Input 
              id="name" 
              placeholder="Enter your name..." 
              value={name} 
              onChange={(e) => setName(e.target.value)} 
              autoFocus
              className="py-4 text-lg"
            />
          </div>
          <Button type="submit" className="w-full py-4 text-lg shadow-xl shadow-primary-600/20 rounded-xl font-bold">Let's Create Magic</Button>
        </form>
      </div>
    </div>
  );
};

// 2. Notes Component
const NotesView = () => {
  const notes = useStore((state) => state.notes);
  const addNote = useStore((state) => state.addNote);
  const updateNote = useStore((state) => state.updateNote);
  const deleteNote = useStore((state) => state.deleteNote);

  const [isEditing, setIsEditing] = useState(false);
  const [currentNote, setCurrentNote] = useState<Partial<Note>>({});
  const [loadingSummary, setLoadingSummary] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSave = () => {
    if (!currentNote.title && !currentNote.content && !currentNote.imageUrl) return;
    
    const note: Note = {
      id: currentNote.id || Date.now().toString(),
      title: currentNote.title || 'Untitled Note',
      content: currentNote.content || '',
      imageUrl: currentNote.imageUrl,
      tags: [],
      createdAt: currentNote.createdAt || Date.now(),
      updatedAt: Date.now(),
      summary: currentNote.summary
    };
    if (currentNote.id) {
      updateNote(note);
    } else {
      addNote(note);
    }
    setIsEditing(false);
    setCurrentNote({});
  };

  const generateSummary = async () => {
    if (!currentNote.content) return;
    setLoadingSummary(true);
    const summary = await GeminiService.summarizeNote(currentNote.content);
    setCurrentNote(prev => ({ ...prev, summary }));
    setLoadingSummary(false);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setCurrentNote(prev => ({ ...prev, imageUrl: base64String }));
        setIsEditing(true); // Ensure modal opens if uploaded from collapsed state
      };
      reader.readAsDataURL(file);
    }
    // Reset input
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="max-w-5xl mx-auto space-y-10 animate-fade-in pb-10">
      <div className="flex flex-col items-center justify-center text-center space-y-2">
        <h2 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">Notes</h2>
        <p className="text-slate-500 dark:text-slate-400">Capture your thoughts, plans, and dreams.</p>
      </div>

      {/* Centered New Note Trigger Card */}
      <div className="mx-auto w-full max-w-2xl relative z-10">
        <div 
          className="group relative flex items-center justify-between rounded-2xl bg-white p-2 shadow-[0_8px_30px_rgb(0,0,0,0.04)] ring-1 ring-slate-200 transition-all hover:shadow-[0_8px_30px_rgb(57,129,246,0.12)] hover:-translate-y-0.5 hover:ring-primary-100 dark:bg-slate-800 dark:ring-slate-700 dark:shadow-none dark:hover:bg-slate-750 dark:hover:ring-slate-600"
        >
          <div 
             onClick={() => { setCurrentNote({}); setIsEditing(true); }}
             className="flex-1 px-4 py-3 text-lg font-medium text-slate-400 cursor-text select-none group-hover:text-slate-500 dark:text-slate-500 dark:group-hover:text-slate-400"
          >
            Take a note...
          </div>
          
          <div className="flex items-center gap-1 pr-2">
             <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                accept="image/*" 
                onChange={handleImageUpload} 
             />
            
            <button 
              onClick={() => { setCurrentNote({}); setIsEditing(true); }}
              className="p-2.5 rounded-xl hover:bg-slate-50 text-slate-400 hover:text-primary-600 dark:hover:bg-slate-700 dark:hover:text-primary-400 transition-colors" title="New List">
              <CheckSquare className="h-5 w-5" />
            </button>
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="p-2.5 rounded-xl hover:bg-slate-50 text-slate-400 hover:text-primary-600 dark:hover:bg-slate-700 dark:hover:text-primary-400 transition-colors" title="Add Image">
              <ImageIcon className="h-5 w-5" />
            </button>
            <button 
              onClick={() => { setCurrentNote({}); setIsEditing(true); }}
              className="p-2.5 rounded-xl hover:bg-slate-50 text-slate-400 hover:text-primary-600 dark:hover:bg-slate-700 dark:hover:text-primary-400 transition-colors" title="Voice Note">
              <Mic className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {notes.map(note => (
          <Card key={note.id} onClick={() => { setCurrentNote(note); setIsEditing(true); }} className="h-72 flex flex-col relative group overflow-hidden border-t-0 hover:border-primary-500/30 transition-all">
             {note.imageUrl && (
                 <div className="h-32 -mx-6 -mt-6 mb-4 overflow-hidden relative bg-slate-100 dark:bg-slate-900">
                     <img src={note.imageUrl} alt="Note Attachment" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                 </div>
             )}
             <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-all duration-200 transform translate-x-2 group-hover:translate-x-0 z-10">
                <button 
                  onClick={(e) => { e.stopPropagation(); deleteNote(note.id); }}
                  className="p-2 bg-white/90 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-full dark:bg-slate-800/90 dark:hover:bg-red-900/20 transition-colors backdrop-blur-sm shadow-sm"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
             </div>
            <h3 className={`text-xl font-bold text-slate-800 dark:text-white truncate pr-8 mb-1 ${note.imageUrl ? 'mt-0' : ''}`}>{note.title}</h3>
            <p className="text-xs font-medium text-slate-400 mb-3 uppercase tracking-wider">{new Date(note.updatedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</p>
            <div className="flex-1 overflow-hidden relative">
              <p className="text-sm text-slate-600 dark:text-slate-300 whitespace-pre-wrap leading-relaxed">
                {note.summary ? (
                  <span className="block p-3 bg-primary-50 dark:bg-primary-900/20 rounded-xl text-primary-700 dark:text-primary-300 italic">
                    <Sparkles className="inline-block h-3 w-3 mr-1" /> {note.summary}
                  </span>
                ) : note.content}
              </p>
              <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-white dark:from-slate-800 to-transparent pointer-events-none"></div>
            </div>
          </Card>
        ))}
        {notes.length === 0 && (
          <div className="col-span-full flex flex-col items-center justify-center rounded-3xl border-2 border-dashed border-slate-200 py-20 text-center dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
            <div className="bg-white dark:bg-slate-800 p-4 rounded-full shadow-sm mb-4">
              <FileText className="h-8 w-8 text-primary-400" />
            </div>
            <h3 className="mt-2 text-lg font-bold text-slate-900 dark:text-white">Your notebook is empty</h3>
            <p className="mt-1 text-slate-500 max-w-sm mx-auto">Start writing down your next big idea or daily to-dos.</p>
          </div>
        )}
      </div>

      <Modal isOpen={isEditing} onClose={() => setIsEditing(false)} title={currentNote.id ? "Edit Note" : "Create Note"} className="md:pl-72">
        <div className="space-y-4">
          {currentNote.imageUrl && (
            <div className="relative rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-900 group border border-slate-100 dark:border-slate-800">
                <img src={currentNote.imageUrl} alt="Preview" className="w-full max-h-60 object-contain" />
                <button 
                    onClick={() => setCurrentNote({...currentNote, imageUrl: undefined})}
                    className="absolute top-2 right-2 p-1.5 bg-black/50 text-white rounded-full hover:bg-red-500 transition-colors opacity-0 group-hover:opacity-100"
                >
                    <X className="h-4 w-4" />
                </button>
            </div>
          )}
          <Input 
            placeholder="Give it a catchy title..." 
            value={currentNote.title || ''} 
            onChange={e => setCurrentNote({ ...currentNote, title: e.target.value })}
            className="text-2xl font-bold border-transparent px-2 py-3 bg-transparent focus:bg-transparent focus:ring-0 placeholder:text-slate-300 dark:bg-transparent shadow-none"
          />
          <textarea 
            className="w-full min-h-[40vh] rounded-xl border-0 bg-transparent p-2 text-base leading-relaxed focus:ring-0 dark:text-white resize-none transition-shadow placeholder:text-slate-400"
            placeholder="Start typing your masterpiece..."
            value={currentNote.content || ''}
            onChange={e => setCurrentNote({ ...currentNote, content: e.target.value })}
          />
          {currentNote.summary && (
            <div className="rounded-xl bg-gradient-to-r from-blue-50 to-indigo-50 p-4 text-sm text-blue-900 dark:bg-none dark:bg-blue-900/30 dark:text-blue-100 ring-1 ring-blue-100 dark:ring-blue-700/50">
              <div className="flex items-center gap-2 mb-1 font-semibold text-blue-700 dark:text-blue-300">
                <Sparkles className="h-4 w-4" /> AI Summary
              </div>
              {currentNote.summary}
            </div>
          )}
          <div className="flex justify-between pt-4 border-t border-slate-100 dark:border-slate-800 items-center">
            <div className="flex gap-2">
                <Button variant="ghost" onClick={generateSummary} disabled={loadingSummary || !currentNote.content} className="text-primary-600 hover:bg-primary-50">
                {loadingSummary ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Wand2 className="mr-2 h-4 w-4" />}
                {currentNote.summary ? 'Re-Summarize' : 'Summarize'}
                </Button>
                <Button variant="ghost" onClick={() => fileInputRef.current?.click()} className="text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800">
                    <ImageIcon className="h-4 w-4 mr-2" /> Add Image
                </Button>
            </div>
            
            <div className="flex space-x-3">
              <Button variant="secondary" onClick={() => setIsEditing(false)}>Cancel</Button>
              <Button onClick={handleSave} className="px-6">Save Note</Button>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
};

// 3. Tasks Component
const TasksView = () => {
  const tasks = useStore((state) => state.tasks);
  const addTask = useStore((state) => state.addTask);
  const toggleTask = useStore((state) => state.toggleTask);
  const deleteTask = useStore((state) => state.deleteTask);
  
  const [newTaskTitle, setNewTaskTitle] = useState('');

  const handleAddTask = () => {
    if (!newTaskTitle.trim()) return;
    const newTask: Task = {
      id: Date.now().toString(),
      title: newTaskTitle,
      completed: false,
      priority: 'medium'
    };
    addTask(newTask);
    setNewTaskTitle('');
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto animate-fade-in pb-10">
      <div className="text-center md:text-left">
        <h2 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">Tasks</h2>
        <p className="text-slate-500 dark:text-slate-400 mt-1">Stay organized and get things done</p>
      </div>
      
      <div className="flex gap-3 bg-white dark:bg-slate-800 p-2 rounded-2xl shadow-lg shadow-slate-200/50 dark:shadow-none ring-1 ring-black/5">
        <Input 
          placeholder="Add a new task..." 
          value={newTaskTitle}
          onChange={(e) => setNewTaskTitle(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleAddTask()}
          className="border-none bg-transparent focus:ring-0 focus:bg-transparent shadow-none"
        />
        <Button onClick={handleAddTask} className="rounded-xl px-6 shrink-0 font-semibold">Add Task</Button>
      </div>

      <div className="space-y-3">
        {tasks.map(task => (
          <div 
            key={task.id} 
            className={`group flex items-center justify-between rounded-2xl border p-4 transition-all duration-300 hover:shadow-md hover:border-primary-200 dark:hover:border-primary-800 ${
              task.completed 
                ? 'bg-slate-50/50 border-transparent dark:bg-slate-900/30' 
                : 'bg-white border-slate-100 shadow-sm dark:bg-slate-800 dark:border-slate-700'
            }`}
          >
            <div className="flex items-center gap-4 cursor-pointer flex-1" onClick={() => toggleTask(task.id)}>
              <div className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                task.completed 
                  ? 'bg-emerald-500 border-emerald-500 text-white' 
                  : 'border-slate-300 hover:border-primary-500 dark:border-slate-600'
              }`}>
                {task.completed && <CheckSquare className="h-4 w-4" />}
              </div>
              <span className={`text-base font-medium transition-all ${
                task.completed 
                  ? 'text-slate-400 line-through decoration-slate-300 decoration-2' 
                  : 'text-slate-700 dark:text-slate-200'
              }`}>
                {task.title}
              </span>
            </div>
            <button 
              onClick={() => deleteTask(task.id)}
              className="opacity-0 group-hover:opacity-100 text-slate-300 hover:text-red-500 transition-all p-2 hover:bg-red-50 rounded-lg dark:hover:bg-red-900/20"
            >
              <Trash2 className="h-5 w-5" />
            </button>
          </div>
        ))}
        {tasks.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 opacity-60">
            <div className="w-48 h-1 bg-gradient-to-r from-transparent via-slate-200 to-transparent mb-8"></div>
            <p className="text-slate-400 italic">No tasks yet. Enjoy the vibe!</p>
          </div>
        )}
      </div>
    </div>
  );
};

// 4. Ideas Component
const IdeasView = () => {
  const ideas = useStore((state) => state.ideas);
  const addIdea = useStore((state) => state.addIdea);
  const updateIdea = useStore((state) => state.updateIdea);
  const deleteIdea = useStore((state) => state.deleteIdea);

  const [topic, setTopic] = useState('');
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    if (!topic) return;
    setLoading(true);
    const newIdeas = await GeminiService.generateIdeas(topic, ideas);
    newIdeas.forEach(idea => {
      addIdea({
        id: Date.now().toString() + Math.random(),
        content: idea.content || 'New Idea',
        impact: idea.impact || 5,
        effort: idea.effort || 5,
        vibeScore: 0,
        createdAt: Date.now()
      });
    });
    setLoading(false);
    setTopic('');
  };

  const analyzeIdea = async (idea: Idea) => {
      const analysis = await GeminiService.analyzeIdea(idea.content);
      updateIdea({ ...idea, vibeScore: analysis.vibeScore, aiFeedback: analysis.feedback });
  };

  return (
    <div className="space-y-8 animate-fade-in pb-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 bg-gradient-to-r from-blue-100 to-sky-100 dark:from-blue-900/20 dark:to-sky-900/20 p-8 rounded-3xl border border-blue-100/50 dark:border-blue-900/30">
        <div>
           <h2 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-3">
             <div className="p-2 bg-yellow-400/20 rounded-full">
                <Lightbulb className="h-6 w-6 text-yellow-600 dark:text-yellow-400" /> 
             </div>
             Idea Board
           </h2>
           <p className="text-slate-600 dark:text-slate-300 mt-2 max-w-md font-medium">Use AI to brainstorm your next big project or creative endeavor.</p>
        </div>
        <div className="flex w-full md:w-auto gap-2 bg-white dark:bg-slate-900 p-1.5 rounded-2xl shadow-sm ring-1 ring-black/5">
           <Input 
             placeholder="Topic (e.g., 'Eco-friendly apps')..." 
             value={topic}
             onChange={e => setTopic(e.target.value)}
             className="min-w-[200px] border-none shadow-none focus:bg-transparent bg-transparent"
           />
           <Button onClick={handleGenerate} disabled={loading || !topic} className="rounded-xl shadow-none font-semibold">
             {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4 mr-2" />}
             Brainstorm
           </Button>
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {ideas.map((idea, idx) => (
          <Card key={idea.id} className="relative overflow-hidden group flex flex-col justify-between h-auto min-h-[220px] animate-slide-up hover:ring-2 hover:ring-primary-100 dark:hover:ring-primary-900 transition-all duration-300" style={{ animationDelay: `${idx * 50}ms` }}>
             <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                <button onClick={() => deleteIdea(idea.id)} className="p-2 text-slate-300 hover:text-red-500 bg-white/50 hover:bg-red-50 rounded-full backdrop-blur-sm transition-colors">
                    <Trash2 className="h-4 w-4" />
                </button>
             </div>
             
             <div>
                <div className="flex flex-wrap gap-2 mb-4">
                    <Badge color="bg-blue-50 text-blue-700 ring-blue-700/10 dark:bg-blue-900/30 dark:text-blue-300">
                        Impact: {idea.impact}/10
                    </Badge>
                    <Badge color="bg-emerald-50 text-emerald-700 ring-emerald-700/10 dark:bg-emerald-900/30 dark:text-emerald-300">
                        Effort: {idea.effort}/10
                    </Badge>
                    {idea.vibeScore > 0 && (
                        <Badge color="bg-pink-50 text-pink-700 ring-pink-700/10 dark:bg-pink-900/30 dark:text-pink-300">
                        Vibe: {idea.vibeScore}
                    </Badge>
                    )}
                </div>
                <p className="text-xl font-bold text-slate-800 dark:text-white leading-tight">{idea.content}</p>
             </div>
            
            <div className="mt-6">
                {idea.aiFeedback ? (
                    <div className="text-sm text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-700/50 p-3 rounded-xl italic border border-slate-100 dark:border-slate-700">
                        "{idea.aiFeedback}"
                    </div>
                ) : (
                    <Button variant="secondary" onClick={() => analyzeIdea(idea)} className="w-full text-xs py-2 group-hover:bg-primary-50 group-hover:text-primary-700 group-hover:border-primary-200 transition-all">
                        <Wand2 className="h-3 w-3 mr-2" /> Analyze Vibe
                    </Button>
                )}
            </div>
          </Card>
        ))}
        {ideas.length === 0 && (
            <div className="col-span-full py-16 text-center">
                <div className="inline-block p-4 rounded-full bg-yellow-50 dark:bg-yellow-900/20 mb-4">
                    <Lightbulb className="h-8 w-8 text-yellow-500" />
                </div>
                <h3 className="text-lg font-semibold">No ideas yet?</h3>
                <p className="text-slate-500">Enter a topic above and let AI spark your creativity.</p>
            </div>
        )}
      </div>
    </div>
  );
};

// 5. Chat Component
const ChatView = () => {
  const history = useStore((state) => state.chatHistory);
  const addChatMessage = useStore((state) => state.addChatMessage);
  const clearChat = useStore((state) => state.clearChat);
  const notes = useStore((state) => state.notes);
  const tasks = useStore((state) => state.tasks);
  const ideas = useStore((state) => state.ideas);

  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = React.useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [history, loading]);

  const handleSend = async () => {
    if (!input.trim()) return;
    const userMsg: ChatMessage = { id: Date.now().toString(), role: 'user', text: input, timestamp: Date.now() };
    addChatMessage(userMsg);
    setInput('');
    setLoading(true);

    const context = { notes, tasks, ideas };
    const responseText = await GeminiService.chatWithContext(userMsg.text, context);
    
    const aiMsg: ChatMessage = { id: (Date.now() + 1).toString(), role: 'model', text: responseText, timestamp: Date.now() };
    addChatMessage(aiMsg);
    setLoading(false);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] bg-white dark:bg-slate-800/50 rounded-3xl shadow-xl shadow-slate-200/50 dark:shadow-none border border-slate-100 dark:border-slate-700 overflow-hidden">
      <div className="flex items-center justify-between p-6 border-b border-slate-100 dark:border-slate-700 bg-white/50 backdrop-blur-sm dark:bg-slate-800/50">
        <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-primary-500" /> VibePad Assistant
            </h2>
            <p className="text-xs text-slate-500">Ask about your notes, tasks, or ideas.</p>
        </div>
        <Button variant="ghost" onClick={() => clearChat()} className="text-xs hover:bg-red-50 hover:text-red-600">Clear</Button>
      </div>
      
      <div ref={scrollRef} className="flex-1 overflow-y-auto space-y-6 p-6 scroll-smooth">
        {history.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-slate-400 space-y-4">
                <div className="h-16 w-16 bg-primary-50 dark:bg-primary-900/20 rounded-2xl flex items-center justify-center">
                    <MessageSquare className="h-8 w-8 text-primary-400" />
                </div>
                <p className="font-medium">How can I help you organize your life today?</p>
                <div className="flex gap-2 text-xs">
                    <span className="bg-slate-50 px-3 py-1 rounded-full dark:bg-slate-800 border border-slate-100 dark:border-slate-700">"Summarize my tasks"</span>
                    <span className="bg-slate-50 px-3 py-1 rounded-full dark:bg-slate-800 border border-slate-100 dark:border-slate-700">"Give me an idea"</span>
                </div>
            </div>
        )}
        {history.map(msg => (
          <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-slide-up`}>
            <div className={`max-w-[85%] rounded-3xl px-6 py-4 shadow-sm ${
                msg.role === 'user' 
                ? 'bg-primary-600 text-white rounded-br-sm' 
                : 'bg-white text-slate-700 border border-slate-100 dark:bg-slate-700 dark:text-slate-100 dark:border-slate-600 rounded-bl-sm'
            }`}>
              <p className="text-sm whitespace-pre-wrap leading-relaxed">{msg.text}</p>
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start animate-pulse">
            <div className="bg-white dark:bg-slate-700 rounded-3xl rounded-bl-sm px-6 py-4 shadow-sm border border-slate-100 dark:border-slate-600">
               <div className="flex gap-1.5">
                 <div className="h-2 w-2 bg-slate-300 rounded-full animate-bounce"></div>
                 <div className="h-2 w-2 bg-slate-300 rounded-full animate-bounce delay-100"></div>
                 <div className="h-2 w-2 bg-slate-300 rounded-full animate-bounce delay-200"></div>
               </div>
            </div>
          </div>
        )}
      </div>

      <div className="p-4 bg-slate-50 dark:bg-slate-900/50 border-t border-slate-100 dark:border-slate-700">
        <div className="flex gap-3 bg-white dark:bg-slate-800 p-2 rounded-2xl shadow-sm ring-1 ring-black/5 dark:ring-white/10">
            <Input 
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder="Type a message..."
            onKeyDown={e => e.key === 'Enter' && handleSend()}
            className="flex-1 border-none bg-transparent focus:ring-0 focus:bg-transparent shadow-none"
            />
            <Button 
                onClick={handleSend} 
                disabled={loading || !input.trim()} 
                className="rounded-xl !p-0 !w-10 !h-10 flex items-center justify-center bg-primary-600 hover:bg-primary-700 transition-colors"
            >
                <Send className="h-4 w-4 text-white ml-0.5" />
            </Button>
        </div>
      </div>
    </div>
  );
};


// --- Main App Component ---

export default function App() {
  const user = useStore((state) => state.user);
  const theme = useStore((state) => state.theme);
  const currentView = useStore((state) => state.currentView);
  const notes = useStore((state) => state.notes);
  const tasks = useStore((state) => state.tasks);
  const ideas = useStore((state) => state.ideas);
  
  const toggleTheme = useStore((state) => state.toggleTheme);
  const setView = useStore((state) => state.setView);
  const logout = useStore((state) => state.logout);
  const addNote = useStore((state) => state.addNote);

  // Welcome note
  useEffect(() => {
      if (user.isLoggedIn && notes.length === 0) {
         addNote({ 
           id: 'welcome', 
           title: 'Welcome to VibePad! ✨', 
           content: 'This is your new favorite creative space. \n\nHere are some things you can try:\n1. 🪄 Use the AI summary on this note.\n2. 💡 Brainstorm some wild ideas in the Ideas tab.\n3. 💬 Chat with the assistant about your tasks.\n\nEnjoy the vibes!', 
           tags: ['welcome'], 
           createdAt: Date.now(), 
           updatedAt: Date.now() 
         });
      }
  }, [user.isLoggedIn, notes.length, addNote]);

  if (!user.isLoggedIn) {
      return <LoginScreen />;
  }

  const renderContent = () => {
      switch (currentView) {
          case 'dashboard':
              return (
                  <div className="space-y-10 animate-fade-in pb-10">
                      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary-600 to-blue-700 p-10 text-white shadow-2xl shadow-primary-900/20">
                          <div className="absolute top-0 right-0 -mt-10 -mr-10 h-64 w-64 rounded-full bg-white/10 blur-3xl"></div>
                          <div className="absolute bottom-0 left-0 -mb-10 -ml-10 h-64 w-64 rounded-full bg-blue-500/20 blur-3xl"></div>
                          <div className="relative z-10">
                            <h1 className="text-4xl font-black tracking-tight mb-2">Hello, {user.name}! 👋</h1>
                            <p className="text-blue-100 text-lg font-medium">Ready to create something amazing today?</p>
                          </div>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                           <div onClick={() => setView('notes')} className="cursor-pointer group h-full">
                               <Card className="h-full border-t-4 border-t-primary-500 hover:shadow-xl hover:shadow-primary-500/10 transition-all duration-300">
                                   <div className="mb-6 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-primary-600 dark:bg-blue-900/20 dark:text-primary-400">
                                      <FileText className="h-7 w-7" />
                                   </div>
                                   <h3 className="text-2xl font-bold text-slate-800 dark:text-white">Notes</h3>
                                   <p className="text-slate-500 mt-2 font-medium">Capture ideas instantly.</p>
                                   <div className="mt-4 text-xs font-semibold uppercase tracking-wider text-slate-400 group-hover:text-primary-600 transition-colors">
                                      {notes.length} Active Notes
                                   </div>
                               </Card>
                           </div>
                           <div onClick={() => setView('tasks')} className="cursor-pointer group h-full">
                               <Card className="h-full border-t-4 border-t-emerald-500 hover:shadow-xl hover:shadow-emerald-500/10 transition-all duration-300">
                                   <div className="mb-6 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20 dark:text-emerald-400">
                                      <CheckSquare className="h-7 w-7" />
                                   </div>
                                   <h3 className="text-2xl font-bold text-slate-800 dark:text-white">Tasks</h3>
                                   <p className="text-slate-500 mt-2 font-medium">Stay on top of it all.</p>
                                   <div className="mt-4 text-xs font-semibold uppercase tracking-wider text-slate-400 group-hover:text-emerald-600 transition-colors">
                                      {tasks.filter(t=>!t.completed).length} Pending Tasks
                                   </div>
                               </Card>
                           </div>
                           <div onClick={() => setView('ideas')} className="cursor-pointer group h-full">
                               <Card className="h-full border-t-4 border-t-amber-500 hover:shadow-xl hover:shadow-amber-500/10 transition-all duration-300">
                                   <div className="mb-6 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 dark:bg-amber-900/20 dark:text-amber-400">
                                      <Lightbulb className="h-7 w-7" />
                                   </div>
                                   <h3 className="text-2xl font-bold text-slate-800 dark:text-white">Ideas</h3>
                                   <p className="text-slate-500 mt-2 font-medium">Spark new creativity.</p>
                                   <div className="mt-4 text-xs font-semibold uppercase tracking-wider text-slate-400 group-hover:text-amber-600 transition-colors">
                                      {ideas.length} Big Ideas
                                   </div>
                               </Card>
                           </div>
                      </div>
                  </div>
              );
          case 'notes': return <NotesView />;
          case 'tasks': return <TasksView />;
          case 'ideas': return <IdeasView />;
          case 'chat': return <ChatView />;
          default: return <div>Not Found</div>;
      }
  };

  const NavItem = ({ view, icon: Icon, label }: { view: ViewState, icon: any, label: string }) => (
      <button 
        onClick={() => setView(view)}
        className={`group flex w-full items-center space-x-3 rounded-xl px-4 py-3.5 text-sm font-semibold transition-all duration-200 ${
          currentView === view 
            ? 'bg-primary-50 text-primary-700 dark:bg-primary-900/20 dark:text-primary-300 shadow-sm' 
            : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/50 dark:hover:text-white'
        }`}
      >
          <Icon className={`h-5 w-5 transition-colors ${currentView === view ? 'text-primary-600 dark:text-primary-400' : 'text-slate-400 group-hover:text-slate-600 dark:text-slate-500 dark:group-hover:text-slate-300'}`} />
          <span>{label}</span>
          {currentView === view && <ChevronRight className="ml-auto h-4 w-4 opacity-50" />}
      </button>
  );

  return (
    <div className="flex h-screen bg-slate-50/50 dark:bg-slate-950 overflow-hidden font-sans">
      {/* Sidebar */}
      <aside className="hidden w-72 flex-col border-r border-slate-200/60 bg-white/80 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/80 md:flex z-20">
        <div className="flex h-20 items-center px-8">
           <div className="flex items-center gap-3">
             <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-primary-600 to-blue-600 text-white shadow-lg shadow-primary-500/30">
                <Sparkles className="h-6 w-6" />
             </div>
             <span className="text-xl font-black text-slate-800 dark:text-white tracking-tight">VibePad</span>
           </div>
        </div>
        <nav className="flex-1 space-y-2 px-4 py-6">
           <NavItem view="dashboard" icon={Layout} label="Dashboard" />
           <NavItem view="notes" icon={FileText} label="Notes" />
           <NavItem view="tasks" icon={CheckSquare} label="Tasks" />
           <NavItem view="ideas" icon={Lightbulb} label="Ideas" />
           <NavItem view="chat" icon={MessageSquare} label="AI Assistant" />
        </nav>
        <div className="p-6">
            <div className="flex items-center justify-between rounded-2xl bg-slate-50 p-4 border border-slate-100 dark:bg-slate-800 dark:border-slate-700 transition-colors">
                <div className="flex items-center space-x-3 overflow-hidden">
                    <img src={user.avatarUrl} alt="User" className="h-10 w-10 rounded-full ring-2 ring-white dark:ring-slate-700" />
                    <div className="flex flex-col min-w-0">
                       <span className="text-sm font-bold text-slate-900 dark:text-white truncate">{user.name}</span>
                       <span className="text-xs text-slate-500 dark:text-slate-400">Free Plan</span>
                    </div>
                </div>
                <div className="flex items-center -mr-1">
                    <button onClick={toggleTheme} className="rounded-lg p-2 text-slate-400 hover:bg-white hover:text-yellow-500 hover:shadow-sm dark:hover:bg-slate-700 dark:hover:text-yellow-400 transition-all">
                        {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
                    </button>
                    <button onClick={logout} className="rounded-lg p-2 text-slate-400 hover:bg-white hover:text-red-500 hover:shadow-sm dark:hover:bg-slate-700 dark:hover:text-red-400 transition-all">
                        <LogOut className="h-4 w-4" />
                    </button>
                </div>
            </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
          {/* Background Decor */}
          <div className="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-blue-50/50 to-transparent dark:from-blue-950/20 pointer-events-none z-0"></div>

          {/* Mobile Header */}
          <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white/80 backdrop-blur-md px-4 dark:border-slate-800 dark:bg-slate-900/80 md:hidden z-20 sticky top-0">
              <div className="flex items-center gap-2">
                 <div className="p-1.5 bg-primary-100 rounded-lg dark:bg-primary-900/30">
                    <Sparkles className="h-5 w-5 text-primary-600 dark:text-primary-400" />
                 </div>
                 <span className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">VibePad</span>
              </div>
              <button onClick={() => setView('dashboard')} className="p-2 text-slate-600 hover:bg-slate-100 rounded-full">
                  <Layout className="h-6 w-6" />
              </button>
          </header>

          <div className="flex-1 overflow-auto p-4 md:p-10 z-10 scroll-smooth">
              <div className="mx-auto max-w-6xl">
                  {renderContent()}
              </div>
          </div>
          
          {/* Mobile Bottom Nav */}
          <div className="md:hidden border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 flex justify-around p-3 pb-safe z-30 shadow-[0_-4px_20px_-4px_rgba(0,0,0,0.05)]">
             <button onClick={() => setView('notes')} className={`flex flex-col items-center p-2 rounded-xl transition-all duration-300 ${currentView === 'notes' ? 'text-primary-600 scale-110' : 'text-slate-400 active:scale-95'}`}>
               <FileText className="h-6 w-6"/>
               {currentView === 'notes' && <span className="h-1 w-1 rounded-full bg-primary-600 mt-1 animate-fade-in"></span>}
             </button>
             <button onClick={() => setView('tasks')} className={`flex flex-col items-center p-2 rounded-xl transition-all duration-300 ${currentView === 'tasks' ? 'text-emerald-600 scale-110' : 'text-slate-400 active:scale-95'}`}>
               <CheckSquare className="h-6 w-6"/>
               {currentView === 'tasks' && <span className="h-1 w-1 rounded-full bg-emerald-600 mt-1 animate-fade-in"></span>}
             </button>
             <button onClick={() => setView('ideas')} className={`flex flex-col items-center p-2 rounded-xl transition-all duration-300 ${currentView === 'ideas' ? 'text-amber-500 scale-110' : 'text-slate-400 active:scale-95'}`}>
               <Lightbulb className="h-6 w-6"/>
               {currentView === 'ideas' && <span className="h-1 w-1 rounded-full bg-amber-500 mt-1 animate-fade-in"></span>}
             </button>
             <button onClick={() => setView('chat')} className={`flex flex-col items-center p-2 rounded-xl transition-all duration-300 ${currentView === 'chat' ? 'text-primary-600 scale-110' : 'text-slate-400 active:scale-95'}`}>
               <MessageSquare className="h-6 w-6"/>
               {currentView === 'chat' && <span className="h-1 w-1 rounded-full bg-primary-600 mt-1 animate-fade-in"></span>}
             </button>
          </div>
      </main>
    </div>
  );
}
