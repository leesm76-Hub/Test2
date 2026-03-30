
import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, PieChart, Pie, Cell } from 'recharts';
import { ShieldCheck, AlertTriangle, Zap, TrendingUp, Package, Globe, Map as MapIcon } from 'lucide-react';
import SupplyChainMap from './SupplyChainMap';

const data = [
  { name: '06:00', production: 240, rejects: 12 },
  { name: '09:00', production: 850, rejects: 45 },
  { name: '12:00', production: 920, rejects: 23 },
  { name: '15:00', production: 1100, rejects: 18 },
  { name: '18:00', production: 980, rejects: 56 },
  { name: '21:00', production: 450, rejects: 8 },
];

const COLORS = ['#3b82f6', '#f43f5e', '#fbbf24', '#8b5cf6'];

const StatCard = ({ title, value, icon: Icon, color, trend }: any) => (
  <div className="bg-white p-6 rounded-[24px] shadow-sm border border-slate-200 hover:shadow-md transition-shadow">
    <div className="flex items-center justify-between mb-4">
      <div className={`p-3 rounded-2xl ${color}`}>
        <Icon className="w-5 h-5 text-white" />
      </div>
      {trend && (
        <span className={`text-xs font-black px-2 py-1 rounded-full ${trend > 0 ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
          {trend > 0 ? '↑' : '↓'} {Math.abs(trend)}%
        </span>
      )}
    </div>
    <h3 className="text-slate-400 text-xs font-black uppercase tracking-widest">{title}</h3>
    <p className="text-3xl font-black text-slate-900 mt-1">{value}</p>
  </div>
);

const Dashboard: React.FC = () => {
  const [showMap, setShowMap] = useState(false);

  return (
    <div className="space-y-6">
      {showMap && <SupplyChainMap onClose={() => setShowMap(false)} />}
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="실시간 가동률" value="94.8%" icon={Zap} color="bg-blue-600" trend={5.2} />
        <StatCard title="정밀 합격률" value="99.42%" icon={ShieldCheck} color="bg-green-600" trend={0.12} />
        <StatCard title="재고 부족 부품" value="12종" icon={Package} color="bg-amber-500" trend={-2} />
        <StatCard title="글로벌 배송 중" value="24건" icon={Globe} color="bg-indigo-600" trend={8} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-8 rounded-[32px] shadow-sm border border-slate-200">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-lg font-black text-slate-900">공정 정밀 모니터링</h3>
            <div className="flex gap-4">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-400">
                <span className="w-3 h-3 bg-blue-500 rounded-full"></span> 생산량
              </div>
              <div className="flex items-center gap-2 text-xs font-bold text-slate-400">
                <span className="w-3 h-3 bg-rose-500 rounded-full"></span> 결함수
              </div>
            </div>
          </div>
          <div className="h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <defs>
                  <linearGradient id="colorProd" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                <Tooltip 
                  contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)'}}
                />
                <Area type="monotone" dataKey="production" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorProd)" />
                <Area type="monotone" dataKey="rejects" stroke="#f43f5e" strokeWidth={2} fillOpacity={0} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-slate-900 text-white p-8 rounded-[32px] shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600/20 blur-[60px]"></div>
          <h3 className="text-lg font-black mb-6 flex items-center gap-2">
            <Globe size={20} className="text-blue-400" />
            공급망 지리적 현황
          </h3>
          <div className="space-y-6">
            <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/10">
              <div>
                <p className="text-xs text-slate-400 font-bold">인천 물류 센터</p>
                <p className="text-sm font-black">정상 가동 중</p>
              </div>
              <span className="w-3 h-3 bg-green-500 rounded-full shadow-[0_0_10px_rgba(34,197,94,0.5)]"></span>
            </div>
            <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/10">
              <div>
                <p className="text-xs text-slate-400 font-bold">싱가포르 항만</p>
                <p className="text-sm font-black text-amber-400">배송 지연 (태풍)</p>
              </div>
              <span className="w-3 h-3 bg-amber-500 rounded-full"></span>
            </div>
            <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/10">
              <div>
                <p className="text-xs text-slate-400 font-bold">독일 부품 공장</p>
                <p className="text-sm font-black">원자재 수급 진행 중</p>
              </div>
              <span className="w-3 h-3 bg-blue-500 rounded-full"></span>
            </div>
            <div className="pt-4">
              <button 
                onClick={() => setShowMap(true)}
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 rounded-xl font-bold transition-all text-sm flex items-center justify-center gap-2 shadow-lg shadow-blue-900/40"
              >
                <MapIcon size={16} />
                글로벌 맵 상세보기
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
