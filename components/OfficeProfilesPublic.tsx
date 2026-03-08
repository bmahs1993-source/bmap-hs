
import React, { useState } from 'react';
import { Fingerprint, Loader2 } from 'lucide-react';
import { SchoolData, Folder } from '../types';

interface OfficeProfilesPublicProps {
  schoolData: SchoolData;
}

const OfficeProfilesPublic: React.FC<OfficeProfilesPublicProps> = ({ schoolData }) => {
  const [isAuthorized, setIsAuthorized] = useState(() => {
    return sessionStorage.getItem('office_auth') === 'true';
  });
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [activeOfficeFolderId, setActiveOfficeFolderId] = useState<string>('all');

  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    if (username === schoolData.officeAccessUser && password === schoolData.officeAccessPass) {
      setIsAuthorized(true);
      sessionStorage.setItem('office_auth', 'true');
    } else {
      setError('Invalid Access Credentials');
    }
  };

  const handleBiometricAuth = async () => {
    if (!schoolData.officeBiometricCredential) return;

    try {
      setIsLoading(true);
      const credentialInfo = JSON.parse(schoolData.officeBiometricCredential);
      
      const challenge = new Uint8Array(32);
      window.crypto.getRandomValues(challenge);

      const getCredentialOptions: CredentialRequestOptions = {
        publicKey: {
          challenge,
          allowCredentials: [{
            id: new Uint8Array(atob(credentialInfo.rawId).split("").map(c => c.charCodeAt(0))),
            type: 'public-key',
          }],
          userVerification: 'required',
          timeout: 60000,
        },
      };

      const assertion = await navigator.credentials.get(getCredentialOptions);
      
      if (assertion) {
        setIsAuthorized(true);
        sessionStorage.setItem('office_auth', 'true');
      }
    } catch (err: any) {
      console.error('Office biometric error:', err);
      if (err.name !== 'NotAllowedError') {
        setError('Biometric Authentication Failed');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const categories = [
    { id: 'drive', label: 'Cloud Drive', color: 'bg-blue-600', icon: '☁️' },
    { id: 'sheet', label: 'Google Sheet', color: 'bg-emerald-600', icon: '📊' },
    { id: 'form', label: 'Google Form', color: 'bg-purple-600', icon: '📝' },
    { id: 'image', label: 'Image Resource', color: 'bg-indigo-500', icon: '🖼️' },
    { id: 'govt_portal', label: 'Govt. Portal', color: 'bg-red-500', icon: '🏛️' },
    { id: 'other', label: 'Other Resource', color: 'bg-slate-700', icon: '🔗' },
  ];

  const AttendanceCard = () => (
    <div className="max-w-md w-full mt-8 animate-in slide-in-from-bottom duration-700">
      <div className="bg-gradient-to-br from-accent to-emerald-600 p-8 md:p-10 rounded-[40px] md:rounded-[50px] shadow-2xl text-white border border-white/20 relative overflow-hidden group">
         <div className="absolute -right-10 -top-10 w-40 h-40 bg-white/10 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-1000"></div>
         <div className="relative z-10 flex flex-col items-center text-center space-y-6">
            <div className="w-16 h-16 md:w-20 md:h-20 bg-white/20 rounded-3xl flex items-center justify-center text-3xl md:text-4xl shadow-xl">📅</div>
            <div>
               <h3 className="text-xl md:text-2xl font-black uppercase tracking-tighter leading-none">Teacher Attendance</h3>
               <p className="text-[9px] md:text-[10px] font-black uppercase tracking-widest opacity-80 mt-2">Public Portal Access</p>
            </div>
            <a 
              href={schoolData.attendanceUrl || '#'} 
              target="_blank" 
              rel="noreferrer" 
              className="w-full py-4 bg-white text-emerald-700 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl hover:bg-slate-100 hover:scale-105 transition-all"
            >
              Go to Attendance Site ↗
            </a>
         </div>
      </div>
    </div>
  );

  if (!isAuthorized) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 py-12">
        <div className="max-w-md w-full bg-white dark:bg-slate-900 p-8 md:p-12 rounded-[50px] md:rounded-[60px] shadow-2xl border border-slate-200 dark:border-slate-800 animate-in fade-in zoom-in duration-500">
           <div className="text-center mb-8 md:mb-10">
              <div className="w-16 h-16 md:w-20 md:h-20 bg-red-100 rounded-3xl flex items-center justify-center text-3xl md:text-4xl mx-auto mb-6">🔒</div>
              <h2 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white uppercase tracking-tighter">Protected Area</h2>
              <p className="text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest mt-2">Enter Office Credentials to View Profiles</p>
           </div>
           
           <form onSubmit={handleAuth} className="space-y-5 md:space-y-6">
              <div className="space-y-2">
                 <label className="text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest px-2">Username</label>
                 <input 
                  type="text" 
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl border-2 border-transparent focus:border-accent outline-none font-bold shadow-inner text-sm"
                  placeholder="Office User"
                  required
                 />
              </div>
              <div className="space-y-2">
                 <label className="text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest px-2">Password</label>
                 <div className="relative group">
                    <input 
                    type={showPassword ? "text" : "password"} 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full p-4 pr-12 bg-slate-50 dark:bg-slate-950 rounded-2xl border-2 border-transparent focus:border-accent outline-none font-bold shadow-inner text-sm"
                    placeholder="••••••••"
                    required
                    />
                    <button 
                      type="button" 
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-accent transition-colors p-1"
                    >
                      {showPassword ? (
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                      ) : (
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.542-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.888 9.888L3 3m18 18l-6.876-6.876" /></svg>
                      )}
                    </button>
                 </div>
              </div>
              
              {error && <p className="text-red-500 text-[10px] font-black text-center animate-shake uppercase">{error}</p>}
              
              <button 
                type="submit" 
                disabled={isLoading}
                className="w-full py-4 md:py-5 bg-heading text-white rounded-3xl font-black uppercase text-xs tracking-widest shadow-xl hover:-translate-y-1 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isLoading ? <Loader2 size={18} className="animate-spin" /> : 'Verify Identity'}
              </button>

              <div className="relative py-2">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-slate-100 dark:border-slate-800"></div>
                </div>
                <div className="relative flex justify-center text-[8px] font-black uppercase tracking-[0.3em] text-slate-400 bg-white dark:bg-slate-900 px-4">
                  Quick Access
                </div>
              </div>

              <button 
                type="button" 
                onClick={handleBiometricAuth}
                disabled={isLoading}
                className={`w-full py-4 md:py-5 rounded-3xl font-black uppercase text-xs tracking-widest shadow-xl hover:-translate-y-1 transition-all flex items-center justify-center gap-2 ${schoolData.officeBiometricCredential ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white border-2 border-slate-100 dark:border-slate-800' : 'bg-slate-50 dark:bg-slate-800/20 text-slate-400 border-2 border-dashed border-slate-200 dark:border-slate-800/50 opacity-60'}`}
              >
                <Fingerprint size={18} className={schoolData.officeBiometricCredential ? 'text-emerald-500' : 'text-slate-400'} />
                {schoolData.officeBiometricCredential ? 'Biometric Login' : 'Setup Required'}
              </button>
           </form>
           
           <p className="mt-8 md:mt-10 text-[8px] md:text-[9px] font-bold text-slate-400 text-center uppercase tracking-widest leading-relaxed">
             Access is limited to authorized school personnel only.
           </p>
        </div>

        {/* Public Attendance Section below Login */}
        {schoolData.isAttendancePublic && schoolData.attendanceUrl && <AttendanceCard />}
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto py-12 md:py-16 px-4 space-y-12 md:space-y-16 animate-in fade-in duration-500 overflow-x-hidden">
       <div className="text-center space-y-3 md:space-y-4">
          <h1 className="text-4xl md:text-8xl font-black text-heading uppercase tracking-tighter">Office Profiles</h1>
          <p className="text-accent font-black text-sm md:text-lg uppercase tracking-widest">Governance & Digital Portals</p>
       </div>

       {/* Authorised User still sees the Attendance Card if set */}
       {schoolData.attendanceUrl && (
          <div className="flex justify-center mb-12">
             <div className="max-w-xl w-full p-6 md:p-8 bg-accent/10 border-2 border-accent/30 rounded-[35px] md:rounded-[45px] flex flex-col sm:flex-row items-center justify-between gap-6">
                <div className="flex items-center gap-4">
                   <div className="w-12 h-12 bg-accent text-white rounded-2xl flex items-center justify-center text-2xl shadow-lg shrink-0">📅</div>
                   <div>
                      <h4 className="font-black text-lg uppercase tracking-tighter">Attendance Portal</h4>
                      <p className="text-[9px] font-black uppercase opacity-60 tracking-widest">Master System</p>
                   </div>
                </div>
                <a href={schoolData.attendanceUrl} target="_blank" rel="noreferrer" className="shrink-0 px-8 py-3 bg-accent text-white rounded-xl font-black text-[10px] uppercase shadow-lg hover:brightness-110 transition-all">Launch Attendance ↗</a>
             </div>
          </div>
       )}

       <div className="flex flex-wrap gap-3 justify-center">
          <button onClick={() => setActiveOfficeFolderId('all')} className={`px-5 py-2.5 rounded-xl md:rounded-2xl font-black text-[9px] md:text-[10px] uppercase tracking-widest transition-all ${activeOfficeFolderId === 'all' ? 'bg-heading text-white shadow-lg' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}>All Profiles</button>
          {(schoolData.officeFolders || []).map(f => (
            <button key={f.id} onClick={() => setActiveOfficeFolderId(f.id)} className={`px-5 py-2.5 rounded-xl md:rounded-2xl font-black text-[9px] md:text-[10px] uppercase tracking-widest transition-all ${activeOfficeFolderId === f.id ? 'bg-accent text-white shadow-lg' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}>{f.name}</button>
          ))}
       </div>

       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-10">
          {schoolData.officeProfiles
            .filter(item => activeOfficeFolderId === 'all' ? true : item.folderId === activeOfficeFolderId)
            .map(item => {
              const cat = categories.find(c => c.id === item.type);
              return (
                <div key={item.id} className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-3xl p-6 md:p-12 rounded-[35px] md:rounded-[60px] shadow-xl border border-slate-200 dark:border-slate-800 flex flex-col hover:-translate-y-2 transition-all group overflow-hidden">
                   <div className="flex-grow space-y-6 min-w-0">
                      <div className="flex justify-between items-start">
                          <div className={`w-14 h-14 md:w-16 md:h-16 ${cat?.color || 'bg-slate-500'} text-white rounded-2xl md:rounded-3xl flex items-center justify-center text-2xl md:text-3xl shadow-lg shrink-0`}>
                          {cat?.icon || '📂'}
                          </div>
                          {item.type === 'image' && item.url && (
                            <div className="w-16 h-16 md:w-24 md:h-24 rounded-xl md:rounded-2xl overflow-hidden border border-slate-100 shadow-md -mt-2 -mr-2 group-hover:scale-110 transition-transform">
                               <img src={item.url} className="w-full h-full object-cover" alt="Thumb" referrerPolicy="no-referrer" />
                            </div>
                          )}
                      </div>
                      <div className="min-w-0">
                         <h3 className="text-xl md:text-3xl font-black text-slate-900 dark:text-white uppercase tracking-tighter leading-tight mb-2 break-words">{item.title}</h3>
                         <span className="text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest">{cat?.label}</span>
                      </div>
                      <p className="text-slate-600 dark:text-slate-400 font-bold italic leading-relaxed line-clamp-4 break-words text-sm md:text-base">"{item.description}"</p>
                   </div>
                   <div className="mt-8 md:mt-10 min-w-0">
                      <div className="mb-4 overflow-hidden">
                         <p className="text-[8px] font-black text-slate-300 uppercase truncate mb-1">Direct URI</p>
                         <p className="text-[10px] font-bold text-slate-400 break-all leading-tight opacity-50">{item.url}</p>
                      </div>
                      <button 
                        onClick={() => item.url && window.open(item.url, '_blank')}
                        className={`w-full py-4 md:py-5 ${cat?.color || 'bg-slate-900'} text-white rounded-[20px] md:rounded-[25px] font-black uppercase text-[10px] tracking-widest shadow-lg hover:brightness-110 transition-all flex items-center justify-center gap-2`}
                      >
                        {item.type === 'image' ? 'View Full Image' : 'Launch Portal'} ↗
                      </button>
                   </div>
                </div>
              );
            })}

          {schoolData.officeProfiles.length === 0 && (
            <div className="col-span-full py-20 md:py-32 text-center bg-slate-100 dark:bg-slate-900/30 rounded-[40px] md:rounded-[70px] border-4 border-dashed border-slate-200 dark:border-slate-800">
               <p className="text-slate-400 font-black text-lg md:text-xl uppercase tracking-widest opacity-50">No profiles currently listed</p>
            </div>
          )}
       </div>
       
       <div className="flex justify-center pt-8">
          <button 
            onClick={() => { sessionStorage.removeItem('office_auth'); setIsAuthorized(false); }}
            className="px-8 py-3.5 bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 rounded-2xl font-black uppercase text-[9px] md:text-[10px] tracking-widest hover:bg-red-500 hover:text-white transition-all"
          >
            Secure Logout
          </button>
       </div>

       {/* Floating Teacher Portal Links */}
       <div className="fixed bottom-8 right-8 z-[100] flex flex-col gap-4 items-end">
          {(schoolData.teacherPortalLinks || []).filter(l => l.isActive).map(link => (
            <a 
              key={link.id} 
              href={link.url} 
              target="_blank" 
              rel="noreferrer"
              className="group flex items-center gap-3 bg-white dark:bg-slate-900 p-2 pr-6 rounded-full shadow-2xl border border-slate-200 dark:border-slate-800 hover:scale-110 transition-all animate-in slide-in-from-right duration-500"
            >
              <div className="w-10 h-10 bg-sky-500 text-white rounded-full flex items-center justify-center text-lg shadow-lg">🔗</div>
              <span className="font-black text-[10px] uppercase tracking-widest text-slate-700 dark:text-slate-200">{link.name}</span>
            </a>
          ))}
       </div>
    </div>
  );
};

export default OfficeProfilesPublic;
