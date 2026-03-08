
import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Link, useLocation, Navigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Loader2, LogOut, Settings, ShieldCheck, Sun, Moon, Bell, Info } from 'lucide-react';
import { SchoolData, Notice, AdmissionApplication, Faculty } from './types';
import { INITIAL_SCHOOL_DATA, STORAGE_KEY } from './constants';
import Home from './components/Home';
import AdminDashboard from './components/AdminDashboard';
import Login from './components/Login';
import StudentView from './components/StudentView';
import OfficeProfilesPublic from './components/OfficeProfilesPublic';
import { supabase } from './supabase';
import { playSound } from './utils/sounds';

/**
 * Robust Supabase Database Helper
 * Synchronizes the complete school configuration object.
 */
const dbHelper = {
  save: async (data: SchoolData): Promise<boolean> => {
    try {
      const { error } = await supabase
        .from('school_config')
        .upsert({ id: 1, data: data }, { onConflict: 'id' });
      
      if (error) {
        console.error("Supabase Upsert Failure:", error.message);
        return false;
      }
      return true;
    } catch (e) {
      console.error("Supabase Exception during save:", e);
      return false;
    }
  },
  load: async (): Promise<SchoolData | null> => {
    try {
      const { data, error } = await supabase
        .from('school_config')
        .select('data')
        .eq('id', 1)
        .single();
      
      if (error) {
        if (error.code === 'PGRST116') { // "no rows found" is fine for initial state
          return null;
        }
        console.error("Supabase Select Failure:", error.message);
        // Return a special value or throw to indicate a real failure
        throw new Error(`Load failed: ${error.message}`);
      }
      
      if (!data || !data.data || Object.keys(data.data).length === 0) return null;
      return data.data as SchoolData;
    } catch (e) {
      console.error("Supabase Exception during load:", e);
      throw e;
    }
  }
};

const NavLink: React.FC<{ to: string; children: React.ReactNode; onClick?: () => void; className?: string; hasArrow?: boolean }> = ({ to, children, onClick, className = "", hasArrow = false }) => {
  const location = useLocation();
  const isActive = location.pathname === to;
  return (
    <Link 
      to={to} 
      onClick={onClick}
      className={`px-4 py-3 transition-all duration-300 font-black text-[11px] md:text-[12px] uppercase tracking-widest flex items-center gap-2 relative group ${
        isActive 
          ? 'text-accent' 
          : 'text-nav-text hover:text-accent'
      } ${className}`}
    >
      <span className="relative z-10">{children}</span>
      {hasArrow && <span className="text-[10px] transform translate-y-0.5 relative z-10">▼</span>}
      
      {/* Subtle Hover Background */}
      <div className={`absolute inset-0 bg-white/5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 ${isActive ? 'opacity-100 bg-white/10' : ''}`}></div>
      
      {/* Active Indicator Line */}
      <div className={`absolute bottom-0 left-4 right-4 h-0.5 bg-accent transition-all duration-300 transform origin-left ${isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-50'}`}></div>
    </Link>
  );
};

const GenericPage: React.FC<{ title: string; content: string; pdfUrl?: string }> = ({ title, content, pdfUrl }) => (
  <div className="max-w-4xl mx-auto py-12 md:py-16 px-4 animate-in fade-in duration-700">
    <h1 className="text-3xl md:text-4xl font-black text-heading mb-8 uppercase border-b-4 border-yellow-400 inline-block tracking-tighter">{title}</h1>
    <div className="bg-white/95 dark:bg-slate-900/90 backdrop-blur-2xl p-6 md:p-10 rounded-[30px] md:rounded-[40px] shadow-2xl border border-slate-200 dark:border-slate-800/50 space-y-8">
      <p className="text-slate-900 dark:text-slate-200 text-lg md:text-xl leading-relaxed whitespace-pre-wrap font-medium">{content}</p>
      {pdfUrl && (
        <div className="pt-8 border-t border-slate-200 dark:border-slate-800/50">
          <h3 className="text-lg font-black text-heading mb-4 uppercase tracking-tight">Official Resources</h3>
          <a 
            href={pdfUrl} 
            target="_blank" 
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 bg-red-600 text-white px-8 py-4 rounded-2xl font-black uppercase text-[10px] tracking-widest hover:bg-red-700 transition-all shadow-xl w-full sm:w-auto"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
            View PDF Document
          </a>
        </div>
      )}
    </div>
  </div>
);

