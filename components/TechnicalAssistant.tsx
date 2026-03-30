
import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Loader2, BookOpen, MessageSquarePlus, Trash2, Sparkles, Cpu, Newspaper, TrendingUp, X, RefreshCw, ExternalLink } from 'lucide-react';
import { getTechnicalAdvice, getEconomicNews } from '../geminiService';

const TechnicalAssistant: React.FC = () => {
  // Define initial message constant to reuse in reset
  const INITIAL_MESSAGE = { 
    role: 'assistant' as const, 
    content: "안녕하세요. **Gemini 3.0 Pro** 엔지니어링 에이전트입니다.\n복잡한 기술 문제 해결부터 부품 사양 검토까지, Google의 최상위 AI 추론 모델이 도와드립니다." 
  };

  // Init state from localStorage
  const [messages, setMessages] = useState<{ role: 'user' | 'assistant', content: string }[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('smartparts_tech_chat_history');
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch (e) {
          console.error(e);
        }
      }
    }
    return [INITIAL_MESSAGE];
  });

  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Economic News Modal State
  const [showNews, setShowNews] = useState(false);
  const [newsData, setNewsData] = useState<{ text: string, links: any[] } | null>(null);
  const [newsLoading, setNewsLoading] = useState(false);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  // Save to localStorage on change
  useEffect(() => {
    localStorage.setItem('smartparts_tech_chat_history', JSON.stringify(messages));
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setLoading(true);

    try {
      const history = messages.map(m => ({ 
        role: m.role === 'user' ? 'user' : 'model', 
        parts: [{ text: m.content }] 
      }));
      const response = await getTechnicalAdvice(userMessage, history as any);
      setMessages(prev => [...prev, { role: 'assistant', content: response }]);
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, { role: 'assistant', content: "Gemini 3.0 Pro 서버와의 통신 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요." }]);
    } finally {
      setLoading(false);
    }
  };

  const handleNewChat = () => {
    if (messages.length > 1 && !window.confirm("현재 대화 내역을 모두 삭제하고 새로운 세션을 시작하시겠습니까?")) {
      return;
    }
    setMessages([INITIAL_MESSAGE]);
    setInput('');
    // Explicitly update localStorage immediately to ensure sync
    localStorage.setItem('smartparts_tech_chat_history', JSON.stringify([INITIAL_MESSAGE]));
  };

  const fetchNews = async () => {
    setNewsLoading(true);
    try {
        const data = await getEconomicNews();
        setNewsData(data);
    } catch (e) {
        console.error(e);
    } finally {
        setNewsLoading(false);
    }
  };

  // Helper to render text with bold formatting
  const renderMessageContent = (content: string) => {
    return content.split('\n').map((line, i) => {
      const parts = line.split(/(\*\*.*?\*\*)/g);
      return (
        <p key={i} className={i > 0 ? 'mt-2' : ''}>
          {parts.map((part, j) => {
            if (part.startsWith('**') && part.endsWith('**')) {
              return <strong key={j} className="font-bold text-slate-900">{part.slice(2, -2)}</strong>;
            }
            return part;
          })}
        </p>
      );
    });
  };

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden relative">
      {/* Header */}
      <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center shadow-lg">
            <Sparkles className="text-white" size={20} />
          </div>
          <div>
            <h2 className="font-bold flex items-center gap-2">
              R&D 엔지니어링 센터
            </h2>
            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1 bg-white/10 px-2 py-0.5 rounded-full border border-white/5">
                <Cpu size={10} className="text-blue-300" />
                <span className="text-[10px] font-extrabold uppercase tracking-wide text-blue-100">
                  Gemini 3.0 Pro Active
                </span>
              </span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={() => { setShowNews(true); if(!newsData) fetchNews(); }}
            className="p-2 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors flex items-center gap-2 mr-2"
            title="경제 뉴스 브리핑"
          >
            <Newspaper size={20} />
            <span className="text-xs font-bold hidden sm:inline">경제 뉴스</span>
          </button>
          <button 
            onClick={handleNewChat}
            className="p-2 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors flex items-center gap-2"
            title="새 대화 시작 (Reset)"
          >
            <MessageSquarePlus size={20} />
            <span className="text-xs font-bold hidden sm:inline">새 대화</span>
          </button>
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`flex gap-3 max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                msg.role === 'user' ? 'bg-blue-600' : 'bg-white border border-slate-200'
              }`}>
                {msg.role === 'user' ? <User size={16} className="text-white" /> : <Bot size={16} className="text-slate-600" />}
              </div>
              <div className={`p-4 rounded-2xl text-sm leading-relaxed shadow-sm ${
                msg.role === 'user' 
                  ? 'bg-blue-600 text-white rounded-tr-none' 
                  : 'bg-white text-slate-800 border border-slate-200 rounded-tl-none'
              }`}>
                {renderMessageContent(msg.content)}
              </div>
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="flex gap-3 max-w-[80%]">
              <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center">
                <Bot size={16} className="text-slate-600" />
              </div>
              <div className="bg-white border border-slate-200 p-4 rounded-2xl rounded-tl-none shadow-sm flex items-center gap-2">
                <Loader2 className="animate-spin text-blue-600" size={16} />
                <span className="text-slate-500 text-sm font-medium">Gemini 3.0 Pro가 데이터를 추론 중입니다...</span>
              </div>
            </div>
          </div>
        )}
      </div>

      <form onSubmit={handleSend} className="p-4 bg-white border-t border-slate-200 flex gap-4 relative z-10">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="ISO 표준, 재질 물성, 공정 최적화 등 기술적인 질문을 입력하세요..."
          className="flex-1 px-4 py-3 bg-slate-50 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:bg-white transition-all border border-slate-200 focus:border-blue-500 text-slate-900"
        />
        <button
          type="submit"
          disabled={!input.trim() || loading}
          className="bg-blue-600 text-white p-3 rounded-xl hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200 disabled:opacity-50"
        >
          <Send size={20} />
        </button>
      </form>

      {/* Economic News Modal */}
      {showNews && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-2xl h-[80vh] rounded-[24px] shadow-2xl flex flex-col overflow-hidden border border-slate-200 relative transform transition-all scale-100">
             {/* Modal Header */}
             <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-white z-10">
                <div className="flex items-center gap-3">
                   <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl">
                      <TrendingUp size={24}/>
                   </div>
                   <div>
                      <h3 className="font-black text-slate-900 text-lg">글로벌 산업 경제 브리핑</h3>
                      <p className="text-xs text-slate-500 font-bold">Powered by Gemini 3.0 Search</p>
                   </div>
                </div>
                <div className="flex items-center gap-2">
                   <button onClick={fetchNews} className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-400 hover:text-blue-600" title="새로고침">
                       <RefreshCw size={20} className={newsLoading ? "animate-spin" : ""} />
                   </button>
                   <button onClick={() => setShowNews(false)} className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-400 hover:text-red-500">
                       <X size={24} />
                   </button>
                </div>
             </div>

             {/* Modal Content */}
             <div className="flex-1 overflow-y-auto p-6 bg-[#f8fafc] custom-scrollbar">
                {newsLoading ? (
                    <div className="h-full flex flex-col items-center justify-center text-slate-500 space-y-4">
                        <Loader2 size={40} className="animate-spin text-blue-500"/>
                        <p className="text-sm font-bold animate-pulse">최신 경제 지표와 뉴스를 분석 중입니다...</p>
                    </div>
                ) : newsData ? (
                    <div className="space-y-8">
                        <div className="prose prose-slate max-w-none prose-p:text-sm prose-p:leading-relaxed prose-headings:font-black prose-strong:text-slate-900">
                            {renderMessageContent(newsData.text)}
                        </div>
                        
                        {/* Links Section */}
                        {newsData.links && newsData.links.length > 0 && (
                            <div className="border-t border-slate-200 pt-6">
                                <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                                    <ExternalLink size={14} /> 출처 및 참고 자료
                                </h4>
                                <div className="grid gap-2">
                                    {newsData.links.map((link, i) => (
                                        <a key={i} href={link.uri} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between p-3 bg-white rounded-xl border border-slate-200 hover:border-blue-400 hover:shadow-md transition-all group">
                                            <span className="text-xs font-bold text-slate-700 truncate max-w-[90%] group-hover:text-blue-700">{link.title}</span>
                                            <ExternalLink size={14} className="text-slate-300 group-hover:text-blue-500"/>
                                        </a>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="h-full flex flex-col items-center justify-center text-slate-400">
                        <Newspaper size={48} className="mb-4 opacity-50"/>
                        <p className="text-sm font-medium">데이터를 불러오지 못했습니다.</p>
                        <button onClick={fetchNews} className="mt-4 text-blue-600 font-bold hover:underline">다시 시도</button>
                    </div>
                )}
             </div>
          </div>
        </div>
      )}
      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 5px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #94a3b8; }
      `}</style>
    </div>
  );
};

export default TechnicalAssistant;
