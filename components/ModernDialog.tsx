
import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AlertCircle, CheckCircle2, HelpCircle, Info, X } from 'lucide-react';

interface ModernDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm?: () => void;
  title: string;
  message: string;
  type?: 'info' | 'confirm' | 'danger' | 'success';
  confirmText?: string;
  cancelText?: string;
  imageUrl?: string;
  showCheckbox?: boolean;
  checkboxLabel?: string;
  onCheckboxChange?: (checked: boolean) => void;
}

const ModernDialog: React.FC<ModernDialogProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  type = 'info',
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  imageUrl,
  showCheckbox,
  checkboxLabel = "Don't show again for 24 hours",
  onCheckboxChange
}) => {
  const getTypeStyles = () => {
    switch (type) {
      case 'danger': return 'bg-red-500 text-white shadow-red-500/20';
      case 'success': return 'bg-emerald-500 text-white shadow-emerald-500/20';
      case 'confirm': return 'bg-sky-500 text-white shadow-sky-500/20';
      default: return 'bg-slate-900 text-white shadow-slate-900/20';
    }
  };

  const getIcon = () => {
    const size = 24;
    switch (type) {
      case 'danger': return <AlertCircle size={size} />;
      case 'success': return <CheckCircle2 size={size} />;
      case 'confirm': return <HelpCircle size={size} />;
      default: return <Info size={size} />;
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4 md:p-6 overflow-hidden">
          {/* Backdrop */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-950/60 backdrop-blur-md"
          />

          {/* Dialog Card */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="bg-white dark:bg-slate-900 w-full max-w-md rounded-[40px] md:rounded-[50px] overflow-hidden shadow-[0_32px_64px_-12px_rgba(0,0,0,0.3)] border border-slate-200 dark:border-slate-800 relative z-10"
          >
            {/* Close Button */}
            <button 
              onClick={onClose}
              className="absolute top-6 right-6 w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors z-20"
            >
              <X size={18} />
            </button>

            {imageUrl && (
              <div className="h-56 w-full relative overflow-hidden">
                <motion.img 
                  initial={{ scale: 1.1 }}
                  animate={{ scale: 1 }}
                  src={imageUrl} 
                  className="w-full h-full object-cover" 
                  alt={title} 
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                <div className="absolute bottom-6 left-8 right-8">
                   <span className="px-3 py-1 bg-white/20 backdrop-blur-md border border-white/30 rounded-full text-[8px] font-black uppercase text-white tracking-[0.2em]">Featured Update</span>
                </div>
              </div>
            )}
            
            <div className="p-6 md:p-10 space-y-6 md:space-y-8">
              <div className="space-y-3 md:space-y-4">
                <div className="flex items-center gap-4 md:gap-5">
                  <motion.div 
                    initial={{ rotate: -10, scale: 0.8 }}
                    animate={{ rotate: 0, scale: 1 }}
                    className={`w-12 h-12 md:w-14 md:h-14 rounded-2xl flex items-center justify-center shadow-2xl shrink-0 ${getTypeStyles()}`}
                  >
                    {getIcon()}
                  </motion.div>
                  <h3 className="text-xl md:text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tighter leading-tight break-words">
                    {title}
                  </h3>
                </div>
                
                <p className="text-slate-600 dark:text-slate-400 font-bold text-sm md:text-base leading-relaxed break-words">
                  {message}
                </p>

                {showCheckbox && (
                  <div className="flex items-center gap-3 pt-1">
                    <input 
                      type="checkbox" 
                      id="dialog-checkbox"
                      onChange={(e) => onCheckboxChange?.(e.target.checked)}
                      className="w-4 h-4 md:w-5 md:h-5 rounded-lg border-2 border-slate-200 dark:border-slate-800 text-accent focus:ring-accent transition-all cursor-pointer"
                    />
                    <label htmlFor="dialog-checkbox" className="text-[10px] md:text-xs font-black uppercase text-slate-400 tracking-widest cursor-pointer select-none">
                      {checkboxLabel}
                    </label>
                  </div>
                )}
              </div>
              
              <div className="flex flex-col sm:flex-row gap-3 md:gap-4">
                {onConfirm && (
                  <motion.button 
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => { onConfirm(); onClose(); }}
                    className="flex-grow py-4 md:py-5 rounded-[20px] md:rounded-[24px] font-black text-xs md:text-sm uppercase tracking-[0.15em] shadow-2xl transition-all bg-emerald-500 text-white shadow-emerald-500/20"
                  >
                    {confirmText}
                  </motion.button>
                )}
                <motion.button 
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={onClose}
                  className={`flex-grow py-4 md:py-5 rounded-[20px] md:rounded-[24px] font-black text-xs md:text-sm uppercase tracking-[0.15em] transition-all ${onConfirm ? 'bg-red-500 text-white shadow-red-500/20' : getTypeStyles()}`}
                >
                  {cancelText}
                </motion.button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default ModernDialog;
