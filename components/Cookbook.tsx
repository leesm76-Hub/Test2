
import React, { useState, useEffect } from 'react';
import { Code2, Terminal, Copy, Check, Sparkles, Loader2, Play } from 'lucide-react';
import { generateCodeSolution } from '../geminiService';

const Cookbook: React.FC = () => {
  const [prompt, setPrompt] = useState(() => localStorage.getItem('smartparts_cookbook_prompt') || '');
  const [code, setCode] = useState(() => localStorage.getItem('smartparts_cookbook_code') || '');
  const [explanation, setExplanation] = useState(() => localStorage.getItem('smartparts_cookbook_explanation') || '');
  
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  // Persistence effects
  useEffect(() => localStorage.setItem('smartparts_cookbook_prompt', prompt), [prompt]);
  useEffect(() => localStorage.setItem('smartparts_cookbook_code', code), [code]);
  useEffect(() => localStorage.setItem('smartparts_cookbook_explanation', explanation), [explanation]);

  const recipes = [
    { title: 'Vision Quality Check', desc: '이미지 내 결함 분석 코드', prompt: 'Gemini 3 Flash를 사용하여 제조 부품의 이미지를 분석하고 결함 여부를 JSON으로 반환하는 TypeScript 코드를 작성해줘.' },
    { title: 'Multimodal RAG', desc: '문서 및 도면 검색 시스템', prompt: 'Gemini API를 사용하여 방대한 기술 매뉴얼(PDF)과 도면 이미지에서 특정 정보를 검색하는 RAG 시스템의 Python 예제 코드를 보여줘.' },
    { title: 'Function Calling', desc: 'IoT 장비 제어 인터페이스', prompt: 'Gemini Function Calling을 사용하여 공장 내 온도 조절 장치(Thermostat)를 제어하는 함수 선언부와 실행 로직을 TypeScript로 작성해줘.' },
  ];

  const handleGenerate = async (query: string) => {
    setLoading(true);
    setPrompt(query);
    setCode('');
    setExplanation('');

    try {
      const text = await generateCodeSolution(query);
      const codeMatch = text.match(/```(?:typescript|javascript|python)?\n([\s\S]*?)```/);
      
      if (codeMatch) {
        setCode(codeMatch[1]);
        setExplanation(text.replace(codeMatch[0], '').trim());
      } else {
        setExplanation(text);
      }
    } catch (err) {
      console.error(err);
      setExplanation("코드 생성 중 오류가 발생했습니다.");
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex flex-col lg:flex-row h-[calc(100vh-140px)] gap-6">
      {/* Left Panel: Recipe Selection */}
      <div className="w-full lg:w-80 flex flex-col gap-4 shrink-0">
        <div className="bg-[#1e293b] p-6 rounded-[32px] border border-slate-700 shadow-2xl">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-emerald-500 rounded-xl text-white">
              <Code2 size={24} />
            </div>
            <div>
              <h2 className="text-lg font-black text-white">Gemini Cookbook</h2>
              <p className="text-[10px] text-emerald-400 font-bold uppercase tracking-widest">Developer Resources</p>
            </div>
          </div>
          
          <div className="space-y-3">
            {recipes.map((recipe, i) => (
              <button
                key={i}
                onClick={() => handleGenerate(recipe.prompt)}
                className="w-full text-left p-4 bg-slate-800/50 hover:bg-slate-700 rounded-2xl border border-slate-700 hover:border-emerald-500 transition-all group"
              >
                <div className="flex justify-between items-start mb-1">
                  <h3 className="text-xs font-bold text-white group-hover:text-emerald-400 transition-colors">{recipe.title}</h3>
                  <Play size={10} className="text-slate-500 group-hover:text-emerald-400 mt-1" />
                </div>
                <p className="text-[10px] text-slate-400 leading-relaxed">{recipe.desc}</p>
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white p-6 rounded-[32px] border border-slate-200 flex-1 flex flex-col min-h-[250px]">
          <h3 className="font-black text-slate-900 text-sm mb-4">Custom Recipe</h3>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="어떤 코드가 필요하신가요? (예: 오디오 스트리밍 처리 방법)"
            className="w-full flex-1 p-4 bg-slate-50 rounded-2xl border border-slate-200 text-xs font-medium focus:border-emerald-500 outline-none resize-none mb-4 text-slate-800"
          />
          <button
            onClick={() => handleGenerate(prompt)}
            disabled={loading || !prompt.trim()}
            className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 transition-all disabled:opacity-50 shadow-lg shadow-emerald-100"
          >
            {loading ? <Loader2 className="animate-spin" size={14} /> : <Terminal size={14} />}
            Generate Code
          </button>
        </div>
      </div>

      {/* Right Panel: Code Display */}
      <div className="flex-1 bg-[#0f172a] rounded-[32px] border border-slate-800 shadow-2xl overflow-hidden flex flex-col relative min-h-[500px]">
        {/* Decorative elements with pointer-events-none */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-900/10 blur-[100px] rounded-full pointer-events-none"></div>

        <div className="h-14 bg-slate-900 border-b border-slate-800 flex items-center justify-between px-6 shrink-0 relative z-10">
          <div className="flex gap-2">
            <div className="w-3 h-3 rounded-full bg-red-500"></div>
            <div className="w-3 h-3 rounded-full bg-amber-500"></div>
            <div className="w-3 h-3 rounded-full bg-green-500"></div>
          </div>
          <span className="text-xs font-mono text-slate-500">generated_code.ts</span>
          {code && (
            <button onClick={copyToClipboard} className="text-slate-400 hover:text-white transition-colors">
              {copied ? <Check size={16} /> : <Copy size={16} />}
            </button>
          )}
        </div>

        <div className="flex-1 overflow-auto p-8 custom-scrollbar relative z-10">
          {loading ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-500 gap-4">
              <Loader2 className="animate-spin text-emerald-500" size={48} />
              <p className="text-sm font-mono animate-pulse">Generating optimized solution...</p>
            </div>
          ) : code ? (
            <div className="space-y-6">
              <pre className="font-mono text-sm text-emerald-300 leading-relaxed whitespace-pre-wrap">
                <code>{code}</code>
              </pre>
              {explanation && (
                <div className="pt-6 border-t border-slate-800">
                  <div className="flex items-center gap-2 mb-2 text-white">
                    <Sparkles size={14} className="text-emerald-500" />
                    <span className="text-xs font-bold uppercase tracking-widest">Explanation</span>
                  </div>
                  <div className="prose prose-invert prose-sm max-w-none text-slate-400 text-xs">
                    {explanation.split('\n').map((line, i) => (
                      <p key={i}>{line}</p>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-slate-600 gap-4 opacity-50">
              <Code2 size={64} />
              <p className="text-sm font-mono">Select a recipe or enter a prompt to start cooking.</p>
            </div>
          )}
        </div>
      </div>
      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 8px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: #0f172a; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #334155; border-radius: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #475569; }
      `}</style>
    </div>
  );
};

export default Cookbook;
