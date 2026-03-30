
import React, { useState, useEffect } from 'react';
import { 
  Palette, Sparkles, Download, Loader2, Users, 
  MessageSquare, History, Layers, Share2, Plus, 
  Clock, Trash2, CheckCircle2, Bookmark, Lightbulb,
  Cpu, MousePointer2, Zap, Circle, Settings2,
  Maximize2, ArrowRight, Activity, Key, ExternalLink,
  Shield, Wind, Microchip, Hand, Play, Atom, Heart, Radio, Eye
} from 'lucide-react';
import { generateDesignConcept } from '../geminiService';

interface DesignVersion {
  id: string;
  timestamp: number;
  prompt: string;
  imageUrl: string;
  author: string;
  feedback: string[];
}

interface DesignTemplate {
  id: string;
  name: string;
  category: string;
  prompt: string;
  icon: React.ReactNode;
  color: string;
  bg: string;
}

interface ActivityEvent {
  id: string;
  user: string;
  action: string;
  time: number;
}

const DesignGen: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<DesignVersion[]>([]);
  const [activeVersion, setActiveVersion] = useState<DesignVersion | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [activities, setActivities] = useState<ActivityEvent[]>([]);
  const [hasApiKey, setHasApiKey] = useState<boolean | null>(null);

  const designTemplates: DesignTemplate[] = [
    {
      id: 'template-1',
      name: '항공우주 터빈 블레이드',
      category: 'Aerospace',
      icon: <Wind size={14} />,
      color: 'text-blue-500',
      bg: 'bg-blue-50',
      prompt: '항공기 엔진용 고효율 터빈 블레이드 설계. 단결정 니켈 기반 초합금 재질, 공기역학적 리블렛 구조, 정밀 냉각 홀 배치, 8k 시각화.'
    },
    {
      id: 'template-2',
      name: 'EV 배터리 하우징',
      category: 'Mobility',
      icon: <Zap size={14} />,
      color: 'text-amber-500',
      bg: 'bg-amber-50',
      prompt: '차세대 전기차용 경량 알루미늄 배터리 팩 케이스. 열 관리용 통합 수냉 채널, 충돌 에너지 흡수 허니콤 구조, 모듈형 설계.'
    },
    {
      id: 'template-3',
      name: 'HBM 반도체 인터포저',
      category: 'Semiconductor',
      icon: <Microchip size={14} />,
      color: 'text-purple-500',
      bg: 'bg-purple-50',
      prompt: '고대역폭 메모리(HBM3)용 실리콘 인터포저 설계. 미세 TSV 피치 패턴, 열 방산 최적화 로직 레이아웃, 나노미터 정밀도 블루프린트.'
    },
    {
      id: 'template-4',
      name: '휴머노이드 액추에이터',
      category: 'Robotics',
      icon: <Settings2 size={14} />,
      color: 'text-emerald-500',
      bg: 'bg-emerald-50',
      prompt: '휴머노이드 로봇 관절용 고출력 밀도 브러시리스 DC 모터. 하모닉 드라이브 통합 구조, 경량 탄소섬유 하우징, 고응답 토크 센서 내장.'
    },
    {
      id: 'template-5',
      name: '수소 연료전지 스택',
      category: 'Energy',
      icon: <Atom size={14} />,
      color: 'text-cyan-500',
      bg: 'bg-cyan-50',
      prompt: '상용차용 150kW 수소 연료전지 스택 모듈. 고전도성 금속 분리판, 균일 유량 분배를 위한 매니폴드 설계, 진동 절연 마운트 시스템.'
    },
    {
      id: 'template-6',
      name: '생체공학 인공 관절',
      category: 'Medical',
      icon: <Heart size={14} />,
      color: 'text-rose-500',
      bg: 'bg-rose-50',
      prompt: '3D 프린팅 기반 티타늄 합금 인공 고관절 설계. 골유착 최적화를 위한 다공성 표면 구조, 마찰 최소화 세라믹 볼 조인트, 환자 맞춤형 형상.'
    },
    {
      id: 'template-7',
      name: '전개형 위성 안테나',
      category: 'Space',
      icon: <Radio size={14} />,
      color: 'text-indigo-500',
      bg: 'bg-indigo-50',
      prompt: '큐브위성용 고이득 전개형 메쉬 안테나. 형상기억합금 기반 자동 전개 메커니즘, 초경량 케블라 메쉬, 극한 온도 변화 대응 구조.'
    },
    {
      id: 'template-8',
      name: '차세대 LiDAR 하우징',
      category: 'Autonomous',
      icon: <Eye size={14} />,
      color: 'text-orange-500',
      bg: 'bg-orange-50',
      prompt: '자율주행차용 고해상도 고정형 LiDAR 센서 하우징. 정밀 광학 윈도우 가열 시스템, IP69K 방수방진 설계, EMI/RFI 차폐 알루미늄 다이캐스팅.'
    }
  ];

  const collaborators = [
    { name: '박수석', color: 'bg-blue-600', active: true, focus: '사양 최적화 연산' },
    { name: '이책임', color: 'bg-indigo-600', active: true, focus: '재질 안정성 검토' },
    { name: 'AI Core', color: 'bg-purple-600', active: true, focus: '실시간 배치 시뮬레이션' },
  ];

  useEffect(() => {
    checkApiKeyStatus();
    const saved = localStorage.getItem('smartparts_design_history_v3');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setHistory(parsed.slice(0, 10));
        if (parsed.length > 0) setActiveVersion(parsed[0]);
      } catch (e) {
        localStorage.removeItem('smartparts_design_history_v3');
      }
    }
  }, []);

  const checkApiKeyStatus = async () => {
    if ((window as any).aistudio) {
      const selected = await (window as any).aistudio.hasSelectedApiKey();
      setHasApiKey(selected);
    } else {
      setHasApiKey(true);
    }
  };

  const handleOpenSelectKey = async () => {
    if ((window as any).aistudio) {
      await (window as any).aistudio.openSelectKey();
      setHasApiKey(true);
    }
  };

  const addActivity = (user: string, action: string) => {
    const newEvent: ActivityEvent = {
      id: Math.random().toString(36).substr(2, 5),
      user,
      action,
      time: Date.now()
    };
    setActivities(prev => [newEvent, ...prev].slice(0, 5));
    setIsSyncing(true);
    setTimeout(() => setIsSyncing(false), 2000);
  };

  const saveToHistory = (newHistory: DesignVersion[]) => {
    const limitedHistory = newHistory.slice(0, 6);
    setHistory(limitedHistory);
    try {
      localStorage.setItem('smartparts_design_history_v3', JSON.stringify(limitedHistory));
    } catch (e) {}
  };

  const handleGenerate = async () => {
    if (!prompt.trim() || loading) return;
    setLoading(true);
    addActivity('박수석', '신규 설계안 연산 요청');
    try {
      const imageUrl = await generateDesignConcept(prompt);
      const newVersion: DesignVersion = {
        id: Math.random().toString(36).substr(2, 9),
        timestamp: Date.now(),
        prompt: prompt,
        imageUrl: imageUrl,
        author: '박수석 엔지니어',
        feedback: []
      };

      const updatedHistory = [newVersion, ...history];
      saveToHistory(updatedHistory);
      setActiveVersion(newVersion);
      setPrompt('');
      addActivity('AI Core', '고해상도 설계안 도출 완료');
    } catch (err: any) {
      if (err.message === "API_KEY_REQUIRED") {
        setHasApiKey(false);
      } else {
        console.error(err);
        alert("설계 생성 중 오류가 발생했습니다. API 키와 네트워크 상태를 확인하세요.");
      }
    } finally {
      setLoading(false);
    }
  };

  const applyTemplate = (template: DesignTemplate) => {
    setPrompt(template.prompt);
    addActivity('박수석', `${template.name} 템플릿 적용`);
    const textarea = document.getElementById('design-prompt-area');
    if (textarea) {
      textarea.focus();
      textarea.scrollTo(0, 0);
    }
  };

  const addFeedback = () => {
    if (!newComment.trim() || !activeVersion) return;
    const updatedHistory = history.map(v => 
      v.id === activeVersion.id ? { ...v, feedback: [...v.feedback, newComment] } : v
    );
    saveToHistory(updatedHistory);
    setActiveVersion({ ...activeVersion, feedback: [...activeVersion.feedback, newComment] });
    setNewComment('');
  };

  return (
    <div className="flex flex-col lg:flex-row h-[calc(100vh-160px)] gap-6 animate-in fade-in duration-500 relative">
      
      {/* Sidebar: Inputs & Controls */}
      <div className="w-full lg:w-80 flex flex-col gap-4 overflow-y-auto pr-2 custom-scrollbar shrink-0">
        
        {/* 1. Design Execution Input */}
        <div className="bg-white p-6 rounded-[32px] border-4 border-blue-500/30 shadow-2xl relative overflow-hidden">
          {loading && <div className="absolute inset-x-0 top-0 h-1.5 bg-blue-600 animate-pulse pointer-events-none"></div>}
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-black text-slate-900 flex items-center gap-2 text-sm">
              <Sparkles size={18} className="text-blue-600" />
              설계 요구사항 입력
            </h3>
          </div>
          <textarea
            id="design-prompt-area"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="부품의 사양이나 원하는 컨셉을 자유롭게 입력하세요..."
            className="w-full h-36 p-4 bg-slate-50 rounded-2xl border border-slate-200 focus:border-blue-500 focus:bg-white outline-none text-sm transition-all resize-none mb-4 font-medium"
          />
          <button
            onClick={handleGenerate}
            disabled={loading || !prompt.trim()}
            className="w-full py-5 bg-blue-600 text-white rounded-2xl font-black text-base hover:bg-blue-700 transition-all shadow-xl shadow-blue-900/20 flex items-center justify-center gap-3 disabled:opacity-50 group active:scale-95 border-b-4 border-blue-800"
          >
            {loading ? <Loader2 className="animate-spin" size={20} /> : <Play size={20} fill="currentColor" />}
            {loading ? 'AI 설계 생성 중...' : '지능형 설계 실행'}
          </button>
        </div>

        {/* 2. Enhanced Templates List */}
        <div className="bg-white p-6 rounded-[32px] border border-slate-200 shadow-sm overflow-hidden flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-black text-slate-900 text-sm flex items-center gap-2">
              <Bookmark size={18} className="text-blue-500" />
              분야별 설계 템플릿
            </h3>
            <span className="text-[9px] font-black text-blue-500 bg-blue-50 px-2 py-0.5 rounded-full uppercase tracking-tighter">New</span>
          </div>
          <div className="space-y-2 max-h-[350px] overflow-y-auto pr-1 custom-scrollbar">
            {designTemplates.map((template) => (
              <button
                key={template.id}
                onClick={() => applyTemplate(template)}
                className="w-full text-left p-3 rounded-2xl border border-slate-100 bg-white hover:border-blue-500 hover:shadow-md transition-all flex items-center gap-3 group"
              >
                <div className={`p-2 rounded-xl shadow-sm group-hover:scale-110 transition-transform ${template.bg} ${template.color}`}>
                  {template.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-tighter">{template.category}</p>
                  <p className="text-xs font-bold text-slate-700 truncate">{template.name}</p>
                </div>
                <Plus size={14} className="text-slate-200 group-hover:text-blue-500" />
              </button>
            ))}
          </div>
        </div>

        {/* 3. History */}
        <div className="bg-slate-900 p-6 rounded-[32px] border border-slate-800 shadow-xl min-h-[150px] overflow-hidden flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-white font-black text-sm flex items-center gap-2">
              <History size={18} className="text-blue-400" />
              히스토리
            </h3>
          </div>
          <div className="space-y-3 overflow-y-auto pr-2 custom-scrollbar flex-1">
            {history.length === 0 ? (
              <p className="text-[10px] text-slate-500 font-bold uppercase text-center py-10 tracking-widest">No History</p>
            ) : history.map((v) => (
              <div 
                key={v.id}
                onClick={() => setActiveVersion(v)}
                className={`group p-3 rounded-2xl cursor-pointer border transition-all ${
                  activeVersion?.id === v.id ? 'bg-blue-600 border-blue-400 shadow-lg' : 'bg-white/5 border-white/10 hover:bg-white/10'
                }`}
              >
                <p className={`text-[11px] font-bold truncate ${activeVersion?.id === v.id ? 'text-white' : 'text-slate-300'}`}>
                  {v.prompt}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main Viewport */}
      <div className="flex-1 flex flex-col gap-6 relative">
        {/* Collaboration Header */}
        <div className="bg-white p-4 rounded-[32px] border border-slate-200 shadow-sm flex items-center justify-between px-8">
          <div className="flex items-center gap-4">
            <div className={`p-2.5 rounded-2xl transition-all ${isSyncing ? 'bg-blue-600 text-white shadow-lg' : 'bg-blue-50 text-blue-600'}`}>
              <Users size={20} />
            </div>
            <div>
              <h3 className="font-black text-slate-900 text-sm">실시간 협업 세션</h3>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Workspace Status: Active</p>
            </div>
          </div>
          <div className="flex -space-x-3">
            {collaborators.map((c, i) => (
              <div key={i} className={`w-10 h-10 rounded-full border-2 border-white flex items-center justify-center text-[11px] font-black text-white ${c.color} shadow-sm transition-transform hover:scale-110 cursor-help relative group`}>
                {c.name[0]}
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-3 px-3 py-2 bg-slate-900 text-white rounded-xl opacity-0 group-hover:opacity-100 transition-all text-[10px] whitespace-nowrap z-50">
                   {c.name}: {c.focus}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Central Workspace */}
        <div className="flex-1 bg-slate-200 rounded-[40px] border-2 border-dashed border-slate-300 relative overflow-hidden flex items-center justify-center group shadow-inner">
          {hasApiKey === false ? (
            <div className="bg-white p-12 rounded-[40px] shadow-2xl border border-slate-200 max-w-sm text-center animate-in zoom-in duration-500">
              <div className="w-20 h-20 bg-blue-100 rounded-3xl flex items-center justify-center mx-auto mb-6 text-blue-600">
                <Key size={36} />
              </div>
              <h4 className="text-xl font-black text-slate-900 mb-3">API 키 연결 필요</h4>
              <p className="text-slate-500 text-sm mb-8 font-medium leading-relaxed">고성능 이미지 생성 모델 사용을 위해 유료 프로젝트 API 키를 선택해 주세요.</p>
              <button
                onClick={handleOpenSelectKey}
                className="w-full py-4 bg-blue-600 text-white rounded-2xl font-black text-sm shadow-xl shadow-blue-500/30 hover:bg-blue-700 transition-all flex items-center justify-center gap-2 active:scale-95"
              >
                <Key size={18} />
                API 키 선택하기
              </button>
            </div>
          ) : activeVersion ? (
            <>
              <img src={activeVersion.imageUrl} alt="AI 설계 결과" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-10 pointer-events-none">
                <div className="flex-1 pr-6 pointer-events-auto">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="px-3 py-1 bg-blue-600 rounded-full text-[9px] font-black text-white uppercase tracking-widest">Pro AI Concept</span>
                    <span className="text-white/60 text-[10px] font-bold uppercase tracking-tighter">By {activeVersion.author}</span>
                  </div>
                  <p className="text-white font-black text-xl leading-tight max-w-xl drop-shadow-lg">{activeVersion.prompt}</p>
                </div>
                <div className="flex gap-2 pointer-events-auto">
                  <button onClick={() => window.open(activeVersion.imageUrl)} className="p-5 bg-white rounded-2xl text-slate-900 shadow-2xl hover:scale-110 hover:bg-blue-50 transition-all active:scale-90">
                    <Download size={28} />
                  </button>
                  <button className="p-5 bg-blue-600 rounded-2xl text-white shadow-2xl hover:scale-110 hover:bg-blue-700 transition-all active:scale-90">
                    <Maximize2 size={28} />
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="text-center p-12 animate-in fade-in duration-700 max-w-md">
              <div className="w-24 h-24 bg-white rounded-[32px] flex items-center justify-center mx-auto mb-8 shadow-2xl text-blue-600">
                <Palette size={48} className="animate-pulse" />
              </div>
              <h4 className="text-slate-900 font-black mb-3 text-2xl tracking-tight">AI 첨단 설계 엔진 준비 완료</h4>
              <p className="text-slate-500 text-sm font-medium leading-relaxed mb-8">
                왼쪽 패널에서 분야별 <b>설계 템플릿</b>을 선택하거나 직접 사양을 입력하고 <b className="text-blue-600">'지능형 설계 실행'</b> 버튼을 눌러주세요.
              </p>
              
              <button 
                onClick={() => document.getElementById('design-prompt-area')?.focus()}
                className="px-10 py-5 bg-white text-blue-600 rounded-3xl font-black text-sm hover:bg-slate-50 transition-all shadow-xl flex items-center justify-center gap-3 mx-auto active:scale-95 border-2 border-blue-100"
              >
                <Plus size={22} />
                새로운 설계 시작하기
              </button>
            </div>
          )}

          {loading && (
            <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-xl flex flex-col items-center justify-center text-white z-40 pointer-events-none">
              <div className="relative mb-8 text-center">
                <div className="w-24 h-24 border-[6px] border-blue-500/20 border-t-blue-500 rounded-full animate-spin mx-auto"></div>
                <Sparkles className="absolute inset-0 m-auto text-blue-400 animate-pulse" size={32} />
              </div>
              <p className="text-2xl font-black mb-1">고정밀 설계 생성 중</p>
              <p className="text-[10px] text-blue-400 font-black uppercase tracking-[0.3em]">Neural Design Core v3.0</p>
            </div>
          )}
        </div>
      </div>

      {/* Right Sidebar: Feedback */}
      <div className="w-full lg:w-80 flex flex-col gap-4 shrink-0">
        <div className="bg-white p-6 rounded-[32px] border border-slate-200 shadow-sm flex-1 flex flex-col overflow-hidden">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2.5 bg-indigo-50 rounded-2xl text-indigo-600 shadow-sm"><MessageSquare size={20} /></div>
            <h3 className="font-black text-slate-900 text-sm">팀 협업 피드백</h3>
          </div>
          <div className="flex-1 overflow-y-auto space-y-4 pr-2 mb-4 custom-scrollbar">
            {activeVersion?.feedback.map((f, i) => (
              <div key={i} className="bg-slate-50 p-4 rounded-2xl border border-slate-100 text-xs text-slate-600 font-medium leading-relaxed transition-all hover:bg-white hover:shadow-sm">
                {f}
              </div>
            ))}
          </div>
          <div className="relative group">
            <input
              type="text"
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addFeedback()}
              placeholder="피드백 입력..."
              className="w-full pl-5 pr-14 py-4 bg-slate-100 rounded-[22px] outline-none text-xs font-bold focus:bg-white focus:ring-2 focus:ring-indigo-500/20 transition-all border border-transparent focus:border-indigo-500"
            />
            <button 
              onClick={addFeedback} 
              disabled={!newComment.trim() || !activeVersion}
              className="absolute right-2 top-2 bottom-2 px-4 bg-indigo-600 text-white rounded-[18px] hover:bg-indigo-700 transition-all disabled:opacity-30 active:scale-95"
            >
              <Plus size={20} />
            </button>
          </div>
        </div>

        <div className="bg-white p-6 rounded-[32px] border border-slate-200 shadow-sm overflow-hidden group relative">
          <div className="absolute top-0 right-0 w-24 h-24 bg-blue-50 group-hover:bg-blue-100 transition-all -mr-12 -mt-12 rounded-full blur-2xl pointer-events-none"></div>
          <div className="flex items-center justify-between mb-2 relative z-10">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Security Status</span>
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          </div>
          <div className="flex items-center gap-2 relative z-10">
            <Shield size={16} className="text-blue-500" />
            <span className="text-xs font-black text-slate-700 tracking-tight">Secure Link Established</span>
          </div>
        </div>
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #cbd5e1; }
      `}</style>
    </div>
  );
};

export default DesignGen;
