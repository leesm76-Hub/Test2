
import React from 'react';
import { X, Smartphone, Monitor, Check } from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  isMobileMode: boolean;
  onToggleMobileMode: (value: boolean) => void;
}

const SettingsModal: React.FC<SettingsModalProps> = ({ 
  isOpen, 
  onClose, 
  isMobileMode, 
  onToggleMobileMode 
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden transform transition-all scale-100">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <h2 className="text-lg font-black text-slate-900">관리자 설정 (Admin Settings)</h2>
          <button 
            onClick={onClose}
            className="p-2 bg-white rounded-full text-slate-400 hover:text-slate-600 border border-slate-200 shadow-sm transition-all"
          >
            <X size={20} />
          </button>
        </div>
        
        <div className="p-6 space-y-6">
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Display & Layout</h3>
            
            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => onToggleMobileMode(false)}
                className={`p-4 rounded-xl border-2 transition-all flex flex-col items-center gap-3 ${
                  !isMobileMode 
                    ? 'border-blue-500 bg-blue-50 text-blue-700' 
                    : 'border-slate-100 bg-white text-slate-500 hover:border-slate-200'
                }`}
              >
                <div className={`p-3 rounded-full ${!isMobileMode ? 'bg-blue-200' : 'bg-slate-100'}`}>
                  <Monitor size={24} />
                </div>
                <div className="text-center">
                  <p className="font-bold text-sm">PC / Desktop</p>
                  <p className="text-[10px] opacity-70">사이드바 레이아웃</p>
                </div>
                {!isMobileMode && <div className="absolute top-2 right-2"><Check size={16} className="text-blue-500" /></div>}
              </button>

              <button
                onClick={() => onToggleMobileMode(true)}
                className={`p-4 rounded-xl border-2 transition-all flex flex-col items-center gap-3 ${
                  isMobileMode 
                    ? 'border-blue-500 bg-blue-50 text-blue-700' 
                    : 'border-slate-100 bg-white text-slate-500 hover:border-slate-200'
                }`}
              >
                <div className={`p-3 rounded-full ${isMobileMode ? 'bg-blue-200' : 'bg-slate-100'}`}>
                  <Smartphone size={24} />
                </div>
                <div className="text-center">
                  <p className="font-bold text-sm">Mobile View</p>
                  <p className="text-[10px] opacity-70">하단 네비게이션</p>
                </div>
                {isMobileMode && <div className="absolute top-2 right-2"><Check size={16} className="text-blue-500" /></div>}
              </button>
            </div>
          </div>

          <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
            <p className="text-xs text-slate-500 leading-relaxed">
              <span className="font-bold text-slate-700">도움말:</span> 'Mobile View'를 활성화하면 스마트폰이나 태블릿 등 작은 화면에서 사용하기 편리하도록 사이드바가 숨겨지고 하단 메뉴바가 활성화됩니다.
            </p>
          </div>
        </div>

        <div className="p-4 border-t border-slate-100 flex justify-end">
          <button 
            onClick={onClose}
            className="px-6 py-3 bg-slate-900 text-white rounded-xl font-bold text-sm hover:bg-slate-800 transition-colors"
          >
            설정 저장 및 닫기
          </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;
