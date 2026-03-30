
import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Activity, Thermometer, Radio, Cpu, AlertTriangle, CheckCircle, RefreshCw } from 'lucide-react';
import { predictMaintenance } from '../geminiService';

const generateMockData = () => {
  return Array.from({ length: 20 }).map((_, i) => ({
    timestamp: `${i}:00`,
    temperature: 45 + Math.random() * 15,
    vibration: 0.2 + Math.random() * 0.8,
    load: 60 + Math.random() * 30
  }));
};

const SmartMaintenance: React.FC = () => {
  const [data, setData] = useState(generateMockData());
  const [analysis, setAnalysis] = useState<string>('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    runAnalysis();
    const interval = setInterval(() => {
      setData(prev => [...prev.slice(1), {
        timestamp: `${new Date().getHours()}:${new Date().getMinutes()}`,
        temperature: 45 + Math.random() * 15,
        vibration: 0.2 + Math.random() * 0.8,
        load: 60 + Math.random() * 30
      }]);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const runAnalysis = async () => {
    setLoading(true);
    try {
      const res = await predictMaintenance(data);
      setAnalysis(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const currentTemp = data[data.length - 1].temperature.toFixed(1);
  const currentVib = data[data.length - 1].vibration.toFixed(2);
  const currentLoad = data[data.length - 1].load.toFixed(1);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <Activity size={20} className="text-blue-500" />
                실시간 자산 원격 측정 (Telemetry)
              </h3>
              <div className="flex items-center gap-2 text-xs font-bold text-green-500 bg-green-50 px-3 py-1 rounded-full">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                실시간 모니터링 중
              </div>
            </div>
            
            <div className="h-[400px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="timestamp" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="temperature" name="온도 (°C)" stroke="#f43f5e" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="vibration" name="진동 (G-RMS)" stroke="#3b82f6" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="load" name="부하율 (%)" stroke="#8b5cf6" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white p-4 rounded-xl border border-slate-200 flex items-center gap-4">
              <div className="p-3 bg-red-100 text-red-600 rounded-lg"><Thermometer /></div>
              <div>
                <p className="text-xs text-slate-500 font-bold uppercase">현재 온도</p>
                <p className="text-xl font-bold">{currentTemp}°C</p>
              </div>
            </div>
            <div className="bg-white p-4 rounded-xl border border-slate-200 flex items-center gap-4">
              <div className="p-3 bg-blue-100 text-blue-600 rounded-lg"><Radio /></div>
              <div>
                <p className="text-xs text-slate-500 font-bold uppercase">진동 수치</p>
                <p className="text-xl font-bold">{currentVib} G</p>
              </div>
            </div>
            <div className="bg-white p-4 rounded-xl border border-slate-200 flex items-center gap-4">
              <div className="p-3 bg-purple-100 text-purple-600 rounded-lg"><Cpu /></div>
              <div>
                <p className="text-xs text-slate-500 font-bold uppercase">엔진 부하율</p>
                <p className="text-xl font-bold">{currentLoad}%</p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-slate-900 text-white p-8 rounded-2xl flex flex-col h-full shadow-xl">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold flex items-center gap-2">
              <AlertTriangle className="text-amber-500" />
              AI 위험 평가 리포트
            </h3>
            <button 
              onClick={runAnalysis} 
              disabled={loading}
              className="p-2 hover:bg-slate-800 rounded-lg transition-colors disabled:opacity-50"
            >
              <RefreshCw className={loading ? "animate-spin" : ""} size={18} />
            </button>
          </div>

          <div className="flex-1 space-y-6">
            <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700">
              <div className="flex items-center gap-3 mb-2">
                <CheckCircle className="text-green-500" size={20} />
                <span className="font-bold text-sm">시스템 상태: 정상</span>
              </div>
              <p className="text-xs text-slate-400">다음 유지보수까지 약 142시간 남았습니다.</p>
            </div>

            <div className="prose prose-invert prose-sm">
              <h4 className="text-slate-400 uppercase tracking-widest text-[10px] font-black mb-2">예측 로직 분석 결과</h4>
              <p className="text-slate-300 text-sm italic leading-relaxed">
                {loading ? "센서 패턴 합성 중..." : analysis || "수동 새로고침을 통해 AI 예측 결과를 확인하세요."}
              </p>
            </div>
          </div>

          <div className="mt-8 pt-8 border-t border-slate-800">
            <button className="w-full py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-colors shadow-lg shadow-blue-900">
              상세 보고서 생성
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SmartMaintenance;
