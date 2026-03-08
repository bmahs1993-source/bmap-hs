
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Loader2, 
  Save, 
  CheckCircle2, 
  Plus, 
  Trash2, 
  Upload, 
  AlertCircle, 
  FileText, 
  Users, 
  GraduationCap, 
  Image as ImageIcon, 
  Briefcase, 
  Bell, 
  Settings, 
  LogOut,
  ChevronRight,
  Search,
  FolderPlus,
  Edit3,
  Eye,
  ExternalLink,
  ChevronDown,
  MoreVertical,
  Lock,
  Unlock,
  ShieldAlert,
  Cloud,
  Database
} from 'lucide-react';
import { SchoolData, Notice, Faculty, Banner, GalleryItem, SectionContent, Exam, Result, AdmissionApplication, NewsEvent, TickerConfig, AcademicFile, ClassTeacherAssignment, ThemeConfig, SchoolStats, ClassInfoLink, DriveFolder, OfficeProfileItem, Folder, NotificationPopup, TeacherPortalLink } from '../types';
import { CLASS_LIST, SECTION_LIST } from '../constants';
import { uploadFile } from '../supabase';
import ModernDialog from './ModernDialog';
import { playSound } from '../utils/sounds';

interface AdminDashboardProps {
  schoolData: SchoolData;
  updateSchoolData: (newData: Partial<SchoolData>) => void;
  saveData: (data: SchoolData) => Promise<boolean>;
  onLogout: () => void;
}

// --- HELPER: FILE TYPE ICON ---
const optimizeDriveLink = (url: string) => {
  if (url.includes('drive.google.com') && url.includes('/view')) {
    const id = url.split('/d/')[1]?.split('/')[0];
    if (id) return `https://drive.google.com/uc?export=view&id=${id}`;
  }
  return url;
};

const FileTypeIcon = ({ url, type }: { url?: string; type?: string }) => {
  if (type === 'sheet') return <span title="Google Sheet" className="text-green-600">📊</span>;
  if (type === 'form') return <span title="Google Form" className="text-purple-600">📝</span>;
  if (type === 'drive') return <span title="Google Drive" className="text-blue-500">☁️</span>;
  if (type === 'image') return <span title="Image File" className="text-emerald-500">🖼️</span>;
  if (type === 'govt_portal') return <span title="Government Portal" className="text-red-500">🏛️</span>;
  
  if (!url) return <span className="text-slate-400">🔗</span>;
  const ext = url.split('.').pop()?.split('?')[0]?.toLowerCase();
  if (['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'].includes(ext || '')) return <span title="Image" className="text-emerald-500">🖼️</span>;
  if (ext === 'pdf') return <span title="PDF Document" className="text-red-500">📄</span>;
  if (['doc', 'docx', 'txt', 'rtf'].includes(ext || '')) return <span title="Document" className="text-blue-500">📝</span>;
  return <span title="Link" className="text-slate-500">🔗</span>;
};

