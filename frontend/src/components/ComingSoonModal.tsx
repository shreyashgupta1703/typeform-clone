import React from 'react';
import { X, Sparkles } from 'lucide-react';

interface ComingSoonModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  message?: string;
}

export default function ComingSoonModal({ 
  isOpen, 
  onClose, 
  title = "Coming Soon", 
  message = "We are working hard on bringing this feature to you! Stay tuned for updates." 
}: ComingSoonModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
      <div 
        className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center p-4 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="bg-gray-100 p-1.5 rounded-lg">
              <Sparkles size={16} className="text-gray-900" />
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#1f7b5d] mb-0.5">Coming Soon</span>
              <h3 className="font-semibold text-gray-900 leading-none">{title}</h3>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-500"
          >
            <X size={18} />
          </button>
        </div>
        
        <div className="p-6 text-center">
          <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-gray-100">
            <Sparkles size={24} className="text-gray-400" />
          </div>
          <p className="text-gray-600 leading-relaxed text-sm">
            {message}
          </p>
          
          <button 
            onClick={onClose}
            className="mt-6 w-full py-2.5 bg-gray-900 hover:bg-black text-white rounded-lg font-medium text-sm transition-colors"
          >
            Got it, thanks!
          </button>
        </div>
      </div>
    </div>
  );
}
