
import React, { useState, useEffect, useMemo } from 'react';
import { ChatBot } from './components/ChatBot';
import { TTSPlayer } from './components/TTSPlayer';
import { Category, ContentItem, ContentType, ActivityLog, AuthSession, Toast, UserRole } from './types';
import { Language, translations } from './translations';
import { geminiService } from './services/geminiService';

const DEFAULT_ADMIN_PASS = 'admin@aat2025';
const DEFAULT_OWNER_PASS = 'owner#secure!99';

const DB_NAME = 'AAT_Asset_Storage';
const STORE_NAME = 'assets';

const initDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(STORE_NAME)) {
        request.result.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
};

const saveFileToDB = async (id: string, file: File | Blob) => {
  const db = await initDB();
  const tx = db.transaction(STORE_NAME, 'readwrite');
  tx.objectStore(STORE_NAME).put(file, id);
  return new Promise((resolve) => (tx.oncomplete = resolve));
};

const getFileFromDB = async (id: string): Promise<Blob | null> => {
  const db = await initDB();
  const tx = db.transaction(STORE_NAME, 'readonly');
  const request = tx.objectStore(STORE_NAME).get(id);
  return new Promise((resolve) => (request.onsuccess = () => resolve(request.result)));
};

const deleteFileFromDB = async (id: string) => {
  const db = await initDB();
  const tx = db.transaction(STORE_NAME, 'readwrite');
  tx.objectStore(STORE_NAME).delete(id);
};

const INITIAL_CATEGORIES: Category[] = [
  {
    id: '1',
    title: 'พนักงานใหม่ (New Employee)',
    description: 'เอกสารและวิดีโอพื้นฐานสำหรับการปฐมนิเทศ เพื่อสร้างความเข้าใจในวัฒนธรรมองค์กรของ AAT',
    themeColor: 'bg-gradient-to-br from-[#0B2F54] to-[#1e3a5f]',
    icon: 'user-group',
    items: [
      { id: 'v1', title: 'Corporate Identity & Core Values', type: 'video', link: 'https://www.youtube.com/watch?v=y6120QOlsfU' },
      { id: 'm1', title: 'Occupational Health & Safety Manual', type: 'pdf', link: 'https://raw.githubusercontent.com/mozilla/pdf.js/ba2edeae/web/compressed.tracemonkey-pldi-09.pdf', fileSize: '1.2 MB' }
    ]
  },
  {
    id: '2',
    title: 'หลักสูตรนักศึกษาฝึกงาน (Intern Track)',
    description: 'คู่มือและขั้นตอนมาตรฐานสำหรับการเรียนรู้ประสบการณ์จริงภายในโรงงานผลิตรถยนต์',
    themeColor: 'bg-gradient-to-br from-[#0F3D6B] to-[#1e4e8c]',
    icon: 'academic-cap',
    items: [
      { id: 'v2', title: 'Daily Operation Workflow', type: 'video', link: 'https://www.w3schools.com/html/mov_bbb.mp4' }
    ]
  }
];