const LinkPreview = ({ url }: { url?: string }) => {
  if (!url) return null;
  
  const ext = url.split('.').pop()?.split('?')[0]?.toLowerCase();
  const isImage = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'].includes(ext || '') || url.startsWith('data:image');
  const isPdf = ext === 'pdf';
  const isVideo = ['mp4', 'webm', 'ogg'].includes(ext || '');

  return (
    <div className="mt-4 p-4 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
      <div className="flex items-center gap-2 mb-3">
        <Eye size={12} className="text-slate-400" />
        <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Live Preview</span>
      </div>
      
      <div className="relative rounded-xl overflow-hidden bg-white dark:bg-slate-950 border border-slate-100 dark:border-slate-800 min-h-[100px] flex items-center justify-center">
        {isImage ? (
          <img src={url} alt="Preview" className="max-w-full max-h-[300px] object-contain" referrerPolicy="no-referrer" />
        ) : isPdf ? (
          <iframe src={url} className="w-full h-[400px] border-none" title="PDF Preview" />
        ) : isVideo ? (
          <video src={url} controls className="max-w-full max-h-[300px]" />
        ) : (
          <div className="p-8 text-center space-y-3">
            <div className="text-4xl">🔗</div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">External Link Resource</p>
            <a href={url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-sky-500 font-black text-[10px] uppercase hover:underline">
              Open in New Tab <ExternalLink size={10} />
            </a>
          </div>
        )}
      </div>
    </div>
  );
};

// --- SHARED HELPER COMPONENTS ---

const SectionTitle: React.FC<{ children: React.ReactNode; icon: string }> = ({ children, icon }) => (
  <div className="flex items-center gap-4 mb-6 md:mb-8">
    <div className="w-10 h-10 md:w-14 md:h-14 bg-white dark:bg-slate-800 rounded-2xl flex items-center justify-center text-xl md:text-3xl shadow-[0_5px_0_0_rgba(0,0,0,0.05)] dark:shadow-[0_5px_0_0_rgba(0,0,0,0.3)] border border-slate-100 dark:border-slate-700 shrink-0 transform hover:rotate-6 transition-all cursor-default">
      <span className="drop-shadow-lg">{icon}</span>
    </div>
    <h4 className="text-2xl md:text-4xl font-black uppercase tracking-tighter text-slate-900 dark:text-white truncate drop-shadow-sm">{children}</h4>
  </div>
);

const MockupResourcePicker: React.FC<{
  currentUrl?: string;
  label: string;
  onUpdate: (url: string, name: string) => void;
  setUploading: (val: boolean) => void;
  optimizeDriveLink: (url: string) => string;
  confirmUpload?: (file: File, category: string, onComplete: (url: string) => void) => void;
}> = ({ currentUrl, label, onUpdate, setUploading, optimizeDriveLink, confirmUpload }) => {
  const isDrive = currentUrl?.includes('drive.google.com') || (currentUrl && !currentUrl.startsWith('data:') && !currentUrl.includes('supabase'));
  const [mode, setMode] = useState<'upload' | 'drive'>(isDrive ? 'drive' : 'upload');
  const [tempUrl, setTempUrl] = useState(currentUrl || '');

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    if (confirmUpload) {
      confirmUpload(file, 'resources', (url) => onUpdate(url, file.name));
    } else {
      setUploading(true);
      const publicUrl = await uploadFile(file, 'resources');
      if (publicUrl) {
        onUpdate(publicUrl, file.name);
      } else {
        alert("Upload failed. Verify Supabase RLS policies for the 'school-assets' bucket.");
      }
      setUploading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2 overflow-hidden">
        <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest px-1 truncate">{label}</label>
        <div className="flex items-center gap-2 px-2 py-1 bg-slate-50 dark:bg-slate-900 rounded-lg shrink-0">
          <span className="text-[9px] font-bold text-slate-400 uppercase">Status:</span>
          <FileTypeIcon url={currentUrl} />
        </div>
      </div>
      <div className="flex bg-slate-100/50 p-1 rounded-2xl w-fit border border-slate-100 dark:bg-slate-800 dark:border-slate-700">
         <button type="button" onClick={() => setMode('upload')} className={`px-4 md:px-6 py-2 rounded-xl text-[9px] font-black uppercase transition-all ${mode === 'upload' ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white' : 'text-slate-400'}`}>Cloud</button>
         <button type="button" onClick={() => setMode('drive')} className={`px-4 md:px-6 py-2 rounded-xl text-[9px] font-black uppercase transition-all ${mode === 'drive' ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white' : 'text-slate-400'}`}>Drive/Link</button>
      </div>
      {mode === 'upload' ? (
        <div className="relative group w-full">
          <input type="file" onChange={handleFile} className="absolute inset-0 opacity-0 cursor-pointer z-10" />
          <div className="p-4 md:p-6 border-2 border-dashed border-sky-200 bg-sky-50/20 rounded-3xl text-center space-y-2 group-hover:bg-sky-50/50 dark:border-sky-900 dark:bg-sky-900/10">
             <p className="text-[9px] font-black uppercase text-sky-600 tracking-widest leading-tight">Drop File or Click</p>
          </div>
        </div>
      ) : (
        <input 
          type="text" 
          value={tempUrl} 
          onChange={(e) => { 
            setTempUrl(e.target.value); 
            onUpdate(optimizeDriveLink(e.target.value), 'Web Resource'); 
          }} 
          className="w-full p-4 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl font-black text-xs text-slate-900 dark:text-white outline-none focus:ring-4 focus:ring-sky-500/10" 
          placeholder="Paste URL here..." 
        />
      )}
      
      {currentUrl && <LinkPreview url={currentUrl} />}
    </div>
  );
};

const PageEditor: React.FC<{
  title: string;
  contentField: keyof SchoolData;
  pdfField: keyof SchoolData;
  isEditMode: boolean;
  localData: SchoolData;
  updateLocalField: (f: keyof SchoolData, v: any) => void;
  setUploading: (v: boolean) => void;
  optimizeDriveLink: (u: string) => string;
  confirmUpload?: (file: File, category: string, onComplete: (url: string) => void) => void;
}> = ({ title, contentField, pdfField, isEditMode, localData, updateLocalField, setUploading, optimizeDriveLink, confirmUpload }) => (
  <div className="space-y-6 md:space-y-8">
    <div className={`p-6 md:p-8 rounded-[30px] md:rounded-[40px] border transition-all ${isEditMode ? 'bg-white dark:bg-slate-900 border-sky-400/30' : 'bg-slate-50 dark:bg-white/5 border-slate-200 dark:border-slate-800'}`}>
      <h4 className="font-black text-lg md:text-xl text-slate-900 dark:text-sky-400 uppercase tracking-tighter mb-4 md:mb-6">{title}</h4>
      {isEditMode ? (
        <textarea 
          value={(localData as any)[contentField] || ''} 
          onChange={(e) => updateLocalField(contentField, e.target.value)} 
          className="w-full p-4 md:p-6 bg-slate-50 dark:bg-slate-950 rounded-2xl md:rounded-3xl border border-slate-200 dark:border-slate-800 outline-none font-bold h-48 text-sm md:text-base text-slate-900 dark:text-white focus:ring-4 focus:ring-sky-500/10" 
        />
      ) : (
        <p className="p-4 md:p-6 font-bold text-slate-800 dark:text-slate-200 italic whitespace-pre-wrap leading-relaxed text-sm md:text-base break-words">{(localData as any)[contentField]}</p>
      )}
    </div>
    <div className="p-6 md:p-8 bg-white/60 dark:bg-slate-900/60 rounded-[30px] md:rounded-[40px] border border-slate-200 dark:border-slate-800">
      <h4 className="font-black text-base md:text-lg text-slate-900 dark:text-sky-400 uppercase tracking-tighter mb-4">Official Document Attachment</h4>
      {isEditMode ? (
         <MockupResourcePicker label="PDF Resource Link" currentUrl={(localData as any)[pdfField]} onUpdate={(url) => updateLocalField(pdfField, url)} setUploading={setUploading} optimizeDriveLink={optimizeDriveLink} confirmUpload={confirmUpload} />
      ) : (localData as any)[pdfField] ? <a href={(localData as any)[pdfField]} target="_blank" rel="noreferrer" className="inline-flex py-3 px-6 md:px-8 bg-slate-900 text-white rounded-xl font-black text-[9px] md:text-[10px] uppercase tracking-widest break-all">{(localData as any)[pdfField]}</a> : <p className="text-slate-400 text-[9px] md:text-[10px] font-black uppercase tracking-widest">No Attachment</p>}
    </div>
  </div>
);

const PersonnelCard: React.FC<{ 
  person: Faculty, 
  isEditMode: boolean, 
  onUpdate: (fields: Partial<Faculty>) => void, 
  onDelete: () => void,
  setUploading: (v: boolean) => void,
  confirmUpload?: (file: File, category: string, onComplete: (url: string) => void) => void
}> = ({ person, isEditMode, onUpdate, onDelete, setUploading, confirmUpload }) => (
  <div className="bg-white dark:bg-slate-950 p-5 md:p-6 rounded-[30px] md:rounded-[35px] border border-slate-200 dark:border-slate-800 shadow-lg flex flex-col items-center group transition-all hover:shadow-2xl overflow-hidden min-w-0">
    <div className="w-20 h-20 md:w-24 md:h-24 rounded-full overflow-hidden mb-4 border-4 border-sky-100 dark:border-sky-900 relative bg-slate-100 shrink-0">
      <img src={person.image || 'https://via.placeholder.com/150'} className="w-full h-full object-cover" alt={person.name} referrerPolicy="no-referrer" />
      {isEditMode && (
        <label className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer text-white text-[8px] font-black uppercase tracking-widest text-center px-1">
          Sync Photo
          <input type="file" accept="image/*" className="hidden" onChange={async (e) => {
             const file = e.target.files?.[0]; if (!file) return;
             if (confirmUpload) {
               confirmUpload(file, 'personnel', (url) => onUpdate({ image: url }));
             } else {
               setUploading(true);
               const url = await uploadFile(file, 'personnel'); if (url) onUpdate({ image: url });
               setUploading(false);
             }
          }} />
        </label>
      )}
    </div>
    
    {isEditMode ? (
      <div className="w-full space-y-3 min-w-0">
        <div className="space-y-1">
          <label className="text-[8px] font-black uppercase text-slate-400 px-1">Name</label>
          <input 
            value={person.name} 
            onChange={(e) => onUpdate({ name: e.target.value })} 
            className="w-full p-3 bg-white dark:bg-slate-900 rounded-xl border-2 border-slate-200 dark:border-slate-800 font-black text-[11px] text-slate-900 dark:text-white outline-none focus:ring-4 focus:ring-accent/10 shadow-sm" 
            placeholder="Full Name" 
          />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div className="space-y-1">
            <label className="text-[8px] font-black uppercase text-slate-400 px-1 truncate">Title</label>
            <input 
              value={person.designation} 
              onChange={(e) => onUpdate({ designation: e.target.value })} 
              className="w-full p-3 bg-white dark:bg-slate-900 rounded-xl border-2 border-slate-200 dark:border-slate-800 font-bold text-[9px] text-slate-900 dark:text-white outline-none shadow-sm" 
              placeholder="Role" 
            />
          </div>
          <div className="space-y-1">
            <label className="text-[8px] font-black uppercase text-slate-400 px-1 truncate">Subject</label>
            <input 
              value={person.subject || ''} 
              onChange={(e) => onUpdate({ subject: e.target.value })} 
              className="w-full p-3 bg-white dark:bg-slate-900 rounded-xl border-2 border-slate-200 dark:border-slate-800 font-black text-[9px] text-accent outline-none uppercase shadow-sm" 
              placeholder="Dept." 
            />
          </div>
        </div>
        <div className="space-y-1">
          <label className="text-[8px] font-black uppercase text-slate-400 px-1">Brief Bio</label>
          <textarea 
            value={person.description || ''} 
            onChange={(e) => onUpdate({ description: e.target.value })} 
            className="w-full p-3 bg-white dark:bg-slate-900 rounded-xl border-2 border-slate-200 dark:border-slate-800 font-bold text-[9px] h-20 text-slate-900 dark:text-white outline-none break-words shadow-sm" 
            placeholder="Teacher bio..." 
          />
        </div>
        <button type="button" onClick={onDelete} className="w-full py-3 text-red-500 font-black text-[9px] uppercase hover:bg-red-50 dark:hover:bg-red-900/10 rounded-xl transition-colors border border-transparent hover:border-red-100">Remove</button>
      </div>
    ) : (
      <div className="text-center space-y-3 w-full min-w-0">
        <div className="min-w-0">
          <h5 className="font-black text-slate-900 dark:text-white uppercase tracking-tighter text-sm leading-tight mb-1 break-words">{person.name}</h5>
          <p className="text-[8px] font-bold text-sky-500 uppercase tracking-widest break-words">{person.designation}</p>
        </div>
        
        {person.subject && (
          <div className="inline-block px-3 py-1 bg-slate-100 dark:bg-slate-800 rounded-full max-w-full truncate">
            <span className="text-[8px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">{person.subject}</span>
          </div>
        )}
        
        {person.description && (
          <p className="text-[9px] font-medium text-slate-500 dark:text-slate-400 leading-relaxed line-clamp-3 italic px-2 break-words">
            "{person.description}"
          </p>
        )}
      </div>
    )}
  </div>
);

const PersonnelManager: React.FC<{ 
  title: string, 
  category: keyof SchoolData,
  localData: SchoolData,
  isEditMode: boolean,
  isAddingItem: string | null,
  addItem: (key: keyof SchoolData, initial: any) => void,
  updateItem: (key: keyof SchoolData, id: string, updatedFields: any) => void,
  executeDelete: (id: string, category: keyof SchoolData, label: string) => void,
  setUploading: (v: boolean) => void,
  confirmUpload?: (file: File, category: string, onComplete: (url: string) => void) => void
}> = ({ title, category, localData, isEditMode, isAddingItem, addItem, updateItem, executeDelete, setUploading, confirmUpload }) => {
  const list = (localData[category] as Faculty[]) || [];
  return (
    <div className="space-y-6 md:space-y-8">
      <div className="flex justify-between items-center gap-4">
        <h4 className="text-lg md:text-xl font-black uppercase tracking-tighter truncate">{title}</h4>
        {isEditMode && (
          <button 
            onClick={() => addItem(category, { name: 'New Member', designation: 'Staff', image: '' })} 
            disabled={isAddingItem === category}
            className="shrink-0 px-6 py-3 bg-emerald-500 text-white rounded-2xl font-black text-[10px] uppercase shadow-[0_4px_0_0_rgba(16,185,129,0.4)] active:shadow-none active:translate-y-1 hover:translate-y-[-2px] hover:shadow-[0_6px_0_0_rgba(16,185,129,0.4)] transition-all flex items-center gap-2 disabled:opacity-50"
          >
            {isAddingItem === category ? (
              <>
                <Loader2 size={12} className="animate-spin" />
                <span>Adding...</span>
              </>
            ) : (
              <>
                <span className="text-lg">➕</span>
                <span>Add Member</span>
              </>
            )}
          </button>
        )}
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
        {list.map(p => (
          <PersonnelCard 
            key={p.id} 
            person={p} 
            isEditMode={isEditMode} 
            onUpdate={(f) => updateItem(category, p.id, f)} 
            onDelete={() => executeDelete(p.id, category, p.name)} 
            setUploading={setUploading}
            confirmUpload={confirmUpload}
          />
        ))}
      </div>
    </div>
  );
};

// --- MAIN ADMIN DASHBOARD ---

const AdminDashboard: React.FC<AdminDashboardProps> = ({ schoolData, updateSchoolData, saveData, onLogout }) => {
  const [localData, setLocalData] = useState<SchoolData>(schoolData);
  const [activeTab, setActiveTab] = useState<'home' | 'about' | 'administration' | 'teachers' | 'academics' | 'co-curricular' | 'admission' | 'gallery' | 'corner' | 'office_profiles' | 'notifications' | 'settings' | 'special_settings'>('home');
  const [uploading, setUploading] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'success'>('idle');
  const [isEditMode, setIsEditMode] = useState(false);
  const [isAddingItem, setIsAddingItem] = useState<string | null>(null);

  // Special Settings Lock
  const [specialPasscode, setSpecialPasscode] = useState('');
  const [isSpecialUnlocked, setIsSpecialUnlocked] = useState(false);
  const [customSupabaseUrl, setCustomSupabaseUrl] = useState(localStorage.getItem('CUSTOM_SUPABASE_URL') || '');
  const [customSupabaseKey, setCustomSupabaseKey] = useState(localStorage.getItem('CUSTOM_SUPABASE_KEY') || '');

  // Dialog State
  const [dialog, setDialog] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    type: 'info' | 'confirm' | 'danger' | 'success';
    onConfirm?: () => void;
    confirmText?: string;
    imageUrl?: string;
  }>({
    isOpen: false,
    title: '',
    message: '',
    type: 'info'
  });

  const showDialog = (config: Omit<typeof dialog, 'isOpen'>) => {
    setDialog({ ...config, isOpen: true });
  };

  // Folder Logic
  const [activeGalleryFolderId, setActiveGalleryFolderId] = useState<string>('all');
  const [activeOfficeFolderId, setActiveOfficeFolderId] = useState<string>('all');

  useEffect(() => { setLocalData(schoolData); }, [schoolData]);

  const handleSave = () => {
    showDialog({
      title: 'Save Changes?',
      message: 'Are you sure you want to synchronize all changes to the live website?',
      type: 'confirm',
      confirmText: 'Save Now',
      onConfirm: async () => {
        setSaveStatus('saving');
        const success = await saveData(localData);
        if (success) {
          playSound('save');
          updateSchoolData(localData);
          setSaveStatus('success');
          setTimeout(() => {
            setSaveStatus('idle');
            showDialog({
              title: 'Success!',
              message: 'All changes have been successfully synchronized to the live database.',
              type: 'success'
            });
          }, 1000);
        } else {
          setSaveStatus('idle');
          showDialog({
            title: 'Sync Failed',
            message: 'Could not save changes to the database. Please check your connection or Supabase settings.',
            type: 'danger'
          });
        }
      }
    });
  };

  const handleLogoutClick = () => {
    showDialog({
      title: 'Logout?',
      message: 'Are you sure you want to end your administrative session?',
      type: 'danger',
      confirmText: 'Logout',
      onConfirm: onLogout
    });
  };

  const updateLocalField = (field: keyof SchoolData, value: any) => setLocalData(prev => ({ ...prev, [field]: value }));

  const registerBiometric = async (type: 'admin' | 'office') => {
    try {
      if (!window.PublicKeyCredential) {
        showDialog({
          title: 'Not Supported',
          message: 'Your browser does not support biometric authentication.',
          type: 'danger'
        });
        return;
      }

      // Generate a random challenge
      const challenge = new Uint8Array(32);
      window.crypto.getRandomValues(challenge);

      const userID = type === 'admin' ? 'admin-user' : 'office-user';
      const userName = type === 'admin' ? localData.adminUsername : localData.officeAccessUser;

      const createCredentialOptions: CredentialCreationOptions = {
        publicKey: {
          challenge,
          rp: {
            name: localData.schoolName,
            id: window.location.hostname === 'localhost' ? 'localhost' : window.location.hostname,
          },
          user: {
            id: new TextEncoder().encode(userID),
            name: userName,
            displayName: userName,
          },
          pubKeyCredParams: [{ alg: -7, type: "public-key" }, { alg: -257, type: "public-key" }],
          authenticatorSelection: {
            authenticatorAttachment: "platform",
            userVerification: "required",
          },
          timeout: 60000,
        },
      };

      const credential = await navigator.credentials.create(createCredentialOptions) as any;
      
      if (credential) {
        // We store the ID to verify later. In a real app, you'd send the whole object to the server.
        const credentialData = {
          id: credential.id,
          rawId: btoa(String.fromCharCode(...new Uint8Array(credential.rawId))),
          type: credential.type
        };

        if (type === 'admin') {
          const updatedData = { ...localData, adminBiometricCredential: JSON.stringify(credentialData) };
          setLocalData(updatedData);
          await saveData(updatedData);
        } else {
          const updatedData = { ...localData, officeBiometricCredential: JSON.stringify(credentialData) };
          setLocalData(updatedData);
          await saveData(updatedData);
        }

        showDialog({
          title: 'Success',
          message: `${type === 'admin' ? 'Admin' : 'Office'} biometric login has been linked successfully.`,
          type: 'success'
        });
      }
    } catch (err: any) {
      console.error('Biometric registration error:', err);
      showDialog({
        title: 'Registration Failed',
        message: err.message || 'Could not complete biometric registration. Ensure you have a screen lock or biometric sensor active.',
        type: 'danger'
      });
    }
  };
  const addItem = async (key: keyof SchoolData, newItem: any) => { 
    setIsAddingItem(key);
    // Artificial delay for smooth animation
    await new Promise(resolve => setTimeout(resolve, 800));
    const list = (localData[key] as any[]) || []; 
    updateLocalField(key, [{ ...newItem, id: Date.now().toString() }, ...list]); 
    setIsAddingItem(null);
  };
  const updateItem = (key: keyof SchoolData, id: string, updatedFields: any) => { const list = (localData[key] as any[]) || []; updateLocalField(key, list.map(item => item.id === id ? { ...item, ...updatedFields } : item)); };
  const executeDelete = (id: string, category: keyof SchoolData, label: string) => {
    showDialog({
      title: 'Delete Permanent?',
      message: `Are you sure you want to remove "${label}"? This action cannot be undone.`,
      type: 'danger',
      confirmText: 'Delete Now',
      onConfirm: () => {
        const list = localData[category] as any[];
        updateLocalField(category, list.filter(item => item.id !== id));
      }
    });
  };
  const confirmUpload = (file: File, category: string, onComplete: (url: string) => void) => {
    showDialog({
      title: 'Upload File?',
      message: `Do you want to upload "${file.name}" to the cloud storage?`,
      type: 'confirm',
      confirmText: 'Upload',
      onConfirm: async () => {
        setUploading(true);
        const url = await uploadFile(file, category);
        if (url) {
          playSound('upload');
          onComplete(url);
          showDialog({
            title: 'Upload Complete',
            message: 'File has been successfully uploaded and linked.',
            type: 'success'
          });
        }
        setUploading(false);
      }
    });
  };

  // --- Folder Management UI Helper ---
  const FolderSidebar = ({ folders, activeFolderId, onSelect, onAdd, onDelete, onRename }: { 
    folders: Folder[], 
    activeFolderId: string, 
    onSelect: (id: string) => void,
    onAdd: (name: string) => void,
    onDelete: (id: string) => void,
    onRename: (id: string, name: string) => void
  }) => {
    const [newFolderName, setNewFolderName] = useState('');
    
    const handleAddFolder = () => {
      if (!newFolderName.trim()) return;
      
      showDialog({
        title: 'Create Folder?',
        message: `Are you sure you want to create the folder "${newFolderName.trim()}"?`,
        type: 'confirm',
        confirmText: 'Create Now',
        onConfirm: () => {
          onAdd(newFolderName.trim());
          setNewFolderName('');
          showDialog({
            title: 'Folder Created',
            message: `Collection "${newFolderName.trim()}" has been added.`,
            type: 'success'
          });
        }
      });
    };

    return (
      <div className="w-full xl:w-64 shrink-0 space-y-6">
        <div className="p-6 bg-slate-50 dark:bg-slate-900/50 rounded-[30px] md:rounded-[35px] border border-slate-200 dark:border-slate-800 space-y-4">
          <h5 className="text-[10px] font-black uppercase tracking-widest text-slate-400 px-2 truncate">Collections</h5>
          <div className="space-y-1 overflow-x-auto no-scrollbar xl:overflow-x-visible">
             <div className="flex xl:flex-col gap-1.5">
                <button onClick={() => onSelect('all')} className={`shrink-0 xl:w-full text-left px-4 py-3.5 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all ${activeFolderId === 'all' ? 'bg-heading text-white shadow-lg' : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-white/5'}`}>All Items</button>
                <button onClick={() => onSelect('uncategorized')} className={`shrink-0 xl:w-full text-left px-4 py-3.5 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all ${activeFolderId === 'uncategorized' ? 'bg-heading text-white shadow-lg' : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-white/5'}`}>Uncategorized</button>
                {folders.map(f => (
                  <div key={f.id} className="relative group shrink-0 xl:shrink">
                    <button onClick={() => onSelect(f.id)} className={`w-full text-left px-4 py-3.5 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all ${activeFolderId === f.id ? 'bg-accent text-white shadow-lg' : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-white/5'}`}>{f.name}</button>
                    {isEditMode && (
                        <button onClick={() => onDelete(f.id)} className="absolute right-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 text-red-500 text-[8px] font-black uppercase px-2 py-1 bg-white dark:bg-slate-800 rounded-lg shadow-sm hover:bg-red-50 transition-colors">Delete</button>
                    )}
                  </div>
                ))}
             </div>
          </div>
          {isEditMode && (
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
               <input value={newFolderName} onChange={e => setNewFolderName(e.target.value)} placeholder="Folder Name..." className="w-full p-4 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-[10px] font-bold outline-none focus:ring-2 focus:ring-accent/20 transition-all" />
               <button 
                 onClick={handleAddFolder} 
                 className="w-full py-4 bg-slate-900 hover:bg-black text-white rounded-2xl text-[9px] font-black uppercase tracking-widest shadow-lg hover:scale-[1.02] active:scale-[0.98] transition-all"
               >
                 + Create Collection
               </button>
            </div>
          )}
        </div>
      </div>
    );
  };

  const tabs = [
    { id: 'home', label: 'Home', icon: '🏠' },
    { id: 'about', label: 'About', icon: '📖' },
    { id: 'administration', label: 'Admin', icon: '🏢' },
    { id: 'teachers', label: 'Faculty', icon: '👨‍🏫' },
    { id: 'academics', label: 'Academic', icon: '🎓' },
    { id: 'co-curricular', label: 'Curricular', icon: '🏆' },
    { id: 'admission', label: 'Admission', icon: '📩' },
    { id: 'gallery', label: 'Gallery', icon: '🖼️' },
    { id: 'corner', label: 'Hub', icon: '🚀' },
    { id: 'office_profiles', label: 'Office', icon: '💼' },
    { id: 'notifications', label: 'Push', icon: '📢' },
    { id: 'settings', label: 'System', icon: '🛠️' },
    { id: 'special_settings', label: 'Secrets', icon: '🔐' },
  ];

  return (
    <div className="max-w-7xl mx-auto py-8 md:py-12 px-4 flex flex-col lg:flex-row gap-8 md:gap-12">
      <aside className="w-full lg:w-72 shrink-0">
        <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl rounded-[35px] md:rounded-[40px] p-6 md:p-8 shadow-2xl border border-slate-200 dark:border-slate-800 sticky top-24">
          <div className="flex flex-col items-center mb-6 md:mb-8 text-center">
            <div className="w-16 h-16 md:w-20 md:h-20 rounded-full overflow-hidden border-4 border-accent mb-3 shadow-2xl bg-slate-100 shrink-0"><img src={localData.adminProfilePic || 'https://via.placeholder.com/150'} className="w-full h-full object-cover" alt="Admin" referrerPolicy="no-referrer" /></div>
            <h2 className="text-base md:text-lg font-black text-slate-900 dark:text-white uppercase tracking-tighter leading-none truncate w-full">Admin Panel</h2>
            <p className="text-[8px] md:text-[9px] font-black text-slate-400 uppercase tracking-widest mt-1">Management Portal</p>
          </div>
          <div className="flex items-center justify-between p-3 md:p-4 bg-slate-100 dark:bg-slate-800 rounded-2xl mb-6 md:mb-8">
            <span className="text-[9px] font-black uppercase text-slate-500">Edit Mode</span>
            <button onClick={() => setIsEditMode(!isEditMode)} className={`w-10 md:w-12 h-5 md:h-6 rounded-full transition-all shrink-0 ${isEditMode ? 'bg-accent' : 'bg-slate-400'}`}><div className={`w-3 md:w-4 h-3 md:h-4 bg-white rounded-full transition-transform ${isEditMode ? 'translate-x-6 md:translate-x-7' : 'translate-x-1'}`} /></button>
          </div>
          <nav className="flex lg:flex-col overflow-x-auto gap-1.5 no-scrollbar mb-6 md:mb-8 pb-2 md:pb-0">
            {tabs.map(tab => (
              <button 
                key={tab.id} 
                onClick={() => setActiveTab(tab.id as any)} 
                className={`shrink-0 text-left px-5 md:px-6 py-3.5 md:py-4 rounded-xl md:rounded-2xl font-black text-[9px] md:text-[10px] uppercase tracking-widest transition-all relative group overflow-hidden ${
                  activeTab === tab.id 
                    ? 'bg-slate-900 text-white shadow-[0_6px_0_0_rgba(0,0,0,0.2)] translate-y-[-2px]' 
                    : 'hover:bg-slate-100 dark:hover:bg-white/5 text-slate-500'
                }`}
              >
                <span className="relative z-10 flex items-center gap-3">
                  <span className={`text-sm md:text-lg transition-transform group-hover:scale-125 ${activeTab === tab.id ? 'scale-110' : ''}`}>{tab.icon}</span>
                  <span>{tab.label}</span>
                </span>
                {activeTab === tab.id && (
                  <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-accent shadow-[2px_0_10px_rgba(0,0,0,0.2)]"></div>
                )}
              </button>
            ))}
          </nav>
          <button 
            onClick={handleSave} 
            disabled={saveStatus === 'saving'} 
            className={`w-full py-4 rounded-xl md:rounded-2xl font-black text-[10px] md:text-[11px] uppercase text-white shadow-[0_6px_0_0_rgba(0,0,0,0.2)] active:shadow-none active:translate-y-1.5 hover:translate-y-[-2px] hover:shadow-[0_8px_0_0_rgba(0,0,0,0.2)] transition-all flex items-center justify-center gap-3 ${
              saveStatus === 'success' ? 'bg-green-500 shadow-green-700' : 'bg-accent shadow-emerald-700'
            } disabled:opacity-50 mb-4`}
          >
            {saveStatus === 'saving' ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                <span>Syncing...</span>
              </>
            ) : saveStatus === 'success' ? (
              <>
                <span className="text-lg">✅</span>
                <span>Data Saved</span>
              </>
            ) : (
              <>
                <span className="text-lg">💾</span>
                <span>Sync Changes</span>
              </>
            )}
          </button>
          <button onClick={handleLogoutClick} className="w-full py-4 rounded-xl md:rounded-2xl font-black text-[10px] md:text-[11px] uppercase text-red-500 bg-red-50 dark:bg-red-900/10 border border-red-100 dark:border-red-900/20 hover:bg-red-100 transition-all shadow-[0_4px_0_0_rgba(239,68,68,0.2)] active:shadow-none active:translate-y-1 hover:translate-y-[-2px] hover:shadow-[0_6px_0_0_rgba(239,68,68,0.2)]">
            <span className="flex items-center justify-center gap-2">
              <span className="text-lg">🚪</span> Logout Session
            </span>
          </button>
          
          <button 
            onClick={() => {
              const target = sessionStorage.getItem('lastVisitedPage') || '/';
              window.location.hash = target;
            }} 
            className="w-full mt-4 py-4 rounded-xl md:rounded-2xl font-black text-[10px] md:text-[11px] uppercase text-slate-500 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-200 transition-all flex items-center justify-center gap-2 shadow-[0_4px_0_0_rgba(0,0,0,0.1)] active:shadow-none active:translate-y-1 hover:translate-y-[-2px] hover:shadow-[0_6px_0_0_rgba(0,0,0,0.1)]"
          >
            <span className="text-lg">🌐</span>
            <span>Back to Website</span>
          </button>
        </div>
      </aside>

      <main className="flex-grow bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl p-6 md:p-16 rounded-[40px] md:rounded-[60px] shadow-2xl border border-slate-200 dark:border-slate-800 relative min-h-[600px] md:min-h-[800px] overflow-hidden">
        <AnimatePresence>
          {(uploading || saveStatus === 'saving') && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-slate-950/80 backdrop-blur-2xl z-[1000] flex flex-col items-center justify-center space-y-8"
            >
              <div className="relative">
                {/* Outer rotating ring */}
                <motion.div 
                  animate={{ rotate: 360 }}
                  transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                  className="w-32 h-32 rounded-full border-t-4 border-r-4 border-accent border-b-4 border-l-4 border-b-transparent border-l-transparent"
                />
                {/* Inner counter-rotating ring */}
                <motion.div 
                  animate={{ rotate: -360 }}
                  transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                  className="absolute inset-2 rounded-full border-t-4 border-r-4 border-sky-400 border-b-4 border-l-4 border-b-transparent border-l-transparent"
                />
                {/* Center icon */}
                <motion.div 
                  animate={{ 
                    scale: [1, 1.2, 1],
                    opacity: [0.5, 1, 0.5]
                  }}
                  transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                  className="absolute inset-0 flex items-center justify-center text-accent"
                >
                  {uploading ? <Cloud size={40} strokeWidth={3} /> : <Database size={40} strokeWidth={3} />}
                </motion.div>
              </div>

              <div className="text-center space-y-4">
                <motion.div
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  className="space-y-1"
                >
                  <h3 className="font-black uppercase tracking-[0.4em] text-accent text-lg">
                    {uploading ? 'Uploading Assets' : 'Synchronizing Data'}
                  </h3>
                  <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
                    Establishing Secure Connection
                  </p>
                </motion.div>
                
                <div className="w-48 h-1.5 bg-slate-800 rounded-full overflow-hidden mx-auto relative">
                  <motion.div 
                    animate={{ x: ['-100%', '100%'] }}
                    transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute inset-0 w-1/2 bg-gradient-to-r from-transparent via-accent to-transparent"
                  />
                </div>

                <motion.p 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 0.5 }}
                  transition={{ delay: 0.5 }}
                  className="text-[9px] font-bold uppercase tracking-widest text-white/50"
                >
                  Please wait while we update the cloud infrastructure
                </motion.p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        
        {activeTab === 'special_settings' && (
          <div className="space-y-10 md:space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <SectionTitle icon="🔐">Special Settings</SectionTitle>
            
            {!isSpecialUnlocked ? (
              <div className="max-w-md mx-auto py-12 px-8 bg-slate-50 dark:bg-slate-950 rounded-[40px] border-2 border-dashed border-slate-200 dark:border-slate-800 text-center space-y-8">
                <div className="w-20 h-20 bg-red-500/10 rounded-full flex items-center justify-center mx-auto text-red-500">
                  <Lock size={40} />
                </div>
                <div className="space-y-2">
                  <h3 className="text-2xl font-black uppercase tracking-tighter text-slate-900 dark:text-white">Restricted Access</h3>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-relaxed">
                    This section contains highly sensitive database configuration. 
                    Unauthorized changes will break the entire website.
                  </p>
                </div>
                
                <div className="space-y-4">
                  <input 
                    type="password" 
                    value={specialPasscode}
                    onChange={(e) => {
                      setSpecialPasscode(e.target.value);
                      if (e.target.value === '1234') {
                        setIsSpecialUnlocked(true);
                        showDialog({
                          title: 'Access Granted',
                          message: 'You have entered the master configuration zone. Proceed with extreme caution.',
                          type: 'success'
                        });
                      }
                    }}
                    className="w-full p-5 bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800 rounded-2xl text-center font-black text-xl tracking-[0.5em] outline-none focus:ring-4 focus:ring-red-500/10"
                    placeholder="••••"
                  />
                  <p className="text-[9px] font-black text-red-500 uppercase tracking-widest">Enter Master Passcode</p>
                </div>
              </div>
            ) : (
              <div className="space-y-10">
                <div className="bg-red-500/5 border-2 border-red-500/20 p-8 rounded-[40px] space-y-6">
                  <div className="flex items-center gap-4 text-red-500">
                    <ShieldAlert size={24} />
                    <h5 className="font-black uppercase tracking-widest text-sm">Database Connection Overrides</h5>
                  </div>
                  
                  <div className="grid grid-cols-1 gap-8">
                    <div className="space-y-3">
                      <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest px-2 block">New Supabase URL</label>
                      <div className="relative">
                        <Database className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input 
                          type="text" 
                          value={customSupabaseUrl}
                          onChange={(e) => setCustomSupabaseUrl(e.target.value)}
                          className="w-full p-5 pl-12 bg-white dark:bg-slate-950 border-2 border-slate-200 dark:border-slate-800 rounded-3xl font-bold text-sm text-slate-900 dark:text-white outline-none focus:ring-4 focus:ring-red-500/10"
                          placeholder="https://your-project.supabase.co"
                        />
                      </div>
                    </div>
                    
                    <div className="space-y-3">
                      <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest px-2 block">New Supabase Anon Key</label>
                      <div className="relative">
                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <textarea 
                          value={customSupabaseKey}
                          onChange={(e) => setCustomSupabaseKey(e.target.value)}
                          className="w-full p-5 pl-12 bg-white dark:bg-slate-950 border-2 border-slate-200 dark:border-slate-800 rounded-3xl font-bold text-xs text-slate-900 dark:text-white outline-none focus:ring-4 focus:ring-red-500/10 h-32"
                          placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                        />
                      </div>
                    </div>
                  </div>

                  <div className="pt-6 flex flex-col sm:flex-row gap-4">
                    <button 
                      onClick={() => {
                        showDialog({
                          title: 'Apply New Credentials?',
                          message: 'The application will save these credentials and REFRESH to apply changes. If the credentials are wrong, the site will stop working.',
                          type: 'danger',
                          confirmText: 'Apply & Refresh',
                          onConfirm: () => {
                            localStorage.setItem('CUSTOM_SUPABASE_URL', customSupabaseUrl);
                            localStorage.setItem('CUSTOM_SUPABASE_KEY', customSupabaseKey);
                            window.location.reload();
                          }
                        });
                      }}
                      className="flex-grow py-5 bg-red-600 hover:bg-red-700 text-white rounded-3xl font-black uppercase text-xs tracking-[0.2em] shadow-xl shadow-red-500/20 transition-all hover:scale-[1.02]"
                    >
                      Update Database Connection
                    </button>
                    <button 
                      onClick={() => {
                        showDialog({
                          title: 'Reset to Defaults?',
                          message: 'This will remove your custom credentials and revert to the original hardcoded Supabase storage.',
                          type: 'confirm',
                          confirmText: 'Reset Now',
                          onConfirm: () => {
                            localStorage.removeItem('CUSTOM_SUPABASE_URL');
                            localStorage.removeItem('CUSTOM_SUPABASE_KEY');
                            window.location.reload();
                          }
                        });
                      }}
                      className="px-8 py-5 bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded-3xl font-black uppercase text-[10px] tracking-widest hover:bg-slate-300 transition-all"
                    >
                      Reset Defaults
                    </button>
                  </div>
                </div>

                <div className="p-8 bg-amber-50 dark:bg-amber-900/10 border-2 border-amber-200 dark:border-amber-900/30 rounded-[40px] flex gap-6 items-start">
                  <div className="w-12 h-12 bg-amber-500 rounded-2xl flex items-center justify-center text-white shrink-0 shadow-lg">
                    <AlertCircle size={24} />
                  </div>
                  <div className="space-y-2">
                    <h6 className="font-black uppercase text-xs text-amber-700 dark:text-amber-400">Important Migration Note</h6>
                    <p className="text-[11px] font-medium text-amber-600 dark:text-amber-500 leading-relaxed">
                      When switching to a new Supabase instance, ensure you have created the `school_config` table and the `school-assets` storage bucket with appropriate RLS policies. The data from the current instance will NOT be automatically migrated.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
        
        {activeTab === 'home' && (
          <div className="space-y-10 md:space-y-12 animate-in fade-in duration-500">
            <SectionTitle icon="🏠">Home Portal</SectionTitle>

            {/* Dark Yellow Admin Memo Box */}
            <div className="bg-amber-500 dark:bg-amber-600 border-2 border-amber-600 dark:border-amber-700 p-6 md:p-8 rounded-[35px] md:rounded-[45px] shadow-xl text-white space-y-3 relative overflow-hidden group mb-10">
               <div className="absolute -right-6 -top-6 w-24 h-24 bg-white/10 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700"></div>
               <div className="flex items-center gap-3 relative z-10">
                  <span className="text-xl md:text-2xl drop-shadow-md">📋</span>
                  <h5 className="font-black uppercase tracking-widest text-[10px] md:text-[11px] drop-shadow-md">Administrator Memo</h5>
               </div>
               {isEditMode ? (
                 <textarea 
                  value={localData.adminMemo || ''} 
                  onChange={(e) => updateLocalField('adminMemo', e.target.value)}
                  className="w-full p-4 bg-black/10 border border-white/20 rounded-2xl font-bold text-sm text-white placeholder:text-white/50 outline-none focus:bg-black/20 transition-all h-24 relative z-10"
                  placeholder="Enter internal management notes..."
                 />
               ) : (
                 <p className="text-white/95 text-sm md:text-base font-bold leading-relaxed break-words relative z-10 italic">
                   {localData.adminMemo || 'No active administrative reminders.'}
                 </p>
               )}
            </div>
            
            <div className="bg-slate-50 dark:bg-slate-950 p-6 md:p-8 rounded-[30px] md:rounded-[40px] border shadow-sm space-y-8 md:space-y-10">
              <div className="space-y-4 md:space-y-6">
                <label className="text-[10px] md:text-[11px] font-black uppercase text-slate-400 tracking-widest px-2 truncate block">Live News Marquee Content</label>
                <textarea value={localData.marqueeText} onChange={(e) => updateLocalField('marqueeText', e.target.value)} disabled={!isEditMode} className="w-full p-5 md:p-6 bg-white dark:bg-slate-900 rounded-[25px] md:rounded-[35px] border-2 border-slate-200 dark:border-slate-800 h-32 font-bold focus:ring-4 focus:ring-accent/10 outline-none text-sm break-words text-slate-900 dark:text-white shadow-sm" placeholder="Moving notice text..." />
              </div>

              <div className="pt-8 md:pt-10 border-t border-slate-200 dark:border-slate-800">
                 <h5 className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-6 md:mb-8 px-2">Ticker Visual Config</h5>
                 <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6 md:gap-8">
                    <div className="space-y-2">
                       <label className="text-[9px] font-black uppercase text-slate-400 px-2 truncate block">Scroll Speed (Sec)</label>
                       <input type="number" value={localData.tickerConfig.speed} onChange={e => updateLocalField('tickerConfig', { ...localData.tickerConfig, speed: parseInt(e.target.value) })} disabled={!isEditMode} className="w-full p-4 border-2 border-slate-200 dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 font-bold text-sm text-slate-900 dark:text-white" />
                    </div>
                    <div className="space-y-2">
                       <label className="text-[9px] font-black uppercase text-slate-400 px-2 truncate block">BG Color</label>
                       <div className="flex items-center gap-2">
                          <input type="color" value={localData.tickerConfig.backgroundColor} onChange={e => updateLocalField('tickerConfig', { ...localData.tickerConfig, backgroundColor: e.target.value })} disabled={!isEditMode} className="w-10 h-10 md:w-12 md:h-12 p-1 border rounded-lg cursor-pointer shrink-0" />
                          <input type="text" value={localData.tickerConfig.backgroundColor} onChange={e => updateLocalField('tickerConfig', { ...localData.tickerConfig, backgroundColor: e.target.value })} disabled={!isEditMode} className="flex-grow p-4 border rounded-2xl bg-white dark:bg-slate-900 font-bold text-xs truncate" />
                       </div>
                    </div>
                    <div className="space-y-2">
                       <label className="text-[9px] font-black uppercase text-slate-400 px-2 truncate block">Text Color</label>
                       <div className="flex items-center gap-2">
                          <input type="color" value={localData.tickerConfig.textColor} onChange={e => updateLocalField('tickerConfig', { ...localData.tickerConfig, textColor: e.target.value })} disabled={!isEditMode} className="w-10 h-10 md:w-12 md:h-12 p-1 border rounded-lg cursor-pointer shrink-0" />
                          <input type="text" value={localData.tickerConfig.textColor} onChange={e => updateLocalField('tickerConfig', { ...localData.tickerConfig, textColor: e.target.value })} disabled={!isEditMode} className="flex-grow p-4 border rounded-2xl bg-white dark:bg-slate-900 font-bold text-xs truncate" />
                       </div>
                    </div>
                    <div className="space-y-2">
                       <label className="text-[9px] font-black uppercase text-slate-400 px-2 truncate block">Font Size (px)</label>
                       <input value={localData.tickerConfig.fontSize} onChange={e => updateLocalField('tickerConfig', { ...localData.tickerConfig, fontSize: e.target.value })} disabled={!isEditMode} className="w-full p-4 border-2 border-slate-200 dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 font-bold text-sm text-slate-900 dark:text-white" placeholder="14px" />
                    </div>
                    <div className="space-y-2">
                       <label className="text-[9px] font-black uppercase text-slate-400 px-2 truncate block">Font Weight</label>
                      <select 
                        value={localData.tickerConfig.fontWeight} 
                        onChange={e => updateLocalField('tickerConfig', { ...localData.tickerConfig, fontWeight: e.target.value })} 
                        disabled={!isEditMode} 
                        className="w-full p-4 border rounded-2xl bg-white dark:bg-slate-900 dark:text-white font-bold text-sm outline-none"
                      >
                        <option value="400" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Regular</option>
                        <option value="600" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Semi-Bold</option>
                        <option value="900" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Black</option>
                      </select>
                    </div>
                 </div>
              </div>
            </div>

            {/* Quick Branding & Theme Section */}
            <div className="space-y-8 md:space-y-10 pt-8 md:pt-10 border-t border-slate-200 dark:border-slate-800">
               <SectionTitle icon="🎨">Visual Theme</SectionTitle>
               <div className="p-6 md:p-10 bg-white dark:bg-slate-950 rounded-[30px] md:rounded-[40px] border shadow-xl space-y-6 md:space-y-8">
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
                     <div className="space-y-3">
                        <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest px-2 truncate block">Brand Color</label>
                        <div className="flex items-center gap-3">
                           <input type="color" value={localData.themeConfig.headingColor} onChange={e => updateLocalField('themeConfig', { ...localData.themeConfig, headingColor: e.target.value })} disabled={!isEditMode} className="w-12 h-12 md:w-14 md:h-14 p-1 rounded-xl cursor-pointer shadow-lg bg-slate-100 dark:bg-slate-800 shrink-0" />
                           <input type="text" value={localData.themeConfig.headingColor} onChange={e => updateLocalField('themeConfig', { ...localData.themeConfig, headingColor: e.target.value })} disabled={!isEditMode} className="flex-grow p-4 border-2 border-slate-200 dark:border-slate-800 rounded-2xl font-black text-xs bg-white dark:bg-slate-900 uppercase truncate text-slate-900 dark:text-white shadow-sm" />
                        </div>
                     </div>
                     <div className="space-y-3">
                        <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest px-2 truncate block">Accent Highlight</label>
                        <div className="flex items-center gap-3">
                           <input type="color" value={localData.themeConfig.accentColor} onChange={e => updateLocalField('themeConfig', { ...localData.themeConfig, accentColor: e.target.value })} disabled={!isEditMode} className="w-12 h-12 md:w-14 md:h-14 p-1 rounded-xl cursor-pointer shadow-lg bg-slate-100 dark:bg-slate-800 shrink-0" />
                           <input type="text" value={localData.themeConfig.accentColor} onChange={e => updateLocalField('themeConfig', { ...localData.themeConfig, accentColor: e.target.value })} disabled={!isEditMode} className="flex-grow p-4 border-2 border-slate-200 dark:border-slate-800 rounded-2xl font-black text-xs bg-white dark:bg-slate-900 uppercase truncate text-slate-900 dark:text-white shadow-sm" />
                        </div>
                     </div>
                     <div className="space-y-3">
                        <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest px-2 truncate block">Page Background</label>
                        <div className="flex items-center gap-3">
                           <input type="color" value={localData.themeConfig.backgroundColor} onChange={e => updateLocalField('themeConfig', { ...localData.themeConfig, backgroundColor: e.target.value })} disabled={!isEditMode} className="w-12 h-12 md:w-14 md:h-14 p-1 rounded-xl cursor-pointer shadow-lg bg-slate-100 dark:bg-slate-800 shrink-0" />
                           <input type="text" value={localData.themeConfig.backgroundColor} onChange={e => updateLocalField('themeConfig', { ...localData.themeConfig, backgroundColor: e.target.value })} disabled={!isEditMode} className="flex-grow p-4 border-2 border-slate-200 dark:border-slate-800 rounded-2xl font-black text-xs bg-white dark:bg-slate-900 uppercase truncate text-slate-900 dark:text-white shadow-sm" />
                        </div>
                     </div>
                  </div>
                  <div className="pt-6 border-t border-slate-100 dark:border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4 px-2">
                     <span className="text-[10px] font-bold text-slate-400 uppercase italic text-center md:text-left break-words">Changes sync across all portal environments.</span>
                     <button onClick={() => updateLocalField('themeConfig', { ...localData.themeConfig, isDarkMode: !localData.themeConfig.isDarkMode })} disabled={!isEditMode} className={`flex items-center gap-3 px-6 py-3 rounded-2xl font-black text-[10px] uppercase transition-all shrink-0 ${localData.themeConfig.isDarkMode ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-900'}`}>
                        {localData.themeConfig.isDarkMode ? '🌙 Dark Mode' : '☀️ Light Mode'}
                     </button>
                  </div>
               </div>
            </div>

            {/* Mobile App Section */}
            <div className="space-y-8 md:space-y-10 pt-8 md:pt-10 border-t border-slate-200 dark:border-slate-800">
               <SectionTitle icon="📱">App Integration</SectionTitle>
               <div className="p-6 md:p-10 bg-white dark:bg-slate-950 rounded-[30px] md:rounded-[40px] border shadow-xl space-y-6 md:space-y-8">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
                     <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest px-2 truncate block">App Version</label>
                        <input 
                          value={localData.appVersion || ''} 
                          onChange={e => updateLocalField('appVersion', e.target.value)} 
                          disabled={!isEditMode} 
                          className="w-full p-4 border rounded-2xl font-bold text-sm bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white" 
                          placeholder="e.g. 1.0.5"
                        />
                     </div>
                     <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest px-2 truncate block">Package Size</label>
                        <input 
                          value={localData.appSize || ''} 
                          onChange={e => updateLocalField('appSize', e.target.value)} 
                          disabled={!isEditMode} 
                          className="w-full p-4 border rounded-2xl font-bold text-sm bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white" 
                          placeholder="e.g. 15.4 MB"
                        />
                     </div>
                  </div>
                  
                  <div className="space-y-4 md:space-y-6">
                     <h5 className="text-[10px] font-black uppercase text-slate-400 tracking-widest px-2 truncate">App Icon</h5>
                     <div className="flex flex-col md:flex-row items-center gap-6">
                        <div className="w-20 h-20 md:w-24 md:h-24 bg-slate-50 dark:bg-slate-900 rounded-3xl border shadow-lg overflow-hidden relative group shrink-0">
                           <img src={localData.appIconUrl || 'https://via.placeholder.com/150'} className="w-full h-full object-cover" alt="App Icon" referrerPolicy="no-referrer" />
                           {isEditMode && (
                              <label className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center cursor-pointer text-white transition-opacity">
                                 <span className="text-[8px] font-black uppercase">Upload</span>
                                 <input 
                                    type="file" 
                                    accept="image/*" 
                                    className="hidden" 
                                    onChange={(e) => { 
                                       const file = e.target.files?.[0]; 
                                       if (file) confirmUpload(file, 'admin', (url) => updateLocalField('appIconUrl', url));
                                    }} 
                                 />
                              </label>
                           )}
                        </div>
                        <div className="flex-grow w-full">
                           <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest px-2 truncate block mb-2">Icon URL (Optional)</label>
                           <input 
                              value={localData.appIconUrl || ''} 
                              onChange={e => updateLocalField('appIconUrl', e.target.value)} 
                              disabled={!isEditMode} 
                              className="w-full p-4 border-2 border-slate-200 dark:border-slate-800 rounded-2xl font-bold text-[10px] bg-white dark:bg-slate-900 text-slate-900 dark:text-white break-all shadow-sm" 
                              placeholder="Direct image link..."
                           />
                        </div>
                     </div>
                  </div>

                  <div className="space-y-4 md:space-y-6">
                     <h5 className="text-[10px] font-black uppercase text-slate-400 tracking-widest px-2 truncate">Download Link</h5>
                     {isEditMode ? (
                        <MockupResourcePicker 
                          label="Upload APK or Drive Link" 
                          currentUrl={localData.appDownloadUrl} 
                          onUpdate={(url) => updateLocalField('appDownloadUrl', url)} 
                          setUploading={setUploading} 
                          optimizeDriveLink={optimizeDriveLink} 
                          confirmUpload={confirmUpload}
                        />
                     ) : (
                        <div className="p-4 bg-slate-50 dark:bg-slate-900 rounded-2xl border flex items-center justify-between gap-4 overflow-hidden">
                           <span className="text-[10px] font-black text-slate-400 uppercase truncate">{localData.appDownloadUrl || 'No app linked'}</span>
                           {localData.appDownloadUrl && <a href={localData.appDownloadUrl} target="_blank" rel="noreferrer" className="shrink-0 px-4 py-2 bg-slate-900 text-white rounded-xl text-[9px] font-black uppercase">Test</a>}
                        </div>
                     )}
                  </div>
               </div>
            </div>

            <div className="space-y-6 md:space-y-8">
              <div className="flex justify-between items-center gap-4">
                <h4 className="text-lg md:text-xl font-black uppercase tracking-tighter truncate">Hero Banners</h4>
                {isEditMode && (
                  <button 
                    onClick={() => addItem('banners', { imageUrl: 'https://via.placeholder.com/1200', title: 'New Slide', subtitle: 'Institutional Headline' })} 
                    disabled={isAddingItem === 'banners'}
                    className="shrink-0 px-6 py-3 bg-emerald-500 text-white rounded-2xl font-black text-[10px] uppercase shadow-[0_4px_0_0_rgba(16,185,129,0.4)] active:shadow-none active:translate-y-1 hover:translate-y-[-2px] hover:shadow-[0_6px_0_0_rgba(16,185,129,0.4)] transition-all flex items-center gap-2 disabled:opacity-50"
                  >
                    {isAddingItem === 'banners' ? (
                      <>
                        <Loader2 size={14} className="animate-spin" />
                        <span>Adding...</span>
                      </>
                    ) : (
                      <>
                        <span className="text-lg">➕</span>
                        <span>Add New Slide</span>
                      </>
                    )}
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
                {localData.banners.map(banner => (
                  <div key={banner.id} className="p-5 md:p-6 bg-white dark:bg-slate-950 rounded-[30px] md:rounded-[40px] border shadow-xl space-y-4 md:space-y-6 overflow-hidden">
                    <img src={banner.imageUrl} className="w-full aspect-video object-cover rounded-[20px] md:rounded-[30px]" alt={banner.title} referrerPolicy="no-referrer" />
                    {isEditMode && <div className="space-y-4 min-w-0">
                      <MockupResourcePicker label="Image URL" currentUrl={banner.imageUrl} onUpdate={(url) => updateItem('banners', banner.id, { imageUrl: url })} setUploading={setUploading} optimizeDriveLink={optimizeDriveLink} confirmUpload={confirmUpload} />
                      <input value={banner.title} onChange={e => updateItem('banners', banner.id, { title: e.target.value })} className="w-full p-4 border-2 border-slate-300 dark:border-slate-600 rounded-2xl font-black text-sm text-slate-900 dark:text-white bg-white dark:bg-slate-900 shadow-md outline-none focus:ring-4 focus:ring-accent/20 transition-all break-words" placeholder="Banner Title (Main Headline)" />
                      <input value={banner.subtitle} onChange={e => updateItem('banners', banner.id, { subtitle: e.target.value })} className="w-full p-4 border-2 border-slate-300 dark:border-slate-600 rounded-2xl font-bold text-xs text-slate-900 dark:text-white bg-white dark:bg-slate-900 shadow-md outline-none focus:ring-4 focus:ring-accent/20 transition-all break-words" placeholder="Institutional Headline (Subtitle)" />
                      <button onClick={() => executeDelete(banner.id, 'banners', banner.title)} className="text-red-500 font-black text-[9px] uppercase truncate">Remove Slide</button>
                    </div>}
                  </div>
                ))}
              </div>
            </div>

            {/* Footer Editor Section */}
            <div className="space-y-8 md:space-y-10 pt-8 md:pt-10 border-t border-slate-200 dark:border-slate-800">
               <SectionTitle icon="🦶">Footer Management</SectionTitle>
               <div className="p-6 md:p-10 bg-white dark:bg-slate-950 rounded-[30px] md:rounded-[40px] border shadow-xl space-y-8">
                  <div className="space-y-4">
                     <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest px-2 block">Footer Description</label>
                     {isEditMode ? (
                        <textarea 
                          value={localData.footerContent || ''} 
                          onChange={(e) => updateLocalField('footerContent', e.target.value)}
                          className="w-full p-6 bg-slate-50 dark:bg-slate-900 rounded-[30px] border border-slate-200 dark:border-slate-800 font-bold text-sm outline-none focus:ring-4 focus:ring-sky-500/10 h-32 text-slate-900 dark:text-white"
                          placeholder="Footer about text..."
                        />
                     ) : (
                        <p className="p-6 bg-slate-50 dark:bg-slate-900/50 rounded-[30px] text-sm font-bold italic text-slate-600 dark:text-slate-400">
                           {localData.footerContent || 'No footer description set.'}
                        </p>
                     )}
                  </div>

                  <div className="space-y-6">
                     <div className="flex justify-between items-center px-2">
                        <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Quick Links</label>
                        {isEditMode && (
                           <button 
                             onClick={() => {
                               const links = localData.footerLinks || [];
                               updateLocalField('footerLinks', [...links, { title: 'New Link', url: '' }]);
                             }}
                             className="text-sky-500 font-black text-[10px] uppercase flex items-center gap-1"
                           >
                             <Plus size={12} /> Add Link
                           </button>
                        )}
                     </div>
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {(localData.footerLinks || []).map((link, idx) => (
                           <div key={idx} className="p-4 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
                              {isEditMode ? (
                                 <>
                                    <input 
                                      value={link.title} 
                                      onChange={(e) => {
                                        const links = [...(localData.footerLinks || [])];
                                        links[idx].title = e.target.value;
                                        updateLocalField('footerLinks', links);
                                      }}
                                      className="w-full p-3 bg-white dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 font-black text-[10px] uppercase outline-none"
                                      placeholder="Link Title"
                                    />
                                    <input 
                                      value={link.url} 
                                      onChange={(e) => {
                                        const links = [...(localData.footerLinks || [])];
                                        links[idx].url = e.target.value;
                                        updateLocalField('footerLinks', links);
                                      }}
                                      className="w-full p-3 bg-white dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 font-bold text-[10px] outline-none"
                                      placeholder="URL"
                                    />
                                    <button 
                                      onClick={() => {
                                        const links = (localData.footerLinks || []).filter((_, i) => i !== idx);
                                        updateLocalField('footerLinks', links);
                                      }}
                                      className="text-red-500 font-black text-[9px] uppercase px-2"
                                    >
                                      Remove
                                    </button>
                                 </>
                              ) : (
                                 <div className="flex items-center justify-between">
                                    <span className="font-black text-[10px] uppercase text-slate-700 dark:text-slate-300">{link.title}</span>
                                    <span className="text-[9px] font-bold text-slate-400 truncate max-w-[150px]">{link.url}</span>
                                 </div>
                              )}
                           </div>
                        ))}
                     </div>
                  </div>
               </div>

               {/* Footer Copyright Editor */}
               <div className="pt-8 md:pt-10 border-t border-slate-200 dark:border-slate-800">
                  <h5 className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-6 md:mb-8 px-2">Legal & Footer Identity</h5>
                  <div className="space-y-4">
                     <label className="text-[9px] font-black uppercase text-slate-400 px-2 truncate block">Footer Copyright Text</label>
                     <input 
                        type="text" 
                        value={localData.copyrightText || ''} 
                        onChange={(e) => updateLocalField('copyrightText', e.target.value)} 
                        disabled={!isEditMode} 
                        className="w-full p-5 bg-white dark:bg-slate-900 rounded-2xl border-2 border-slate-200 dark:border-slate-800 font-bold text-sm text-slate-900 dark:text-white outline-none focus:ring-4 focus:ring-accent/10 transition-all shadow-sm"
                        placeholder="© ২০২৬ বাগপুর মাছুম আলী প্রামাণিক উচ্চ বিদ্যালয়। সর্বস্বত্ব সংরক্ষিত।"
                     />
                     <p className="text-[9px] text-slate-400 font-bold italic px-2">This text appears at the very bottom of the website footer.</p>
                  </div>
               </div>
            </div>
          </div>
        )}

        {activeTab === 'about' && <PageEditor title="About School" contentField="aboutContent" pdfField="aboutPdfUrl" isEditMode={isEditMode} localData={localData} updateLocalField={updateLocalField} setUploading={setUploading} optimizeDriveLink={optimizeDriveLink} />}

            {activeTab === 'administration' && (
              <div className="space-y-10 md:space-y-12 animate-in fade-in duration-500">
                <PageEditor title="Administration Registry" contentField="administrationContent" pdfField="administrationPdfUrl" isEditMode={isEditMode} localData={localData} updateLocalField={updateLocalField} setUploading={setUploading} optimizeDriveLink={optimizeDriveLink} />
                <div className="p-6 md:p-8 bg-white dark:bg-slate-950 rounded-[30px] md:rounded-[40px] border shadow-xl text-center">
                  <h5 className="text-lg md:text-xl font-black uppercase text-accent tracking-tighter mb-6 truncate">Head Teacher</h5>
                  <div className="max-w-xs mx-auto"><PersonnelCard person={localData.headTeacher || { id: 'head', name: 'N/A', designation: 'Principal', image: '' }} isEditMode={isEditMode} onUpdate={(f) => updateLocalField('headTeacher', { ...localData.headTeacher, ...f })} onDelete={() => updateLocalField('headTeacher', undefined)} setUploading={setUploading} confirmUpload={confirmUpload} /></div>
                </div>
                <PersonnelManager title="Assistant Head" category="assistantHeadTeachers" localData={localData} isEditMode={isEditMode} isAddingItem={isAddingItem} addItem={addItem} updateItem={updateItem} executeDelete={executeDelete} setUploading={setUploading} confirmUpload={confirmUpload} />
                <PersonnelManager title="Governing Body" category="governingBody" localData={localData} isEditMode={isEditMode} isAddingItem={isAddingItem} addItem={addItem} updateItem={updateItem} executeDelete={executeDelete} setUploading={setUploading} confirmUpload={confirmUpload} />
                <PersonnelManager title="Committee" category="committeeMembers" localData={localData} isEditMode={isEditMode} isAddingItem={isAddingItem} addItem={addItem} updateItem={updateItem} executeDelete={executeDelete} setUploading={setUploading} confirmUpload={confirmUpload} />
              </div>
            )}

            {activeTab === 'teachers' && <PersonnelManager title="Faculty Members" category="faculty" localData={localData} isEditMode={isEditMode} isAddingItem={isAddingItem} addItem={addItem} updateItem={updateItem} executeDelete={executeDelete} setUploading={setUploading} confirmUpload={confirmUpload} />}

        {activeTab === 'academics' && (
          <div className="space-y-10 md:space-y-12 animate-in fade-in duration-500">
            <PageEditor title="Academic Framework" contentField="academicsContent" pdfField="academicsPdfUrl" isEditMode={isEditMode} localData={localData} updateLocalField={updateLocalField} setUploading={setUploading} optimizeDriveLink={optimizeDriveLink} />
            
            <SectionTitle icon="📚">Syllabus</SectionTitle>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 p-5 md:p-6 bg-slate-50 dark:bg-slate-950 rounded-[30px] md:rounded-[40px] border">
               {isEditMode && (
                 <button 
                   onClick={() => addItem('syllabuses', { title: 'New Syllabus', targetClass: 'Class 6', url: '' })} 
                   disabled={isAddingItem === 'syllabuses'}
                   className="col-span-full py-4 bg-emerald-500 text-white rounded-2xl font-black text-[11px] uppercase shadow-[0_4px_0_0_rgba(16,185,129,0.4)] active:shadow-none active:translate-y-1 hover:translate-y-[-2px] hover:shadow-[0_6px_0_0_rgba(16,185,129,0.4)] transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                 >
                   {isAddingItem === 'syllabuses' ? (
                     <>
                       <Loader2 size={14} className="animate-spin" />
                       <span>Adding...</span>
                     </>
                   ) : (
                     <>
                       <Plus size={14} strokeWidth={3} />
                       <span>Add Syllabus</span>
                     </>
                   )}
                 </button>
               )}
               {localData.syllabuses.map(s => (
                 <div key={s.id} className="p-5 md:p-6 bg-white dark:bg-slate-900 rounded-3xl border shadow-lg space-y-4 overflow-hidden">
                    <input value={s.title} onChange={e => updateItem('syllabuses', s.id, { title: e.target.value })} disabled={!isEditMode} className="w-full p-3 font-black text-sm bg-transparent border-b outline-none break-words" />
                    <select 
                      value={s.targetClass} 
                      onChange={e => updateItem('syllabuses', s.id, { targetClass: e.target.value })} 
                      disabled={!isEditMode} 
                      className="w-full p-2 text-[10px] font-black uppercase bg-white dark:bg-slate-900 dark:text-white rounded-lg outline-none"
                    >
                      {CLASS_LIST.map(c => <option key={c} value={c} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">{c}</option>)}
                    </select>
                    {isEditMode && <MockupResourcePicker label="PDF Link" currentUrl={s.url} onUpdate={url => updateItem('syllabuses', s.id, { url })} setUploading={setUploading} optimizeDriveLink={optimizeDriveLink} confirmUpload={confirmUpload} />}
                    {isEditMode && <button onClick={() => executeDelete(s.id, 'syllabuses', s.title)} className="text-red-500 text-[9px] font-black uppercase truncate">Delete</button>}
                 </div>
               ))}
            </div>

            <SectionTitle icon="📅">Routines</SectionTitle>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 p-5 md:p-6 bg-slate-50 dark:bg-slate-950 rounded-[30px] md:rounded-[40px] border">
               {isEditMode && (
                 <button 
                   onClick={() => addItem('classRoutines', { title: 'New Routine', targetClass: 'Class 6', url: '' })} 
                   disabled={isAddingItem === 'classRoutines'}
                   className="col-span-full py-4 bg-green-500 text-white rounded-2xl font-black text-[11px] uppercase shadow-md flex items-center justify-center gap-2 disabled:opacity-50"
                 >
                   {isAddingItem === 'classRoutines' ? (
                     <>
                       <Loader2 size={14} className="animate-spin" />
                       <span>Adding...</span>
                     </>
                   ) : (
                     <>
                       <Plus size={14} strokeWidth={3} />
                       <span>Add Routine</span>
                     </>
                   )}
                 </button>
               )}
               {localData.classRoutines.map(r => (
                 <div key={r.id} className="p-5 md:p-6 bg-white dark:bg-slate-900 rounded-3xl border shadow-lg space-y-4 overflow-hidden">
                    <input value={r.title} onChange={e => updateItem('classRoutines', r.id, { title: e.target.value })} disabled={!isEditMode} className="w-full p-3 font-black text-sm bg-transparent border-b outline-none break-words" />
                    <select 
                      value={r.targetClass} 
                      onChange={e => updateItem('classRoutines', r.id, { targetClass: e.target.value })} 
                      disabled={!isEditMode} 
                      className="w-full p-2 text-[10px] font-black uppercase bg-white dark:bg-slate-900 dark:text-white rounded-lg outline-none"
                    >
                      {CLASS_LIST.map(c => <option key={c} value={c} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">{c}</option>)}
                    </select>
                    {isEditMode && <MockupResourcePicker label="PDF Link" currentUrl={r.url} onUpdate={url => updateItem('classRoutines', r.id, { url })} setUploading={setUploading} optimizeDriveLink={optimizeDriveLink} confirmUpload={confirmUpload} />}
                    {isEditMode && <button onClick={() => executeDelete(r.id, 'classRoutines', r.title)} className="text-red-500 text-[9px] font-black uppercase truncate">Delete</button>}
                 </div>
               ))}
            </div>
          </div>
        )}

        {activeTab === 'co-curricular' && <PageEditor title="Curricular Programs" contentField="coCurricularContent" pdfField="coCurricularPdfUrl" isEditMode={isEditMode} localData={localData} updateLocalField={updateLocalField} setUploading={setUploading} optimizeDriveLink={optimizeDriveLink} />}

        {activeTab === 'admission' && (
          <div className="space-y-10 md:space-y-12 animate-in fade-in duration-500">
            <div className={`p-8 md:p-10 rounded-[30px] md:rounded-[40px] flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl text-white ${localData.isAdmissionOpen ? 'bg-emerald-600' : 'bg-red-600'}`}>
              <div className="text-center md:text-left">
                <h4 className="text-2xl md:text-3xl font-black uppercase tracking-tighter truncate">Admission Portal</h4>
                <p className="text-[10px] uppercase opacity-70 font-black tracking-widest mt-1">Status: {localData.isAdmissionOpen ? 'Open' : 'Closed'}</p>
              </div>
              <button onClick={() => updateLocalField('isAdmissionOpen', !localData.isAdmissionOpen)} disabled={!isEditMode} className="shrink-0 px-8 py-4 bg-white text-slate-900 rounded-2xl font-black text-[10px] uppercase shadow-xl transition-all hover:scale-105 active:scale-95">Toggle Intake</button>
            </div>
            {isEditMode && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 p-6 md:p-10 bg-slate-50 dark:bg-slate-950 rounded-[30px] md:rounded-[40px] border shadow-inner">
                <div className="space-y-2"><label className="text-[10px] font-black uppercase text-slate-400 tracking-widest px-2 truncate block">Button Text</label><input value={localData.admissionButtonText} onChange={(e) => updateLocalField('admissionButtonText', e.target.value)} className="w-full p-4 border-2 border-slate-200 dark:border-slate-800 rounded-2xl font-black text-sm text-slate-900 dark:text-white bg-white dark:bg-slate-900 break-words shadow-sm outline-none focus:ring-4 focus:ring-accent/10" /></div>
                <div className="space-y-2"><label className="text-[10px] font-black uppercase text-slate-400 tracking-widest px-2 truncate block">External Form URL</label><input value={localData.admissionFormUrl} onChange={(e) => updateLocalField('admissionFormUrl', e.target.value)} className="w-full p-4 border-2 border-slate-200 dark:border-slate-800 rounded-2xl font-black text-[10px] text-slate-900 dark:text-white bg-white dark:bg-slate-900 break-all shadow-sm outline-none focus:ring-4 focus:ring-accent/10" /></div>
              </div>
            )}
            <PageEditor title="Admission Policy" contentField="admissionInfo" pdfField="admissionPdfUrl" isEditMode={isEditMode} localData={localData} updateLocalField={updateLocalField} setUploading={setUploading} optimizeDriveLink={optimizeDriveLink} />
          </div>
        )}

        {activeTab === 'gallery' && (
          <div className="space-y-8 md:space-y-12 animate-in fade-in duration-500 flex flex-col lg:flex-row gap-8">
            <FolderSidebar 
              folders={localData.galleryFolders || []} 
              activeFolderId={activeGalleryFolderId} 
              onSelect={setActiveGalleryFolderId}
              onAdd={(name) => {
                const newFolder: Folder = { id: Date.now().toString(), name, createdAt: new Date().toISOString() };
                updateLocalField('galleryFolders', [...(localData.galleryFolders || []), newFolder]);
              }}
              onDelete={(id) => {
                updateLocalField('galleryFolders', (localData.galleryFolders || []).filter(f => f.id !== id));
                updateLocalField('gallery', localData.gallery.map(item => item.folderId === id ? { ...item, folderId: undefined } : item));
                if (activeGalleryFolderId === id) setActiveGalleryFolderId('all');
              }}
              onRename={(id, name) => {
                updateLocalField('galleryFolders', (localData.galleryFolders || []).map(f => f.id === id ? { ...f, name } : f));
              }}
            />
            
            <div className="flex-grow space-y-8 md:space-y-12 min-w-0">
              <SectionTitle icon="📸">Multimedia</SectionTitle>
              {isEditMode && <label className="block p-8 md:p-12 border-4 border-dashed rounded-[35px] md:rounded-[50px] text-center bg-sky-50 dark:bg-sky-950/20 border-sky-300 dark:border-sky-900 cursor-pointer hover:bg-sky-100 transition-all">
                <span className="font-black uppercase text-xs md:text-sm text-sky-600 tracking-widest break-words">Upload Batch Photos {activeGalleryFolderId !== 'all' && activeGalleryFolderId !== 'uncategorized' ? `to Folder` : ''}</span>
                <input type="file" multiple accept="image/*" className="hidden" onChange={async (e) => {
                  if (!e.target.files) return; setUploading(true);
                  const folderToAssign = (activeGalleryFolderId === 'all' || activeGalleryFolderId === 'uncategorized') ? undefined : activeGalleryFolderId;
                  const newItems: GalleryItem[] = [];
                  for (let i = 0; i < e.target.files.length; i++) {
                    const url = await uploadFile(e.target.files[i], 'gallery');
                    if (url) {
                      newItems.push({ id: Math.random().toString(), url, type: 'image', caption: 'Photo', folderId: folderToAssign });
                    }
                  }
                  if (newItems.length > 0) {
                    updateLocalField('gallery', [...newItems, ...localData.gallery]);
                  }
                  setUploading(false);
                }} />
              </label>}
              
              <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
                {localData.gallery
                  .filter(item => {
                    if (activeGalleryFolderId === 'all') return true;
                    if (activeGalleryFolderId === 'uncategorized') return !item.folderId;
                    return item.folderId === activeGalleryFolderId;
                  })
                  .map(item => (
                  <div key={item.id} className="relative aspect-square rounded-2xl md:rounded-[30px] overflow-hidden border-2 shadow-xl group bg-slate-100 flex flex-col">
                    <div className="relative flex-grow overflow-hidden">
                      <img src={item.url} className="w-full h-full object-cover" alt="Gallery" referrerPolicy="no-referrer" />
                      {isEditMode && (
                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center p-3 space-y-2">
                           <select 
                              value={item.folderId || 'uncategorized'} 
                              onChange={e => updateItem('gallery', item.id, { folderId: e.target.value === 'uncategorized' ? undefined : e.target.value })}
                              className="w-full p-2 bg-white dark:bg-slate-900 dark:text-white rounded-lg text-[8px] font-black uppercase outline-none truncate"
                           >
                              <option value="uncategorized" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">No Folder</option>
                              {(localData.galleryFolders || []).map(f => <option key={f.id} value={f.id} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">{f.name}</option>)}
                           </select>
                           <button onClick={() => executeDelete(item.id, 'gallery', 'Photo')} className="w-full py-2 bg-red-600 text-white rounded-lg font-black text-[8px] uppercase truncate">Remove</button>
                        </div>
                      )}
                    </div>
                    {isEditMode && (
                      <div className="p-2 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800">
                        <input 
                          type="text" 
                          value={item.caption || ''} 
                          onChange={(e) => updateItem('gallery', item.id, { caption: e.target.value })}
                          placeholder="Image Note..."
                          className="w-full p-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-[9px] font-bold text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-accent/20"
                        />
                      </div>
                    )}
                  </div>
                ))}
                {localData.gallery.length === 0 && <p className="col-span-full py-16 text-center opacity-40 font-black uppercase tracking-widest italic text-sm">Gallery Empty</p>}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'corner' && (
          <div className="space-y-10 md:space-y-12 animate-in fade-in duration-500">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <SectionTitle icon="📢">Notices</SectionTitle>
              {isEditMode && (
                <button 
                  onClick={() => addItem('notices', { title: 'New Circular', date: new Date().toLocaleDateString(), content: 'Insert content...', important: false })} 
                  disabled={isAddingItem === 'notices'}
                  className="shrink-0 px-5 md:px-6 py-3 bg-heading text-white rounded-2xl font-black text-[10px] uppercase shadow-xl flex items-center justify-center gap-2 hover:brightness-110 transition-all disabled:opacity-50"
                >
                  {isAddingItem === 'notices' ? (
                    <>
                      <Loader2 size={14} className="animate-spin" />
                      <span>Publishing...</span>
                    </>
                  ) : (
                    <>
                      <Plus size={14} strokeWidth={3} />
                      <span>New Notice</span>
                    </>
                  )}
                </button>
              )}
            </div>
            <div className="space-y-6">
              {localData.notices.map(notice => (
                <div key={notice.id} className={`p-6 md:p-8 rounded-[30px] md:rounded-[40px] border shadow-xl space-y-6 ${notice.important ? 'bg-red-50 dark:bg-red-950/20 border-red-200' : 'bg-white dark:bg-slate-950 border-slate-200'} overflow-hidden min-w-0`}>
                  {isEditMode ? (
                    <div className="space-y-4 min-w-0">
                      <input value={notice.title} onChange={(e) => updateItem('notices', notice.id, { title: e.target.value })} className="w-full p-4 border-2 border-slate-200 dark:border-slate-800 rounded-2xl font-black text-base md:text-lg bg-white dark:bg-slate-900 outline-none break-words text-slate-900 dark:text-white shadow-sm focus:ring-4 focus:ring-accent/10" placeholder="Title" />
                      <textarea value={notice.content} onChange={(e) => updateItem('notices', notice.id, { content: e.target.value })} className="w-full p-4 border-2 border-slate-200 dark:border-slate-800 rounded-2xl h-32 font-bold bg-white dark:bg-slate-900 outline-none break-words text-sm text-slate-900 dark:text-white shadow-sm focus:ring-4 focus:ring-accent/10" placeholder="Content..." />
                      <div className="flex flex-wrap gap-4 md:gap-6 items-center px-1">
                        <label className="flex items-center gap-2 font-black text-[9px] md:text-[10px] uppercase text-red-500 shrink-0"><input type="checkbox" checked={notice.important} onChange={e => updateItem('notices', notice.id, { important: e.target.checked })} /> Urgent</label>
                        <div className="flex-grow min-w-[150px]">
                          <MockupResourcePicker label="Attachment" currentUrl={notice.attachmentUrl} onUpdate={url => updateItem('notices', notice.id, { attachmentUrl: url })} setUploading={setUploading} optimizeDriveLink={optimizeDriveLink} confirmUpload={confirmUpload} />
                        </div>
                        <button onClick={() => executeDelete(notice.id, 'notices', notice.title)} className="ml-auto text-red-500 font-black text-[9px] md:text-[10px] uppercase truncate">Delete</button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4 min-w-0">
                      <div className="flex flex-wrap gap-3 items-center">
                        {notice.important && <span className="bg-red-600 text-white px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest animate-pulse shadow-lg shrink-0">Urgent</span>}
                        <span className="text-[9px] md:text-[10px] font-black text-slate-400 uppercase shrink-0">{notice.date}</span>
                      </div>
                      <h5 className="text-xl md:text-2xl font-black uppercase tracking-tighter break-words leading-tight">{notice.title}</h5>
                      <p className="font-bold opacity-60 line-clamp-2 break-words text-sm">{notice.content}</p>
                      <div className="flex items-center gap-2 mt-2 truncate">
                        <FileTypeIcon url={notice.attachmentUrl} />
                        <span className="text-[9px] md:text-[10px] font-bold opacity-50 truncate">{notice.attachmentUrl ? 'Attached' : 'No Attachment'}</span>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>

            <SectionTitle icon="📰">Events</SectionTitle>
            <div className="p-6 md:p-8 bg-slate-50 dark:bg-slate-950 rounded-[30px] md:rounded-[40px] border space-y-6">
               {isEditMode && (
                 <button 
                   onClick={() => addItem('newsEvents', { title: 'Upcoming Event', date: 'Date', imageUrl: '', content: 'Description' })} 
                   disabled={isAddingItem === 'newsEvents'}
                   className="w-full py-4 bg-emerald-500 text-white rounded-2xl font-black text-[11px] uppercase shadow-xl flex items-center justify-center gap-2 disabled:opacity-50"
                 >
                   {isAddingItem === 'newsEvents' ? (
                     <>
                       <Loader2 size={14} className="animate-spin" />
                       <span>Logging...</span>
                     </>
                   ) : (
                     <>
                       <Plus size={14} strokeWidth={3} />
                       <span>Log New Event</span>
                     </>
                   )}
                 </button>
               )}
               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {localData.newsEvents.map(ev => (
                    <div key={ev.id} className="p-5 md:p-6 bg-white dark:bg-slate-900 rounded-3xl border shadow-lg space-y-4 overflow-hidden">
                       <img src={ev.imageUrl || 'https://via.placeholder.com/400'} className="w-full aspect-video object-cover rounded-2xl mb-4" referrerPolicy="no-referrer" />
                       {isEditMode ? <div className="space-y-4">
                          <input value={ev.title} onChange={e => updateItem('newsEvents', ev.id, { title: e.target.value })} className="w-full p-2 border-2 border-slate-200 dark:border-slate-800 rounded-xl font-black text-sm break-words text-slate-900 dark:text-white bg-white dark:bg-slate-900 shadow-sm" placeholder="Title" />
                          <textarea value={ev.content} onChange={e => updateItem('newsEvents', ev.id, { content: e.target.value })} className="w-full p-2 border-2 border-slate-200 dark:border-slate-800 rounded-xl text-xs font-bold break-words h-24 text-slate-900 dark:text-white bg-white dark:bg-slate-900 shadow-sm" placeholder="Body..." />
                          <MockupResourcePicker label="Image Source" currentUrl={ev.imageUrl} onUpdate={url => updateItem('newsEvents', ev.id, { imageUrl: url })} setUploading={setUploading} optimizeDriveLink={optimizeDriveLink} confirmUpload={confirmUpload} />
                          <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                             <MockupResourcePicker label="Doc Attachment" currentUrl={ev.attachmentUrl} onUpdate={url => updateItem('newsEvents', ev.id, { attachmentUrl: url })} setUploading={setUploading} optimizeDriveLink={optimizeDriveLink} confirmUpload={confirmUpload} />
                          </div>
                          <button onClick={() => executeDelete(ev.id, 'newsEvents', ev.title)} className="text-red-500 font-black text-[9px] uppercase truncate">Remove</button>
                       </div> : <h5 className="font-black text-sm uppercase break-words leading-tight">{ev.title}</h5>}
                    </div>
                  ))}
               </div>
            </div>

            <SectionTitle icon="🏆">Results</SectionTitle>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
               <div className="space-y-6 p-6 md:p-8 bg-white dark:bg-slate-950 border rounded-[30px] md:rounded-[40px] shadow-xl overflow-hidden min-w-0">
                  <div className="flex justify-between items-center gap-2">
                    <h5 className="font-black uppercase tracking-tighter truncate">Exams</h5>
                    {isEditMode && (
                      <button 
                        onClick={() => addItem('exams', { title: 'Exam Name', targetClass: 'Class 6', targetSection: 'Morning', date: 'Dec 20', attachmentUrl: '' })} 
                        disabled={isAddingItem === 'exams'}
                        className="shrink-0 px-4 py-2 bg-slate-900 text-white rounded-xl text-[9px] font-black uppercase tracking-widest flex items-center gap-2 disabled:opacity-50"
                      >
                        {isAddingItem === 'exams' ? (
                          <>
                            <Loader2 size={10} className="animate-spin" />
                            <span>Adding...</span>
                          </>
                        ) : (
                          <>
                            <Plus size={10} strokeWidth={3} />
                            <span>Add</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                  <div className="space-y-4">
                     {localData.exams.map(ex => (
                       <div key={ex.id} className="p-4 bg-slate-50 dark:bg-slate-900 rounded-2xl border space-y-3 overflow-hidden">
                          <input value={ex.title} onChange={e => updateItem('exams', ex.id, { title: e.target.value })} disabled={!isEditMode} className="w-full font-black text-xs bg-transparent border-b outline-none break-words" />
                          <div className="flex gap-2">
                             <select 
                               value={ex.targetClass} 
                               onChange={e => updateItem('exams', ex.id, { targetClass: e.target.value })} 
                               disabled={!isEditMode} 
                               className="w-1/2 p-2 text-[9px] font-black uppercase bg-white dark:bg-slate-900 dark:text-white rounded-lg outline-none"
                             >
                               {CLASS_LIST.map(c => <option key={c} value={c} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">{c}</option>)}
                             </select>
                             <input value={ex.date} onChange={e => updateItem('exams', ex.id, { date: e.target.value })} disabled={!isEditMode} className="w-1/2 p-2 text-[9px] font-black bg-white dark:bg-slate-800 rounded outline-none" placeholder="Date" />
                          </div>
                          {isEditMode && <MockupResourcePicker label="Routine File" currentUrl={ex.attachmentUrl} onUpdate={url => updateItem('exams', ex.id, { attachmentUrl: url })} setUploading={setUploading} optimizeDriveLink={optimizeDriveLink} confirmUpload={confirmUpload} />}
                          {isEditMode && <button onClick={() => executeDelete(ex.id, 'exams', ex.title)} className="text-red-500 text-[8px] font-black uppercase truncate">Delete</button>}
                       </div>
                     ))}
                  </div>
               </div>
               <div className="space-y-6 p-6 md:p-8 bg-white dark:bg-slate-950 border rounded-[30px] md:rounded-[40px] shadow-xl overflow-hidden min-w-0">
                  <div className="flex justify-between items-center gap-2">
                    <h5 className="font-black uppercase tracking-tighter truncate">Results</h5>
                    {isEditMode && (
                      <button 
                        onClick={() => addItem('results', { studentName: 'Name', studentRoll: '001', gpa: '5.00', targetClass: 'Class 6', date: new Date().toLocaleDateString(), attachmentUrl: '' })} 
                        disabled={isAddingItem === 'results'}
                        className="shrink-0 px-4 py-2 bg-accent text-white rounded-xl text-[9px] font-black uppercase tracking-widest flex items-center gap-2 disabled:opacity-50"
                      >
                        {isAddingItem === 'results' ? (
                          <>
                            <Loader2 size={10} className="animate-spin" />
                            <span>Adding...</span>
                          </>
                        ) : (
                          <>
                            <Plus size={10} strokeWidth={3} />
                            <span>Result</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                  <div className="space-y-4">
                     {localData.results.map(res => (
                       <div key={res.id} className="p-4 bg-slate-50 dark:bg-slate-900 rounded-2xl border space-y-3 overflow-hidden">
                          <div className="flex gap-2 min-w-0"><input value={res.studentName} onChange={e => updateItem('results', res.id, { studentName: e.target.value })} disabled={!isEditMode} className="flex-grow font-black text-xs bg-transparent border-b outline-none break-words" placeholder="Name" /><input value={res.gpa} onChange={e => updateItem('results', res.id, { gpa: e.target.value })} disabled={!isEditMode} className="w-12 font-black text-xs bg-transparent border-b text-right text-accent outline-none shrink-0" placeholder="GPA" /></div>
                          <div className="flex gap-2">
                             <input value={res.studentRoll} onChange={e => updateItem('results', res.id, { studentRoll: e.target.value })} disabled={!isEditMode} className="w-1/2 p-2 text-[9px] font-black bg-white dark:bg-slate-800 rounded outline-none truncate" placeholder="Roll No" />
                             <select 
                               value={res.targetClass} 
                               onChange={e => updateItem('results', res.id, { targetClass: e.target.value })} 
                               disabled={!isEditMode} 
                               className="w-1/2 p-2 text-[9px] font-black uppercase bg-white dark:bg-slate-900 dark:text-white rounded-lg outline-none"
                             >
                               {CLASS_LIST.map(c => <option key={c} value={c} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">{c}</option>)}
                             </select>
                          </div>
                          {isEditMode && <MockupResourcePicker label="Sheet File" currentUrl={res.attachmentUrl} onUpdate={url => updateItem('results', res.id, { attachmentUrl: url })} setUploading={setUploading} optimizeDriveLink={optimizeDriveLink} confirmUpload={confirmUpload} />}
                          {isEditMode && <button onClick={() => executeDelete(res.id, 'results', res.studentName)} className="text-red-500 text-[8px] font-black uppercase truncate">Remove</button>}
                       </div>
                     ))}
                  </div>
               </div>
            </div>
          </div>
        )}

        {activeTab === 'office_profiles' && (
          <div className="space-y-10 md:space-y-12 animate-in fade-in duration-500 flex flex-col xl:flex-row gap-8">
             <FolderSidebar 
              folders={localData.officeFolders || []} 
              activeFolderId={activeOfficeFolderId} 
              onSelect={setActiveOfficeFolderId}
              onAdd={(name) => {
                const newFolder: Folder = { id: Date.now().toString(), name, createdAt: new Date().toISOString() };
                updateLocalField('officeFolders', [...(localData.officeFolders || []), newFolder]);
              }}
              onDelete={(id) => {
                showDialog({
                  title: 'Delete Folder?',
                  message: 'Are you sure you want to delete this folder? Items inside will become uncategorized.',
                  type: 'danger',
                  confirmText: 'Delete',
                  onConfirm: () => {
                    updateLocalField('officeFolders', (localData.officeFolders || []).filter(f => f.id !== id));
                    updateLocalField('officeProfiles', localData.officeProfiles.map(item => item.folderId === id ? { ...item, folderId: undefined } : item));
                    if (activeOfficeFolderId === id) setActiveOfficeFolderId('all');
                  }
                });
              }}
              onRename={(id, name) => {
                updateLocalField('officeFolders', (localData.officeFolders || []).map(f => f.id === id ? { ...f, name } : f));
              }}
            />

            <div className="flex-grow space-y-10 md:space-y-12 min-w-0">
               <SectionTitle icon="💼">Portals</SectionTitle>

               {/* Teacher Attendance Extra Section */}
               <div className="p-6 md:p-10 bg-white dark:bg-slate-950 rounded-[30px] md:rounded-[40px] border-2 border-dashed border-accent/30 shadow-xl space-y-6 md:space-y-8">
                  <div className="flex items-center justify-between gap-4">
                     <h5 className="text-sm md:text-base font-black uppercase tracking-tighter text-accent">Teacher Attendance Portal</h5>
                     <div className="flex items-center gap-3">
                        <span className="text-[9px] font-black uppercase text-slate-400">Public Access</span>
                        <button 
                          onClick={() => updateLocalField('isAttendancePublic', !localData.isAttendancePublic)} 
                          disabled={!isEditMode}
                          className={`w-10 h-5 rounded-full transition-all flex items-center p-1 ${localData.isAttendancePublic ? 'bg-accent' : 'bg-slate-300'}`}
                        >
                           <div className={`w-3 h-3 bg-white rounded-full transition-transform ${localData.isAttendancePublic ? 'translate-x-5' : 'translate-x-0'}`} />
                        </button>
                     </div>
                  </div>
                  {isEditMode ? (
                    <MockupResourcePicker 
                      label="Attendance Website URL" 
                      currentUrl={localData.attendanceUrl} 
                      onUpdate={(url) => updateLocalField('attendanceUrl', url)} 
                      setUploading={setUploading} 
                      optimizeDriveLink={optimizeDriveLink} 
                      confirmUpload={confirmUpload}
                    />
                  ) : (
                    <div className="p-4 bg-slate-50 dark:bg-slate-900 rounded-2xl border flex items-center justify-between gap-4">
                       <span className="text-[10px] font-black text-slate-400 truncate">{localData.attendanceUrl || 'No attendance site linked'}</span>
                       {localData.attendanceUrl && <span className="px-3 py-1 bg-accent/20 text-accent rounded-lg text-[8px] font-black uppercase">Active</span>}
                    </div>
                  )}
                  <p className="text-[9px] font-bold text-slate-400 italic px-2">If Public Access is enabled, this link will appear on the Office Login page for everyone.</p>
               </div>
               
               {isEditMode && (
                 <div className="flex flex-wrap gap-4 p-6 md:p-10 bg-slate-50 dark:bg-slate-950 rounded-[35px] md:rounded-[45px] border shadow-inner">
                   <span className="w-full text-[10px] font-black uppercase text-slate-400 tracking-[0.2em] mb-2 px-1 truncate">Quick Add Portals:</span>
                   <button onClick={() => addItem('officeProfiles', { title: 'New Sheet', type: 'sheet', url: '', description: 'Spreadsheet', folderId: (activeOfficeFolderId === 'all' || activeOfficeFolderId === 'uncategorized') ? undefined : activeOfficeFolderId })} className="flex items-center gap-2 px-6 py-3 bg-emerald-500 text-white rounded-2xl font-black text-[10px] uppercase shadow-[0_4px_0_0_rgba(16,185,129,0.4)] active:shadow-none active:translate-y-1 hover:translate-y-[-2px] hover:shadow-[0_6px_0_0_rgba(16,185,129,0.4)] transition-all shrink-0">
                     <span className="text-lg">📊</span> Sheet
                   </button>
                   <button onClick={() => addItem('officeProfiles', { title: 'New Drive', type: 'drive', url: '', description: 'Cloud Folder', folderId: (activeOfficeFolderId === 'all' || activeOfficeFolderId === 'uncategorized') ? undefined : activeOfficeFolderId })} className="flex items-center gap-2 px-6 py-3 bg-blue-500 text-white rounded-2xl font-black text-[10px] uppercase shadow-[0_4px_0_0_rgba(59,130,246,0.4)] active:shadow-none active:translate-y-1 hover:translate-y-[-2px] hover:shadow-[0_6px_0_0_rgba(59,130,246,0.4)] transition-all shrink-0">
                     <span className="text-lg">☁️</span> Drive
                   </button>
                   <button onClick={() => addItem('officeProfiles', { title: 'New Form', type: 'form', url: '', description: 'Form', folderId: (activeOfficeFolderId === 'all' || activeOfficeFolderId === 'uncategorized') ? undefined : activeOfficeFolderId })} className="flex items-center gap-2 px-6 py-3 bg-purple-500 text-white rounded-2xl font-black text-[10px] uppercase shadow-[0_4px_0_0_rgba(168,85,247,0.4)] active:shadow-none active:translate-y-1 hover:translate-y-[-2px] hover:shadow-[0_6px_0_0_rgba(168,85,247,0.4)] transition-all shrink-0">
                     <span className="text-lg">📝</span> Form
                   </button>
                 </div>
               )}

               <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 md:gap-10">
                  {localData.officeProfiles
                    .filter(item => {
                      if (activeOfficeFolderId === 'all') return true;
                      if (activeOfficeFolderId === 'uncategorized') return !item.folderId;
                      return item.folderId === activeOfficeFolderId;
                    })
                    .map(profile => (
                    <div key={profile.id} className={`p-6 md:p-8 bg-white dark:bg-slate-950 rounded-[30px] md:rounded-[40px] border shadow-xl space-y-6 transition-all ${isEditMode ? 'border-sky-500/30 ring-4 ring-sky-500/5' : ''} overflow-hidden min-w-0`}>
                      {isEditMode ? (
                        <div className="space-y-6 min-w-0">
                           <div className="flex justify-between items-center gap-2">
                              <select 
                                value={profile.folderId || 'uncategorized'} 
                                onChange={e => updateItem('officeProfiles', profile.id, { folderId: e.target.value === 'uncategorized' ? undefined : e.target.value })}
                                className="p-2 bg-slate-50 dark:bg-slate-900 dark:text-white border border-slate-200 dark:border-slate-800 rounded-lg text-[8px] font-black uppercase outline-none max-w-[120px] truncate"
                              >
                                <option value="uncategorized" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">No Folder</option>
                                {(localData.officeFolders || []).map(f => <option key={f.id} value={f.id} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">{f.name}</option>)}
                              </select>
                              <button onClick={() => executeDelete(profile.id, 'officeProfiles', profile.title)} className="shrink-0 text-red-500 font-black text-[9px] uppercase px-5 py-2.5 bg-red-50 dark:bg-red-900/10 rounded-xl shadow-[0_4px_0_0_rgba(239,68,68,0.1)] active:shadow-none active:translate-y-1 hover:translate-y-[-1px] transition-all">
                                <span className="flex items-center gap-2">
                                  <span className="text-xs">🗑️</span> Remove
                                </span>
                              </button>
                           </div>

                           <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6">
                              <div className="space-y-2 min-w-0">
                                 <label className="text-[10px] font-black uppercase text-slate-400 truncate block">Type</label>
                                 <select 
                                   value={profile.type} 
                                   onChange={e => updateItem('officeProfiles', profile.id, { type: e.target.value })} 
                                   className="w-full p-4 border-2 border-slate-100 dark:border-slate-800 rounded-2xl font-black text-[10px] uppercase bg-slate-50 dark:bg-slate-900 dark:text-white shadow-inner outline-none focus:border-sky-500/30 transition-all"
                                 >
                                    <option value="drive" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Drive</option>
                                    <option value="sheet" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Sheet</option>
                                    <option value="form" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Form</option>
                                    <option value="image" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Image</option>
                                    <option value="govt_portal" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Govt.</option>
                                    <option value="other" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Other</option>
                                 </select>
                              </div>
                              <div className="space-y-2 min-w-0">
                                 <label className="text-[10px] font-black uppercase text-slate-400 truncate block">Label</label>
                                 <input value={profile.title} onChange={e => updateItem('officeProfiles', profile.id, { title: e.target.value })} className="w-full p-4 border-2 border-slate-100 dark:border-slate-800 rounded-2xl font-black text-sm shadow-inner bg-white dark:bg-slate-900 text-slate-900 dark:text-white break-words focus:border-sky-500/30 transition-all" placeholder="e.g. Budget" />
                              </div>
                           </div>

                           <MockupResourcePicker 
                              label="Target URL" 
                              currentUrl={profile.url} 
                              onUpdate={(url) => updateItem('officeProfiles', profile.id, { url })} 
                              setUploading={setUploading} 
                              optimizeDriveLink={optimizeDriveLink} 
                              confirmUpload={confirmUpload}
                           />

                           <div className="space-y-2 min-w-0">
                              <label className="text-[10px] font-black uppercase text-slate-400 px-2 truncate block">Purpose</label>
                              <textarea value={profile.description} onChange={e => updateItem('officeProfiles', profile.id, { description: e.target.value })} className="w-full p-4 border-2 border-slate-200 dark:border-slate-800 rounded-2xl text-xs h-24 font-bold italic bg-white dark:bg-slate-900 shadow-inner break-words text-slate-900 dark:text-white" placeholder="Short summary..." />
                           </div>
                        </div>
                      ) : (
                        <div className="flex flex-col h-full min-w-0">
                           <div className="flex items-center gap-4 md:gap-6 mb-6">
                              <div className="w-14 h-14 md:w-16 md:h-16 bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center text-2xl md:text-3xl shadow-lg shrink-0">
                                 <FileTypeIcon type={profile.type} url={profile.url} />
                              </div>
                              <div className="min-w-0 flex-grow">
                                 <h5 className="font-black text-xl md:text-2xl uppercase tracking-tighter leading-tight text-slate-900 dark:text-white break-words">{profile.title}</h5>
                                 <p className="text-[9px] text-slate-400 font-bold mt-1 md:mt-2 uppercase tracking-widest truncate">{profile.type.replace('_', ' ')}</p>
                              </div>
                           </div>
                           <p className="text-xs md:text-sm font-bold text-slate-500 dark:text-slate-400 italic mb-8 flex-grow break-words">"{profile.description}"</p>
                           <div className="pt-5 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                              <span className="text-[9px] font-black text-slate-300 uppercase break-all w-full sm:max-w-[200px]">{profile.url}</span>
                              <div className="shrink-0 px-4 py-2 bg-slate-900 text-white rounded-xl text-[9px] font-black uppercase tracking-widest">Preview Mode</div>
                           </div>
                        </div>
                      )}
                    </div>
                  ))}
                  {localData.officeProfiles.length === 0 && (
                    <div className="col-span-full py-16 text-center bg-slate-50 dark:bg-slate-950 rounded-[35px] md:rounded-[50px] border-4 border-dashed border-slate-100 dark:border-slate-900">
                      <p className="text-slate-400 font-black text-sm uppercase tracking-widest opacity-40 italic">Add your first portal card.</p>
                    </div>
                  )}
               </div>
            </div>
          </div>
        )}

        {activeTab === 'notifications' && (
          <div className="space-y-12 animate-in fade-in duration-500">
            <SectionTitle icon="🔔">Push Notifications</SectionTitle>
            
            <div className="bg-white dark:bg-slate-950 p-6 md:p-10 rounded-[40px] border shadow-xl space-y-8">
              <div className="flex items-center justify-between gap-4">
                <h5 className="text-lg font-black uppercase tracking-tighter">Home Popup Notification</h5>
                <button 
                  onClick={() => updateLocalField('homeNotification', { ...(localData.homeNotification || { id: 'home-notif', title: '', message: '', isActive: false }), isActive: !localData.homeNotification?.isActive })}
                  className={`px-6 py-3 rounded-2xl font-black text-[10px] uppercase transition-all ${localData.homeNotification?.isActive ? 'bg-emerald-500 text-white' : 'bg-slate-200 text-slate-500'}`}
                >
                  {localData.homeNotification?.isActive ? 'Active' : 'Disabled'}
                </button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase text-slate-400 px-2">Notification Title</label>
                    <input 
                      value={localData.homeNotification?.title || ''} 
                      onChange={e => updateLocalField('homeNotification', { ...(localData.homeNotification || { id: 'home-notif', title: '', message: '', isActive: false }), title: e.target.value })}
                      className="w-full p-4 border-2 border-slate-200 dark:border-slate-800 rounded-2xl font-black text-sm bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm outline-none focus:ring-4 focus:ring-accent/10"
                      placeholder="e.g. Welcome to BMAHS"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase text-slate-400 px-2">Message Content</label>
                    <textarea 
                      value={localData.homeNotification?.message || ''} 
                      onChange={e => updateLocalField('homeNotification', { ...(localData.homeNotification || { id: 'home-notif', title: '', message: '', isActive: false }), message: e.target.value })}
                      className="w-full p-4 border-2 border-slate-200 dark:border-slate-800 rounded-2xl font-bold text-sm bg-white dark:bg-slate-900 h-32 text-slate-900 dark:text-white shadow-sm outline-none focus:ring-4 focus:ring-accent/10"
                      placeholder="Enter the notification message..."
                    />
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase text-slate-400 px-2">Image URL (Optional)</label>
                    <MockupResourcePicker 
                      label="Upload Image" 
                      currentUrl={localData.homeNotification?.imageUrl} 
                      onUpdate={url => updateLocalField('homeNotification', { ...(localData.homeNotification || { id: 'home-notif', title: '', message: '', isActive: false }), imageUrl: url })}
                      setUploading={setUploading}
                      optimizeDriveLink={optimizeDriveLink}
                      confirmUpload={confirmUpload}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase text-slate-400 px-2">Confirm Button</label>
                      <input 
                        value={localData.homeNotification?.buttonText || 'OK'} 
                        onChange={e => updateLocalField('homeNotification', { ...(localData.homeNotification || { id: 'home-notif', title: '', message: '', isActive: false }), buttonText: e.target.value })}
                        className="w-full p-4 border-2 border-slate-200 dark:border-slate-800 rounded-2xl font-black text-sm text-slate-900 dark:text-white bg-white dark:bg-slate-900 shadow-sm outline-none focus:ring-4 focus:ring-accent/10"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase text-slate-400 px-2">Later Button</label>
                      <input 
                        value={localData.homeNotification?.laterButtonText || 'Later'} 
                        onChange={e => updateLocalField('homeNotification', { ...(localData.homeNotification || { id: 'home-notif', title: '', message: '', isActive: false }), laterButtonText: e.target.value })}
                        className="w-full p-4 border-2 border-slate-200 dark:border-slate-800 rounded-2xl font-black text-sm text-slate-900 dark:text-white bg-white dark:bg-slate-900 shadow-sm outline-none focus:ring-4 focus:ring-accent/10"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase text-slate-400 px-2">Redirection URL (Optional)</label>
                    <input 
                      value={localData.homeNotification?.linkUrl || ''} 
                      onChange={e => updateLocalField('homeNotification', { ...(localData.homeNotification || { id: 'home-notif', title: '', message: '', isActive: false }), linkUrl: e.target.value })}
                      className="w-full p-4 border-2 border-slate-200 dark:border-slate-800 rounded-2xl font-black text-sm text-slate-900 dark:text-white bg-white dark:bg-slate-900 shadow-sm outline-none focus:ring-4 focus:ring-accent/10"
                      placeholder="https://example.com/apply"
                    />
                  </div>
                </div>
              </div>
            </div>

            <SectionTitle icon="👨‍🏫">Teacher Portal Links</SectionTitle>
            <div className="bg-slate-50 dark:bg-slate-950 p-6 md:p-10 rounded-[40px] border space-y-8">
              <div className="flex justify-between items-center">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest italic">These links will appear as floating buttons in the Teacher Dashboard.</p>
                <button 
                  onClick={() => addItem('teacherPortalLinks', { name: 'New Link', url: '', isActive: true })}
                  className="px-6 py-3 bg-sky-500 text-white rounded-2xl font-black text-[10px] uppercase shadow-lg"
                >
                  + Add Link
                </button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {(localData.teacherPortalLinks || []).map(link => (
                  <div key={link.id} className="p-6 bg-white dark:bg-slate-900 rounded-3xl border shadow-lg space-y-4">
                    <div className="flex justify-between items-center">
                      <input 
                        value={link.name} 
                        onChange={e => updateItem('teacherPortalLinks', link.id, { name: e.target.value })}
                        className="font-black text-sm uppercase bg-transparent border-b outline-none"
                        placeholder="Link Name"
                      />
                      <button 
                        onClick={() => updateItem('teacherPortalLinks', link.id, { isActive: !link.isActive })}
                        className={`px-3 py-1 rounded-full text-[8px] font-black uppercase ${link.isActive ? 'bg-emerald-500 text-white' : 'bg-slate-200 text-slate-500'}`}
                      >
                        {link.isActive ? 'Active' : 'Hidden'}
                      </button>
                    </div>
                    <input 
                      value={link.url} 
                      onChange={e => updateItem('teacherPortalLinks', link.id, { url: e.target.value })}
                      className="w-full p-3 border rounded-xl text-[10px] font-bold text-sky-500 bg-slate-50 dark:bg-slate-950"
                      placeholder="https://..."
                    />
                    <button 
                      onClick={() => executeDelete(link.id, 'teacherPortalLinks', link.name)}
                      className="text-red-500 font-black text-[9px] uppercase"
                    >
                      Delete Link
                    </button>
                  </div>
                ))}
                {(localData.teacherPortalLinks || []).length === 0 && (
                  <div className="col-span-full py-12 text-center border-2 border-dashed rounded-3xl opacity-40">
                    <p className="font-black uppercase text-[10px] tracking-widest">No teacher portal links added.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="space-y-12 md:space-y-16 animate-in fade-in duration-500">
             {/* Section: Stats */}
             <div className="space-y-8 md:space-y-10">
                <SectionTitle icon="📊">Quick Stats</SectionTitle>
                <div className="p-6 md:p-10 bg-white dark:bg-slate-950 rounded-[30px] md:rounded-[40px] border shadow-xl space-y-8 md:space-y-10">
                   <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
                      <div className="space-y-2">
                         <label className="text-[9px] md:text-[10px] font-black uppercase text-slate-400 tracking-widest px-1 truncate block">Students</label>
                         <input 
                            value={localData.stats.students} 
                            onChange={e => updateLocalField('stats', { ...localData.stats, students: e.target.value })} 
                            disabled={!isEditMode || localData.useCalculatedStudentCount}
                            className={`w-full p-4 border rounded-2xl font-black text-base shadow-inner bg-slate-50 dark:bg-slate-900 truncate ${localData.useCalculatedStudentCount ? 'opacity-50 cursor-not-allowed' : ''}`} 
                            placeholder="3000+" 
                         />
                      </div>
                      <div className="space-y-2">
                         <label className="text-[9px] md:text-[10px] font-black uppercase text-slate-400 tracking-widest px-1 truncate block">Teachers</label>
                         <input 
                            value={localData.stats.teachers} 
                            onChange={e => updateLocalField('stats', { ...localData.stats, teachers: e.target.value })} 
                            disabled={!isEditMode}
                            className="w-full p-4 border rounded-2xl font-black text-base shadow-inner bg-slate-50 dark:bg-slate-900 truncate" 
                            placeholder="70" 
                         />
                      </div>
                      <div className="space-y-2">
                         <label className="text-[9px] md:text-[10px] font-black uppercase text-slate-400 tracking-widest px-1 truncate block">Staff</label>
                         <input 
                            value={localData.stats.staff} 
                            onChange={e => updateLocalField('stats', { ...localData.stats, staff: e.target.value })} 
                            disabled={!isEditMode}
                            className="w-full p-4 border rounded-2xl font-black text-base shadow-inner bg-slate-50 dark:bg-slate-900 truncate" 
                            placeholder="25" 
                         />
                      </div>
                      <div className="space-y-2">
                         <label className="text-[9px] md:text-[10px] font-black uppercase text-slate-400 tracking-widest px-1 truncate block">Buildings</label>
                         <input 
                            value={localData.stats.buildings} 
                            onChange={e => updateLocalField('stats', { ...localData.stats, buildings: e.target.value })} 
                            disabled={!isEditMode}
                            className="w-full p-4 border rounded-2xl font-black text-base shadow-inner bg-slate-50 dark:bg-slate-900 truncate" 
                            placeholder="4" 
                         />
                      </div>
                   </div>
                   
                   <div className="pt-6 border-t border-slate-100 dark:border-slate-800 flex flex-col md:flex-row items-center justify-between gap-6">
                      <div className="space-y-1 text-center md:text-left">
                         <h6 className="text-sm font-black uppercase tracking-tighter">Auto-Counter</h6>
                         <p className="text-[9px] text-slate-400 font-bold max-w-md leading-relaxed italic break-words">Calculate student total from "Class Info Links".</p>
                      </div>
                      <div className="flex items-center gap-4 shrink-0">
                         <span className={`text-[9px] font-black uppercase tracking-widest ${localData.useCalculatedStudentCount ? 'text-accent' : 'text-slate-400'}`}>
                            {localData.useCalculatedStudentCount ? 'Auto' : 'Manual'}
                         </span>
                         <button 
                            onClick={() => updateLocalField('useCalculatedStudentCount', !localData.useCalculatedStudentCount)} 
                            disabled={!isEditMode} 
                            className={`w-12 h-6 rounded-full transition-all flex items-center p-1 ${localData.useCalculatedStudentCount ? 'bg-accent' : 'bg-slate-300'}`}
                         >
                            <div className={`w-4 h-4 bg-white rounded-full transition-transform ${localData.useCalculatedStudentCount ? 'translate-x-6' : 'translate-x-0'}`} />
                         </button>
                      </div>
                   </div>
                </div>
             </div>

             {/* Section: National Anthem */}
             <div className="space-y-8 md:space-y-10">
                <SectionTitle icon="🎵">National Anthem</SectionTitle>
                <div className="p-6 md:p-10 bg-white dark:bg-slate-950 rounded-[30px] md:rounded-[40px] border shadow-xl space-y-6 md:space-y-8 border-red-100 dark:border-red-900/30">
                   <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
                      <div className="w-16 h-16 md:w-20 md:h-20 bg-red-600 rounded-2xl flex items-center justify-center text-white text-2xl md:text-3xl shadow-xl shrink-0">
                         🎥
                      </div>
                      <div className="flex-grow w-full space-y-4">
                         <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest px-2 truncate block">YouTube Video ID</label>
                            <div className="flex flex-col md:flex-row gap-3">
                               <input 
                                  value={localData.nationalAnthemYoutubeId} 
                                  onChange={e => updateLocalField('nationalAnthemYoutubeId', e.target.value)} 
                                  disabled={!isEditMode} 
                                  className="flex-grow p-4 border rounded-2xl font-black text-base shadow-inner bg-slate-50 dark:bg-slate-900 outline-none focus:ring-4 focus:ring-red-500/10 border-red-200" 
                                  placeholder="e.g. UoX7o_SkaS0"
                               />
                               {localData.nationalAnthemYoutubeId && (
                                  <a 
                                     href={`https://youtube.com/watch?v=${localData.nationalAnthemYoutubeId}`} 
                                     target="_blank" 
                                     rel="noreferrer" 
                                     className="shrink-0 px-6 py-4 bg-red-600 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest text-center shadow-lg hover:bg-red-700 transition-all flex items-center justify-center gap-2"
                                  >
                                     Test Link ↗
                                  </a>
                               )}
                            </div>
                         </div>
                         <p className="text-[10px] font-bold text-slate-400 italic px-2"> konstruktion: Construct the full URL by copying the characters after 'v=' in a YouTube link.</p>
                      </div>
                   </div>
                </div>
             </div>

             {/* Section: Header Customization (New) */}
             <div className="space-y-8 md:space-y-10">
                <SectionTitle icon="🎨">Header Branding</SectionTitle>
                <div className="p-6 md:p-10 bg-white dark:bg-slate-950 rounded-[30px] md:rounded-[40px] border shadow-xl space-y-8 md:space-y-10 border-sky-100 dark:border-sky-900/30">
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-4">
                         <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest px-2 truncate block">Title Text Color</label>
                         <div className="flex items-center gap-3">
                            <input 
                              type="color" 
                              value={localData.themeConfig.headingColor} 
                              onChange={e => updateLocalField('themeConfig', { ...localData.themeConfig, headingColor: e.target.value })} 
                              disabled={!isEditMode} 
                              className="w-12 h-12 md:w-14 md:h-14 p-1 rounded-xl cursor-pointer shadow-lg bg-slate-100 dark:bg-slate-800 shrink-0" 
                            />
                            <input 
                              type="text" 
                              value={localData.themeConfig.headingColor} 
                              onChange={e => updateLocalField('themeConfig', { ...localData.themeConfig, headingColor: e.target.value })} 
                              disabled={!isEditMode} 
                              className="flex-grow p-4 border rounded-2xl font-black text-xs bg-slate-50 dark:bg-slate-900 uppercase truncate" 
                            />
                         </div>
                      </div>
                      <div className="space-y-4">
                         <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest px-2 truncate block">Title Font Size</label>
                         <div className="flex flex-col gap-3">
                            <input 
                              type="text" 
                              value={localData.themeConfig.headerFontSize || ''} 
                              onChange={e => updateLocalField('themeConfig', { ...localData.themeConfig, headerFontSize: e.target.value })} 
                              disabled={!isEditMode} 
                              className="w-full p-4 border rounded-2xl font-black text-sm bg-slate-50 dark:bg-slate-900 outline-none focus:ring-4 focus:ring-sky-500/10" 
                              placeholder="e.g. 3rem or 48px"
                            />
                            <div className="flex justify-between px-2">
                               <button 
                                 onClick={() => updateLocalField('themeConfig', { ...localData.themeConfig, headerFontSize: 'clamp(1.5rem, 5vw, 3rem)' })}
                                 disabled={!isEditMode}
                                 className="text-[9px] font-black uppercase text-sky-600 hover:underline"
                               >
                                 Reset to Default
                               </button>
                               <span className="text-[9px] font-black uppercase text-slate-400">Current: {localData.themeConfig.headerFontSize || 'Auto'}</span>
                            </div>
                         </div>
                      </div>
                   </div>
                   <p className="text-[10px] font-bold text-slate-400 italic px-2 border-t pt-6 border-slate-100 dark:border-slate-800">
                     Changes here affect the main institutional name in the site header. Use CSS units like <code className="bg-slate-100 dark:bg-slate-800 px-1 rounded">rem</code> or <code className="bg-slate-100 dark:bg-slate-800 px-1 rounded">px</code>.
                   </p>
                </div>
             </div>

             {/* Identity & Branding */}
             <div className="space-y-8 md:space-y-10">
                <SectionTitle icon="🏛️">Identity</SectionTitle>
                <div className="p-6 md:p-10 bg-white dark:bg-slate-950 rounded-[30px] md:rounded-[40px] border shadow-xl space-y-8 md:space-y-10">
                   <div className="flex flex-col md:flex-row items-center gap-6 md:gap-10 border-b pb-8 md:pb-10 border-slate-100 dark:border-slate-800">
                      <div className="w-24 h-24 md:w-32 md:h-32 bg-slate-50 dark:bg-slate-900 rounded-full border-4 border-slate-100 dark:border-slate-800 shadow-xl overflow-hidden relative group shrink-0">
                        <img src={localData.logoUrl} className={`w-full h-full ${localData.logoFit === 'contain' ? 'object-contain p-4' : 'object-cover'}`} alt="Logo" referrerPolicy="no-referrer" />
                        {isEditMode && (
                          <label className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center cursor-pointer text-white transition-opacity">
                            <span className="text-[8px] font-black uppercase">Sync</span>
                            <input 
                              type="file" 
                              accept="image/*" 
                              className="hidden" 
                              onChange={(e) => { 
                                const file = e.target.files?.[0]; 
                                if (file) confirmUpload(file, 'admin', (url) => updateLocalField('logoUrl', url));
                              }} 
                            />
                          </label>
                        )}
                      </div>
                      <div className="flex-grow space-y-6 w-full min-w-0">
                        <div className="space-y-2">
                           <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest px-2 truncate block">Official School Name</label>
                           <input value={localData.schoolName} onChange={e => updateLocalField('schoolName', e.target.value)} disabled={!isEditMode} className="w-full p-4 border-2 border-slate-200 dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 font-black text-xl md:text-2xl outline-none focus:ring-4 focus:ring-accent/10 transition-all break-words text-slate-900 dark:text-white shadow-sm" />
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6">
                           <div className="space-y-2"><label className="text-[9px] font-black uppercase text-slate-400 px-2 truncate block">EIIN</label><input value={localData.eiin} onChange={e => updateLocalField('eiin', e.target.value)} disabled={!isEditMode} className="w-full p-3 border-2 border-slate-200 dark:border-slate-800 rounded-xl font-bold text-xs bg-white dark:bg-slate-900 break-all text-slate-900 dark:text-white shadow-sm" /></div>
                           <div className="space-y-2"><label className="text-[9px] font-black uppercase text-slate-400 px-2 truncate block">Motto</label><input value={localData.motto} onChange={e => updateLocalField('motto', e.target.value)} disabled={!isEditMode} className="w-full p-3 border-2 border-slate-200 dark:border-slate-800 rounded-xl font-bold text-xs bg-white dark:bg-slate-900 break-words text-slate-900 dark:text-white shadow-sm" /></div>
                         </div>
                       </div>
                    </div>

                    {/* Loading Screen Logo Setting */}
                    <div className="flex flex-col md:flex-row items-center gap-6 md:gap-10 pt-4">
                       <div className="w-24 h-24 md:w-32 md:h-32 bg-slate-50 dark:bg-slate-900 rounded-full border-4 border-slate-100 dark:border-slate-800 shadow-xl overflow-hidden relative group shrink-0">
                         <img src={localData.loadingLogoUrl || localData.logoUrl} className={`w-full h-full ${localData.loadingLogoFit === 'contain' ? 'object-contain p-4' : 'object-cover'}`} alt="Loading Logo" referrerPolicy="no-referrer" />
                         {isEditMode && (
                           <label className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center cursor-pointer text-white transition-opacity">
                             <span className="text-[8px] font-black uppercase">Sync</span>
                             <input 
                               type="file" 
                               accept="image/*" 
                               className="hidden" 
                               onChange={(e) => { 
                                 const file = e.target.files?.[0]; 
                                 if (file) confirmUpload(file, 'admin', (url) => updateLocalField('loadingLogoUrl', url));
                               }} 
                             />
                           </label>
                         )}
                       </div>
                       <div className="flex-grow space-y-4 w-full min-w-0">
                          <div className="space-y-2">
                             <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest px-2 truncate block">Loading Screen Logo</label>
                             <p className="text-[9px] text-slate-400 font-bold italic px-2">This logo appears during the "Initializing Portal" phase.</p>
                          </div>
                          <div className="flex items-center gap-4">
                             <div className="flex bg-slate-100/50 dark:bg-slate-800 p-1 rounded-xl border border-slate-100 dark:border-slate-700">
                                <button 
                                  onClick={() => updateLocalField('loadingLogoFit', 'cover')} 
                                  disabled={!isEditMode}
                                  className={`px-4 py-1.5 rounded-lg text-[8px] font-black uppercase transition-all ${localData.loadingLogoFit === 'cover' ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm' : 'text-slate-400'}`}
                                >
                                  Cover
                                </button>
                                <button 
                                  onClick={() => updateLocalField('loadingLogoFit', 'contain')} 
                                  disabled={!isEditMode}
                                  className={`px-4 py-1.5 rounded-lg text-[8px] font-black uppercase transition-all ${localData.loadingLogoFit === 'contain' ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm' : 'text-slate-400'}`}
                                >
                                  Contain
                                </button>
                             </div>
                             {localData.loadingLogoUrl && (
                               <button 
                                 onClick={() => updateLocalField('loadingLogoUrl', undefined)}
                                 disabled={!isEditMode}
                                 className="text-[9px] font-black text-red-500 uppercase hover:underline"
                               >
                                 Reset to Default
                               </button>
                             )}
                          </div>
                       </div>
                    </div>
                 </div>
              </div>

             {/* Contact */}
             <div className="space-y-8 md:space-y-10">
                <SectionTitle icon="📍">Contact</SectionTitle>
                <div className="p-6 md:p-10 bg-white dark:bg-slate-950 rounded-[30px] md:rounded-[40px] border shadow-xl space-y-6 md:space-y-8">
                   <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
                      <div className="space-y-2"><label className="text-[9px] font-black uppercase text-slate-400 tracking-widest px-2 truncate block">Phone</label><input value={localData.phone} onChange={e => updateLocalField('phone', e.target.value)} disabled={!isEditMode} className="w-full p-4 border-2 border-slate-200 dark:border-slate-800 rounded-2xl font-bold text-sm bg-white dark:bg-slate-900 break-all text-slate-900 dark:text-white shadow-sm" /></div>
                      <div className="space-y-2"><label className="text-[9px] font-black uppercase text-slate-400 tracking-widest px-2 truncate block">Email</label><input value={localData.email} onChange={e => updateLocalField('email', e.target.value)} disabled={!isEditMode} className="w-full p-4 border-2 border-slate-200 dark:border-slate-800 rounded-2xl font-bold text-sm bg-white dark:bg-slate-900 break-all text-slate-900 dark:text-white shadow-sm" /></div>
                   </div>
                   <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase text-slate-400 px-2 truncate block">Full Address</label>
                      <textarea value={localData.address} onChange={e => updateLocalField('address', e.target.value)} disabled={!isEditMode} className="w-full p-4 border-2 border-slate-200 dark:border-slate-800 rounded-2xl font-bold text-sm bg-white dark:bg-slate-900 h-24 outline-none break-words text-slate-900 dark:text-white shadow-sm" />
                   </div>
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
                      <div className="space-y-2"><label className="text-[9px] font-black uppercase text-slate-400 tracking-widest px-2 truncate block">Location Label</label><input value={localData.locationText} onChange={e => updateLocalField('locationText', e.target.value)} disabled={!isEditMode} className="w-full p-4 border-2 border-slate-200 dark:border-slate-800 rounded-2xl font-bold text-sm bg-white dark:bg-slate-900 break-words text-slate-900 dark:text-white shadow-sm" /></div>
                      <div className="space-y-2"><label className="text-[9px] font-black uppercase text-slate-400 tracking-widest px-2 truncate block">Map Embed URL</label><input value={localData.locationMapUrl} onChange={e => updateLocalField('locationMapUrl', e.target.value)} disabled={!isEditMode} className="w-full p-4 border-2 border-slate-200 dark:border-slate-800 rounded-2xl font-bold text-[9px] text-slate-900 dark:text-white bg-white dark:bg-slate-900 break-all shadow-sm" placeholder="https://..." /></div>
                   </div>
                </div>
             </div>

             {/* Security */}
             <div className="space-y-8 md:space-y-10">
                <SectionTitle icon="🛡️">Security</SectionTitle>
                <div className="p-6 md:p-10 bg-slate-50 dark:bg-slate-950 rounded-[30px] md:rounded-[40px] border shadow-inner space-y-8 md:space-y-10">
                   <div className="flex flex-col md:flex-row items-center gap-6 md:gap-10">
                      <div className="w-20 h-20 md:w-24 md:h-24 rounded-full overflow-hidden border-4 border-white dark:border-slate-800 shadow-xl relative group bg-white shrink-0">
                         <img src={localData.adminProfilePic || 'https://via.placeholder.com/150'} className="w-full h-full object-cover" alt="Admin" referrerPolicy="no-referrer" />
                         {isEditMode && (
                           <label className="absolute inset-0 bg-black/70 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer text-white">
                             <span className="text-[7px] font-black uppercase">Sync</span>
                             <input 
                               type="file" 
                               accept="image/*" 
                               className="hidden" 
                               onChange={(e) => { 
                                 const file = e.target.files?.[0]; 
                                 if (file) confirmUpload(file, 'admin', (url) => updateLocalField('adminProfilePic', url));
                               }} 
                             />
                           </label>
                         )}
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 flex-grow w-full min-w-0">
                         <div className="space-y-2"><label className="text-[9px] font-black text-slate-400 uppercase tracking-widest px-1 truncate block">Username</label><input value={localData.adminUsername} onChange={e => updateLocalField('adminUsername', e.target.value)} disabled={!isEditMode} className="w-full p-4 border-2 border-slate-200 dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 font-black text-xs break-all text-slate-900 dark:text-white" /></div>
                         <div className="space-y-2"><label className="text-[9px] font-black text-slate-400 uppercase tracking-widest px-1 truncate block">Password</label><input type="password" value={localData.adminPassword} onChange={e => updateLocalField('adminPassword', e.target.value)} disabled={!isEditMode} className="w-full p-4 border-2 border-slate-200 dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 text-xs break-all text-slate-900 dark:text-white" /></div>
                         <div className="space-y-2"><label className="text-[9px] font-black text-red-500 uppercase tracking-widest px-1 truncate block">Security Code</label><input value={localData.adminResetCode} onChange={e => updateLocalField('adminResetCode', e.target.value)} disabled={!isEditMode} className="w-full p-4 border-2 border-slate-200 dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 font-black text-xs text-red-500 break-all" /></div>
                      </div>
                   </div>
                </div>
             </div>

             {/* Office Security */}
             <div className="space-y-8 md:space-y-10">
                <SectionTitle icon="🔑">Office Access</SectionTitle>
                <div className="p-6 md:p-10 bg-white dark:bg-slate-950 rounded-[30px] md:rounded-[40px] border shadow-xl space-y-8 md:space-y-10 border-emerald-100 dark:border-emerald-900/30">
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-2">
                         <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest px-2 truncate block">Office Username</label>
                         <input 
                            value={localData.officeAccessUser} 
                            onChange={e => updateLocalField('officeAccessUser', e.target.value)} 
                            disabled={!isEditMode} 
                            className="w-full p-4 border-2 border-slate-200 dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 font-black text-sm outline-none focus:ring-4 focus:ring-emerald-500/10 transition-all text-slate-900 dark:text-white shadow-sm" 
                            placeholder="e.g. office_user"
                         />
                      </div>
                      <div className="space-y-2">
                         <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest px-2 truncate block">Office Password</label>
                         <input 
                            type="password"
                            value={localData.officeAccessPass} 
                            onChange={e => updateLocalField('officeAccessPass', e.target.value)} 
                            disabled={!isEditMode} 
                            className="w-full p-4 border-2 border-slate-200 dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 font-black text-sm outline-none focus:ring-4 focus:ring-emerald-500/10 transition-all text-slate-900 dark:text-white shadow-sm" 
                            placeholder="••••••••"
                         />
                      </div>
                   </div>
                   <p className="text-[10px] font-bold text-slate-400 italic px-2 border-t pt-6 border-slate-100 dark:border-slate-800">
                     These credentials are used by staff to access the "Office Profiles" section.
                   </p>
                </div>
             </div>

             {/* Biometric Management */}
             <div className="space-y-8 md:space-y-10">
                <SectionTitle icon="🧬">Biometric Login</SectionTitle>
                <div className="p-6 md:p-10 bg-white dark:bg-slate-950 rounded-[30px] md:rounded-[40px] border shadow-xl space-y-8 md:space-y-10 border-purple-100 dark:border-purple-900/30">
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      {/* Admin Biometric */}
                      <div className="p-6 bg-slate-50 dark:bg-slate-900 rounded-3xl border space-y-6">
                         <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-purple-600 text-white rounded-2xl flex items-center justify-center text-xl shadow-lg">🛡️</div>
                            <div>
                               <h6 className="font-black uppercase tracking-tighter text-slate-900 dark:text-white">Admin Biometric</h6>
                               <p className="text-[9px] font-black uppercase text-slate-400 tracking-widest">Fingerprint / Face ID</p>
                            </div>
                         </div>
                         
                         <div className="flex flex-col gap-3">
                            {localData.adminBiometricCredential ? (
                               <div className="flex items-center justify-between p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl">
                                  <span className="text-[10px] font-black text-emerald-600 uppercase">Credential Linked</span>
                                  <button 
                                    onClick={() => updateLocalField('adminBiometricCredential', undefined)}
                                    disabled={!isEditMode}
                                    className="text-[9px] font-black text-red-500 uppercase hover:underline"
                                  >
                                    Remove
                                  </button>
                               </div>
                            ) : (
                               <button 
                                 onClick={() => registerBiometric('admin')}
                                 disabled={!isEditMode}
                                 className="w-full py-4 bg-purple-600 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-[0_6px_0_0_rgba(0,0,0,0.2)] active:shadow-none active:translate-y-1.5 hover:translate-y-[-2px] hover:shadow-[0_8px_0_0_rgba(0,0,0,0.2)] transition-all flex items-center justify-center gap-2"
                               >
                                  Add Biometric
                               </button>
                            )}
                         </div>
                      </div>

                      {/* Office Biometric */}
                      <div className="p-6 bg-slate-50 dark:bg-slate-900 rounded-3xl border space-y-6">
                         <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-emerald-600 text-white rounded-2xl flex items-center justify-center text-xl shadow-lg">💼</div>
                            <div>
                               <h6 className="font-black uppercase tracking-tighter text-slate-900 dark:text-white">Office Biometric</h6>
                               <p className="text-[9px] font-black uppercase text-slate-400 tracking-widest">Fingerprint / Face ID</p>
                            </div>
                         </div>
                         
                         <div className="flex flex-col gap-3">
                            {localData.officeBiometricCredential ? (
                               <div className="flex items-center justify-between p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl">
                                  <span className="text-[10px] font-black text-emerald-600 uppercase">Credential Linked</span>
                                  <button 
                                    onClick={() => updateLocalField('officeBiometricCredential', undefined)}
                                    disabled={!isEditMode}
                                    className="text-[9px] font-black text-red-500 uppercase hover:underline"
                                  >
                                    Remove
                                  </button>
                               </div>
                            ) : (
                               <button 
                                 onClick={() => registerBiometric('office')}
                                 disabled={!isEditMode}
                                 className="w-full py-4 bg-emerald-600 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-[0_6px_0_0_rgba(0,0,0,0.2)] active:shadow-none active:translate-y-1.5 hover:translate-y-[-2px] hover:shadow-[0_8px_0_0_rgba(0,0,0,0.2)] transition-all flex items-center justify-center gap-2"
                               >
                                  Add Biometric
                               </button>
                            )}
                         </div>
                      </div>
                   </div>
                   <p className="text-[10px] font-bold text-slate-400 italic px-2 border-t pt-6 border-slate-100 dark:border-slate-800">
                     Biometric data is stored securely on your device. Ensure your browser supports WebAuthn.
                   </p>
                </div>
             </div>
          </div>
        )}
      </main>

      <ModernDialog 
        isOpen={dialog.isOpen}
        onClose={() => setDialog(prev => ({ ...prev, isOpen: false }))}
        onConfirm={dialog.onConfirm}
        title={dialog.title}
        message={dialog.message}
        type={dialog.type}
        confirmText={dialog.confirmText}
        imageUrl={dialog.imageUrl}
      />
    </div>
  );
};

export default AdminDashboard;
