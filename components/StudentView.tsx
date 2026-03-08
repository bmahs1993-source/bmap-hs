
import React, { useState, useEffect } from 'react';
import { SchoolData, Notice, Exam, Result, NewsEvent } from '../types';
import { CLASS_LIST, SECTION_LIST } from '../constants';

interface StudentViewProps {
  schoolData: SchoolData;
}

const SkeletonCard = () => (
  <div className="bg-slate-100 dark:bg-slate-900/50 p-6 md:p-12 rounded-[40px] md:rounded-[60px] border border-slate-200 dark:border-slate-800 animate-pulse space-y-8">
    <div className="flex justify-between items-start">
      <div className="space-y-3">
        <div className="h-6 w-20 bg-slate-200 dark:bg-slate-800 rounded-full"></div>
        <div className="h-8 w-48 bg-slate-200 dark:bg-slate-800 rounded-xl"></div>
      </div>
      <div className="h-12 w-12 bg-slate-200 dark:bg-slate-800 rounded-xl"></div>
    </div>
    <div className="h-24 bg-slate-200/50 dark:bg-slate-800/50 rounded-[35px]"></div>
    <div className="flex gap-4">
      <div className="h-12 flex-grow bg-slate-200 dark:bg-slate-800 rounded-2xl"></div>
      <div className="h-12 flex-grow bg-slate-200 dark:bg-slate-800 rounded-2xl"></div>
    </div>
  </div>
);

const SkeletonNotice = () => (
  <div className="bg-slate-100 dark:bg-slate-900/50 p-6 md:p-16 rounded-[40px] md:rounded-[70px] border border-slate-200 dark:border-slate-800 animate-pulse space-y-8">
    <div className="flex gap-4">
      <div className="h-6 w-24 bg-slate-200 dark:bg-slate-800 rounded-full"></div>
      <div className="h-6 w-32 bg-slate-200 dark:bg-slate-800 rounded-full"></div>
    </div>
    <div className="h-10 w-3/4 bg-slate-200 dark:bg-slate-800 rounded-2xl"></div>
    <div className="space-y-4">
      <div className="h-4 w-full bg-slate-200 dark:bg-slate-800 rounded-lg"></div>
      <div className="h-4 w-full bg-slate-200 dark:bg-slate-800 rounded-lg"></div>
      <div className="h-4 w-2/3 bg-slate-200 dark:bg-slate-800 rounded-lg"></div>
    </div>
    <div className="flex gap-6">
      <div className="h-14 w-40 bg-slate-200 dark:bg-slate-800 rounded-3xl"></div>
      <div className="h-14 w-40 bg-slate-200 dark:bg-slate-800 rounded-3xl"></div>
    </div>
  </div>
);

