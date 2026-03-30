
import React from 'react';
import { 
  LayoutDashboard, Camera, MessageSquare, Mic, 
  Globe, Cpu, Search, BookText, Code2, Settings, GraduationCap
} from 'lucide-react';
import { AppTab } from '../types';

interface BottomNavProps {
  activeTab: AppTab;
  onTabChange: (tab: AppTab) => void;
  onOpenSettings: () => void;
}

const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onTabChange, onOpenSettings }) => {
  const navItems = [
    { id: AppTab.Dashboard, label: '관제', icon: LayoutDashboard },
    { id: AppTab.VisualInspection, label: '비전', icon: Camera },
    { id: AppTab.TechnicalAssistant, label: 'R&D', icon: MessageSquare },
    { id: AppTab.LiveExpert, label: 'Live', icon: Mic },
    { id: AppTab.Goover, label: '구버', icon: Search },
    { id: AppTab.Liner, label: '라이너', icon: BookText },
    { id: AppTab.DesignGen, label: '설계', icon: Cpu },
    { id: AppTab.MarketIntelligence, label: '시장', icon: Globe },
    { id: AppTab.Cookbook, label: '코드', icon: Code2 },
    { id: AppTab.AcademicResearch, label: '연구', icon: GraduationCap },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 pb-safe z-40 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
      <div className="flex items-center overflow-x-auto no-scrollbar px-2 py-2 gap-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={`flex flex-col items-center justify-center min-w-[64px] h-[60px] rounded-xl transition-all ${
                isActive ? 'text-blue-600 bg-blue-50' : 'text-slate-400 hover:bg-slate-50'
              }`}
            >
              <Icon size={20} strokeWidth={isActive ? 2.5 : 2} className="mb-1" />
              <span className="text-[10px] font-bold whitespace-nowrap">{item.label}</span>
            </button>
          );
        })}
        <div className="w-[1px] h-8 bg-slate-200 mx-1 flex-shrink-0"></div>
        <button
          onClick={onOpenSettings}
          className="flex flex-col items-center justify-center min-w-[64px] h-[60px] rounded-xl text-slate-500 hover:bg-slate-50"
        >
          <Settings size={20} className="mb-1" />
          <span className="text-[10px] font-bold">설정</span>
        </button>
      </div>
      <style>{`
        .pb-safe { padding-bottom: env(safe-area-inset-bottom, 20px); }
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
};

export default BottomNav;
