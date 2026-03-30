
import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import BottomNav from './components/BottomNav';
import SettingsModal from './components/SettingsModal';
import Dashboard from './components/Dashboard';
import VisualInspection from './components/VisualInspection';
import TechnicalAssistant from './components/TechnicalAssistant';
import LiveExpert from './components/LiveExpert';
import IntelligenceHub from './components/IntelligenceHub';
import DesignGen from './components/DesignGen';
import GooverHub from './components/GooverHub';
import LinerResearch from './components/LinerResearch';
import Cookbook from './components/Cookbook';
import AcademicResearch from './components/AcademicResearch';
import { AppTab } from './types';
import { Search, User, Menu } from 'lucide-react';

const App: React.FC = () => {
  // Initialize state from localStorage
  const [activeTab, setActiveTab] = useState<AppTab>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('smartparts_active_tab');
      return (saved as AppTab) || AppTab.Dashboard;
    }
    return AppTab.Dashboard;
  });

  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  
  const [isMobileMode, setIsMobileMode] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('smartparts_mobile_mode');
      return saved === 'true';
    }
    return false;
  });

  // Save state to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('smartparts_active_tab', activeTab);
  }, [activeTab]);

  useEffect(() => {
    localStorage.setItem('smartparts_mobile_mode', String(isMobileMode));
  }, [isMobileMode]);

  const renderContent = () => {
    switch (activeTab) {
      case AppTab.Dashboard: return <Dashboard />;
      case AppTab.VisualInspection: return <VisualInspection />;
      case AppTab.TechnicalAssistant: return <TechnicalAssistant />;
      case AppTab.LiveExpert: return <LiveExpert />;
      case AppTab.MarketIntelligence: return <IntelligenceHub />;
      case AppTab.DesignGen: return <DesignGen />;
      case AppTab.Goover: return <GooverHub />;
      case AppTab.Liner: return <LinerResearch />;
      case AppTab.Cookbook: return <Cookbook />;
      case AppTab.AcademicResearch: return <AcademicResearch />;
      default: return <Dashboard />;
    }
  };

  const getTitle = () => {
    switch (activeTab) {
      case AppTab.Dashboard: return '종합 생산 관제 시스템';
      case AppTab.VisualInspection: return 'AI 비전 품질 검사소';
      case AppTab.TechnicalAssistant: return 'R&D 지능형 기술 지원';
      case AppTab.LiveExpert: return '실시간 음성 전문가 센터';
      case AppTab.MarketIntelligence: return '공급망 및 시장 지능 정보';
      case AppTab.DesignGen: return 'AI 첨단 설계 연구소';
      case AppTab.Goover: return '솔트룩스 구버 Deep Discovery';
      case AppTab.Liner: return 'Liner Pro 학술 연구 분석';
      case AppTab.Cookbook: return 'Google Gemini 개발자 쿡북';
      case AppTab.AcademicResearch: return 'AI 기반 학술 연구 통합 솔루션';
      default: return 'SmartParts AI';
    }
  };

  return (
    <div className="flex min-h-screen bg-[#f1f5f9]">
      {/* Settings Modal */}
      <SettingsModal 
        isOpen={isSettingsOpen} 
        onClose={() => setIsSettingsOpen(false)} 
        isMobileMode={isMobileMode}
        onToggleMobileMode={setIsMobileMode}
      />

      {/* Conditional Navigation */}
      {!isMobileMode ? (
        <Sidebar 
          activeTab={activeTab} 
          onTabChange={setActiveTab} 
          onOpenSettings={() => setIsSettingsOpen(true)}
        />
      ) : (
        <BottomNav 
          activeTab={activeTab} 
          onTabChange={setActiveTab} 
          onOpenSettings={() => setIsSettingsOpen(true)}
        />
      )}
      
      {/* Main Layout - Adjusts margin based on mobile mode */}
      <main className={`flex-1 min-h-screen flex flex-col transition-all duration-300 ${!isMobileMode ? 'ml-64' : 'ml-0 mb-20'}`}>
        {/* Top Header */}
        <header className="h-20 bg-white/80 backdrop-blur-md border-b border-slate-200 px-6 md:px-10 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-4">
            <div className="w-1 h-8 bg-blue-600 rounded-full"></div>
            <h2 className={`text-xl font-black text-slate-900 tracking-tight ${isMobileMode ? 'text-base' : ''}`}>
              {getTitle()}
            </h2>
          </div>

          <div className="flex items-center gap-4 md:gap-8">
            <div className="relative hidden lg:block">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input 
                type="text" 
                placeholder="전체 공정 및 사양 검색..." 
                className="pl-12 pr-6 py-2.5 bg-slate-100 border border-transparent focus:border-blue-500 rounded-2xl text-sm outline-none transition-all w-80"
              />
            </div>
            
            <div className={`flex items-center gap-6 ${!isMobileMode ? 'border-l pl-8 border-slate-200' : ''}`}>
              <div className="flex items-center gap-3">
                <div className="text-right hidden sm:block">
                  <p className="text-xs font-black text-slate-800">박수석 엔지니어</p>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Master Admin</p>
                </div>
                <div 
                  className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-slate-800 to-slate-700 flex items-center justify-center text-white shadow-lg cursor-pointer hover:scale-105 transition-transform"
                  onClick={() => setIsSettingsOpen(true)}
                >
                  <User size={20} />
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <div className={`p-4 md:p-10 flex-1 overflow-auto bg-slate-50/50 ${isMobileMode ? 'pb-8' : ''}`}>
          {renderContent()}
        </div>

        {/* Global Footer */}
        {!isMobileMode && (
          <footer className="h-12 bg-white border-t border-slate-200 px-10 flex items-center justify-between text-[10px] text-slate-400 uppercase tracking-widest font-black">
            <div className="flex items-center gap-6">
              <span className="flex items-center gap-2"><span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span> Gemini 3.0 Core Linked</span>
              <span className="flex items-center gap-2"><span className="w-2 h-2 bg-indigo-500 rounded-full"></span> Encryption: AES-256 Active</span>
            </div>
            <div>SmartParts Industrial Intelligence Framework © 2025</div>
          </footer>
        )}
      </main>
    </div>
  );
};

export default App;