const AdministrationPage: React.FC<{ schoolData: SchoolData }> = ({ schoolData }) => {
  const PersonnelSection = ({ title, members, colorClass }: { title: string, members?: Faculty[], colorClass: string }) => {
    if (!members || members.length === 0) return null;
    return (
      <section className="space-y-10">
        <h3 className={`text-2xl md:text-3xl font-black uppercase tracking-tighter inline-block border-b-4 pb-2 ${colorClass}`}>{title}</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {members.map(f => (
            <div key={f.id} className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl p-6 md:p-8 rounded-[30px] md:rounded-[40px] shadow-xl text-center border border-slate-200 dark:border-slate-800/50 hover:-translate-y-2 transition-transform">
              <div className="w-24 h-24 md:w-32 md:h-32 rounded-full mx-auto mb-6 border-4 border-white dark:border-slate-700 shadow-xl overflow-hidden">
                <img src={f.image || 'https://via.placeholder.com/200'} className="w-full h-full object-cover" alt={f.name} referrerPolicy="no-referrer" />
              </div>
              <h4 className="font-black text-lg md:text-xl text-heading uppercase tracking-tight leading-none">{f.name}</h4>
              <p className="text-slate-600 dark:text-slate-400 font-bold text-[9px] md:text-[10px] uppercase tracking-[0.2em] mt-3">{f.designation}</p>
            </div>
          ))}
        </div>
      </section>
    );
  };

  return (
    <div className="max-w-7xl mx-auto py-12 md:py-16 px-4 space-y-16 md:space-y-24">
      <div className="max-w-4xl">
        <h1 className="text-4xl md:text-6xl lg:text-8xl font-black text-heading mb-6 md:mb-8 uppercase tracking-tighter leading-none">Administration</h1>
        <div className="h-3 md:h-4 w-24 md:w-32 bg-yellow-400 mb-8 rounded-full"></div>
        <p className="text-slate-900 dark:text-slate-200 text-lg md:text-2xl leading-relaxed font-medium bg-white/50 dark:bg-slate-900/50 backdrop-blur-3xl p-6 md:p-10 rounded-[30px] md:rounded-[50px] border border-slate-200 dark:border-slate-800 shadow-2xl">
          {schoolData.administrationContent}
        </p>
      </div>

      <div className="space-y-16 md:space-y-24">
        {schoolData.headTeacher && (
          <section className="space-y-10">
            <h3 className="text-2xl md:text-3xl font-black uppercase tracking-tighter inline-block border-b-4 border-accent pb-2 text-accent">Head Teacher</h3>
            <div className="max-w-xl bg-heading/95 text-white p-8 md:p-12 rounded-[40px] md:rounded-[60px] shadow-2xl flex flex-col md:flex-row items-center gap-8 md:gap-10 border border-white/10 relative overflow-hidden group">
               <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-bl-full"></div>
               <div className="w-40 h-40 md:w-48 md:h-48 shrink-0 rounded-[30px] md:rounded-[40px] overflow-hidden border-4 border-white/20 shadow-2xl group-hover:scale-105 transition-transform duration-500 relative z-10">
                 <img src={schoolData.headTeacher.image || 'https://via.placeholder.com/300'} className="w-full h-full object-cover" alt={schoolData.headTeacher.name} referrerPolicy="no-referrer" />
               </div>
               <div className="relative z-10 text-center md:text-left">
                 <h4 className="text-3xl md:text-4xl font-black uppercase tracking-tighter leading-tight mb-2 text-accent">{schoolData.headTeacher.name}</h4>
                 <p className="text-accent text-xs font-black uppercase tracking-widest">{schoolData.headTeacher.designation}</p>
                 <div className="h-1 w-12 bg-accent mt-6 mx-auto md:mx-0"></div>
               </div>
            </div>
          </section>
        )}

        <PersonnelSection title="Assistant Head Teachers" members={schoolData.assistantHeadTeachers} colorClass="border-sky-500 text-sky-500" />
        <PersonnelSection title="School Committee" members={schoolData.committeeMembers} colorClass="border-purple-500 text-purple-500" />
        <PersonnelSection title="Governing Body" members={schoolData.governingBody} colorClass="border-amber-500 text-amber-500" />
      </div>

      {schoolData.administrationPdfUrl && (
        <div className="bg-slate-100 dark:bg-slate-900/50 p-8 md:p-12 rounded-[30px] md:rounded-[50px] border border-slate-200 dark:border-slate-800 text-center">
           <h4 className="text-lg md:text-xl font-black uppercase tracking-tighter text-heading mb-6">Full Administration Directory</h4>
           <a href={schoolData.administrationPdfUrl} target="_blank" rel="noreferrer" className="inline-flex items-center justify-center gap-4 bg-heading text-white px-10 py-5 rounded-3xl font-black uppercase text-xs tracking-[0.2em] hover:scale-105 transition-all shadow-2xl w-full sm:w-auto">
             Download Official PDF
           </a>
        </div>
      )}
    </div>
  );
};

