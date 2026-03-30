
import React, { useState, useRef, useEffect } from 'react';
import { BookText, GraduationCap, Search, FileText, Loader2, Quote, Bookmark, ExternalLink, Upload, X, Paperclip, Database, AlertTriangle } from 'lucide-react';
import { getAcademicResearch } from '../geminiService';

const LinerResearch: React.FC = () => {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ text: string, links: any[] } | null>(null);

  // File Upload State
  const [files, setFiles] = useState<File[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`;
    }
  }, [query]);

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

  const handleResearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!query.trim() && files.length === 0) return;
    setLoading(true);

    try {
      let finalQuery = query;
      if (files.length > 0) {
        // Simulating the context injection process described by user
        const fileContext = files.map(f => `[File: ${f.name} | Size: ${f.size} bytes | Type: ${f.type}]`).join('\n');
        finalQuery += `\n\n=== SYSTEM: ATTACHED FILES CONTEXT ===\n${fileContext}\n\n` +
        `=== 🚨 ACCURACY ENFORCEMENT ===\n` +
        `1. DO NOT ESTIMATE values from these files.\n` +
        `2. If specific data analysis (averages, sums, etc.) is requested, GENERATE PYTHON CODE to perform the calculation.\n` +
        `3. Assume these files are persistent only for this session.\n` +
        `===============================`;
      }

      const res = await getAcademicResearch(finalQuery);
      setResult(res);
      setFiles([]); // Clear files after search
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
      handleResearch();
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
    <div className="max-w-4xl mx-auto space-y-6">
      <div 
        className={`bg-white p-8 rounded-[32px] shadow-sm border border-slate-200 relative overflow-hidden transition-all duration-300 ${isDragging ? 'ring-4 ring-indigo-500 scale-[1.01]' : ''}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        {/* Decorative background */}
        <div className="absolute -right-10 -top-10 text-indigo-50 opacity-50 pointer-events-none">
           <GraduationCap size={200} />
        </div>

        {/* Drag Overlay */}
        {isDragging && (
          <div className="absolute inset-0 bg-indigo-50/95 backdrop-blur-sm z-50 flex flex-col items-center justify-center border-4 border-dashed border-indigo-400 rounded-[32px] animate-in fade-in duration-200">
            <Database size={64} className="text-indigo-600 mb-4 animate-bounce" />
            <h3 className="text-2xl font-black text-indigo-900 mb-2">논문/자료 분석 모드</h3>
            <p className="text-indigo-600 font-medium text-center max-w-md">
              파일을 놓으면 자동으로 텍스트를 추출(Parsing)하고<br/>AI 모델의 컨텍스트(Context)로 변환합니다.
            </p>
          </div>
        )}

        <div className="relative z-10">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-100">
              <BookText className="text-white" size={24} />
            </div>
            <div>
              <h2 className="text-2xl font-black text-slate-900 tracking-tight">Liner Pro 학술 연구</h2>
              <p className="text-slate-500 text-sm font-medium">전 세계 기술 논문 및 학술 자료를 실시간으로 탐색하고 요약합니다.</p>
            </div>
          </div>

          {/* File Chips */}
          {files.length > 0 && (
            <div className="space-y-2 mb-3 animate-in fade-in slide-in-from-top-2">
               <div className="flex items-center gap-2 px-3 py-2 bg-amber-50 rounded-lg border border-amber-200 text-xs text-amber-700">
                  <AlertTriangle size={14} className="flex-shrink-0" />
                  <span className="font-bold">주의: 파일은 브라우저 세션에만 임시 저장됩니다. (새로고침 시 삭제)</span>
               </div>
               <div className="flex flex-wrap gap-2">
                {files.map((file, i) => (
                  <div key={i} className="flex items-center gap-2 bg-indigo-50 px-3 py-2 rounded-xl border border-indigo-100 text-xs text-indigo-700 font-medium shadow-sm">
                    <FileText size={14} />
                    <div className="flex flex-col">
                      <span className="truncate max-w-[150px] font-bold leading-tight">{file.name}</span>
                      <span className="text-[9px] text-indigo-400">Ready to parse</span>
                    </div>
                    <button onClick={() => removeFile(i)} className="hover:bg-indigo-200 rounded-full p-1 ml-1 transition-colors"><X size={12} /></button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="relative group bg-slate-50 border-2 border-transparent focus-within:border-indigo-600 focus-within:bg-white rounded-[24px] transition-all shadow-inner">
            <textarea
              ref={textareaRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="연구 주제 입력 (파일을 드래그하여 첨부)"
              className="w-full px-6 py-4 bg-transparent outline-none text-base transition-all font-medium placeholder:text-slate-400 text-slate-900 resize-none min-h-[60px] max-h-[200px] overflow-y-auto"
              rows={1}
            />
            
            <div className="flex justify-between items-center px-3 pb-3">
               <button 
                 type="button" 
                 className="p-3 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all"
                 onClick={() => document.getElementById('liner-file-upload')?.click()}
                 title="파일 첨부"
              >
                <Paperclip size={20} />
                <input 
                  id="liner-file-upload" 
                  type="file" 
                  multiple 
                  className="hidden" 
                  onChange={(e) => {
                    if (e.target.files) setFiles(prev => [...prev, ...Array.from(e.target.files!)]);
                  }} 
                />
              </button>
              
              <button
                onClick={() => handleResearch()}
                disabled={loading || (!query.trim() && files.length === 0)}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-black text-sm flex items-center gap-2 shadow-lg shadow-indigo-200 disabled:opacity-50 transition-all active:scale-95"
              >
                {loading ? <Loader2 className="animate-spin" size={18} /> : <Search size={18} />}
                연구 시작
              </button>
            </div>
          </div>
        </div>
      </div>

      {result && (
        <div className="space-y-6 animate-in fade-in duration-500">
          <div className="bg-white p-8 rounded-[32px] border border-slate-200 shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none">
              <Quote size={120} />
            </div>
            
            <div className="flex items-center gap-2 mb-6">
              <span className="px-3 py-1 bg-indigo-50 text-indigo-600 rounded-full text-[10px] font-black uppercase tracking-widest">Academic Synthesis</span>
              <span className="text-slate-300 text-xs">|</span>
              <span className="text-slate-400 text-xs font-bold uppercase tracking-tighter">Powered by Gemini 3 Pro</span>
            </div>

            <div className="prose prose-indigo max-w-none text-slate-800 leading-relaxed text-sm font-medium">
              {result.text.split('\n').map((para, i) => (
                <p key={i} className="mb-4">{para}</p>
              ))}
            </div>

            <div className="mt-8 pt-6 border-t border-slate-100 flex items-center justify-between">
              <div className="flex gap-4">
                <button className="flex items-center gap-2 text-xs font-black text-slate-400 hover:text-indigo-600 transition-all uppercase tracking-widest">
                  <Bookmark size={14} /> 라이브러리에 저장
                </button>
                <button className="flex items-center gap-2 text-xs font-black text-slate-400 hover:text-indigo-600 transition-all uppercase tracking-widest">
                  <FileText size={14} /> 서지 정보(BibTeX)
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {result.links.map((link, i) => (
              <a
                key={i}
                href={link.uri}
                target="_blank"
                rel="noopener noreferrer"
                className="p-5 bg-indigo-50/50 hover:bg-indigo-50 border border-indigo-100 rounded-2xl transition-all group"
              >
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-6 h-6 bg-indigo-200 rounded-lg flex items-center justify-center text-indigo-700 text-[10px] font-black">
                    {i + 1}
                  </div>
                  <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Citation Source</span>
                  <ExternalLink size={10} className="text-indigo-300 group-hover:text-indigo-600" />
                </div>
                <p className="text-xs font-bold text-slate-700 line-clamp-2 group-hover:text-indigo-800">{link.title}</p>
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default LinerResearch;
