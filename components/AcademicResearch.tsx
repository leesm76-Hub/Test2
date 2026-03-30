
import React, { useState, useRef, useEffect } from 'react';
import { 
  GraduationCap, ShieldCheck, 
  Send, Bot, User, Sparkles, MessageSquare, ChevronRight,
  Lightbulb, Compass, ScrollText, Trash2, Loader2,
  X, CheckCircle2, MessageSquarePlus, Cpu, History, Clock,
  Edit2, Check, Square, Upload, FileText, Paperclip, FileCheck, AlertTriangle, Code2
} from 'lucide-react';
import { getAcademicConsultation } from '../geminiService';

type ResearchMode = 'tools' | 'plan' | 'write' | 'ethics';

interface ChatSession {
  id: string;
  title: string;
  date: string;
  timestamp: number;
  mode: ResearchMode;
  messages: { role: 'user' | 'assistant', content: string }[];
}

const AcademicResearch: React.FC = () => {
  const [mode, setMode] = useState<ResearchMode>('plan');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const abortControllerRef = useRef<AbortController | null>(null);
  
  // File Upload State
  const [files, setFiles] = useState<File[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const INITIAL_MSG = { 
    role: 'assistant' as const, 
    content: "안녕하세요. **Google Gemini 3.0 Pro** 기반 학술 연구 파트너입니다.\n최상위 추론 모델을 활용하여 연구 설계부터 논문 작성까지 심도 있는 가이드를 제공합니다." 
  };

  // Current Chat State
  const [messages, setMessages] = useState<{ role: 'user' | 'assistant', content: string }[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('smartparts_academic_chat_current');
      if (saved) {
        try { return JSON.parse(saved); } catch (e) {}
      }
    }
    return [INITIAL_MSG];
  });

  // History Sessions State
  const [sessions, setSessions] = useState<ChatSession[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('smartparts_academic_sessions');
      if (saved) {
        try { return JSON.parse(saved); } catch (e) {}
      }
    }
    return [];
  });
  
  // Persist Current Chat
  useEffect(() => {
    localStorage.setItem('smartparts_academic_chat_current', JSON.stringify(messages));
  }, [messages]);

  // Persist Sessions
  useEffect(() => {
    localStorage.setItem('smartparts_academic_sessions', JSON.stringify(sessions));
  }, [sessions]);

  // --- SAFETY: PREVENT ACCIDENTAL REFRESH (VOLATILITY PROTECTION) ---
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      // Only warn if there are files attached or active conversation beyond initial greeting
      if (files.length > 0 || (messages.length > 1 && loading)) {
        e.preventDefault();
        e.returnValue = ''; // Standard for Chrome
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [files, messages, loading]);
  
  // Delete Mode State (For current chat messages)
  const [isDeleteMode, setIsDeleteMode] = useState(false);
  const [selectedIndices, setSelectedIndices] = useState<Set<number>>(new Set());

  // Session Edit State
  const [editingSessionId, setEditingSessionId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (messages.length > 1 && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`;
    }
  }, [input]);

  const handleStop = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setLoading(false);
    setMessages(prev => [...prev, { role: 'assistant', content: "_(사용자에 의해 생성이 중단되었습니다)_" }]);
  };

  const processMessage = async (messageText: string) => {
    if (!messageText.trim() && files.length === 0) return;

    const currentMode = mode;
    let finalMessage = messageText;
    
    // --- ACCURACY: FORCE CODE EXECUTION FOR FILES ---
    // files context with strict instructions to avoid "mental math" hallucination
    if (files.length > 0) {
      const fileNames = files.map(f => `[${f.name} | ${(f.size / 1024).toFixed(1)}KB]`).join(' ');
      
      finalMessage = `${messageText}\n\n` +
        `=== 📎 ATTACHED FILE CONTEXT ===\n` +
        `Detected Files: ${fileNames}\n\n` +
        `=== 🚨 CRITICAL INSTRUCTION: DATA ANALYSIS ===\n` +
        `1. **DO NOT ESTIMATE OR DO MENTAL MATH.**\n` +
        `2. If the user asks for calculations (averages, sums, correlations, counts, etc.), you **MUST GENERATE PYTHON CODE** to perform the calculation exactly.\n` +
        `3. Provide the Python code block first, then explain the result based on that code.\n` +
        `4. Assume these files are loaded into a pandas DataFrame named 'df'.\n` +
        `===========================================`;
    }

    setMessages(prev => [...prev, { role: 'user', content: finalMessage }]);
    setLoading(true);
    // Clear files after send
    setFiles([]);
    setInput('');

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const history = messages.map(m => ({
        role: m.role === 'user' ? 'user' : 'model',
        parts: [{ text: m.content }] 
      }));

      const response = await getAcademicConsultation(finalMessage, history, currentMode);
      
      if (controller.signal.aborted) return;

      setMessages(prev => [...prev, { role: 'assistant', content: response }]);
    } catch (err) {
      if (controller.signal.aborted) return;
      console.error(err);
      setMessages(prev => [...prev, { role: 'assistant', content: "죄송합니다. Gemini 3.0 Pro 연결 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요." }]);
    } finally {
      if (!controller.signal.aborted) {
        setLoading(false);
        abortControllerRef.current = null;
      }
    }
  };

  const handleSend = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (loading) {
      handleStop();
      return;
    }
    processMessage(input);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Drag & Drop Handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    // Only set false if leaving the main drop target
    if (e.currentTarget.contains(e.relatedTarget as Node)) return;
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const droppedFiles = Array.from(e.dataTransfer.files);
    setFiles(prev => [...prev, ...droppedFiles]);
  };

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleQuickPrompt = (prompt: string) => {
    processMessage(prompt);
  };

  const handleModeChange = (newMode: ResearchMode) => {
    setMode(newMode);
  };

  // --- NEW CHAT & HISTORY LOGIC ---

  const handleNewChat = () => {
    if (messages.length > 1) {
      const firstUserMsg = messages.find(m => m.role === 'user');
      const title = firstUserMsg 
        ? (firstUserMsg.content.length > 20 ? firstUserMsg.content.substring(0, 20) + '...' : firstUserMsg.content)
        : `연구 세션 ${new Date().toLocaleDateString()}`;

      const newSession: ChatSession = {
        id: Date.now().toString(),
        timestamp: Date.now(),
        date: new Date().toLocaleDateString(),
        title: title,
        mode: mode,
        messages: messages
      };

      setSessions(prev => [newSession, ...prev]);
    }

    setMessages([INITIAL_MSG]);
    setMode('plan');
    setIsDeleteMode(false);
    setSelectedIndices(new Set());
    setInput('');
    setFiles([]);
    
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
  };

  const loadSession = (session: ChatSession) => {
    if (editingSessionId) return;
    
    if (messages.length > 1) {
       if(window.confirm("현재 작업 중인 대화가 있습니다. 저장하지 않고 선택한 기록을 불러오시겠습니까?")) {
         setMessages(session.messages);
         setMode(session.mode);
       }
    } else {
      setMessages(session.messages);
      setMode(session.mode);
    }
  };

  const deleteSession = (e: React.MouseEvent, sessionId: string) => {
    e.stopPropagation();
    if (window.confirm("이 연구 기록을 영구적으로 삭제하시겠습니까?")) {
      setSessions(prev => prev.filter(s => s.id !== sessionId));
    }
  };

  const startEditing = (e: React.MouseEvent, session: ChatSession) => {
    e.stopPropagation();
    setEditingSessionId(session.id);
    setEditTitle(session.title);
  };

  const saveTitle = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (editingSessionId) {
      setSessions(prev => prev.map(s => 
        s.id === editingSessionId ? { ...s, title: editTitle } : s
      ));
      setEditingSessionId(null);
    }
  };

  const cancelEditing = (e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingSessionId(null);
  };

  const handleTrashClick = () => {
    if (messages.length <= 1) {
      handleNewChat();
      return;
    }
    setIsDeleteMode(true);
    setSelectedIndices(new Set());
  };

  const toggleMessageSelection = (index: number) => {
    const newSet = new Set(selectedIndices);
    if (newSet.has(index)) newSet.delete(index);
    else newSet.add(index);
    setSelectedIndices(newSet);
  };

  const toggleSelectAll = () => {
    if (selectedIndices.size === messages.length) {
      setSelectedIndices(new Set());
    } else {
      const allIndices = new Set(messages.map((_, i) => i));
      setSelectedIndices(allIndices);
    }
  };

  const deleteSelectedMessages = () => {
    if (selectedIndices.size === 0) return;
    
    if (window.confirm(`선택한 ${selectedIndices.size}개의 메시지를 삭제하시겠습니까?`)) {
      const remaining = messages.filter((_, i) => !selectedIndices.has(i));
      setMessages(remaining.length === 0 ? [INITIAL_MSG] : remaining);
      setIsDeleteMode(false);
      setSelectedIndices(new Set());
    }
  };

  const cancelDeleteMode = () => {
    setIsDeleteMode(false);
    setSelectedIndices(new Set());
  };

  const getModeInfo = (m: ResearchMode) => {
    switch (m) {
      case 'plan': return { title: '연구 설계 (Design)', desc: '가설 설정, 연구 방법론(Methodology) 및 실험 변수 설계를 구체화합니다.', icon: Compass, color: 'text-blue-600', bg: 'bg-blue-50', border: 'border-blue-100' };
      case 'write': return { title: '논문 작성 (Thesis)', desc: '학위 논문 및 저널 투고용 IMRAD 구조 초안 작성과 교정을 수행합니다.', icon: ScrollText, color: 'text-indigo-600', bg: 'bg-indigo-50', border: 'border-indigo-100' };
      case 'tools': return { title: '연구 도구 (Tools)', desc: '데이터 분석, 문헌 관리 등 목적별 최적의 연구 도구를 추천합니다.', icon: Lightbulb, color: 'text-amber-500', bg: 'bg-amber-50', border: 'border-amber-100' };
      case 'ethics': return { title: '연구 윤리 (Ethics)', desc: 'AI 심사 대응, 표절 예방 및 IRB 윤리 가이드라인을 점검합니다.', icon: ShieldCheck, color: 'text-emerald-600', bg: 'bg-emerald-50', border: 'border-emerald-100' };
    }
  };

  const modeInfo = getModeInfo(mode);
  const ModeIcon = modeInfo.icon;

  const quickPrompts = {
    plan: [
      "내 연구 주제에 적합한 정량적/정성적 연구 방법론 제안해줘",
      "연구 가설(Hypothesis) 설정 및 독립/종속 변수 정의해줘",
      "실험군과 대조군 설계를 위한 구체적인 프로토콜 작성해줘"
    ],
    write: [
      "논문 서론(Introduction)의 논리적 흐름(Hook-Gap-Goal) 잡아줘",
      "연구 결과(Results) 섹션 초안 작성 및 해석(Interpretation) 도와줘",
      "이 문단을 학술적(Academic) 톤으로 패러프레이징해줘"
    ],
    tools: [
      "논문 초안 작성(Drafting)을 위한 AI 도구 추천해줘",
      "데이터 시각화 및 통계 분석을 위한 최적의 소프트웨어는?",
      "Zotero/EndNote 활용한 참고문헌 관리 팁 알려줘"
    ],
    ethics: [
      "AI 작성 텍스트 검증(AI Detection) 대응 방안 알려줘",
      "저널 투고 시 제출할 'AI 사용 소명서' 초안 작성해줘",
      "연구 데이터 관리 및 IRB 심의 주요 체크리스트 보여줘"
    ]
  };

  const renderMessageContent = (content: string) => {
    // Basic Markdown Rendering for Code Blocks
    const codeBlockRegex = /```(\w+)?\n([\s\S]*?)```/g;
    const parts = [];
    let lastIndex = 0;
    let match;

    while ((match = codeBlockRegex.exec(content)) !== null) {
      if (match.index > lastIndex) {
        parts.push({ type: 'text', content: content.slice(lastIndex, match.index) });
      }
      parts.push({ type: 'code', lang: match[1] || 'text', content: match[2] });
      lastIndex = match.index + match[0].length;
    }
    if (lastIndex < content.length) {
      parts.push({ type: 'text', content: content.slice(lastIndex) });
    }

    return parts.map((part, idx) => {
      if (part.type === 'code') {
        return (
          <div key={idx} className="my-3 rounded-lg overflow-hidden border border-slate-700 bg-slate-800">
             <div className="bg-slate-900 px-3 py-1.5 flex items-center justify-between">
                <span className="text-xs text-slate-400 font-mono font-bold lowercase">{part.lang}</span>
                <Code2 size={12} className="text-slate-500"/>
             </div>
             <pre className="p-3 overflow-x-auto text-xs text-emerald-300 font-mono leading-relaxed">
               {part.content}
             </pre>
          </div>
        );
      }
      
      return part.content.split('\n').map((line, i) => {
        const boldParts = line.split(/(\*\*.*?\*\*)/g);
        return (
          <p key={`${idx}-${i}`} className="mb-2 last:mb-0">
            {boldParts.map((bp, j) => {
               if (bp.startsWith('**') && bp.endsWith('**')) {
                return <strong key={j} className="font-bold text-slate-900">{bp.slice(2, -2)}</strong>;
              }
              return bp;
            })}
          </p>
        );
      });
    });
  };

  return (
    <div className="flex flex-col lg:flex-row h-[calc(100vh-180px)] lg:h-[calc(100vh-140px)] gap-4 animate-in fade-in duration-500">
      
      {/* 1. Left Sidebar */}
      <div className="w-full lg:w-64 flex flex-col gap-4 shrink-0 lg:h-full">
        <div className="bg-white p-4 lg:p-5 rounded-2xl lg:rounded-[24px] border border-slate-200 shadow-sm flex-shrink-0 overflow-hidden">
          <h2 className="text-lg font-black text-slate-900 mb-4 items-center gap-2 hidden lg:flex">
            <GraduationCap className="text-slate-700" size={24} />
            Research Hub
          </h2>
          <div className="flex flex-row lg:flex-col gap-2 overflow-x-auto lg:overflow-visible no-scrollbar pb-1 lg:pb-0">
            {(['plan', 'write', 'tools', 'ethics'] as ResearchMode[]).map((m) => {
              const info = getModeInfo(m);
              const Icon = info.icon;
              const isActive = mode === m;
              return (
                <button 
                  key={m}
                  onClick={() => !isDeleteMode && handleModeChange(m)}
                  disabled={isDeleteMode}
                  className={`min-w-[140px] lg:min-w-0 p-3 lg:p-3.5 rounded-xl flex items-center gap-3 transition-all text-left border ${isActive ? `${info.bg} ${info.color} ${info.border} shadow-sm ring-1 ring-inset ring-black/5` : 'bg-white border-transparent hover:bg-slate-50 text-slate-500'} ${isDeleteMode ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  <Icon size={20} className={isActive ? info.color : 'text-slate-400'} />
                  <div>
                    <p className={`font-bold text-sm ${isActive ? 'text-slate-900' : ''}`}>{info.title}</p>
                    <p className="text-[10px] opacity-70 font-medium hidden lg:block truncate max-w-[180px]">{info.desc}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="bg-slate-50 p-5 rounded-[24px] border border-slate-200 flex-1 flex-col overflow-hidden hidden lg:flex">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-2">
            <Sparkles size={12} />
            {modeInfo.title.split('(')[0].trim()} 가이드
          </h3>
          <div className="space-y-2 overflow-y-auto pr-1 custom-scrollbar">
            {quickPrompts[mode].map((prompt, i) => (
              <button
                key={i}
                onClick={() => !isDeleteMode && handleQuickPrompt(prompt)}
                disabled={loading || isDeleteMode}
                className="w-full text-left p-3 bg-white rounded-xl text-xs font-medium text-slate-600 border border-slate-100 hover:border-blue-300 hover:text-blue-600 hover:shadow-sm transition-all flex items-start gap-2 group disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <div className="mt-0.5 text-slate-300 group-hover:text-blue-500 transition-colors flex-shrink-0"><ChevronRight size={14} /></div>
                <span className="leading-relaxed">{prompt}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 2. Main Chat Area */}
      <div 
        className={`flex-1 flex flex-col bg-white rounded-2xl lg:rounded-[32px] border border-slate-200 shadow-sm overflow-hidden relative transition-all duration-300 ${isDragging ? 'ring-4 ring-blue-500 scale-[1.005]' : ''}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        {/* Drag Overlay */}
        {isDragging && (
          <div className="absolute inset-0 bg-blue-600/90 backdrop-blur-md z-50 flex flex-col items-center justify-center border-4 border-dashed border-white/30 rounded-[32px] animate-in fade-in duration-200">
            <FileCheck size={64} className="text-white mb-4 animate-bounce" />
            <h3 className="text-2xl font-black text-white mb-2">파일 인식 및 변환</h3>
            <p className="text-blue-200 font-medium max-w-sm text-center">
              파일을 놓으면 즉시 바이너리 데이터를 추출하여<br/>
              Gemini AI의 멀티모달 컨텍스트로 주입합니다.
            </p>
          </div>
        )}

        {/* Header */}
        <div className={`p-4 lg:p-5 border-b border-slate-100 flex items-center justify-between transition-colors duration-300 ${isDeleteMode ? 'bg-slate-800 text-white' : modeInfo.bg}`}>
          {isDeleteMode ? (
            <div className="flex items-center gap-3 lg:gap-4">
              <div className="p-2 lg:p-3 rounded-2xl bg-red-500/20 text-red-200 shadow-sm">
                <Trash2 size={20} className="lg:w-6 lg:h-6 text-red-400" />
              </div>
              <div>
                <h3 className="font-bold text-base lg:text-lg text-white">삭제할 항목 선택</h3>
                <p className="text-xs text-slate-400 font-medium">{selectedIndices.size}개 선택됨</p>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-3 lg:gap-4">
              <div className={`p-2 lg:p-3 rounded-2xl bg-white shadow-sm ${modeInfo.color}`}>
                <ModeIcon size={20} className="lg:w-6 lg:h-6" />
              </div>
              <div>
                <h3 className={`font-black text-base lg:text-lg ${modeInfo.color.replace('text', 'text-slate').replace('500', '800').replace('600', '900')}`}>{modeInfo.title}</h3>
                <div className="flex items-center gap-2">
                  <span className="flex items-center gap-1 bg-white/50 px-2 py-0.5 rounded-full border border-black/5">
                    <Cpu size={10} className={modeInfo.color} />
                    <span className={`text-[10px] font-extrabold uppercase tracking-wide ${modeInfo.color.replace('text', 'text-slate').replace('500', '600').replace('600', '700')}`}>
                      Gemini 3.0 Pro Active
                    </span>
                  </span>
                </div>
              </div>
            </div>
          )}
          
          <div className="flex gap-2">
            {!isDeleteMode && (
              <button 
                onClick={handleNewChat}
                className="px-4 py-2 bg-white rounded-xl text-slate-600 font-bold text-sm shadow-sm hover:bg-blue-50 hover:text-blue-600 hover:shadow-md transition-all flex items-center gap-2 group"
                title="현재 대화 저장 후 새로 시작"
              >
                <MessageSquarePlus size={18} className="group-hover:rotate-90 transition-transform duration-300"/>
                <span className="hidden sm:inline">새 대화</span>
              </button>
            )}
            <button 
              onClick={isDeleteMode ? cancelDeleteMode : handleTrashClick}
              className={`p-2 rounded-full transition-all ${isDeleteMode ? 'bg-slate-700 hover:bg-slate-600 text-white' : 'bg-white/50 hover:bg-white text-slate-400 hover:text-red-500'}`}
              title={isDeleteMode ? "취소" : "대화 정리"}
            >
              {isDeleteMode ? <X size={20} /> : <Trash2 size={20} />}
            </button>
          </div>
        </div>

        {/* Chat Messages */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 lg:p-6 space-y-6 bg-[#f8fafc] scroll-smooth">
          {messages.map((msg, idx) => {
            const isSelected = selectedIndices.has(idx);
            return (
              <div 
                key={idx} 
                onClick={() => isDeleteMode && toggleMessageSelection(idx)}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-2 duration-300 relative group ${isDeleteMode ? 'cursor-pointer' : ''}`}
              >
                {isDeleteMode && (
                  <div className={`absolute top-0 bottom-0 left-0 right-0 z-10 rounded-[24px] border-2 transition-all duration-200 pointer-events-none ${isSelected ? 'border-red-500 bg-red-500/5' : 'border-transparent group-hover:border-slate-300'}`}>
                    {isSelected && (
                      <div className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 shadow-md">
                        <CheckCircle2 size={12} strokeWidth={3} />
                      </div>
                    )}
                  </div>
                )}

                <div className={`flex gap-3 lg:gap-4 max-w-[95%] lg:max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : ''} ${isDeleteMode && !isSelected ? 'opacity-50 blur-[1px]' : ''} transition-all duration-300`}>
                  <div className={`w-8 h-8 lg:w-10 lg:h-10 rounded-xl lg:rounded-2xl flex items-center justify-center flex-shrink-0 shadow-sm ${
                    msg.role === 'user' ? 'bg-slate-800' : 'bg-white border border-slate-100'
                  }`}>
                    {msg.role === 'user' ? <User size={16} className="text-white" /> : <Bot size={16} className="text-slate-600" />}
                  </div>
                  <div className={`p-4 lg:p-5 rounded-[20px] lg:rounded-[24px] text-sm leading-relaxed shadow-sm ${
                    msg.role === 'user' 
                      ? 'bg-slate-800 text-white rounded-tr-none' 
                      : 'bg-white text-slate-800 border border-slate-200 rounded-tl-none'
                  }`}>
                    <div className="prose prose-sm max-w-none">
                      {renderMessageContent(msg.content)}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}

          {loading && (
            <div className="flex justify-start animate-in fade-in duration-300">
              <div className="flex gap-4 max-w-[80%]">
                <div className="w-10 h-10 rounded-2xl bg-white border border-slate-100 flex items-center justify-center shadow-sm">
                  <Bot size={18} className="text-slate-600" />
                </div>
                <div className="bg-white border border-slate-200 p-4 rounded-[24px] rounded-tl-none shadow-sm flex items-center gap-3">
                  <Loader2 className="animate-spin text-blue-500" size={18} />
                  <span className="text-slate-500 text-sm font-medium">
                    Gemini 3.0 Pro가 분석 중...
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Input Area */}
        <div className="p-3 lg:p-4 bg-white border-t border-slate-100 relative z-10">
          {isDeleteMode ? (
            <div className="flex gap-3 animate-in slide-in-from-bottom-2">
              <button onClick={toggleSelectAll} className="flex-1 py-3 lg:py-4 rounded-xl lg:rounded-2xl bg-slate-100 text-slate-600 font-bold hover:bg-slate-200 transition-colors text-sm">
                {selectedIndices.size === messages.length ? '전체 해제' : '전체 선택'}
              </button>
              <button onClick={cancelDeleteMode} className="flex-1 py-3 lg:py-4 rounded-xl lg:rounded-2xl bg-slate-100 text-slate-600 font-bold hover:bg-slate-200 transition-colors text-sm">
                취소
              </button>
              <button onClick={deleteSelectedMessages} disabled={selectedIndices.size === 0} className="flex-[2] py-3 lg:py-4 rounded-xl lg:rounded-2xl bg-red-500 text-white font-bold hover:bg-red-600 transition-all shadow-lg shadow-red-200 disabled:opacity-50 disabled:shadow-none flex items-center justify-center gap-2 active:scale-95 text-sm">
                <Trash2 size={18} />
                {selectedIndices.size > 0 ? `${selectedIndices.size}개 삭제` : '삭제'}
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {/* File Chips with Volatility Warning */}
              {files.length > 0 && (
                 <div className="animate-in slide-in-from-bottom-2 space-y-2">
                    {/* Volatility Warning Banner */}
                    <div className="flex items-center gap-2 px-3 py-2 bg-amber-50 rounded-lg border border-amber-200 text-xs text-amber-700">
                      <AlertTriangle size={14} className="flex-shrink-0 animate-pulse" />
                      <span className="font-bold">주의: 파일은 브라우저 새로고침 시 사라집니다 (휘발성).</span>
                    </div>

                    <div className="flex flex-wrap gap-2 px-1">
                      {files.map((file, i) => (
                        <div key={i} className="flex items-center gap-2 bg-blue-50 px-3 py-1.5 rounded-lg border border-blue-100 text-xs text-blue-700 font-bold shadow-sm">
                          <FileText size={12} />
                          <span className="truncate max-w-[200px]">{file.name}</span>
                          <span className="text-[10px] text-blue-400">({(file.size / 1024).toFixed(0)}KB)</span>
                          <button onClick={() => removeFile(i)} className="hover:text-blue-900 bg-blue-100 rounded p-0.5 ml-1"><X size={10} /></button>
                        </div>
                      ))}
                    </div>
                 </div>
              )}
              
              <div className="relative flex items-end gap-2 lg:gap-3">
                <div className="flex-1 relative group bg-slate-50 border border-slate-200 rounded-xl lg:rounded-2xl focus-within:border-blue-500 focus-within:bg-white transition-all shadow-inner">
                   <textarea
                    ref={textareaRef}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={`${modeInfo.title.split('(')[0]} 관련 내용을 입력하세요...`}
                    className="w-full pl-4 lg:pl-5 pr-12 py-3 lg:py-4 bg-transparent outline-none text-sm text-slate-900 resize-none max-h-[120px] overflow-y-auto custom-scrollbar"
                    rows={1}
                    disabled={loading}
                  />
                  {/* Attachment Icon Inside Input */}
                  <div className="absolute right-3 bottom-3 text-slate-400 hover:text-blue-600 cursor-pointer p-1 rounded-lg hover:bg-blue-50 transition-all">
                     <button onClick={() => document.getElementById('academic-file-upload')?.click()} title="파일 첨부 (데이터 분석 시 코드 생성 강제)">
                        <Paperclip size={18} />
                     </button>
                     <input 
                        id="academic-file-upload" 
                        type="file" 
                        multiple 
                        className="hidden" 
                        onChange={(e) => {
                          if (e.target.files) setFiles(prev => [...prev, ...Array.from(e.target.files!)]);
                        }} 
                      />
                  </div>
                </div>

                <button
                  onClick={handleSend}
                  disabled={(!input.trim() && files.length === 0) && !loading}
                  className={`p-3 lg:p-4 rounded-xl lg:rounded-2xl text-white transition-all shadow-lg flex items-center justify-center self-end h-[46px] lg:h-[54px] w-[46px] lg:w-[54px] ${
                    (!input.trim() && files.length === 0 && !loading)
                      ? 'bg-slate-300 cursor-not-allowed' 
                      : loading ? 'bg-slate-900 hover:bg-slate-800' : 'bg-slate-900 hover:bg-slate-800 active:scale-95'
                  }`}
                >
                  {loading ? <Square size={18} fill="currentColor" /> : <Send size={18} />}
                </button>
              </div>
              <p className="text-center text-[10px] text-slate-400 font-medium flex items-center justify-center gap-1">
                <ShieldCheck size={10} />
                <span className="hidden lg:inline">AI 답변은 연구 보조 자료이며, 최종 학술적 책임은 연구자에게 있습니다.</span>
              </p>
            </div>
          )}
        </div>
      </div>

      {/* 3. Right Sidebar (History) */}
      <div className="w-full lg:w-64 flex flex-col gap-4 shrink-0 lg:h-full">
        <div className="bg-white p-4 lg:p-5 rounded-2xl lg:rounded-[24px] border border-slate-200 shadow-sm flex-1 flex flex-col overflow-hidden">
           <h3 className="text-sm font-black text-slate-900 mb-4 flex items-center gap-2">
             <History size={18} className="text-blue-500" />
             이전 연구 기록
           </h3>
           
           <div className="flex-1 overflow-y-auto space-y-3 custom-scrollbar pr-1">
             {sessions.length === 0 ? (
               <div className="text-center py-10 opacity-50">
                 <Clock size={32} className="mx-auto mb-3 text-slate-300" />
                 <p className="text-xs text-slate-500">저장된 기록이 없습니다.<br/>새 대화를 시작하면<br/>자동으로 저장됩니다.</p>
               </div>
             ) : (
               sessions.map((session) => (
                 <div 
                    key={session.id}
                    onClick={() => loadSession(session)}
                    className="group p-3 rounded-xl border border-slate-100 hover:border-blue-300 hover:bg-blue-50 transition-all cursor-pointer relative"
                 >
                   {editingSessionId === session.id ? (
                     <div onClick={(e) => e.stopPropagation()} className="flex flex-col gap-2 animate-in fade-in duration-200">
                       <input 
                         type="text" 
                         value={editTitle}
                         onChange={(e) => setEditTitle(e.target.value)}
                         className="w-full text-xs font-bold text-slate-700 bg-white border border-blue-300 rounded p-2 outline-none shadow-sm focus:ring-2 focus:ring-blue-200"
                         autoFocus
                         onKeyDown={(e) => {
                           if (e.key === 'Enter') saveTitle(e as any);
                           if (e.key === 'Escape') cancelEditing(e as any);
                         }}
                       />
                       <div className="flex justify-end gap-1">
                         <button onClick={saveTitle} className="p-1.5 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-200 transition-colors"><Check size={14}/></button>
                         <button onClick={cancelEditing} className="p-1.5 bg-slate-100 text-slate-500 rounded-lg hover:bg-slate-200 transition-colors"><X size={14}/></button>
                       </div>
                     </div>
                   ) : (
                     <>
                       <div className="flex justify-between items-start mb-1">
                          <span className="text-[10px] font-bold text-slate-400">{session.date}</span>
                          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button onClick={(e) => startEditing(e, session)} className="text-slate-300 hover:text-blue-500 p-1.5 rounded-lg hover:bg-blue-50 transition-all"><Edit2 size={12} /></button>
                            <button onClick={(e) => deleteSession(e, session.id)} className="text-slate-300 hover:text-red-500 p-1.5 rounded-lg hover:bg-red-50 transition-all"><Trash2 size={12} /></button>
                          </div>
                       </div>
                       <p className="text-xs font-bold text-slate-700 line-clamp-2 leading-relaxed mb-2">{session.title}</p>
                       <div className="flex items-center gap-2">
                          <span className={`text-[9px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wide bg-white border border-slate-100 text-slate-500`}>{getModeInfo(session.mode).title.split('(')[0]}</span>
                       </div>
                     </>
                   )}
                 </div>
               ))
             )}
           </div>
        </div>
      </div>
      
      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #94a3b8; }
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
};

export default AcademicResearch;