const AcademicsPage: React.FC<{ schoolData: SchoolData }> = ({ schoolData }) => (
  <div className="max-w-7xl mx-auto py-12 md:py-16 px-4 space-y-16 md:space-y-24">
    <div className="max-w-4xl">
      <h1 className="text-4xl md:text-6xl lg:text-8xl font-black text-heading mb-6 md:mb-8 uppercase tracking-tighter leading-none">
        Academic <span className="text-sky-500">Center</span>
      </h1>
      <div className="h-3 md:h-4 w-24 md:w-32 bg-yellow-400 mb-8 rounded-full"></div>
      <p className="text-slate-900 dark:text-slate-200 text-lg md:text-2xl leading-relaxed font-medium bg-white/50 dark:bg-slate-900/50 backdrop-blur-3xl p-6 md:p-10 rounded-[30px] md:rounded-[50px] border border-slate-200 dark:border-slate-800 shadow-2xl">
        {schoolData.academicsContent}
      </p>
    </div>

    <div className="space-y-20 md:space-y-32">
      <section className="space-y-8 md:space-y-12">
        <div className="flex items-center gap-4 md:gap-6">
           <div className="w-16 h-16 md:w-20 md:h-20 bg-sky-500 rounded-[25px] md:rounded-[35px] flex items-center justify-center text-white text-3xl md:text-4xl shadow-2xl shrink-0">📚</div>
           <h2 className="text-3xl md:text-5xl lg:text-6xl font-black text-heading uppercase tracking-tighter">Course Syllabus</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {schoolData.syllabuses?.length > 0 ? schoolData.syllabuses.map(item => (
            <div key={item.id} className="bg-white/95 dark:bg-slate-900/95 p-6 md:p-8 rounded-[35px] md:rounded-[45px] shadow-xl border border-slate-200 dark:border-slate-800 hover:scale-105 transition-all flex flex-col justify-between group">
               <div className="mb-6">
                 <span className="text-[9px] md:text-[10px] font-black text-sky-500 uppercase block mb-3 tracking-[0.3em] bg-sky-50 dark:bg-sky-900/30 px-4 py-1 rounded-full w-fit">{item.targetClass}</span>
                 <h4 className="text-xl md:text-2xl font-black text-slate-800 dark:text-white uppercase tracking-tight leading-tight">{item.title}</h4>
               </div>
               <a href={item.url} target="_blank" rel="noreferrer" className="w-full bg-sky-500 text-white py-4 rounded-3xl text-[10px] md:text-xs font-black uppercase tracking-widest text-center shadow-lg hover:bg-sky-600 transition-colors">Download Syllabus</a>
            </div>
          )) : (
            <div className="col-span-full py-16 bg-slate-50 dark:bg-slate-900/30 rounded-[30px] md:rounded-[50px] border-2 border-dashed border-slate-200 dark:border-slate-800 text-center">
              <p className="text-secondary-text font-black uppercase tracking-widest opacity-50">No syllabuses currently available</p>
            </div>
          )}
        </div>
      </section>

      <section className="space-y-8 md:space-y-12">
        <div className="flex items-center gap-4 md:gap-6">
           <div className="w-16 h-16 md:w-20 md:h-20 bg-green-500 rounded-[25px] md:rounded-[35px] flex items-center justify-center text-white text-3xl md:text-4xl shadow-2xl shrink-0">📅</div>
           <h2 className="text-3xl md:text-5xl lg:text-6xl font-black text-heading uppercase tracking-tighter">Academic Schedules</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {schoolData.classRoutines?.length > 0 ? schoolData.classRoutines.map(item => (
            <div key={item.id} className="bg-white/95 dark:bg-slate-900/95 p-6 md:p-8 rounded-[35px] md:rounded-[45px] shadow-xl border border-slate-200 dark:border-slate-800 hover:scale-105 transition-all flex flex-col justify-between group">
               <div className="mb-6">
                 <span className="text-[9px] md:text-[10px] font-black text-green-500 uppercase block mb-3 tracking-[0.3em] bg-green-50 dark:bg-green-900/30 px-4 py-1 rounded-full w-fit">{item.targetClass}</span>
                 <h4 className="text-xl md:text-2xl font-black text-slate-800 dark:text-white uppercase tracking-tight leading-none">{item.title}</h4>
               </div>
               <a href={item.url} target="_blank" rel="noreferrer" className="w-full bg-green-500 text-white py-4 rounded-3xl text-[10px] md:text-xs font-black uppercase tracking-widest text-center shadow-lg hover:bg-green-600 transition-colors">View Routine</a>
            </div>
          )) : (
            <div className="col-span-full py-16 bg-slate-50 dark:bg-slate-900/30 rounded-[30px] md:rounded-[50px] border-2 border-dashed border-slate-200 dark:border-slate-800 text-center">
              <p className="text-secondary-text font-black uppercase tracking-widest opacity-50">No schedules uploaded yet</p>
            </div>
          )}
        </div>
      </section>

      <section className="space-y-8 md:space-y-12">
        <div className="flex items-center gap-4 md:gap-6">
           <div className="w-16 h-16 md:w-20 md:h-20 bg-purple-500 rounded-[25px] md:rounded-[35px] flex items-center justify-center text-white text-3xl md:text-4xl shadow-2xl shrink-0">👨‍🏫</div>
           <h2 className="text-3xl md:text-5xl lg:text-6xl font-black text-heading uppercase tracking-tighter">Class Leadership</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
          {schoolData.classTeachers?.length > 0 ? schoolData.classTeachers.map(item => (
            <div key={item.id} className="bg-heading/95 dark:bg-slate-800/90 backdrop-blur-xl p-6 md:p-10 rounded-[30px] md:rounded-[50px] text-white shadow-2xl border border-white/10 group flex flex-col items-center text-center">
               <div className="w-12 h-12 md:w-16 md:h-16 bg-white/20 rounded-full flex items-center justify-center text-xl md:text-2xl mb-6">🧑‍🎓</div>
               <span className="text-[10px] md:text-[11px] font-black text-sky-200 uppercase block mb-2 tracking-[0.3em]">{item.targetClass} • {item.section}</span>
               <h4 className="text-xl md:text-2xl font-black tracking-tight leading-none text-white">{item.teacherName}</h4>
               <p className="mt-6 text-[8px] md:text-[9px] font-black uppercase tracking-widest opacity-60">Assigned Faculty</p>
            </div>
          )) : (
            <div className="col-span-full py-16 bg-slate-50 dark:bg-slate-900/30 rounded-[30px] md:rounded-[50px] border-2 border-dashed border-slate-200 dark:border-slate-800 text-center">
              <p className="text-secondary-text font-black uppercase tracking-widest opacity-50">No assignments configured</p>
            </div>
          )}
        </div>
      </section>
    </div>
  </div>
);