const App: React.FC = () => {
  const [view, setView] = useState<'home' | 'detail' | 'login' | 'dashboard'>('home');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [activeContent, setActiveContent] = useState<ContentItem | null>(null);
  const [activeBlobUrl, setActiveBlobUrl] = useState<string | null>(null);
  const [isLoadingContent, setIsLoadingContent] = useState(false);
  const [isIframe, setIsIframe] = useState(false);
  
  const [lang, setLang] = useState<Language>(() => (localStorage.getItem('aat_lang') as Language) || 'th');
  const [theme, setTheme] = useState<'light' | 'dark'>(() => (localStorage.getItem('aat_theme') as 'light' | 'dark') || 'light');
  
  const [categories, setCategories] = useState<Category[]>(() => {
    try {
      const saved = localStorage.getItem('aat_categories');
      return saved ? JSON.parse(saved) : INITIAL_CATEGORIES;
    } catch (e) { return INITIAL_CATEGORIES; }
  });

  const [logs, setLogs] = useState<ActivityLog[]>(() => {
    try {
      const saved = localStorage.getItem('aat_logs');
      return saved ? JSON.parse(saved) : [];
    } catch (e) { return []; }
  });

  const [adminPass, setAdminPass] = useState(() => localStorage.getItem('aat_admin_code') || DEFAULT_ADMIN_PASS);
  const [ownerPass, setOwnerPass] = useState(() => localStorage.getItem('aat_owner_code') || DEFAULT_OWNER_PASS);
  const [tempAdminPass, setTempAdminPass] = useState('');
  const [tempOwnerPass, setTempOwnerPass] = useState('');

  const [auth, setAuth] = useState<AuthSession>({ role: 'guest', isAuthenticated: false });
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [globalSearch, setGlobalSearch] = useState('');
  const [dashboardSubView, setDashboardSubView] = useState<'content' | 'logs' | 'security'>('content');
  const [activeDashboardCatId, setActiveDashboardCatId] = useState<string | 'new' | null>(null);
  const [loginInput, setLoginInput] = useState('');
  const [tempFile, setTempFile] = useState<File | null>(null);
  // Fix: Adding missing state variables for adding new items to resolve compilation errors
  const [newItemLink, setNewItemLink] = useState('');
  const [isStoring, setIsStoring] = useState(false);

  const t = translations[lang] || translations['en'];

  useEffect(() => {
    // ตรวจสอบว่าแอปถูกฝังใน Google Sites หรือไม่
    setIsIframe(window.self !== window.top);
    
    try {
      localStorage.setItem('aat_categories', JSON.stringify(categories));
      localStorage.setItem('aat_lang', lang);
      localStorage.setItem('aat_theme', theme);
      localStorage.setItem('aat_admin_code', adminPass);
      localStorage.setItem('aat_owner_code', ownerPass);
      localStorage.setItem('aat_logs', JSON.stringify(logs));
      document.documentElement.classList.toggle('dark', theme === 'dark');
    } catch (e) { console.warn("Storage restricted", e); }
  }, [categories, lang, theme, adminPass, ownerPass, logs]);

  const addLog = (action: string, details: string, userOverride?: UserRole) => {
    const newLog: ActivityLog = {
      id: Date.now().toString(),
      timestamp: new Date().toLocaleString('th-TH'),
      user: userOverride || auth.role,
      action,
      details
    };
    setLogs(prev => [newLog, ...prev].slice(0, 50));
  };

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = Date.now().toString();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3000);
  };

  const handleLogin = () => {
    if (loginInput === ownerPass || loginInput === adminPass) {
      const role = loginInput === ownerPass ? 'owner' : 'admin';
      setAuth({ role, isAuthenticated: true });
      addLog('LOGIN', `Authorized as ${role}`, role);
      showToast(t.toasts.welcome, 'success');
      setView('dashboard');
    } else {
      showToast(t.toasts.invalid, 'error');
    }
    setLoginInput('');
  };

  const handleLaunchContent = async (item: ContentItem) => {
    setIsLoadingContent(true);
    try {
      if (item.link === 'local_storage') {
        const blob = await getFileFromDB(item.id);
        if (blob) {
          const url = URL.createObjectURL(blob);
          setActiveBlobUrl(url);
          setActiveContent({ ...item, link: url });
        } else { showToast("Asset missing", 'error'); }
      } else { setActiveContent(item); }
    } catch (e) { showToast("Error loading local asset", 'error'); } 
    finally { setIsLoadingContent(false); }
  };

  const closeViewer = () => {
    if (activeBlobUrl) URL.revokeObjectURL(activeBlobUrl);
    setActiveBlobUrl(null);
    setActiveContent(null);
  };

  const addItem = async (catId: string) => {
    // Fix: Using newItemLink which is now defined in state (Error: Cannot find name 'newItemLink')
    if (!tempFile && !newItemLink) { showToast("Please provide file or link", 'error'); return; }
    setIsStoring(true);
    const id = Date.now().toString();
    try {
      if (tempFile) {
        await saveFileToDB(id, tempFile);
        const item: ContentItem = { 
          id, title: tempFile.name.split('.')[0], type: 'video', link: 'local_storage',
          fileSize: (tempFile.size / 1024 / 1024).toFixed(2) + ' MB'
        };
        setCategories(prev => prev.map(c => c.id === catId ? { ...c, items: [...c.items, item] } : c));
      } else {
        // Fix: Using newItemLink which is now defined in state (Error: Cannot find name 'newItemLink')
        const item: ContentItem = { id, title: "New Asset", type: 'link', link: newItemLink };
        setCategories(prev => prev.map(c => c.id === catId ? { ...c, items: [...c.items, item] } : c));
      }
      showToast(t.toasts.itemAdded);
      // Fix: Resetting newItemLink after successful addition (Error: Cannot find name 'setNewItemLink')
      setTempFile(null); setNewItemLink('');
    } catch (e) { showToast("Storage Full", 'error'); }
    finally { setIsStoring(false); }
  };

  const activeCategory = useMemo(() => categories.find(c => c.id === selectedCategoryId), [categories, selectedCategoryId]);
  const activeManageCat = useMemo(() => categories.find(c => c.id === activeDashboardCatId), [categories, activeDashboardCatId]);
  const filteredCategories = useMemo(() => categories.filter(cat => globalSearch === '' || cat.title.toLowerCase().includes(globalSearch.toLowerCase())), [categories, globalSearch]);

  const getFileIcon = (type: ContentType, className = "w-5 h-5") => {
    switch(type) {
      case 'video': return <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;
      case 'pdf': return <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>;
      default: return <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" /></svg>;
    }
  };

  const getCategoryIcon = (name: string, className = "w-6 h-6") => {
    switch(name) {
      case 'user-group': return <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>;
      default: return <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M12 14l9-5-9-5-9 5 9 5z" /></svg>;
    }
  };

  return (
    <div className={`min-h-screen flex flex-col font-sans transition-all duration-300 ${theme === 'dark' ? 'bg-[#020617] text-slate-200' : 'bg-[#F8FAFC] text-[#0B1E33]'}`}>
      
      {/* Toast Notification */}
      <div className="fixed top-4 right-4 z-[2000] flex flex-col items-end gap-2">
        {toasts.map(toast => (
          <div key={toast.id} className="animate-slide-in flex items-center gap-3 px-4 py-3 bg-white dark:bg-slate-800 rounded-xl shadow-xl border-l-4 border-[#F47A20] min-w-[240px]">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${toast.type === 'error' ? 'bg-red-500/10 text-red-500' : 'bg-[#F47A20]/10 text-[#F47A20]'}`}>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" /></svg>
            </div>
            <p className="text-xs font-black text-slate-800 dark:text-white">{toast.message}</p>
          </div>
        ))}
      </div>

      {/* Iframe Warning for Google Sites */}
      {isIframe && (
        <div className="bg-[#F47A20] text-white text-[10px] py-1 px-4 text-center font-bold uppercase tracking-widest">
          Running in Sandbox Mode - Some features may require direct access
        </div>
      )}

      {/* Asset Viewer Modal */}
      {activeContent && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-slate-900/90 backdrop-blur-xl">
          <div className="relative w-full h-full max-w-5xl bg-[#0B1E33] rounded-[1.5rem] overflow-hidden shadow-2xl flex flex-col animate-scale-in">
            <div className="flex items-center justify-between p-4 bg-white/5 border-b border-white/5">
              <div className="flex items-center gap-4">
                <div className="p-2.5 rounded-xl bg-[#F47A20]/10 text-[#F47A20]">{getFileIcon(activeContent.type, "w-6 h-6")}</div>
                <h3 className="text-white font-black text-sm truncate">{activeContent.title}</h3>
              </div>
              <button onClick={closeViewer} className="w-10 h-10 bg-white/5 text-white rounded-xl hover:bg-red-500 transition-all flex items-center justify-center text-xl">&times;</button>
            </div>
            <div className="flex-1 bg-black flex items-center justify-center relative">
               {activeContent.type === 'video' ? <video controls autoPlay className="w-full h-full" src={activeContent.link} /> : <iframe src={activeContent.link} className="w-full h-full border-none bg-white" title={activeContent.title} />}
            </div>
          </div>
        </div>
      )}

      <nav className={`sticky top-0 z-[100] border-b transition-all duration-300 ${theme === 'dark' ? 'bg-[#020617]/80 border-white/5 backdrop-blur-xl' : 'bg-white/90 border-slate-100 backdrop-blur-xl'}`}>
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setView('home')}>
            <div className="w-10 h-10 bg-gradient-to-br from-[#0B2F54] to-[#F47A20] text-white rounded-xl flex items-center justify-center font-black">A</div>
            <h1 className="text-lg font-black uppercase hidden sm:block">AAT Digital Hub</h1>
          </div>
          <div className="flex items-center gap-4">
            <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} className="p-2 rounded-lg bg-slate-100 dark:bg-white/5">{theme === 'dark' ? '☀️' : '🌙'}</button>
            {auth.isAuthenticated ? (
              <button onClick={() => setView('dashboard')} className="text-xs font-black uppercase text-[#F47A20]">Dashboard</button>
            ) : (
              <button onClick={() => setView('login')} className="bg-[#0B2F54] text-white px-4 py-2 rounded-xl text-xs font-black uppercase">Login</button>
            )}
          </div>
        </div>
      </nav>

      <main className="flex-grow p-4 md:p-8">
        {view === 'home' && (
          <div className="max-w-7xl mx-auto space-y-8 animate-fade-in">
            <header className="py-12 px-8 rounded-[2rem] bg-[#0B2F54] text-white text-center shadow-xl">
              <h2 className="text-3xl md:text-5xl font-black mb-4">Industrial Knowledge</h2>
              <p className="text-xs md:text-sm opacity-60 font-bold uppercase tracking-widest">Mastering the AAT Production Line</p>
            </header>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCategories.map(cat => (
                <div key={cat.id} onClick={() => { setSelectedCategoryId(cat.id); setView('detail'); }} className="p-8 rounded-[2rem] bg-white dark:bg-[#0B1E33] border border-slate-100 dark:border-white/5 shadow-lg hover:-translate-y-1 transition-all cursor-pointer">
                  <div className={`w-12 h-12 rounded-xl ${cat.themeColor} text-white flex items-center justify-center mb-6`}>{getCategoryIcon(cat.icon || 'user-group')}</div>
                  <h4 className="text-xl font-black mb-2">{cat.title}</h4>
                  <p className="text-xs opacity-60 line-clamp-2">{cat.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {view === 'detail' && activeCategory && (
          <div className="max-w-5xl mx-auto space-y-8 animate-fade-in">
            <button onClick={() => setView('home')} className="text-xs font-black uppercase text-slate-400">← Back to Catalog</button>
            <header className={`${activeCategory.themeColor} p-12 rounded-[2.5rem] text-white text-center shadow-xl`}>
              <h2 className="text-3xl md:text-5xl font-black mb-4">{activeCategory.title}</h2>
              <TTSPlayer text={activeCategory.description} />
            </header>
            <div className="space-y-4">
              {activeCategory.items.map(item => (
                <div key={item.id} className="p-6 bg-white dark:bg-[#0B1E33] rounded-3xl border flex items-center justify-between group">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-slate-50 dark:bg-white/5 flex items-center justify-center text-[#F47A20]">{getFileIcon(item.type)}</div>
                    <h4 className="font-black text-sm">{item.title}</h4>
                  </div>
                  <button onClick={() => handleLaunchContent(item)} className="px-6 py-2 bg-[#0B2F54] text-white rounded-xl text-[10px] font-black uppercase hover:bg-[#F47A20] transition-all">Launch</button>
                </div>
              ))}
            </div>
          </div>
        )}

        {view === 'login' && (
          <div className="max-w-md mx-auto mt-20 p-10 bg-white dark:bg-[#0B1E33] rounded-[2.5rem] shadow-2xl text-center space-y-8">
            <h2 className="text-2xl font-black">Secure Access</h2>
            <input type="password" value={loginInput} onChange={e => setLoginInput(e.target.value)} placeholder="Personnel Passkey" className="w-full p-4 bg-slate-50 dark:bg-black/20 rounded-2xl text-center text-xl font-bold outline-none" onKeyDown={e => e.key === 'Enter' && handleLogin()} />
            <button onClick={handleLogin} className="w-full py-4 bg-[#0B2F54] text-white rounded-xl font-black uppercase">Authenticate</button>
          </div>
        )}
      </main>

      <ChatBot language={lang} />
      
      <style>{`
        @keyframes fade-in { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes slide-in { from { transform: translateX(100%); } to { transform: translateX(0); } }
        .animate-fade-in { animation: fade-in 0.5s ease-out forwards; }
        .animate-slide-in { animation: slide-in 0.3s ease-out forwards; }
      `}</style>
    </div>
  );
};

export default App;
