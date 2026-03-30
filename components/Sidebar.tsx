
import React from 'react';
import { 
  LayoutDashboard, Camera, MessageSquare, Mic, 
  Globe, Cpu, Settings, Search, BookText, Code2, GraduationCap
} from 'lucide-react';
import { AppTab } from '../types';

interface SidebarProps {
  activeTab: AppTab;
  onTabChange: (tab: AppTab) => void;
  onOpenSettings: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, onTabChange, onOpenSettings }) => {
  const navItems = [
    { id: AppTab.Dashboard, label: '관제 센터', icon: LayoutDashboard },
    { id: AppTab.VisualInspection, label: '정밀 비전 검수', icon: Camera },
    { id: AppTab.TechnicalAssistant, label: 'R&D 지식 베이스', icon: MessageSquare },
    { id: AppTab.LiveExpert, label: '실시간 현장 가이드', icon: Mic },
    { id: AppTab.MarketIntelligence, label: '공급망 정보', icon: Globe },
    { id: AppTab.DesignGen, label: 'AI 설계 연구소', icon: Cpu },
    { id: AppTab.Goover, label: '솔트룩스 구버 (Goover)', icon: Search },
    { id: AppTab.Liner, label: '라이너 (Liner Pro)', icon: BookText },
    { id: AppTab.Cookbook, label: '구글 쿡북 (Cookbook)', icon: Code2 },
    { id: AppTab.AcademicResearch, label: '학술 연구 솔루션', icon: GraduationCap },
  ];

  return (
    <aside className="w-64 bg-[#0f172a] text-slate-300 h-screen fixed left-0 top-0 flex flex-col border-r border-slate-800 z-30">
      <div className="p-6 pb-4">
        <h1 className="text-xl font-black text-white flex items-center gap-2 tracking-tighter">
          <div className="w-7 h-7 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center">
            <Cpu className="w-4 h-4 text-white" />
          </div>
          SmartParts
        </h1>
        <div className="mt-2 flex items-center gap-2">
          <span className="text-[9px] bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded font-bold uppercase">Enterprise v3.5</span>
        </div>
      </div>

      <nav className="flex-1 px-3 overflow-y-auto custom-sidebar pb-4 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 ${
                isActive 
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-900/30' 
                  : 'hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Icon size={16} className={isActive ? "text-white" : "text-slate-500"} />
              <span className="font-semibold text-[12px] tracking-tight">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-5 border-t border-slate-800 bg-slate-900/50">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></div>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">System Stable</span>
        </div>
        <button 
          onClick={onOpenSettings}
          className="flex items-center gap-2 text-slate-500 hover:text-white transition-colors w-full text-left"
        >
          <Settings size={16} />
          <span className="text-xs font-medium">관리자 설정</span>
        </button>
      </div>
      <style>{`
        .custom-sidebar::-webkit-scrollbar { width: 3px; }
        .custom-sidebar::-webkit-scrollbar-thumb { background: #1e293b; border-radius: 10px; }
      `}</style>
    </aside>
  );
};

export default Sidebar;