const GalleryPage: React.FC<{ schoolData: SchoolData }> = ({ schoolData }) => {
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  const handleDownload = (url: string, filename: string) => {
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="max-w-7xl mx-auto py-12 md:py-16 px-4">
       <h1 className="text-3xl md:text-4xl font-black text-heading mb-12 uppercase border-b-4 border-yellow-400 inline-block tracking-tighter">Institutional Gallery</h1>
       <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10">
          {schoolData.gallery.map(item => (
            <div key={item.id} className="group relative overflow-hidden rounded-[30px] md:rounded-[50px] shadow-2xl aspect-square border border-slate-200 dark:border-slate-800/50 bg-white/50 dark:bg-slate-900/50">
              <img src={item.url} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt={item.caption} referrerPolicy="no-referrer" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent flex flex-col justify-end p-8 md:p-10 opacity-0 group-hover:opacity-100 transition-all duration-500">
                 <p className="text-white font-black uppercase tracking-widest text-[9px] md:text-sm mb-6">{item.caption}</p>
                 <div className="flex gap-4">
                   <button 
                    onClick={() => setPreviewImage(item.url)} 
                    className="flex-grow bg-white text-slate-900 py-3 rounded-2xl font-black text-[9px] md:text-[10px] uppercase text-center hover:bg-sky-400 hover:text-white transition-colors"
                   >
                    Preview
                   </button>
                   <button 
                    onClick={() => handleDownload(item.url, `gallery-${item.id}.jpg`)} 
                    className="flex-grow bg-accent text-white py-3 rounded-2xl font-black text-[9px] md:text-[10px] uppercase text-center hover:bg-accent/80 transition-colors"
                   >
                    Download
                   </button>
                 </div>
              </div>
            </div>
          ))}
          {schoolData.gallery.length === 0 && (
            <div className="col-span-full py-20 text-center opacity-40 uppercase font-black tracking-widest">No photos available.</div>
          )}
       </div>

       {/* Preview Modal */}
       <AnimatePresence>
         {previewImage && (
           <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[1000] bg-slate-950/95 backdrop-blur-xl flex items-center justify-center p-4 md:p-10"
            onClick={() => setPreviewImage(null)}
           >
             <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative max-w-5xl w-full h-full flex items-center justify-center"
              onClick={e => e.stopPropagation()}
             >
               <img src={previewImage} className="max-w-full max-h-full object-contain rounded-2xl md:rounded-[40px] shadow-2xl border-4 border-white/10" alt="Preview" referrerPolicy="no-referrer" />
               <button 
                onClick={() => setPreviewImage(null)}
                className="absolute top-4 right-4 w-12 h-12 bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center text-white transition-all"
               >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12" /></svg>
               </button>
             </motion.div>
           </motion.div>
         )}
       </AnimatePresence>
    </div>
  );
};

