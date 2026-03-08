
import React, { useState, useEffect } from 'react';
import { SchoolData, Notice, NewsEvent } from '../types';
import { Link } from 'react-router-dom';
import { Download, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import ModernDialog from './ModernDialog';

interface HomeProps {
  schoolData: SchoolData;
  installPWA: () => Promise<boolean>;
  isPWAAvailable: boolean;
}

const SkeletonHomeBanner = () => (
  <div className="aspect-video w-full rounded-[35px] bg-slate-200 dark:bg-slate-800 animate-pulse relative overflow-hidden">
    <div className="absolute bottom-12 left-12 space-y-4">
      <div className="h-10 w-64 bg-slate-300 dark:bg-slate-700 rounded-xl"></div>
      <div className="h-6 w-48 bg-slate-300 dark:bg-slate-700 rounded-lg"></div>
    </div>
  </div>
);

const SkeletonEvent = () => (
  <div className="flex gap-8 animate-pulse">
    <div className="w-32 h-24 bg-slate-200 dark:bg-slate-800 rounded-3xl shrink-0"></div>
    <div className="space-y-3 flex-grow pt-2">
      <div className="h-6 w-full bg-slate-200 dark:bg-slate-800 rounded-lg"></div>
      <div className="h-4 w-24 bg-slate-200 dark:bg-slate-800 rounded-lg"></div>
    </div>
  </div>
);

const Home: React.FC<HomeProps> = ({ schoolData, installPWA, isPWAAvailable }) => {
  const [currentBanner, setCurrentBanner] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedItem, setSelectedItem] = useState<{ title: string; date: string; content: string; attachmentUrl?: string; fileName?: string } | null>(null);
  const [showNotification, setShowNotification] = useState(false);
  const [dontShowAgain, setDontShowAgain] = useState(false);
  const [showInstallBtn, setShowInstallBtn] = useState(false);
  
  const headMaster = schoolData.headTeacher;
  const assistantHeadMaster = schoolData.assistantHeadTeachers?.[0];
  const headMasterMsg = schoolData.sections.find(s => s.id === 'headMasterMsg')?.body;
  const assistantHeadMasterMsg = schoolData.sections.find(s => s.id === 'assistantHeadMasterMsg')?.body;

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
      // Show notification after loading
      if (schoolData.homeNotification?.isActive) {
        const lastSeenStr = localStorage.getItem(`notif_last_seen_${schoolData.homeNotification.id}`);
        const now = Date.now();
        
        if (lastSeenStr) {
          const lastSeen = parseInt(lastSeenStr);
          const twentyFourHours = 24 * 60 * 60 * 1000;
          if (now - lastSeen > twentyFourHours) {
            setShowNotification(true);
          }
        } else {
          setShowNotification(true);
        }
      }

      // Show install button after 2s
      const installSeen = sessionStorage.getItem('install_btn_dismissed');
      if (!installSeen) {
        setShowInstallBtn(true);
        // Hide after 30s
        setTimeout(() => {
          setShowInstallBtn(false);
        }, 30000);
      }
    }, 1500);
    return () => clearTimeout(timer);
  }, [schoolData.homeNotification]);

  const handleNotificationDismiss = () => {
    setShowNotification(false);
    if (schoolData.homeNotification) {
      if (dontShowAgain) {
        localStorage.setItem(`notif_last_seen_${schoolData.homeNotification.id}`, Date.now().toString());
      } else {
        // If they just close it without checking "Don't show again", we can still show it next reload
        // Or we can use sessionStorage to hide it for this session
        sessionStorage.setItem(`notif_session_seen_${schoolData.homeNotification.id}`, 'true');
      }
    }
  };

  const handleNotificationConfirm = () => {
    handleNotificationDismiss();
    if (schoolData.homeNotification?.linkUrl) {
      window.open(schoolData.homeNotification.linkUrl, '_blank', 'noopener,noreferrer');
    }
  };

  useEffect(() => {
    if (schoolData.banners.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentBanner(prev => (prev + 1) % schoolData.banners.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [schoolData.banners.length]);

  /**
   * Optimized for Mobile/Android: Opens file in new tab for direct download or browser handling
   */
  const handleDownload = (url?: string, name?: string) => {
    if (!url) return;
    // For mobile, direct opening in a new tab is the most reliable way to trigger system downloaders
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  /**
   * Optimized for Mobile/Android: Avoids iframe injection which is often blocked
   */
  const handleOpen = (url?: string) => {
    if (!url) return;
    // Mobile browsers and Android WebViews handle PDFs/Docs better when opened directly in a new tab
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const calculatedStudentTotal = schoolData.classInfoLinks?.reduce((acc, curr) => acc + (curr.studentCount || 0), 0) || 0;
  const studentDisplay = schoolData.useCalculatedStudentCount ? calculatedStudentTotal.toString() : schoolData.stats.students;

  const statsList = [
    { icon: '👥', label: 'Students', count: studentDisplay, color: 'bg-blue-600/90' },
    { icon: '👨‍🏫', label: 'Teachers', count: schoolData.stats.teachers, color: 'bg-emerald-600/90' },
    { icon: '👤', label: 'Staffs', count: schoolData.stats.staff, color: 'bg-purple-600/90' },
    { icon: '🏢', label: 'Buildings', count: schoolData.stats.buildings, color: 'bg-orange-600/90' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-16 md:space-y-24">
      {/* Hero & Messages Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8">
           <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-2xl p-2 md:p-3 rounded-[35px] md:rounded-[45px] shadow-2xl border border-white dark:border-slate-800/50">
              <div className="aspect-video w-full relative overflow-hidden rounded-[30px] md:rounded-[35px] group shadow-2xl bg-slate-100 dark:bg-slate-800">
                 {isLoading ? (
                   <SkeletonHomeBanner />
                 ) : schoolData.banners.length > 0 ? (
                   <>
                     {schoolData.banners.map((banner, idx) => (
                       <div 
                         key={banner.id}
                         className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${idx === currentBanner ? 'opacity-100 z-10' : 'opacity-0 z-0'}`}
                       >
                         <img src={banner.imageUrl} className="w-full h-full object-cover" alt={banner.title} referrerPolicy="no-referrer" />
                         <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/95 via-black/40 to-transparent p-6 md:p-12 text-white">
                            <h3 className="text-xl md:text-5xl font-black uppercase tracking-tighter drop-shadow-2xl mb-2 leading-tight">{banner.title}</h3>
                            <p className="text-sm md:text-xl font-bold text-accent drop-shadow-xl">{banner.subtitle}</p>
                         </div>
                       </div>
                     ))}
                     <div className="absolute bottom-4 md:bottom-8 right-6 md:right-10 z-20 flex gap-2 md:gap-4">
                        {schoolData.banners.map((_, idx) => (
                          <button 
                            key={idx}
                            onClick={() => setCurrentBanner(idx)}
                            className={`w-2 h-2 md:w-3 md:h-3 rounded-full transition-all duration-500 ${idx === currentBanner ? 'bg-accent w-6 md:w-10 shadow-lg' : 'bg-white/40 hover:bg-white/80'}`}
                          />
                        ))}
                     </div>
                   </>
                 ) : (
                   <div className="w-full h-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center font-black uppercase text-slate-400">Institutional Banner</div>
                 )}
              </div>
           </div>
           <div className="mt-8 md:mt-12">
             {isLoading ? (
               <div className="space-y-4 animate-pulse px-6 md:px-10">
                 <div className="h-4 w-full bg-slate-200 dark:bg-slate-800 rounded-lg"></div>
                 <div className="h-4 w-full bg-slate-200 dark:bg-slate-800 rounded-lg"></div>
                 <div className="h-4 w-3/4 bg-slate-200 dark:bg-slate-800 rounded-lg"></div>
               </div>
             ) : (
               <p className="text-lg md:text-xl font-medium text-primary-text leading-relaxed italic border-l-4 md:border-l-8 border-accent pl-6 md:pl-10 dark:text-slate-200">
                  {schoolData.aboutContent}
               </p>
             )}
           </div>
        </div>

        <aside className="lg:col-span-4 space-y-10">
          {[
            { label: 'Head Master Message', person: headMaster, msg: headMasterMsg },
            { label: 'Assistant Head Master Message', person: assistantHeadMaster, msg: assistantHeadMasterMsg }
          ].map((box, i) => (
            <div key={i} className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-2xl border border-white dark:border-slate-800/50 rounded-[35px] md:rounded-[45px] overflow-hidden shadow-2xl group transition-all hover:shadow-accent/10">
               <div className="bg-heading text-white px-6 md:px-8 py-4 md:py-5 font-black text-[10px] md:text-xs uppercase tracking-widest flex items-center gap-3">
                  <span className="bg-white/20 p-2 rounded-xl text-base md:text-lg">✉️</span> {box.label}
               </div>
               <div className="p-6 md:p-10 space-y-6 md:space-y-8">
                  <div className="flex gap-4 md:gap-8 items-center">
                    {isLoading ? (
                      <div className="w-20 h-20 md:w-24 md:h-24 rounded-[20px] md:rounded-[30px] bg-slate-200 dark:bg-slate-800 animate-pulse"></div>
                    ) : (
                      <img src={box.person?.image || 'https://via.placeholder.com/200'} className="w-20 h-20 md:w-24 md:h-24 object-cover rounded-[20px] md:rounded-[30px] border-4 border-white dark:border-slate-800 shadow-2xl group-hover:scale-105 transition-transform" alt={box.person?.name} referrerPolicy="no-referrer" />
                    )}
                    <div className="space-y-2 flex-grow min-w-0">
                       {isLoading ? (
                         <>
                           <div className="h-6 w-3/4 bg-slate-200 dark:bg-slate-800 rounded-lg animate-pulse"></div>
                           <div className="h-3 w-1/2 bg-slate-200 dark:bg-slate-800 rounded-lg animate-pulse"></div>
                         </>
                       ) : (
                         <>
                           <h4 className="font-black text-heading text-lg md:text-xl leading-tight uppercase tracking-tighter truncate">{box.person?.name}</h4>
                           <p className="text-[9px] md:text-[10px] text-secondary-text font-black uppercase tracking-[0.2em]">{box.person?.designation}</p>
                         </>
                       )}
                    </div>
                  </div>
                  {isLoading ? (
                    <div className="space-y-2 animate-pulse">
                      <div className="h-3 w-full bg-slate-200 dark:bg-slate-800 rounded-lg"></div>
                      <div className="h-3 w-5/6 bg-slate-200 dark:bg-slate-800 rounded-lg"></div>
                    </div>
                  ) : (
                    <p className="text-sm text-secondary-text font-bold line-clamp-4 leading-relaxed italic border-l-2 border-slate-100 dark:border-slate-800 pl-4">{box.msg}</p>
                  )}
                  <Link to="/about" className="block w-full text-center bg-heading/90 backdrop-blur-xl text-white py-4 rounded-3xl text-[10px] md:text-xs font-black uppercase tracking-widest hover:scale-[1.05] transition-all shadow-xl">Read Message</Link>
               </div>
            </div>
          ))}

          {/* App Download Card */}
          {schoolData.appDownloadUrl && (
            <div className="bg-gradient-to-br from-indigo-600 to-indigo-800 text-white p-8 md:p-10 rounded-[35px] md:rounded-[45px] shadow-2xl border border-white/20 relative overflow-hidden group">
               <div className="absolute -right-10 -top-10 w-40 h-40 bg-white/10 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-1000"></div>
               <div className="relative z-10 space-y-6">
                  <div className="flex items-center gap-4">
                     <div className="w-12 h-12 md:w-16 md:h-16 bg-white/20 rounded-2xl flex items-center justify-center text-2xl md:text-3xl shadow-lg overflow-hidden">
                        {schoolData.appIconUrl ? (
                          <img 
                            src={schoolData.appIconUrl} 
                            alt="App Icon" 
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          "📱"
                        )}
                     </div>
                     <div>
                        <h4 className="font-black text-xl md:text-2xl uppercase tracking-tighter leading-none">Mobile App</h4>
                        <p className="text-[9px] md:text-[10px] font-black uppercase tracking-widest opacity-70 mt-1">Institutional Portal</p>
                     </div>
                  </div>
                  <div className="space-y-2">
                     <div className="flex justify-between text-[9px] md:text-[10px] font-black uppercase tracking-widest opacity-60">
                        <span>Platform</span>
                        <span>{isPWAAvailable ? 'Web App (PWA)' : 'Android APK'}</span>
                     </div>
                     <div className="flex justify-between text-[9px] md:text-[10px] font-black uppercase tracking-widest opacity-60">
                        <span>Version</span>
                        <span>{schoolData.appVersion}</span>
                     </div>
                  </div>
                  {isPWAAvailable ? (
                    <button 
                      onClick={installPWA}
                      className="block w-full bg-white text-indigo-700 py-4 rounded-2xl font-black text-[10px] md:text-xs uppercase tracking-widest text-center shadow-xl hover:bg-slate-100 transition-all hover:translate-y-[-2px]"
                    >
                      Install Web App 🚀
                    </button>
                  ) : (
                    <a 
                      href={schoolData.appDownloadUrl} 
                      target="_blank" 
                      rel="noreferrer" 
                      className="block w-full bg-white text-indigo-700 py-4 rounded-2xl font-black text-[10px] md:text-xs uppercase tracking-widest text-center shadow-xl hover:bg-slate-100 transition-all hover:translate-y-[-2px]"
                    >
                      Download APK 📥
                    </a>
                  )}
               </div>
            </div>
          )}
        </aside>
      </div>

      {/* Stats & Boards Section */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pt-12 border-t border-slate-200 dark:border-slate-800">
        <div className="md:col-span-3 space-y-4 md:space-y-5">
          {statsList.map((stat, i) => (
            <div key={i} className={`${stat.color} backdrop-blur-2xl text-white p-6 md:p-7 flex items-center gap-4 md:gap-6 rounded-[30px] md:rounded-[35px] shadow-2xl hover:translate-x-3 transition-all cursor-default group border border-white/20`}>
              <span className="text-3xl md:text-4xl group-hover:scale-125 transition-transform duration-500 drop-shadow-xl">{stat.icon}</span>
              <div className="font-black text-xl md:text-2xl tracking-tighter uppercase leading-none">{stat.count}<br/><span className="text-[9px] md:text-[10px] tracking-[0.3em] opacity-80 mt-1 block">{stat.label}</span></div>
            </div>
          ))}
        </div>

        <div className="md:col-span-5 bg-white/80 dark:bg-slate-900/80 backdrop-blur-2xl border border-white dark:border-slate-800/50 rounded-[40px] md:rounded-[50px] overflow-hidden shadow-2xl h-full flex flex-col">
          <div className="bg-heading text-white px-8 md:px-10 py-4 md:py-5 font-black text-[10px] md:text-xs uppercase tracking-widest flex items-center gap-3">
            <span className="bg-white/20 p-2 rounded-xl text-base md:text-lg">📅</span> Featured Events
          </div>
          <div className="p-6 md:p-10 space-y-8 md:space-y-10 flex-grow overflow-hidden">
            {isLoading ? (
              [...Array(3)].map((_, i) => <SkeletonEvent key={i} />)
            ) : schoolData.newsEvents.slice(0, 3).map(event => (
              <div key={event.id} className="flex gap-4 md:gap-8 border-b border-slate-100 dark:border-slate-800/50 pb-6 md:pb-8 last:border-0 last:pb-0 group">
                {event.imageUrl && (
                  <img src={event.imageUrl} className="w-24 h-20 md:w-32 md:h-24 object-cover rounded-[20px] md:rounded-3xl border-2 md:border-4 border-white dark:border-slate-800 shadow-xl group-hover:scale-110 transition-transform duration-500 shrink-0" alt={event.title} referrerPolicy="no-referrer" />
                )}
                <div className="space-y-2 flex-grow min-w-0">
                  <div className="flex justify-between items-start">
                    <h5 className="font-black text-heading text-sm md:text-lg leading-tight group-hover:text-accent transition-colors uppercase tracking-tight truncate w-full">{event.title}</h5>
                  </div>
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 mt-2">
                    <div className="flex items-center gap-1.5 text-red-500 text-[7px] md:text-[9px] font-black uppercase tracking-widest shrink-0">
                      <span>📅</span> {event.date}
                    </div>
                    <div className="flex gap-1.5 w-full sm:w-auto">
                      <button 
                        onClick={() => setSelectedItem({ title: event.title, date: event.date, content: event.content, attachmentUrl: event.attachmentUrl, fileName: event.fileName })}
                        className="flex-grow sm:flex-none px-2 py-1 bg-emerald-500 text-white rounded-lg font-black text-[7px] md:text-[8px] uppercase tracking-widest hover:scale-105 transition-all shadow-md"
                      >
                        View
                      </button>
                      {event.attachmentUrl && (
                        <button 
                          onClick={() => handleDownload(event.attachmentUrl, event.fileName || 'event-attachment')}
                          className="flex-grow sm:flex-none px-2 py-1 bg-indigo-600 text-white rounded-lg font-black text-[7px] md:text-[8px] uppercase tracking-widest hover:scale-105 transition-all shadow-md"
                        >
                          Get
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="p-6 md:p-10 pt-0 text-right mt-auto">
            <Link to="/corner" className="bg-heading/90 text-white px-6 md:px-8 py-3 rounded-2xl text-[9px] md:text-[10px] font-black uppercase tracking-widest hover:scale-105 transition-all shadow-2xl">Browse All</Link>
          </div>
        </div>

        <div className="md:col-span-4 space-y-6 md:space-y-8">
          <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-2xl border border-white dark:border-slate-800/50 rounded-[40px] md:rounded-[50px] overflow-hidden shadow-2xl flex flex-col">
            <div className="bg-heading text-white px-8 md:px-10 py-4 md:py-5 font-black text-[10px] md:text-xs uppercase tracking-widest flex items-center gap-3">
              <span className="bg-white/20 p-2 rounded-xl text-base md:text-lg">📢</span> Notice Board
            </div>
            <div className="p-6 md:p-10 space-y-6 md:space-y-8 flex-grow overflow-hidden">
              {isLoading ? (
                [...Array(4)].map((_, i) => (
                  <div key={i} className="space-y-2 animate-pulse">
                    <div className="h-5 w-full bg-slate-200 dark:bg-slate-800 rounded-lg"></div>
                    <div className="h-3 w-20 bg-slate-200 dark:bg-slate-800 rounded-lg"></div>
                  </div>
                ))
              ) : schoolData.notices.slice(0, 4).map(notice => (
                <div key={notice.id} className="border-b border-slate-100 dark:border-slate-800/50 pb-4 md:pb-6 last:border-0 group">
                  <div className="flex justify-between items-start mb-2 md:mb-3">
                    <h5 className="font-black text-heading text-sm md:text-base leading-tight group-hover:text-accent transition-colors uppercase tracking-tighter truncate w-full">{notice.title}</h5>
                  </div>
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-secondary-text text-[8px] md:text-[9px] font-black uppercase tracking-widest opacity-60">
                      <span className="text-red-500">📅</span> {notice.date}
                    </div>
                    <div className="flex gap-2 w-full sm:w-auto">
                       <button 
                        onClick={() => setSelectedItem({ title: notice.title, date: notice.date, content: notice.content, attachmentUrl: notice.attachmentUrl, fileName: notice.fileName })}
                        className="flex-grow sm:flex-none px-3 py-1.5 bg-amber-500 text-white rounded-xl font-black text-[8px] md:text-[9px] uppercase tracking-widest hover:scale-105 transition-all shadow-md"
                      >
                        View
                      </button>
                      {notice.attachmentUrl && (
                        <button 
                          onClick={() => handleDownload(notice.attachmentUrl, notice.fileName || 'notice-attachment')}
                          className="flex-grow sm:flex-none px-3 py-1.5 bg-indigo-600 text-white rounded-xl font-black text-[8px] md:text-[9px] uppercase tracking-widest hover:scale-105 transition-all shadow-md"
                        >
                          Get
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="p-6 md:p-10 pt-0 text-right mt-auto">
              <Link to="/corner" className="bg-heading/90 text-white px-6 md:px-8 py-3 rounded-2xl text-[9px] md:text-[10px] font-black uppercase tracking-widest inline-block shadow-2xl hover:scale-105 transition-all">Official Board</Link>
            </div>
          </div>
          
          <div className="bg-heading text-white rounded-[35px] md:rounded-[45px] overflow-hidden shadow-2xl group border border-white/10 p-1">
             <div className="h-32 md:h-40 bg-slate-900 rounded-[30px] md:rounded-[40px] relative overflow-hidden group">
                <img src="https://images.unsplash.com/photo-1518770660439-4636190af475?q=80&w=400" className="w-full h-full object-cover opacity-30 group-hover:scale-125 transition-transform duration-[2s]" referrerPolicy="no-referrer" />
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-4 md:p-6">
                   <h6 className="font-black text-white uppercase tracking-tighter text-lg md:text-xl mb-1">ICT Cell</h6>
                   <p className="text-[9px] md:text-[10px] font-black text-accent uppercase tracking-widest">Innovation & Support</p>
                </div>
             </div>
          </div>
        </div>
      </div>

      {/* Media & Location Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 md:gap-16 pt-16 border-t border-slate-200 dark:border-slate-800">
         {/* National Anthem Section */}
         <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-3xl p-6 md:p-14 rounded-[40px] md:rounded-[70px] border border-slate-200 dark:border-slate-800 shadow-2xl space-y-8 md:space-y-10">
            <div className="flex items-center gap-4 md:gap-6">
               <div className="w-16 h-16 md:w-20 md:h-20 bg-red-600 rounded-[25px] md:rounded-[35px] flex items-center justify-center text-white text-3xl md:text-4xl shadow-2xl shrink-0">🎵</div>
               <div>
                  <h3 className="text-2xl md:text-4xl font-black text-slate-900 dark:text-white uppercase tracking-tighter leading-none">National Anthem</h3>
                  <p className="text-[10px] md:text-xs font-black text-red-500 uppercase tracking-widest mt-2">Amar Shonar Bangla 🇧🇩</p>
               </div>
            </div>
            <div className="aspect-video rounded-[30px] md:rounded-[45px] overflow-hidden shadow-2xl border-2 md:border-4 border-slate-100 dark:border-slate-800">
               <iframe 
                width="100%" 
                height="100%" 
                src={`https://www.youtube.com/embed/${schoolData.nationalAnthemYoutubeId}`} 
                title="National Anthem" 
                frameBorder="0" 
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                allowFullScreen
               ></iframe>
            </div>
            <p className="text-slate-500 dark:text-slate-400 font-bold italic text-center px-4 md:px-10 text-sm md:text-base">
               "Amar shonar Bangla, ami tomay bhalobashi..."
            </p>
         </div>

         {/* Contact & Map Section */}
         <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-3xl p-6 md:p-14 rounded-[40px] md:rounded-[70px] border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col">
            <div className="flex items-center gap-4 md:gap-6 mb-8 md:mb-10">
               <div className="w-16 h-16 md:w-20 md:h-20 bg-sky-600 rounded-[25px] md:rounded-[35px] flex items-center justify-center text-white text-3xl md:text-4xl shadow-2xl shrink-0">📍</div>
               <div>
                  <h3 className="text-2xl md:text-4xl font-black text-slate-900 dark:text-white uppercase tracking-tighter leading-none">Visit Us</h3>
                  <p className="text-[10px] md:text-xs font-black text-sky-600 uppercase tracking-widest mt-2">Institutional Campus</p>
               </div>
            </div>
            <div className="bg-slate-50 dark:bg-slate-950 p-6 md:p-8 rounded-[30px] md:rounded-[40px] border border-slate-100 dark:border-slate-800 mb-8 md:mb-10 flex-grow">
               <div className="space-y-6">
                  <div className="flex gap-3 md:gap-4">
                     <span className="text-xl md:text-2xl">🏠</span>
                     <div>
                        <span className="block text-[8px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest">Campus Address</span>
                        <p className="font-black text-slate-800 dark:text-white text-base md:text-lg leading-tight mt-1 break-words">{schoolData.locationText}</p>
                     </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                     <div className="flex gap-3 md:gap-4">
                        <span className="text-xl md:text-2xl">📞</span>
                        <div>
                           <span className="block text-[8px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest">General Office</span>
                           <p className="font-black text-slate-800 dark:text-white text-sm md:text-base">{schoolData.phone}</p>
                        </div>
                     </div>
                     <div className="flex gap-3 md:gap-4">
                        <span className="text-xl md:text-2xl">✉️</span>
                        <div>
                           <span className="block text-[8px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest">Official Email</span>
                           <p className="font-black text-slate-800 dark:text-white text-sm md:text-base truncate max-w-[150px] md:max-w-none">{schoolData.email}</p>
                        </div>
                     </div>
                  </div>
               </div>
            </div>
            <div className="aspect-video rounded-[30px] md:rounded-[45px] overflow-hidden shadow-2xl border-2 md:border-4 border-slate-100 dark:border-slate-800">
               <iframe 
                src={schoolData.locationMapUrl}
                width="100%" 
                height="100%" 
                style={{ border: 0 }} 
                allowFullScreen={true} 
                loading="lazy" 
                referrerPolicy="no-referrer-when-downgrade"
               ></iframe>
            </div>
         </div>
      </div>

      {/* Details Modal */}
      {selectedItem && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xl animate-in fade-in duration-300">
           <div className="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-[40px] md:rounded-[60px] p-8 md:p-16 shadow-2xl border border-slate-200 dark:border-slate-800 relative animate-in zoom-in duration-300 overflow-y-auto max-h-[90vh]">
              <button onClick={() => setSelectedItem(null)} className="absolute top-6 right-6 w-10 h-10 md:w-12 md:h-12 flex items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 hover:bg-slate-200 transition-all font-black">✕</button>
              <div className="space-y-6 md:space-y-8">
                 <div className="space-y-2">
                    <span className="text-[10px] md:text-[11px] font-black text-emerald-500 uppercase tracking-widest">{selectedItem.date}</span>
                    <h3 className="text-2xl md:text-4xl font-black text-slate-900 dark:text-white uppercase tracking-tighter leading-tight">{selectedItem.title}</h3>
                 </div>
                 <div className="p-6 md:p-8 bg-slate-50 dark:bg-slate-950 rounded-[30px] md:rounded-[40px] border border-slate-100 dark:border-slate-800">
                    <p className="text-base md:text-xl font-medium text-slate-700 dark:text-slate-300 leading-relaxed italic border-l-4 border-accent pl-4 md:pl-6">{selectedItem.content}</p>
                 </div>
                 <div className="flex flex-col gap-4 pt-4">
                    {selectedItem.attachmentUrl && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <button onClick={() => handleOpen(selectedItem.attachmentUrl)} className="py-4 md:py-5 bg-accent text-white rounded-[20px] md:rounded-3xl font-black text-[10px] md:text-xs uppercase tracking-widest shadow-xl hover:scale-[1.02] transition-all w-full">View Preview</button>
                        <button onClick={() => handleDownload(selectedItem.attachmentUrl, selectedItem.fileName)} className="py-4 md:py-5 bg-indigo-600 text-white rounded-[20px] md:rounded-3xl font-black text-[10px] md:text-xs uppercase tracking-widest shadow-xl hover:scale-[1.02] transition-all w-full">Download</button>
                      </div>
                    )}
                    <button onClick={() => setSelectedItem(null)} className="w-full py-4 bg-slate-800 text-white rounded-[20px] md:rounded-3xl font-black text-[10px] md:text-xs uppercase tracking-widest opacity-50 hover:opacity-100 transition-all">Close</button>
                 </div>
              </div>
           </div>
        </div>
      )}

      {/* Modern Notification Popup */}
      <ModernDialog 
        isOpen={showNotification}
        onClose={handleNotificationDismiss}
        onConfirm={handleNotificationConfirm}
        title={schoolData.homeNotification?.title || 'Notification'}
        message={schoolData.homeNotification?.message || ''}
        confirmText={schoolData.homeNotification?.buttonText || 'OK'}
        cancelText={schoolData.homeNotification?.laterButtonText || 'Later'}
        imageUrl={schoolData.homeNotification?.imageUrl}
        showCheckbox={true}
        onCheckboxChange={setDontShowAgain}
        type="info"
      />

      {/* Floating Install Button / Card */}
      <AnimatePresence>
        {showInstallBtn && (
          <motion.div 
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.9 }}
            className="fixed bottom-6 right-6 md:bottom-12 md:right-12 z-[500] flex flex-col items-end gap-3"
          >
            <div className="bg-white dark:bg-slate-900 p-4 md:p-6 rounded-[30px] md:rounded-[40px] shadow-[0_20px_50px_rgba(0,0,0,0.2)] border border-slate-100 dark:border-slate-800 flex items-center gap-4 md:gap-6 relative group overflow-hidden">
              <button 
                onClick={() => {
                  setShowInstallBtn(false);
                  sessionStorage.setItem('install_btn_dismissed', 'true');
                }}
                className="absolute top-2 right-2 w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 hover:text-red-500 transition-all z-10"
              >
                <X size={12} />
              </button>

              <div className="w-12 h-12 md:w-16 md:h-16 rounded-2xl md:rounded-3xl overflow-hidden shadow-lg shrink-0 bg-slate-100 dark:bg-slate-800 border-2 border-white dark:border-slate-700">
                <img 
                  src={schoolData.appIconUrl || 'https://via.placeholder.com/150'} 
                  className="w-full h-full object-cover" 
                  alt="App Icon"
                  referrerPolicy="no-referrer"
                />
              </div>

              <div className="flex flex-col gap-2">
                <div className="space-y-0.5">
                  <h4 className="text-[10px] md:text-xs font-black text-slate-900 dark:text-white uppercase tracking-tighter">Official App</h4>
                  <p className="text-[8px] md:text-[9px] font-bold text-slate-400 uppercase tracking-widest">Install for better experience</p>
                </div>
                
                {isPWAAvailable ? (
                  <button 
                    onClick={installPWA}
                    className="flex items-center justify-center gap-2 px-4 py-2 bg-accent text-white rounded-xl font-black text-[9px] uppercase tracking-widest shadow-lg hover:scale-105 active:scale-95 transition-all"
                  >
                    <Download size={12} />
                    <span>Install Now</span>
                  </button>
                ) : schoolData.appDownloadUrl ? (
                  <a 
                    href={schoolData.appDownloadUrl} 
                    target="_blank" 
                    rel="noreferrer"
                    className="flex items-center justify-center gap-2 px-4 py-2 bg-accent text-white rounded-xl font-black text-[9px] uppercase tracking-widest shadow-lg hover:scale-105 active:scale-95 transition-all"
                  >
                    <Download size={12} />
                    <span>Download APK</span>
                  </a>
                ) : null}
              </div>
              
              {/* Decorative background element */}
              <div className="absolute -bottom-4 -right-4 w-16 h-16 bg-accent/5 rounded-full blur-2xl"></div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Home;
