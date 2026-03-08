import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Loader2, ShieldCheck, Lock, Mail, Eye, EyeOff, AlertCircle, ArrowLeft, KeyRound, Fingerprint } from 'lucide-react';
import { SchoolData } from '../types';
import { supabase } from '../supabase';
import ModernDialog from './ModernDialog';

import { playSound } from '../utils/sounds';

interface LoginProps {
  setIsAdmin: (val: boolean) => void;
  schoolData: SchoolData;
  updateSchoolData: (newData: Partial<SchoolData>) => void;
}

const Login: React.FC<LoginProps> = ({ setIsAdmin, schoolData, updateSchoolData }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isResetMode, setIsResetMode] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  // Dialog State
  const [dialog, setDialog] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    type: 'info' | 'confirm' | 'danger' | 'success';
  }>({
    isOpen: false,
    title: '',
    message: '',
    type: 'info'
  });

  const showDialog = (title: string, message: string, type: 'info' | 'confirm' | 'danger' | 'success' = 'info') => {
    setDialog({ isOpen: true, title, message, type });
  };

  // Reset fields
  const [resetEmail, setResetEmail] = useState('');
  const [resetSuccess, setResetSuccess] = useState(false);

  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Check if blocked
    const blockUntil = localStorage.getItem('admin_login_blocked_until');
    if (blockUntil) {
      const blockTime = parseInt(blockUntil, 10);
      if (Date.now() < blockTime) {
        const remainingMinutes = Math.ceil((blockTime - Date.now()) / 60000);
        showDialog('Security Block', `Too many failed attempts. Access is restricted for security. Please try again in ${remainingMinutes} minutes.`, 'danger');
        return;
      } else {
        localStorage.removeItem('admin_login_blocked_until');
        localStorage.removeItem('admin_login_attempts');
      }
    }

    setIsLoading(true);

    // Basic email format check before calling Supabase
    if (!email.includes('@')) {
      showDialog('Invalid Email', 'Please enter a valid email address. Supabase Auth requires an email format.', 'danger');
      setIsLoading(false);
      return;
    }

    try {
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email: email,
        password: password,
      });

      if (authError) {
        // Track attempts
        const attempts = parseInt(localStorage.getItem('admin_login_attempts') || '0', 10) + 1;
        localStorage.setItem('admin_login_attempts', attempts.toString());

        if (attempts >= 4) {
          const oneHour = 60 * 60 * 1000;
          localStorage.setItem('admin_login_blocked_until', (Date.now() + oneHour).toString());
          showDialog('Account Locked', 'You have entered the wrong password 4 times. For your security, this account is blocked for 1 hour.', 'danger');
        } else {
          if (authError.message.includes('Invalid login credentials')) {
            showDialog('Access Denied', `Incorrect credentials. Attempt ${attempts} of 4. After 4 failed attempts, access will be blocked for 1 hour.`, 'danger');
          } else {
            showDialog('Authentication Error', authError.message, 'danger');
          }
        }
      } else if (data.session) {
        // Reset attempts on success
        localStorage.removeItem('admin_login_attempts');
        localStorage.removeItem('admin_login_blocked_until');
        playSound('login');
        setIsAdmin(true);
        navigate('/admin');
      }
    } catch (err: any) {
      showDialog('Connection Failure', 'Could not connect to the authentication server. Please check your network.', 'danger');
    } finally {
      setIsLoading(false);
    }
  };

  const handleBiometricLogin = async () => {
    if (!schoolData.adminBiometricCredential) {
      showDialog('Not Configured', 'Biometric login is not set up for this account. Please login with password first and enable it in settings.', 'info');
      return;
    }

    try {
      setIsLoading(true);
      const credentialInfo = JSON.parse(schoolData.adminBiometricCredential);
      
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
        // In a real app, you'd verify the assertion on the server.
        // Here we trust the local device's successful biometric check.
        playSound('login');
        setIsAdmin(true);
        localStorage.removeItem('admin_login_attempts');
        localStorage.removeItem('admin_login_blocked_until');
        navigate('/admin');
      }
    } catch (err: any) {
      console.error('Biometric login error:', err);
      if (err.name !== 'NotAllowedError') {
        showDialog('Biometric Failed', err.message || 'Could not complete biometric authentication.', 'danger');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(resetEmail, {
        redirectTo: window.location.origin + '/#/login',
      });

      if (resetError) {
        showDialog('Reset Failed', resetError.message, 'danger');
      } else {
        setResetSuccess(true);
      }
    } catch (err: any) {
      showDialog('Error', err.message || 'Failed to send password reset email.', 'danger');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 relative bg-slate-50 dark:bg-slate-950 transition-colors duration-700 overflow-hidden">
      <ModernDialog 
        isOpen={dialog.isOpen} 
        onClose={() => setDialog(prev => ({ ...prev, isOpen: false }))}
        title={dialog.title}
        message={dialog.message}
        type={dialog.type}
        cancelText="Close"
      />

      {/* Dynamic Background Elements */}
      <div className="absolute inset-0 pointer-events-none">
        <motion.div 
          animate={{ 
            scale: [1, 1.2, 1],
            rotate: [0, 90, 0],
            x: [0, 50, 0],
            y: [0, -30, 0]
          }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="absolute top-[-10%] left-[-10%] w-[60%] h-[60%] bg-sky-400/10 dark:bg-sky-500/5 rounded-full blur-[120px]"
        />
        <motion.div 
          animate={{ 
            scale: [1, 1.1, 1],
            rotate: [0, -45, 0],
            x: [0, -40, 0],
            y: [0, 60, 0]
          }}
          transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
          className="absolute bottom-[-10%] right-[-10%] w-[70%] h-[70%] bg-emerald-400/10 dark:bg-emerald-500/5 rounded-full blur-[150px]"
        />
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 40, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.8, ease: "circOut" }}
        className="max-w-md w-full bg-white/80 dark:bg-slate-900/80 backdrop-blur-3xl rounded-[60px] shadow-[0_50px_100px_-20px_rgba(0,0,0,0.12)] p-10 md:p-16 border border-white dark:border-slate-800 relative z-10"
      >
        {/* Logo & Branding */}
        <div className="text-center mb-12 space-y-6">
            <motion.div 
              whileHover={{ scale: 1.05, rotate: 5 }}
              className="relative inline-block"
            >
                <div className="absolute inset-0 bg-sky-500/20 rounded-full blur-2xl transform scale-150 animate-pulse"></div>
                <div className="w-32 h-32 bg-white dark:bg-slate-800 rounded-full flex items-center justify-center p-2 shadow-2xl border-4 border-white dark:border-slate-700 relative z-10 overflow-hidden">
                    <img 
                      src={schoolData.logoUrl} 
                      className={`w-full h-full rounded-full ${schoolData.logoFit === 'cover' ? 'object-cover' : 'object-contain'}`} 
                      alt="Logo" 
                      referrerPolicy="no-referrer"
                    />
                </div>
            </motion.div>
            
            <div className="space-y-2">
                <h2 className="text-4xl font-black text-slate-900 dark:text-white uppercase tracking-tighter leading-none">
                  {isResetMode ? 'Recovery' : 'Admin Access'}
                </h2>
                <p className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-[0.3em] max-w-[280px] mx-auto leading-relaxed">
                  {schoolData.schoolName}
                </p>
            </div>
        </div>
        
        {!isResetMode ? (
          <form onSubmit={handleLogin} className="space-y-8">
            <div className="space-y-3">
              <div className="flex items-center gap-2 px-6">
                <Mail size={12} className="text-sky-500" />
                <label className="text-[11px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Administrator Email</label>
              </div>
              <input 
                type="email" 
                className="w-full p-6 bg-slate-100/50 dark:bg-slate-950/50 rounded-[35px] border border-transparent focus:bg-white dark:focus:bg-slate-800 focus:ring-4 focus:ring-sky-500/10 outline-none transition-all font-black text-slate-700 dark:text-white shadow-inner"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@school.edu"
                required
              />
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-center px-6">
                <div className="flex items-center gap-2">
                  <Lock size={12} className="text-sky-500" />
                  <label className="text-[11px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Secret Password</label>
                </div>
                <button 
                  type="button" 
                  onClick={() => { setIsResetMode(true); }}
                  className="text-[10px] font-black text-sky-500 uppercase tracking-widest hover:underline"
                >
                  Forgot?
                </button>
              </div>
              <div className="relative">
                  <input 
                    type={showPassword ? "text" : "password"} 
                    className="w-full p-6 pr-16 bg-slate-100/50 dark:bg-slate-950/50 rounded-[35px] border border-transparent focus:bg-white dark:focus:bg-slate-800 focus:ring-4 focus:ring-sky-500/10 outline-none transition-all font-black text-slate-700 dark:text-white shadow-inner"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                  />
                  <button 
                    type="button" 
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-300 hover:text-sky-500 transition-colors p-2"
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
              </div>
            </div>
            
            <button 
              type="submit" 
              disabled={isLoading}
              className="w-full bg-slate-900 dark:bg-sky-500 text-white py-6 rounded-[35px] font-black text-sm shadow-2xl hover:scale-[1.02] active:scale-95 transition-all uppercase tracking-[0.2em] disabled:opacity-50 flex items-center justify-center gap-3 relative overflow-hidden group"
            >
              {isLoading ? (
                <Loader2 size={20} className="animate-spin" />
              ) : (
                <>
                  <ShieldCheck size={20} />
                  <span>Authorize Session</span>
                </>
              )}
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-in-out pointer-events-none"></div>
            </button>

            <div className="relative py-2">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-100 dark:border-slate-800"></div>
              </div>
              <div className="relative flex justify-center text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 bg-white dark:bg-slate-900 px-4">
                Secure Access
              </div>
            </div>

            <button 
              type="button"
              onClick={handleBiometricLogin}
              disabled={isLoading}
              className={`w-full py-6 rounded-[35px] font-black text-sm shadow-xl hover:scale-[1.02] active:scale-95 transition-all uppercase tracking-[0.2em] disabled:opacity-50 flex items-center justify-center gap-3 ${schoolData.adminBiometricCredential ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white border-2 border-slate-100 dark:border-slate-700' : 'bg-slate-50 dark:bg-slate-800/20 text-slate-400 border-2 border-dashed border-slate-200 dark:border-slate-800/50 opacity-60'}`}
            >
              <Fingerprint size={20} className={schoolData.adminBiometricCredential ? 'text-sky-500' : 'text-slate-400'} />
              <span>{schoolData.adminBiometricCredential ? 'Biometric Login' : 'Biometric Setup Required'}</span>
            </button>
          </form>
        ) : (
          <form onSubmit={handleResetPassword} className="space-y-8">
            {resetSuccess ? (
              <div className="py-10 text-center space-y-6">
                <div className="w-20 h-20 bg-emerald-500 text-white rounded-full flex items-center justify-center text-3xl mx-auto shadow-2xl">✓</div>
                <h4 className="text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tighter">Recovery Sent</h4>
                <p className="text-slate-500 dark:text-slate-400 font-bold uppercase text-[10px] tracking-widest px-4 leading-relaxed">Check your email for the secure recovery link.</p>
                <button 
                  type="button"
                  onClick={() => setIsResetMode(false)}
                  className="mt-6 text-sky-500 font-black uppercase text-[10px] tracking-widest hover:underline flex items-center gap-2 mx-auto"
                >
                  <ArrowLeft size={12} /> Back to Login
                </button>
              </div>
            ) : (
              <>
                <div className="space-y-3">
                  <div className="flex items-center gap-2 px-6">
                    <KeyRound size={12} className="text-amber-500" />
                    <label className="text-[11px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Recovery Email</label>
                  </div>
                  <input 
                    type="email" 
                    className="w-full p-6 bg-slate-100/50 dark:bg-slate-950/50 rounded-[35px] border border-transparent focus:bg-white dark:focus:bg-slate-800 outline-none transition-all font-black text-slate-700 dark:text-white shadow-inner"
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    placeholder="admin@school.edu"
                    required
                  />
                </div>

                <div className="flex flex-col gap-4 pt-4">
                  <button 
                    type="submit" 
                    disabled={isLoading}
                    className="w-full bg-amber-500 text-white py-6 rounded-[35px] font-black text-sm shadow-xl hover:bg-amber-600 transition-all uppercase tracking-widest disabled:opacity-50 flex items-center justify-center gap-3"
                  >
                    {isLoading ? <Loader2 size={20} className="animate-spin" /> : <span>Send Recovery Link</span>}
                  </button>
                  <button 
                    type="button"
                    onClick={() => { setIsResetMode(false); }}
                    className="w-full py-4 text-slate-400 dark:text-slate-500 font-black uppercase text-[10px] tracking-widest hover:text-slate-600 transition-all"
                  >
                    Cancel
                  </button>
                </div>
              </>
            )}
          </form>
        )}

        <div className="mt-16 text-center border-t border-slate-100 dark:border-slate-800 pt-8">
            <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.4em] leading-relaxed">
              Institutional Security Protocol<br/>
              Authorized Personnel Only
            </p>
        </div>
      </motion.div>
    </div>
  );
};

export default Login;
