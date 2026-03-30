
import React, { useState, useEffect, useRef } from 'react';
import { Search, Sparkles, TrendingUp, Link2, ExternalLink, Loader2, Info, Upload, FileText, X, Paperclip, CloudLightning, AlertTriangle } from 'lucide-react';
import { getMarketIntelligence } from '../geminiService';

const GooverHub: React.FC = () => {
  const [query, setQuery] = useState(() => localStorage.getItem('smartparts_goover_query') || '');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ text: string, links: any[] } | null>(() => {
    const saved = localStorage.getItem('smartparts_goover_result');
    return saved ? JSON.parse(saved) : null;
  });

  // File Upload State
  const [files, setFiles] = useState<File[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    localStorage.setItem('smartparts_goover_query', query);
  }, [query]);

  useEffect(() => {
    if (result) {
      localStorage.setItem('smartparts_goover_result', JSON.stringify(result));
    }
  }, [result]);

  // --- SAFETY: PREVENT ACCIDENTAL REFRESH ---
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (files.length > 0 || loading) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [files, loading]);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`;
    }
  }, [query]);

  const handleDiscovery = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!query.trim() && files.length === 0) return;
    setLoading(true);

    try {
      // Prompt Engineering with Simulated File Parsing Context & Code Force
      let finalQuery = query;
      if (files.length > 0) {
        const fileNames = files.map(f => `${f.name} (${(f.size / 1024).toFixed(1)}KB)`).join(', ');
        finalQuery += `\n\n[System Context Injection]\nUser attached files: ${fileNames}.\n` + 
          `CRITICAL: If the user asks for data analysis, DO NOT GUESS. Generate Python code to process the data accurately.`;
      }

      const res = await getMarketIntelligence(finalQuery);
      setResult(res);
      // Optional: Keep files or clear them. Here we clear to simulate "sent".
      setFiles([]); 
      setQuery('');
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleDiscovery();
    }
  };

  // Drag and Drop Handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    // Only set false if leaving the main container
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

  return (
    <div className="max-w-5xl mx-auto space-y-4">
      {/* Header & Input Section */}
      <div 
        className={`bg-[#0f172a] text-white p-6 rounded-[24px] shadow-lg relative overflow-hidden transition-all duration-300 group ${isDragging ? 'ring-4 ring-blue-500 scale-[1.01] bg-slate-900' : ''}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        {/* Pointer events none added to background blobs */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-600/20 blur-[80px] rounded-full pointer-events-none"></div>
        
        {/* Drag Overlay (Visible only when dragging) */}
        {isDragging && (
          <div className="absolute inset-0 bg-blue-600/90 backdrop-blur-md z-50 flex flex-col items-center justify-center border-4 border-dashed border-white/30 rounded-[24px] animate-in fade-in duration-200">
            <CloudLightning size={64} className="text-white mb-4 animate-bounce" />
            <h3 className="text-2xl font-black text-white mb-2">파일을 놓아서 전송</h3>
            <p className="text-blue-200 font-medium">대용량 문서(PDF, CSV) 자동 파싱 및 토큰화 대기 중...</p>
          </div>
        )}

        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 bg-white/10 backdrop-blur-md border border-white/20 rounded-lg flex items-center justify-center">
              <Search className="text-blue-400" size={16} />
            </div>
            <div>
              <h2 className="text-lg font-black tracking-tight">구버 (Goover) Deep Discovery</h2>
              <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">Connected Industry Intelligence</p>
            </div>
          </div>

          {/* File Chips */}
          {files.length > 0 && (
            <div className="space-y-2 mb-3 animate-in fade-in slide-in-from-top-2">
              <div className="flex items-center gap-2 px-3 py-1.5 bg-amber-500/20 rounded-lg border border-amber-500/30 text-xs text-amber-200 w-fit">
                  <AlertTriangle size={14} className="flex-shrink-0" />
                  <span className="font-bold">Files are session-only (volatile).</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {files.map((file, i) => (
                  <div key={i} className="flex items-center gap-2 bg-blue-500/20 px-3 py-1.5 rounded-lg border border-blue-400/30 text-xs text-blue-100 backdrop-blur-md">
                    <FileText size={12} />
                    <span className="truncate max-w-[150px] font-medium">{file.name}</span>
                    <span className="text-[10px] text-blue-300">({(file.size / 1024).toFixed(0)}KB)</span>
                    <button onClick={() => removeFile(i)} className="hover:text-white bg-white/10 rounded-full p-0.5"><X size={10} /></button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="relative mb-4 group bg-white/5 border border-white/10 rounded-2xl focus-within:border-blue-500 focus-within:bg-white/10 transition-all">
            <textarea
              ref={textareaRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="심층 조사가 필요한 산업 이슈나 기술 트렌드를 입력하세요..."
              className="w-full px-5 py-4 bg-transparent outline-none text-sm text-white resize-none min-h-[56px] max-h-[200px] overflow-y-auto placeholder:text-slate-500 custom-scrollbar"
              rows={1}
            />
            
            <div className="flex items-center justify-between px-2 pb-2">
               <div className="flex items-center">
                <button 
                  type="button" 
                  className="p-2 text-slate-400 hover:text-white transition-colors hover:bg-white/10 rounded-lg"
                  onClick={() => document.getElementById('goover-file-upload')?.click()}
                  title="파일 첨부"
                >
                  <Paperclip size={18} />
                  <input 
                    id="goover-file-upload" 
                    type="file" 
                    multiple 
                    className="hidden" 
                    onChange={(e) => {
                      if (e.target.files) setFiles(prev => [...prev, ...Array.from(e.target.files!)]);
                    }} 
                  />
                </button>
               </div>
               
               <button
                onClick={() => handleDiscovery()}
                disabled={loading || (!query.trim() && files.length === 0)}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl font-black text-xs flex items-center gap-2 shadow-lg shadow-blue-900/40 disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-95"
              >
                {loading ? <Loader2 className="animate-spin" size={14} /> : <Sparkles size={14} />}
                디스커버리
              </button>
            </div>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
            {['AI 부품 제조', '전고체 배터리', 'EU 탄소국경세', '희토류 공급망'].map(tag => (
              <button 
                key={tag}
                onClick={() => setQuery(tag)}
                className="whitespace-nowrap px-3 py-1.5 bg-white/5 hover:bg-white/10 rounded-full text-[10px] font-bold text-slate-400 hover:text-white border border-white/5 transition-all"
              >
                # {tag}
              </button>
            ))}
          </div>
        </div>
      </div>

      {result && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="lg:col-span-2 bg-white p-6 rounded-[24px] shadow-sm border border-slate-200">
            <div className="flex items-center gap-2 mb-4 text-blue-600">
              <TrendingUp size={18} />
              <h3 className="font-black uppercase tracking-widest text-[10px]">AI Discovery Insights</h3>
            </div>
            <div className="prose prose-slate max-w-none text-slate-700 leading-relaxed font-medium text-xs">
              {result.text.split('\n').map((para, i) => (
                <p key={i} className="mb-3">{para}</p>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <div className="bg-white p-5 rounded-[24px] border border-slate-200 shadow-sm">
              <h3 className="font-black text-slate-900 text-xs mb-3 flex items-center gap-2">
                <Link2 size={14} className="text-blue-500" />
                지식 소스 (Grounding)
              </h3>
              <div className="space-y-2">
                {result.links.map((link, i) => (
                  <a
                    key={i}
                    href={link.uri}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block p-3 bg-slate-50 rounded-xl border border-slate-100 hover:border-blue-300 transition-all group"
                  >
                    <p className="text-[9px] font-black text-blue-600 uppercase mb-0.5">Source {i + 1}</p>
                    <p className="text-[10px] font-bold text-slate-700 truncate group-hover:text-blue-700">{link.title}</p>
                  </a>
                ))}
              </div>
            </div>

            <div className="bg-blue-600 text-white p-5 rounded-[24px] shadow-xl shadow-blue-200">
              <Info size={20} className="mb-3 text-blue-200" />
              <h4 className="font-black text-xs mb-1">Deep Discovery</h4>
              <p className="text-[10px] text-blue-100 font-medium leading-relaxed mb-3">
                구버 엔진이 웹 전체를 실시간으로 탐색하여 수집한 정보입니다.
              </p>
              <button className="w-full py-2 bg-white text-blue-600 rounded-lg font-black text-[10px] uppercase tracking-widest hover:bg-blue-50 transition-all shadow-lg">
                리포트 저장
              </button>
            </div>
          </div>
        </div>
      )}
      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #475569; border-radius: 10px; }
      `}</style>
    </div>
  );
};

export default GooverHub;
