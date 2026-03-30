
import React from 'react';
import { X, MapPin, Navigation, Info, AlertTriangle, CheckCircle } from 'lucide-react';

interface SupplyChainMapProps {
  onClose: () => void;
}

const locations = [
  { id: 'kr', name: '인천 물류 센터', coords: { x: '82%', y: '35%' }, status: 'normal', desc: '허브 가동률 92%' },
  { id: 'sg', name: '싱가포르 항만', coords: { x: '78%', y: '65%' }, status: 'delay', desc: '태풍으로 인한 12시간 지연' },
  { id: 'de', name: '독일 부품 공장', coords: { x: '48%', y: '28%' }, status: 'process', desc: '원자재 수급 85% 완료' },
  { id: 'us', name: '미국 서부 지사', coords: { x: '15%', y: '38%' }, status: 'normal', desc: '재고 수준 안정적' },
];

const SupplyChainMap: React.FC<SupplyChainMapProps> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/90 backdrop-blur-xl animate-in fade-in duration-300">
      <div className="relative w-full max-w-6xl aspect-[16/9] bg-[#0f172a] rounded-[40px] shadow-2xl border border-white/10 overflow-hidden flex flex-col">
        
        {/* Header */}
        <div className="p-8 flex items-center justify-between border-b border-white/5">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-900/20">
              <Navigation className="text-white" size={24} />
            </div>
            <div>
              <h2 className="text-2xl font-black text-white tracking-tight">글로벌 실시간 공급망 맵</h2>
              <p className="text-slate-400 text-sm font-bold uppercase tracking-widest">Global Logistics Intelligence</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-3 bg-white/5 hover:bg-white/10 rounded-2xl text-slate-400 hover:text-white transition-all"
          >
            <X size={24} />
          </button>
        </div>

        {/* Map Area */}
        <div className="flex-1 relative bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] bg-repeat">
          {/* World Map SVG Mockup Background */}
          <div className="absolute inset-0 opacity-20 pointer-events-none">
             <svg viewBox="0 0 1000 500" className="w-full h-full fill-slate-700">
                <path d="M250,150 Q350,50 500,150 T750,150" fill="none" stroke="currentColor" strokeWidth="0.5" strokeDasharray="4 4" />
                {/* Simplified map shapes for visual context */}
                <rect x="50" y="50" width="200" height="150" rx="20" fillOpacity="0.1" />
                <rect x="400" y="80" width="150" height="100" rx="20" fillOpacity="0.1" />
                <rect x="700" y="50" width="200" height="300" rx="20" fillOpacity="0.1" />
             </svg>
          </div>

          {/* Connection Lines (Simulated with CSS) */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none overflow-visible">
            <path 
              d="M 820 175 Q 600 50 480 140" 
              fill="none" 
              stroke="rgba(59, 130, 246, 0.4)" 
              strokeWidth="2" 
              strokeDasharray="10 5"
              className="animate-[dash_20s_linear_infinite]"
            />
            <path 
              d="M 820 175 Q 850 300 780 325" 
              fill="none" 
              stroke="rgba(244, 63, 94, 0.4)" 
              strokeWidth="2" 
              strokeDasharray="10 5"
            />
          </svg>

          {/* Location Markers */}
          {locations.map((loc) => (
            <div 
              key={loc.id}
              style={{ left: loc.coords.x, top: loc.coords.y }}
              className="absolute -translate-x-1/2 -translate-y-1/2 group cursor-pointer"
            >
              <div className="relative">
                {/* Pulsing ring */}
                <div className={`absolute inset-0 rounded-full animate-ping opacity-75 ${
                  loc.status === 'normal' ? 'bg-green-500' : loc.status === 'delay' ? 'bg-rose-500' : 'bg-blue-500'
                }`}></div>
                {/* Main dot */}
                <div className={`relative w-4 h-4 rounded-full border-2 border-white shadow-lg ${
                  loc.status === 'normal' ? 'bg-green-500' : loc.status === 'delay' ? 'bg-rose-500' : 'bg-blue-500'
                }`}></div>

                {/* Tooltip */}
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-4 w-48 opacity-0 group-hover:opacity-100 transition-all pointer-events-none translate-y-2 group-hover:translate-y-0">
                  <div className="bg-slate-800 border border-white/10 p-3 rounded-2xl shadow-2xl">
                    <p className="text-xs font-black text-white mb-1">{loc.name}</p>
                    <p className="text-[10px] text-slate-400 mb-2">{loc.desc}</p>
                    <div className="flex items-center gap-1">
                      {loc.status === 'normal' ? <CheckCircle size={10} className="text-green-500" /> : <AlertTriangle size={10} className="text-rose-500" />}
                      <span className="text-[10px] font-bold uppercase tracking-tighter">
                        {loc.status === 'normal' ? 'Operational' : loc.status === 'delay' ? 'Incident Detected' : 'In Progress'}
                      </span>
                    </div>
                  </div>
                  <div className="w-2 h-2 bg-slate-800 rotate-45 mx-auto -mt-1 border-r border-b border-white/10"></div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Legend / Stats Panel */}
        <div className="p-8 bg-white/5 backdrop-blur-md border-t border-white/5 flex gap-8">
          <div className="flex-1 grid grid-cols-4 gap-4">
             {locations.map(loc => (
               <div key={loc.id} className="p-4 bg-white/5 rounded-2xl border border-white/10 flex items-center gap-3">
                 <div className={`w-2 h-2 rounded-full ${loc.status === 'normal' ? 'bg-green-500' : loc.status === 'delay' ? 'bg-rose-500' : 'bg-blue-500'}`}></div>
                 <div>
                   <p className="text-[10px] font-black text-slate-500 uppercase">{loc.id.toUpperCase()} NODE</p>
                   <p className="text-xs font-bold text-white truncate">{loc.name}</p>
                 </div>
               </div>
             ))}
          </div>
          <div className="w-64 flex flex-col justify-center">
            <button className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-blue-900/40 transition-all flex items-center justify-center gap-2">
              <Info size={16} />
              전체 리스크 리포트 다운로드
            </button>
          </div>
        </div>
      </div>
      
      <style>{`
        @keyframes dash {
          to {
            stroke-dashoffset: -1000;
          }
        }
      `}</style>
    </div>
  );
};

export default SupplyChainMap;