const App: React.FC = () => {
  const [schoolData, setSchoolData] = useState<SchoolData>(() => {
    const cached = localStorage.getItem(STORAGE_KEY);
    if (cached) {
      try {
        return JSON.parse(cached);
      } catch (e) {
        console.error("Failed to parse cached school data", e);
      }
    }
    return INITIAL_SCHOOL_DATA;
  });
  const [isDataLoaded, setIsDataLoaded] = useState(false);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);

  // PWA Installation Logic
  useEffect(() => {
    const handleBeforeInstallPrompt = (e: any) => {
      // Prevent the mini-infobar from appearing on mobile
      e.preventDefault();
      // Stash the event so it can be triggered later.
      setDeferredPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const installPWA = async () => {
    if (!deferredPrompt) {
      // If no prompt is available, we can't trigger it
      return false;
    }
    // Show the install prompt
    deferredPrompt.prompt();
    // Wait for the user to respond to the prompt
    const { outcome } = await deferredPrompt.userChoice;
    // We've used the prompt, and can't use it again, throw it away
    setDeferredPrompt(null);
    return outcome === 'accepted';
  };

  // Track the last non-admin/login page
  useEffect(() => {
    const handleHashChange = () => {
      const path = window.location.hash.replace('#', '') || '/';
      if (!path.startsWith('/admin') && !path.startsWith('/login')) {
        sessionStorage.setItem('lastVisitedPage', path);
      }
    };
    
    // Initial check
    handleHashChange();
    
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Initial Load from Supabase and Auth Listener
  const [loadError, setLoadError] = useState<string | null>(null);

  const initDataAndAuth = async () => {
    setLoadError(null);
    try {
      // Load school config
      const saved = await dbHelper.load();
      if (saved) {
        setSchoolData(saved);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
      }
      // Only set as loaded if we successfully communicated with DB
      setIsDataLoaded(true);
    } catch (err: any) {
      console.error("Critical: Failed to load initial data from Supabase.", err);
      setLoadError(err.message || 'Connection failed');
    }

    // Check current session
    try {
      const { data: { session } } = await supabase.auth.getSession();
      setIsAdmin(!!session);
    } catch (e) {
      console.warn("Auth session check failed", e);
    }
  };

  useEffect(() => {
    initDataAndAuth();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsAdmin(!!session);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  // Sync theme to DOM
  useEffect(() => {
    if (schoolData.themeConfig.isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [schoolData.themeConfig.isDarkMode]);

  // Sync App Icon, Manifest, and Meta Tags to DOM
  useEffect(() => {
    // 1. Update Apple Touch Icon
    if (schoolData.appIconUrl) {
      let appleIcon = document.querySelector('link[rel="apple-touch-icon"]') as HTMLLinkElement;
      if (!appleIcon) {
        appleIcon = document.createElement('link');
        appleIcon.rel = 'apple-touch-icon';
        document.head.appendChild(appleIcon);
      }
      appleIcon.href = schoolData.appIconUrl;

      // Also update favicon
      let favicon = document.querySelector('link[rel="icon"]') as HTMLLinkElement;
      if (favicon) {
        favicon.href = schoolData.appIconUrl;
      }
    }

    // 2. Update Theme Color
    let themeColor = document.querySelector('meta[name="theme-color"]') as HTMLMetaElement;
    if (themeColor) {
      themeColor.content = schoolData.themeConfig.accentColor || '#004071';
    }

    // 3. Dynamic PWA Manifest
    // We create a blob URL for the manifest to allow dynamic updates of icons and colors
    const manifest = {
      name: schoolData.schoolName || "School Portal",
      short_name: schoolData.schoolName?.split(' ').map(w => w[0]).join('') || "Portal",
      description: schoolData.aboutContent?.substring(0, 100) || "School Management Portal",
      start_url: "./",
      display: "standalone",
      background_color: schoolData.themeConfig.backgroundColor || "#0f172a",
      theme_color: schoolData.themeConfig.accentColor || "#004071",
      orientation: "portrait-primary",
      icons: schoolData.appIconUrl ? [
        {
          src: schoolData.appIconUrl,
          sizes: "192x192",
          type: "image/png",
          purpose: "any maskable"
        },
        {
          src: schoolData.appIconUrl,
          sizes: "512x512",
          type: "image/png",
          purpose: "any maskable"
        }
      ] : [
        {
          src: "/favicon.png",
          sizes: "192x192",
          type: "image/png",
          purpose: "any maskable"
        },
        {
          src: "/favicon.png",
          sizes: "512x512",
          type: "image/png",
          purpose: "any maskable"
        }
      ]
    };

    const stringManifest = JSON.stringify(manifest);
    const blob = new Blob([stringManifest], {type: 'application/json'});
    const manifestURL = URL.createObjectURL(blob);
    
    let manifestLink = document.querySelector('link[rel="manifest"]') as HTMLLinkElement;
    if (manifestLink) {
      manifestLink.href = manifestURL;
    }

    return () => {
      URL.revokeObjectURL(manifestURL);
    };
  }, [
    schoolData.appIconUrl, 
    schoolData.schoolName, 
    schoolData.themeConfig.accentColor, 
    schoolData.themeConfig.backgroundColor, 
    schoolData.aboutContent
  ]);

  const updateSchoolData = (newData: Partial<SchoolData>) => {
    setSchoolData(prev => ({ ...prev, ...newData }));
  };

  const saveData = async (data: SchoolData) => {
    const success = await dbHelper.save(data);
    if (success) {
      setSchoolData(data);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    }
    return success;
  };

  const handleLogout = async () => {
    setIsLoggingOut(true);
    playSound('logout');
    // Artificial delay for smooth animation
    await new Promise(resolve => setTimeout(resolve, 1500));
    await supabase.auth.signOut();
    setIsAdmin(false);
    setIsLoggingOut(false);
    
    // Redirect to the page the user was on before entering admin/login
    const target = sessionStorage.getItem('lastVisitedPage') || '/';
    window.location.hash = target;
  };

  const toggleTheme = () => {
    const newDarkMode = !schoolData.themeConfig.isDarkMode;
    const updatedData = {
      ...schoolData,
      themeConfig: {
        ...schoolData.themeConfig,
        isDarkMode: newDarkMode
      }
    };
    setSchoolData(updatedData);
    dbHelper.save(updatedData);
  };

  const tickerStyle = {
    backgroundColor: schoolData.tickerConfig?.backgroundColor || '#f8fafc',
    color: schoolData.tickerConfig?.textColor || '#004071',
    fontSize: schoolData.tickerConfig?.fontSize || '14px',
    fontWeight: schoolData.tickerConfig?.fontWeight || '900',
  };

  const marqueeStyle = {
    animationDuration: `${schoolData.tickerConfig?.speed || 25}s`,
  };

  const dynamicStyles = `
    :root {
      --primary-text: ${schoolData.themeConfig.primaryTextColor};
      --secondary-text: ${schoolData.themeConfig.secondaryTextColor};
      --heading-text: ${schoolData.themeConfig.headingColor};
      --nav-text: ${schoolData.themeConfig.navTextColor};
      --footer-text: ${schoolData.themeConfig.footerTextColor};
      --accent-color: ${schoolData.themeConfig.accentColor};
      --page-bg: ${schoolData.themeConfig.backgroundColor || '#f8fafc'};
      --header-size: ${schoolData.themeConfig.headerFontSize || 'clamp(1.5rem, 5vw, 3rem)'};
    }
    .text-primary-text { color: var(--primary-text) !important; }
    .text-secondary-text { color: var(--secondary-text) !important; }
    .text-heading { color: var(--heading-text) !important; }
    .text-nav-text { color: var(--nav-text) !important; }
    .text-footer-text { color: var(--footer-text) !important; }
    .text-accent { color: var(--accent-color) !important; }
    .bg-heading { background-color: var(--heading-text) !important; }
    .bg-accent { background-color: var(--accent-color) !important; }
    .border-accent { border-color: var(--accent-color) !important; }
    .bg-page { background-color: var(--page-bg) !important; }
    .header-title { font-size: var(--header-size) !important; }
    
    .dark .text-primary-text { color: #f1f5f9 !important; }
    .dark .text-secondary-text { color: #94a3b8 !important; }
    .dark .text-heading { color: #38bdf8 !important; }
    .dark .bg-page { background-color: #0f172a !important; }

    html:not(.dark) .bg-white\\/95 .text-primary-text,
    html:not(.dark) .bg-white\\/95 .text-slate-800,
    html:not(.dark) .bg-white\\/95 p,
    html:not(.dark) .bg-white\\/95 h3,
    html:not(.dark) .bg-white\\/95 h4 {
      color: #0f172a !important;
    }
  `;

  if (!isDataLoaded) {
    return (
      <div className="fixed inset-0 bg-white dark:bg-slate-950 flex flex-col items-center justify-center z-[9999] overflow-hidden">
        <div className="relative flex flex-col items-center">
          {/* Circular Logo Container */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, ease: "easeOut" }}
            className="relative w-48 h-48 md:w-64 md:h-64 flex items-center justify-center"
          >
            {/* Rotating Ring */}
            <motion.div 
              animate={{ rotate: 360 }}
              transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
              className="absolute inset-0 border-[3px] border-dashed border-slate-200 dark:border-slate-800 rounded-full"
            />
            
            {/* Outer Glow */}
            <motion.div 
              animate={{ 
                scale: [1, 1.05, 1],
                opacity: [0.3, 0.5, 0.3]
              }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              className="absolute inset-4 bg-accent/10 dark:bg-accent/5 rounded-full blur-3xl"
            />

            {/* Logo Wrapper */}
            <div className="relative w-32 h-32 md:w-44 md:h-44 bg-white dark:bg-slate-900 rounded-full shadow-[0_20px_50px_rgba(0,0,0,0.1)] flex items-center justify-center p-4 border border-slate-100 dark:border-slate-800 z-10">
              <img 
                src={schoolData.loadingLogoUrl || schoolData.logoUrl || schoolData.adminProfilePic || '/favicon.png'}
                className={`w-full h-full rounded-full ${schoolData.loadingLogoFit === 'contain' ? 'object-contain' : 'object-cover'}`}
                alt="Logo"
                referrerPolicy="no-referrer"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.src = '/favicon.png';
                }}
              />
            </div>
          </motion.div>

          {/* Loading Text */}
          <div className="mt-12 space-y-6 flex flex-col items-center w-full max-w-[280px]">
            <motion.h2 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="text-slate-900 dark:text-white font-black uppercase tracking-[0.5em] text-[10px] md:text-xs text-center"
            >
              {loadError ? `Error: ${loadError}` : 'Initializing Portal'}
            </motion.h2>
            
            {loadError && (
              <button 
                onClick={() => window.location.reload()}
                className="px-6 py-2 bg-accent text-white rounded-full font-black uppercase text-[8px] tracking-widest hover:brightness-110 transition-all shadow-lg"
              >
                Retry Connection
              </button>
            )}
            
            {/* Progress Bar */}
            <div className="w-full h-[2px] bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden relative">
              <motion.div 
                initial={{ x: "-100%" }}
                animate={{ x: "100%" }}
                transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                className="absolute top-0 left-0 h-full w-full bg-slate-300 dark:bg-slate-600"
              ></motion.div>
            </div>

            {loadError && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-4 w-full"
              >
                <div className="p-4 bg-red-50 dark:bg-red-900/10 border border-red-100 dark:border-red-900/20 rounded-2xl text-center">
                  <p className="text-[10px] font-bold text-red-500 uppercase tracking-widest leading-relaxed">
                    {loadError}
                  </p>
                </div>
                <button 
                  onClick={initDataAndAuth}
                  className="w-full py-4 bg-slate-900 dark:bg-sky-500 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl hover:scale-105 active:scale-95 transition-all"
                >
                  Retry Connection
                </button>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    );
  }

  const identityString = schoolData.eiin ? `EIIN: ${schoolData.eiin}` : '';

  return (
    <HashRouter>
      <style>{dynamicStyles}</style>
      
      <AnimatePresence>
        {isLoggingOut && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[10000] bg-slate-950/80 backdrop-blur-xl flex flex-col items-center justify-center space-y-6"
          >
            <motion.div 
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
              className="text-accent"
            >
              <Loader2 size={64} strokeWidth={3} />
            </motion.div>
            <motion.p 
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="text-white font-black uppercase tracking-[0.4em] text-sm"
            >
              Terminating Session...
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="min-h-screen flex flex-col bg-page transition-colors duration-500 overflow-x-hidden animate-in fade-in duration-1000">
        <header className="bg-heading text-white py-8 md:py-12 shadow-lg relative overflow-hidden">
          <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
          <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center gap-8 relative">
            <div className="shrink-0">
               <div className="w-28 h-28 md:w-36 md:h-36 bg-white/30 backdrop-blur-2xl rounded-full flex items-center justify-center border-4 border-white/50 shadow-2xl overflow-hidden">
                 <img 
                  src={schoolData.logoUrl} 
                  alt="School Logo" 
                  className={`w-full h-full rounded-full ${schoolData.logoFit === 'cover' ? 'object-cover' : 'object-contain p-2'}`} 
                  referrerPolicy="no-referrer"
                 />
               </div>
            </div>
            <div className="text-center md:text-left flex-grow">
               <h1 className="header-title font-black mb-3 tracking-tight uppercase leading-tight drop-shadow-lg text-white transition-all duration-500">{schoolData.schoolName}</h1>
               <p className="text-lg md:text-2xl font-bold opacity-90 mb-4 text-white uppercase tracking-tighter">{schoolData.motto}</p>
               <p className="text-sm md:text-lg font-bold opacity-80 text-white tracking-widest">{identityString}</p>
            </div>
            
            <div className="flex flex-col md:flex-row items-center gap-3">
              <button 
                onClick={toggleTheme}
                className="bg-white/20 backdrop-blur-xl border border-white/30 p-3 rounded-2xl shadow-xl hover:bg-white/40 transition-all text-xl"
                title="Toggle Theme"
              >
                {schoolData.themeConfig.isDarkMode ? '☀️' : '🌙'}
              </button>
              {isAdmin && (
                <>
                  <Link to="/admin" className="bg-accent/30 backdrop-blur-xl text-white border border-white/20 px-5 py-2.5 rounded-xl font-black text-xs uppercase shadow-xl hover:bg-accent/50 hover:scale-105 transition-all text-center">Admin Panel</Link>
                  <button onClick={handleLogout} className="bg-red-500/30 backdrop-blur-xl text-white border border-white/20 px-5 py-2.5 rounded-xl font-black text-xs uppercase shadow-xl hover:bg-red-500/50 hover:scale-105 transition-all">Logout</button>
                </>
              )}
            </div>
          </div>
        </header>

        <nav className="bg-slate-900/95 backdrop-blur-2xl sticky top-0 z-[100] border-y border-white/10 shadow-2xl">
          <div className="max-w-7xl mx-auto px-2 flex flex-wrap items-center justify-center md:justify-start gap-1">
             <NavLink to="/">Home</NavLink>
             <NavLink to="/about">About</NavLink>
             <NavLink to="/administration">Admin</NavLink>
             <NavLink to="/teachers">Faculty</NavLink>
             <NavLink to="/academics">Academics</NavLink>
             <NavLink to="/co-curricular">Programs</NavLink>
             <NavLink to="/admission">Admission</NavLink>
             <NavLink to="/gallery">Gallery</NavLink>
             <NavLink to="/office-profiles">Office</NavLink>
             {!isAdmin && <NavLink to="/login">Login</NavLink>}
             <NavLink to="/corner" className="text-white bg-heading/40 backdrop-blur-md rounded-xl ml-auto">নোটিশ বোর্ড</NavLink>
          </div>
        </nav>

        <div className="border-b border-white/10 overflow-hidden" style={tickerStyle}>
           <div className="max-w-7xl mx-auto flex items-stretch">
              <div className="bg-heading/95 backdrop-blur-xl text-red-600 px-5 py-3 font-black text-sm flex items-center shrink-0 uppercase tracking-widest">
                Latest News
              </div>
              <div className="flex-grow overflow-hidden flex items-center px-4">
                 <div className="animate-marquee whitespace-nowrap flex gap-10" style={marqueeStyle}>
                    <span className="font-bold">{schoolData.marqueeText}</span>
                    {schoolData.notices.map(n => (
                      <Link key={n.id} to="/corner" className="hover:underline font-black">{n.title}</Link>
                    ))}
                 </div>
              </div>
           </div>
        </div>

        <main className="flex-grow">
          <Routes>
            <Route path="/" element={<Home schoolData={schoolData} installPWA={installPWA} isPWAAvailable={!!deferredPrompt} />} />
            <Route path="/about" element={<GenericPage title="About School" content={schoolData.aboutContent} pdfUrl={schoolData.aboutPdfUrl} />} />
            <Route path="/administration" element={<AdministrationPage schoolData={schoolData} />} />
            <Route path="/academics" element={<AcademicsPage schoolData={schoolData} />} />
            <Route path="/office-profiles" element={<OfficeProfilesPublic schoolData={schoolData} />} />
            <Route path="/co-curricular" element={<GenericPage title="Co-Curricular" content={schoolData.coCurricularContent} pdfUrl={schoolData.coCurricularPdfUrl} />} />
            <Route path="/admission" element={
              <div className="max-w-5xl mx-auto py-12 md:py-16 px-4 space-y-12">
                <GenericPage title="Admission Policy" content={schoolData.admissionInfo} pdfUrl={schoolData.admissionPdfUrl} />
                <div className="bg-white/95 dark:bg-slate-900/90 backdrop-blur-2xl p-6 md:p-10 rounded-[30px] md:rounded-[40px] shadow-2xl border border-slate-200 dark:border-slate-800/50 text-center">
                   <h3 className="text-2xl md:text-3xl font-black text-heading mb-6 uppercase tracking-tighter">Registration Portal</h3>
                   {schoolData.isAdmissionOpen ? (
                     <>
                        <p className="text-slate-800 dark:text-slate-200 mb-8 font-bold text-lg">Online registration is currently active for new sessions.</p>
                        <a 
                          href={schoolData.admissionFormUrl || "#"} 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          className="inline-block bg-accent text-white px-12 py-5 rounded-2xl font-black text-lg hover:scale-105 transition-all shadow-xl w-full sm:w-auto"
                        >
                          {schoolData.admissionButtonText || "Apply Online Now"}
                        </a>
                     </>
                   ) : (
                     <div className="py-8 space-y-4">
                        <p className="text-red-500 font-black text-xl uppercase tracking-widest">Registrations Closed</p>
                        <p className="text-slate-500 dark:text-slate-400 font-bold italic">Please contact the administration office for updates.</p>
                     </div>
                   )}
                </div>
              </div>
            } />
            <Route path="/gallery" element={<GalleryPage schoolData={schoolData} />} />
            <Route path="/corner" element={<StudentView schoolData={schoolData} />} />
            <Route path="/teachers" element={
               <div className="max-w-7xl mx-auto py-12 md:py-16 px-4">
                 <h1 className="text-3xl md:text-4xl font-black mb-12 text-heading uppercase border-b-4 border-yellow-400 inline-block tracking-tighter">Faculty Members</h1>
                 <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 md:gap-10">
                    {schoolData.faculty.map(f => (
                      <div key={f.id} className="bg-white/95 dark:bg-slate-900/90 backdrop-blur-2xl p-6 md:p-8 rounded-[30px] md:rounded-[40px] shadow-xl text-center border border-slate-200 dark:border-slate-800/50 hover:-translate-y-2 transition-transform">
                        <img src={f.image} className="w-24 h-24 md:w-32 md:h-32 rounded-full mx-auto mb-6 object-cover border-4 border-white dark:border-slate-700 shadow-xl" referrerPolicy="no-referrer" />
                        <h3 className="font-black text-lg md:text-xl text-heading uppercase tracking-tight">{f.name}</h3>
                        <p className="text-slate-600 dark:text-slate-400 font-bold text-[9px] md:text-xs uppercase tracking-[0.2em] mt-2">{f.designation}</p>
                      </div>
                    ))}
                 </div>
               </div>
            } />
            <Route path="/login" element={isAdmin ? <Navigate to="/admin" /> : <Login setIsAdmin={setIsAdmin} schoolData={schoolData} updateSchoolData={updateSchoolData} />} />
            <Route path="/admin" element={isAdmin ? <AdminDashboard schoolData={schoolData} updateSchoolData={updateSchoolData} saveData={saveData} onLogout={handleLogout} /> : <Navigate to="/login" />} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </main>

        <footer className="bg-slate-900 text-footer-text py-16 mt-20 relative overflow-hidden">
          <div className="absolute inset-0 opacity-5 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]"></div>
          <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-16 relative z-10">
             <div className="space-y-6">
                <div className="flex items-center gap-4">
                   <img 
                    src={schoolData.logoUrl} 
                    className={`w-14 h-14 md:w-16 md:h-16 bg-white/30 backdrop-blur-xl rounded-full p-1 ${schoolData.logoFit === 'cover' ? 'object-cover' : 'object-contain'}`} 
                    alt="Logo"
                    referrerPolicy="no-referrer"
                   />
                   <h4 className="font-black text-xl md:text-2xl uppercase tracking-tighter text-white">{schoolData.schoolName}</h4>
                </div>
                <p className="opacity-70 font-medium text-sm md:text-base leading-relaxed">
                  {schoolData.footerContent || schoolData.address}
                </p>
                {schoolData.footerPdfUrl && (
                  <a 
                    href={schoolData.footerPdfUrl} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-accent font-black uppercase text-[10px] tracking-widest hover:underline"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                    Download Prospectus
                  </a>
                )}
                <div className="space-y-1 pt-4">
                  <p className="text-[10px] md:text-xs font-black uppercase tracking-widest text-accent">School Identity</p>
                  <p className="font-bold opacity-80 text-sm md:text-base">EIIN: {schoolData.eiin || 'Not Configured'}</p>
                  <p className="font-bold opacity-80 text-sm md:text-base">EMIS: {schoolData.emisCode || 'Not Configured'}</p>
                </div>
                <div className="space-y-1 pt-4">
                  <p className="text-[10px] md:text-xs font-black uppercase tracking-widest text-accent">Office Contact</p>
                  <p className="font-bold opacity-80 text-sm md:text-base">{schoolData.phone}</p>
                  <p className="font-bold opacity-80 text-sm md:text-base">{schoolData.email}</p>
                </div>
             </div>
             <div>
                <h4 className="font-black text-lg md:text-xl mb-6 md:mb-8 uppercase tracking-widest text-accent">Quick Links</h4>
                <ul className="space-y-4 font-bold opacity-80 text-sm md:text-base">
                   {schoolData.footerLinks && schoolData.footerLinks.length > 0 ? (
                     schoolData.footerLinks.map((link, idx) => (
                       <li key={idx}>
                         {link.url.startsWith('http') ? (
                           <a href={link.url} target="_blank" rel="noopener noreferrer" className="hover:text-accent transition-colors">{link.title}</a>
                         ) : (
                           <Link to={link.url} className="hover:text-accent transition-colors">{link.title}</Link>
                         )}
                       </li>
                     ))
                   ) : (
                     <>
                       <li><Link to="/" className="hover:text-accent transition-colors">Home Page</Link></li>
                       <li><Link to="/corner" className="hover:text-accent transition-colors">Notice Board</Link></li>
                       <li><Link to="/admission" className="hover:text-accent transition-colors">Apply for Admission</Link></li>
                       <li><Link to="/teachers" className="hover:text-accent transition-colors">Our Teachers</Link></li>
                     </>
                   )}
                </ul>
             </div>
             <div className="text-center md:text-right space-y-6">
                <h4 className="font-black text-lg md:text-xl mb-6 md:mb-8 uppercase tracking-widest text-accent">Copyright Info</h4>
                <p className="text-xs md:text-sm opacity-50 font-bold tracking-tighter uppercase leading-relaxed">
                  {schoolData.copyrightText || (
                    <>
                      {schoolData.schoolName}<br/>
                      All Rights Reserved &copy; {new Date().getFullYear()}
                    </>
                  )}
                </p>
                {!isAdmin && <Link to="/login" className="inline-block bg-white/10 px-6 py-2 rounded-lg text-[9px] md:text-xs font-black uppercase hover:bg-white/20">Authorized Login</Link>}
             </div>
          </div>
        </footer>
      </div>
    </HashRouter>
  );
};

export default App;