const StudentView: React.FC<StudentViewProps> = ({ schoolData }) => {
  const [selectedClass, setSelectedClass] = useState('All');
  const [selectedSection, setSelectedSection] = useState('All');
  const [searchRoll, setSearchRoll] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [selectedItem, setSelectedItem] = useState<{ title: string; date: string; content: string; attachmentUrl?: string; fileName?: string } | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 1200);
    return () => clearTimeout(timer);
  }, [selectedClass, selectedSection, searchRoll]);

  const handleDownload = (url?: string, name?: string) => {
    if (!url) return;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleOpen = (url?: string) => {
    if (!url) return;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const filteredNotices = schoolData.notices.filter(n => 
    (selectedClass === 'All' || n.targetClass === selectedClass || n.targetClass === 'All') &&
    (selectedSection === 'All' || n.targetSection === selectedSection || n.targetSection === 'All')
  );

  const filteredExams = schoolData.exams.filter(e => 
    (selectedClass === 'All' || e.targetClass === selectedClass) &&
    (selectedSection === 'All' || e.targetSection === selectedSection)
  );

  const studentResults = schoolData.results.filter(r => 
    (selectedClass === 'All' || r.targetClass === selectedClass) &&
    (selectedSection === 'All' || r.targetSection === selectedSection) &&
    (searchRoll === '' || r.studentRoll.toLowerCase().includes(searchRoll.toLowerCase()))
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-12 md:space-y-16 animate-in fade-in duration-500 overflow-x-hidden">
      {/* Digital Hub Header */}
      <div className="bg-heading/95 dark:bg-slate-900/95 backdrop-blur-3xl rounded-[40px] md:rounded-[60px] p-8 md:p-24 text-white shadow-2xl relative overflow-hidden border border-white/20 dark:border-slate-800">
        <div className="absolute top-0 right-0 p-12 opacity-5 hidden lg:block text-white">
           <svg className="w-[500px] h-[500px]" fill="currentColor" viewBox="0 0 20 20"><path d="M10.394 2.827a1 1 0 00-.788 0l-7 3a1 1 0 000 1.848l.394.169V11a1 1 0 00.553.894l4 2a1 1 0 00.894 0l4-2a1 1 0 00.553-.894V7.844l.394-.169a1 1 0 000-1.848l-7-3zM10 13.59L11.5 13.5l-4-2L6 11.5l4 2.09z" /></svg>
        </div>
        
        <div className="relative z-10 max-w-4xl text-center md:text-left space-y-4 md:space-y-8">
          <div className="space-y-2">
            <h1 className="text-5xl md:text-9xl font-black uppercase tracking-tighter text-white drop-shadow-2xl leading-[0.85]">Digital Hub <span className="inline-block animate-bounce">🏫</span></h1>
            <p className="text-accent font-black text-[10px] md:text-xl uppercase tracking-[0.2em] md:tracking-[0.3em] opacity-90 drop-shadow-lg">বাগপুর মাছুম আলী প্রামাণিক উচ্চ বিদ্যালয়</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-8 bg-black/20 dark:bg-white/5 backdrop-blur-3xl p-6 md:p-10 rounded-[30px] md:rounded-[50px] border border-white/20 shadow-2xl">
             <div className="space-y-2">
                <label className="text-[8px] md:text-[10px] font-black uppercase tracking-[0.3em] md:tracking-[0.4em] text-white px-2 opacity-70">Class Level</label>
                <select value={selectedClass} onChange={(e) => { setSelectedClass(e.target.value); setIsLoading(true); }} className="w-full bg-white/10 dark:bg-slate-900/30 backdrop-blur-2xl text-white p-4 md:p-6 rounded-2xl md:rounded-3xl font-black outline-none border border-white/20 shadow-xl focus:bg-white/20 transition-all appearance-none cursor-pointer text-sm">
                  {CLASS_LIST.map(c => <option key={c} value={c} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">{c}</option>)}
                </select>
             </div>
             <div className="space-y-2">
                <label className="text-[8px] md:text-[10px] font-black uppercase tracking-[0.3em] md:tracking-[0.4em] text-white px-2 opacity-70">Shift/Section</label>
                <select value={selectedSection} onChange={(e) => { setSelectedSection(e.target.value); setIsLoading(true); }} className="w-full bg-white/10 dark:bg-slate-900/30 backdrop-blur-2xl text-white p-4 md:p-6 rounded-2xl md:rounded-3xl font-black outline-none border border-white/20 shadow-xl focus:bg-white/20 transition-all appearance-none cursor-pointer text-sm">
                  {SECTION_LIST.map(s => <option key={s} value={s} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">{s}</option>)}
                </select>
             </div>
             <div className="space-y-2">
                <label className="text-[8px] md:text-[10px] font-black uppercase tracking-[0.3em] md:tracking-[0.4em] text-white px-2 opacity-70">ID Verification</label>
                <input 
                  type="text" 
                  placeholder="Roll/ID..." 
                  className="w-full bg-white/10 dark:bg-slate-900/30 backdrop-blur-2xl text-white p-4 md:p-6 rounded-2xl md:rounded-3xl font-black outline-none border border-white/20 shadow-xl placeholder:text-white/40 focus:bg-white/20 transition-all text-sm"
                  value={searchRoll}
                  onChange={(e) => { setSearchRoll(e.target.value); setIsLoading(true); }}
                />
             </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 md:gap-16">
        <div className="lg:col-span-8 space-y-12 md:space-y-20">
          {/* Notice Board */}
          <section id="notices" className="space-y-8">
            <h2 className="text-3xl md:text-5xl font-black text-heading px-2 md:px-6 flex items-center gap-4 md:gap-6 uppercase tracking-tighter">
              <span className="w-14 h-14 md:w-20 md:h-20 bg-amber-400 rounded-[22px] md:rounded-[35px] flex items-center justify-center text-white text-2xl md:text-4xl shadow-2xl shrink-0">📢</span>
              Notice Board
            </h2>
            <div className="space-y-6">
               {isLoading ? (
                 [...Array(2)].map((_, i) => <SkeletonNotice key={i} />)
               ) : filteredNotices.length > 0 ? filteredNotices.map(notice => (
                 <div key={notice.id} className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-3xl p-6 md:p-16 rounded-[35px] md:rounded-[70px] border border-slate-200 dark:border-slate-800 shadow-xl group transition-all hover:translate-y-[-5px]">
                    <div className="flex-grow min-w-0">
                       <div className="flex wrap items-center gap-3 md:gap-5 mb-4 md:mb-8">
                          {notice.important && <span className="px-4 md:px-6 py-1.5 bg-red-600 text-white text-[8px] md:text-[10px] font-black rounded-full uppercase tracking-widest animate-pulse shadow-lg">Urgent</span>}
                          <span className="text-[9px] md:text-[11px] font-black text-secondary-text uppercase tracking-widest opacity-60">{notice.date}</span>
                       </div>
                       <h3 className="text-xl md:text-4xl font-black text-slate-900 dark:text-white mb-4 md:mb-8 uppercase tracking-tighter leading-tight break-words">{notice.title}</h3>
                       <p className="text-slate-800 dark:text-slate-200 text-sm md:text-xl leading-relaxed mb-6 md:mb-12 font-medium italic border-l-4 md:border-l-8 border-accent pl-4 md:pl-8 line-clamp-4 break-words">{notice.content}</p>
                       <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <button 
                            onClick={() => setSelectedItem({ title: notice.title, date: notice.date, content: notice.content, attachmentUrl: notice.attachmentUrl, fileName: notice.fileName })} 
                            className="px-6 py-3.5 bg-amber-500 text-white rounded-xl md:rounded-2xl font-black text-[10px] md:text-[11px] uppercase tracking-widest hover:scale-105 transition-all shadow-lg flex items-center justify-center gap-2 w-full"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                            View
                          </button>
                          {notice.attachmentUrl && (
                            <button 
                              onClick={() => handleDownload(notice.attachmentUrl, notice.fileName || 'notice-attachment')} 
                              className="px-6 py-3.5 bg-indigo-600 text-white rounded-xl md:rounded-2xl font-black text-[10px] md:text-[11px] uppercase tracking-widest hover:scale-105 transition-all shadow-lg flex items-center justify-center gap-2 w-full"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                              Get File
                            </button>
                          )}
                       </div>
                    </div>
                 </div>
               )) : (
                 <p className="text-secondary-text text-center py-20 font-black uppercase tracking-[0.4em] bg-white/30 dark:bg-slate-800/20 backdrop-blur-2xl rounded-[40px] md:rounded-[60px] border-2 border-dashed border-white/10 opacity-60">Board is currently empty.</p>
               )}
            </div>
          </section>

          {/* News & Featured Events */}
          <section id="events" className="space-y-8">
            <h2 className="text-3xl md:text-5xl font-black text-heading px-2 md:px-6 flex items-center gap-4 md:gap-6 uppercase tracking-tighter">
              <span className="w-14 h-14 md:w-20 md:h-20 bg-emerald-500 rounded-[22px] md:rounded-[35px] flex items-center justify-center text-white text-2xl md:text-4xl shadow-2xl shrink-0">🗞️</span>
              Events
            </h2>
            <div className="space-y-6">
               {isLoading ? (
                 [...Array(2)].map((_, i) => <SkeletonNotice key={i} />)
               ) : schoolData.newsEvents.length > 0 ? schoolData.newsEvents.map(event => (
                 <div key={event.id} className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-3xl p-5 md:p-16 rounded-[35px] md:rounded-[70px] border border-slate-200 dark:border-slate-800 shadow-xl flex flex-col md:flex-row gap-6 md:gap-12 group transition-all hover:translate-y-[-5px]">
                    {event.imageUrl && (
                      <div className="w-full md:w-64 h-44 md:h-56 shrink-0 rounded-[25px] md:rounded-[40px] overflow-hidden border-2 md:border-4 border-white dark:border-slate-800 shadow-lg">
                        <img src={event.imageUrl} className="w-full h-full object-cover transition-transform group-hover:scale-110" referrerPolicy="no-referrer" />
                      </div>
                    )}
                    <div className="flex-grow min-w-0 space-y-4">
                       <div className="flex items-center gap-3">
                         <span className="text-[10px] md:text-[11px] font-black text-emerald-500 uppercase tracking-widest">{event.date}</span>
                       </div>
                       <h3 className="text-xl md:text-3xl font-black text-slate-900 dark:text-white uppercase tracking-tighter leading-tight break-words">{event.title}</h3>
                       <p className="text-slate-600 dark:text-slate-400 font-bold leading-relaxed line-clamp-3 italic text-sm md:text-base break-words">{event.content}</p>
                       <div className="pt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <button 
                            onClick={() => setSelectedItem({ title: event.title, date: event.date, content: event.content, attachmentUrl: event.attachmentUrl, fileName: event.fileName })}
                            className="px-6 py-3 bg-emerald-500 text-white rounded-xl md:rounded-2xl font-black text-[10px] md:text-[11px] uppercase tracking-widest hover:scale-105 transition-all flex items-center justify-center gap-2 shadow-md w-full"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                            View
                          </button>
                          {event.attachmentUrl && (
                            <button 
                              onClick={() => handleDownload(event.attachmentUrl, event.fileName || 'event-resource')} 
                              className="px-6 py-3 bg-indigo-600 text-white rounded-xl md:rounded-2xl font-black text-[10px] md:text-[11px] uppercase tracking-widest hover:scale-105 transition-all flex items-center justify-center gap-2 shadow-lg w-full"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                              Get File
                            </button>
                          )}
                       </div>
                    </div>
                 </div>
               )) : (
                 <p className="text-center py-10 opacity-40 font-black uppercase tracking-widest">No featured events to show.</p>
               )}
            </div>
          </section>

          {/* Results Section */}
          <section id="results" className="space-y-8">
            <h2 className="text-3xl md:text-5xl font-black text-heading px-2 md:px-6 flex items-center gap-4 md:gap-6 uppercase tracking-tighter">
              <span className="w-14 h-14 md:w-20 md:h-20 bg-accent rounded-[22px] md:rounded-[35px] flex items-center justify-center text-white text-2xl md:text-4xl shadow-2xl shrink-0">🏆</span>
              Exam Results
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-10">
               {isLoading ? (
                 [...Array(2)].map((_, i) => <SkeletonCard key={i} />)
               ) : studentResults.length > 0 ? studentResults.map(res => (
                 <div key={res.id} className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-3xl p-6 md:p-12 rounded-[35px] md:rounded-[60px] shadow-xl border border-slate-200 dark:border-slate-800 flex flex-col h-full hover:scale-105 transition-all group overflow-hidden">
                    <div className="flex-grow min-w-0">
                       <div className="flex justify-between items-start mb-6 md:mb-10">
                          <div className="space-y-2 min-w-0 flex-grow pr-3">
                            <span className="text-[9px] md:text-[11px] font-black text-accent uppercase tracking-widest bg-accent/10 px-3 md:px-5 py-1.5 md:py-2 rounded-full border border-accent/20 truncate block w-fit">{res.targetClass}</span>
                            <h3 className="text-xl md:text-3xl font-black text-slate-900 dark:text-white leading-tight uppercase tracking-tighter break-words">{res.studentName}</h3>
                          </div>
                          <div className="text-right shrink-0">
                            <span className="block text-3xl md:text-6xl font-black text-accent leading-none drop-shadow-lg">{res.gpa}</span>
                            <span className="text-[8px] md:text-[10px] font-black text-secondary-text uppercase tracking-widest opacity-60">GPA</span>
                          </div>
                       </div>
                       <div className="bg-slate-100 dark:bg-slate-950 p-5 md:p-8 rounded-[25px] md:rounded-[40px] border border-slate-200 dark:border-slate-800 mb-8 md:mb-12 shadow-inner">
                          <div className="flex justify-between items-center gap-2">
                             <span className="text-secondary-text uppercase tracking-widest text-[8px] md:text-[10px] font-black opacity-50 shrink-0">Roll ID:</span>
                             <span className="text-slate-900 dark:text-white font-black text-sm md:text-lg truncate">{res.studentRoll}</span>
                          </div>
                          <div className="flex justify-between items-center gap-2 mt-3">
                             <span className="text-secondary-text uppercase tracking-widest text-[8px] md:text-[10px] font-black opacity-50 shrink-0">Published:</span>
                             <span className="text-slate-900 dark:text-white font-black text-[10px] md:text-sm">{res.date}</span>
                          </div>
                       </div>
                    </div>
                    
                    {res.attachmentUrl ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-auto">
                        <button onClick={() => handleOpen(res.attachmentUrl)} className="py-3.5 md:py-5 bg-heading text-white rounded-xl md:rounded-[25px] font-black text-[9px] md:text-[11px] uppercase tracking-widest shadow-lg hover:bg-slate-800 transition-all w-full">
                          Preview
                        </button>
                        <button onClick={() => handleDownload(res.attachmentUrl, res.fileName)} className="py-3.5 md:py-5 bg-indigo-600 text-white rounded-xl md:rounded-[25px] font-black text-[9px] md:text-[11px] uppercase tracking-widest hover:bg-indigo-700 transition-all w-full">
                          Get Sheet
                        </button>
                      </div>
                    ) : (
                      <div className="text-center p-5 bg-slate-50 dark:bg-slate-950 rounded-xl md:rounded-[35px] border-2 border-dashed border-slate-200 dark:border-slate-800 mt-auto">
                        <p className="text-[9px] md:text-[10px] font-black text-secondary-text uppercase tracking-widest opacity-40">Sheet Unavailable</p>
                      </div>
                    )}
                 </div>
               )) : (
                 <div className="col-span-full py-20 md:py-32 text-center bg-white/40 dark:bg-slate-900/20 backdrop-blur-3xl rounded-[40px] md:rounded-[70px] border-4 border-dashed border-white/20">
                    <div className="text-5xl md:text-8xl mb-6 md:mb-8 opacity-40">📊</div>
                    <p className="text-secondary-text font-black text-lg md:text-2xl uppercase tracking-tighter opacity-70">No matching student records found.</p>
                 </div>
               )}
            </div>
          </section>
        </div>

        {/* Sidebar Content */}
        <div className="lg:col-span-4 space-y-8 md:space-y-12">
           {/* Mobile App Download */}
           {schoolData.appDownloadUrl && (
              <section className="bg-gradient-to-br from-indigo-700 to-purple-800 text-white p-7 md:p-12 rounded-[35px] md:rounded-[70px] shadow-xl border border-white/20 relative overflow-hidden group">
                 <div className="absolute -right-20 -top-20 w-64 h-64 bg-white/10 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-1000"></div>
                 <div className="relative z-10 space-y-6 md:space-y-8">
                    <div className="flex items-center gap-4 md:gap-6">
                       <div className="w-14 h-14 md:w-20 md:h-20 bg-white/20 rounded-[20px] md:rounded-[35px] flex items-center justify-center text-2xl md:text-4xl shadow-xl shrink-0">📲</div>
                       <div className="min-w-0">
                          <h3 className="text-xl md:text-3xl font-black uppercase tracking-tighter leading-tight truncate">School App</h3>
                          <p className="text-[8px] md:text-[10px] font-black uppercase tracking-widest opacity-70">Download Now</p>
                       </div>
                    </div>
                    <div className="p-5 md:p-8 bg-black/20 rounded-[25px] md:rounded-[40px] border border-white/10">
                       <div className="flex justify-between items-center mb-3">
                          <span className="text-[8px] md:text-[10px] font-black uppercase opacity-60">Version</span>
                          <span className="font-black text-xs md:text-sm">{schoolData.appVersion}</span>
                       </div>
                       <div className="flex justify-between items-center">
                          <span className="text-[8px] md:text-[10px] font-black uppercase opacity-60">Size</span>
                          <span className="font-black text-xs md:text-sm">{schoolData.appSize}</span>
                       </div>
                    </div>
                    <a 
                      href={schoolData.appDownloadUrl} 
                      target="_blank" 
                      rel="noreferrer" 
                      className="block w-full bg-white text-indigo-800 py-4 md:py-5 rounded-[20px] md:rounded-[30px] font-black text-[10px] md:text-sm uppercase tracking-widest text-center shadow-lg hover:scale-[1.02] transition-all"
                    >
                      Download APK 📥
                    </a>
                 </div>
              </section>
           )}

           <section className="bg-heading dark:bg-slate-800 text-white p-7 md:p-12 rounded-[35px] md:rounded-[70px] shadow-xl border border-white/20 space-y-8 md:space-y-12 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 md:w-48 h-32 md:h-48 bg-white/5 rounded-bl-[40px] md:rounded-bl-[70px]"></div>
              <div className="space-y-3 relative z-10">
                <h3 className="text-2xl md:text-4xl font-black uppercase tracking-tighter text-white">Routines 📝</h3>
                <p className="text-[9px] md:text-[11px] text-accent font-black leading-relaxed uppercase tracking-widest opacity-80">Portal for {selectedClass}</p>
              </div>
              
              <div className="space-y-6 md:space-y-8 relative z-10">
                 {isLoading ? (
                   [...Array(2)].map((_, i) => (
                     <div key={i} className="bg-white/10 p-6 md:p-10 rounded-[25px] md:rounded-[50px] border border-white/10 animate-pulse space-y-4">
                        <div className="flex justify-between">
                           <div className="h-6 w-32 bg-white/20 rounded-lg"></div>
                           <div className="h-6 w-16 bg-white/20 rounded-full"></div>
                        </div>
                        <div className="h-4 w-24 bg-white/20 rounded-lg"></div>
                     </div>
                   ))
                 ) : filteredExams.length > 0 ? filteredExams.map(exam => (
                   <div key={exam.id} className="bg-white/10 backdrop-blur-3xl p-5 md:p-10 rounded-[25px] md:rounded-[50px] border border-white/10 hover:bg-white/20 transition-all group shadow-lg">
                      <div className="flex justify-between items-start mb-4 md:mb-6 min-w-0">
                         <h4 className="font-black text-lg md:text-2xl uppercase leading-tight text-white tracking-tighter flex-grow pr-2 break-words">{exam.title}</h4>
                         <span className="text-[8px] md:text-[10px] font-black bg-accent px-3 py-1 rounded-full text-white uppercase tracking-widest shrink-0">{exam.date}</span>
                      </div>
                      <p className="text-[9px] md:text-xs font-black text-sky-200 mb-6 md:mb-10 uppercase tracking-widest truncate">{exam.subject || 'Full Syllabus'}</p>
                      {exam.attachmentUrl && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <button onClick={() => handleOpen(exam.attachmentUrl)} className="py-3 md:py-4 bg-white/20 text-white rounded-xl md:rounded-[20px] font-black text-[8px] md:text-[9px] uppercase tracking-widest hover:bg-white/40 transition-all w-full">View</button>
                          <button onClick={() => handleDownload(exam.attachmentUrl, exam.fileName)} className="py-3 md:py-4 bg-white text-heading rounded-xl md:rounded-[20px] font-black text-[8px] md:text-[9px] uppercase tracking-widest shadow-lg hover:translate-y-[-2px] transition-all w-full">Download</button>
                        </div>
                      )}
                   </div>
                 )) : (
                   <div className="text-center py-12 md:py-24 px-6 md:px-10 bg-white/5 rounded-[25px] md:rounded-[50px] border border-white/5 backdrop-blur-3xl">
                      <p className="text-[9px] md:text-[11px] text-white/40 font-black uppercase tracking-[0.3em] md:tracking-[0.5em]">No Pending Exams</p>
                   </div>
                 )}
              </div>
           </section>

           <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-3xl p-8 md:p-14 rounded-[35px] md:rounded-[70px] shadow-xl text-center space-y-6 md:space-y-10 border border-slate-200 dark:border-slate-800">
              <div className="w-16 h-16 md:w-28 md:h-28 bg-accent/20 rounded-[20px] md:rounded-[45px] flex items-center justify-center text-accent mx-auto border border-accent/30 shadow-lg shrink-0">
                <svg className="w-8 h-8 md:w-14 md:h-14" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.247 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>
              </div>
              <div className="space-y-3">
                <h4 className="text-xl md:text-3xl font-black text-slate-900 dark:text-white uppercase tracking-tighter leading-none">Smart Library</h4>
                <p className="text-secondary-text text-[9px] md:text-xs font-black leading-relaxed uppercase tracking-widest opacity-60">Digital Resource Portal</p>
              </div>
              <button className="w-full py-4 md:py-6 bg-heading text-white rounded-xl md:rounded-[35px] font-black text-[10px] md:text-[12px] uppercase tracking-widest shadow-lg opacity-50 cursor-not-allowed">Maintenance</button>
           </div>
        </div>
      </div>

      {/* Details Modal */}
      {selectedItem && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xl animate-in fade-in duration-300">
           <div className="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-[35px] md:rounded-[60px] p-6 md:p-16 shadow-2xl border border-slate-200 dark:border-slate-800 relative animate-in zoom-in duration-300 overflow-y-auto max-h-[90vh]">
              <button onClick={() => setSelectedItem(null)} className="absolute top-4 right-4 md:top-6 md:right-6 w-10 h-10 md:w-12 md:h-12 flex items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 hover:bg-slate-200 transition-all font-black">✕</button>
              <div className="space-y-6 md:space-y-8 mt-4 md:mt-0">
                 <div className="space-y-2">
                    <span className="text-[10px] md:text-[11px] font-black text-emerald-500 uppercase tracking-widest">{selectedItem.date}</span>
                    <h3 className="text-xl md:text-4xl font-black text-slate-900 dark:text-white uppercase tracking-tighter leading-tight break-words">{selectedItem.title}</h3>
                 </div>
                 <div className="p-5 md:p-8 bg-slate-50 dark:bg-slate-950 rounded-[25px] md:rounded-[40px] border border-slate-100 dark:border-slate-800">
                    <p className="text-sm md:text-xl font-medium text-slate-700 dark:text-slate-300 leading-relaxed italic border-l-4 border-accent pl-4 md:pl-6 break-words">{selectedItem.content}</p>
                 </div>
                 <div className="flex flex-col gap-3 md:pt-4">
                    {selectedItem.attachmentUrl && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <button onClick={() => handleOpen(selectedItem.attachmentUrl)} className="py-4 md:py-5 bg-accent text-white rounded-xl md:rounded-3xl font-black text-[10px] md:text-xs uppercase tracking-widest shadow-lg hover:scale-[1.02] transition-all w-full">View Preview</button>
                        <button onClick={() => handleDownload(selectedItem.attachmentUrl, selectedItem.fileName)} className="py-4 md:py-5 bg-indigo-600 text-white rounded-xl md:rounded-3xl font-black text-[10px] md:text-xs uppercase tracking-widest shadow-lg hover:scale-[1.02] transition-all w-full">Download</button>
                      </div>
                    )}
                    <button onClick={() => setSelectedItem(null)} className="w-full py-4 bg-slate-800 text-white rounded-xl md:rounded-3xl font-black text-[10px] md:text-xs uppercase tracking-widest opacity-50 hover:opacity-100 transition-all">Close Details</button>
                 </div>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default StudentView;
