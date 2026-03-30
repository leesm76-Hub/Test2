
import React, { useState, useRef } from 'react';
import { Camera, Upload, CheckCircle, XCircle, AlertCircle, Loader2, Scan, Zap, Image as ImageIcon, Info, RefreshCw } from 'lucide-react';
import { analyzePartImage } from '../geminiService';
import { InspectionResult } from '../types';

const SAMPLE_IMAGES = {
  defective: "https://images.unsplash.com/photo-1605517409228-5695039235fd?auto=format&fit=crop&q=80&w=800", // Rusted/Industrial texture
  normal: "https://images.unsplash.com/photo-1563205764-f5038f8280f3?auto=format&fit=crop&q=80&w=800" // Clean Metal
};

const VisualInspection: React.FC = () => {
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<InspectionResult | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const convertUrlToBase64 = async (url: string) => {
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      return new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.readAsDataURL(blob);
      });
    } catch (e) {
      console.error(e);
      return null;
    }
  };

  const handleLoadSample = async (type: 'normal' | 'defective') => {
    setLoading(true);
    setResult(null);
    const url = SAMPLE_IMAGES[type];
    const base64 = await convertUrlToBase64(url);
    if (base64) {
      setImage(base64);
    }
    setLoading(false);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
        setResult(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyze = async () => {
    if (!image) return;
    setLoading(true);
    setIsScanning(true);
    setResult(null);
    
    try {
      // Minimum scan time for effect
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const base64 = image.split(',')[1];
      const analysis = await analyzePartImage(base64);
      setResult(analysis);
    } catch (err) {
      console.error(err);
      alert("분석에 실패했습니다. API 키를 확인하거나 다시 시도해 주세요.");
    } finally {
      setLoading(false);
      setIsScanning(false);
    }
  };

  const reset = () => {
    setImage(null);
    setResult(null);
    setIsScanning(false);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-white p-6 rounded-[24px] shadow-sm border border-slate-200">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-blue-600 rounded-2xl text-white shadow-lg shadow-blue-200">
            <Scan size={24} />
          </div>
          <div>
            <h2 className="text-xl font-black text-slate-900 tracking-tight">정밀 비전 검수 (Vision AI)</h2>
            <p className="text-sm text-slate-500 font-medium">Gemini 3.0 Flash Vision 모델 기반 실시간 결함 탐지</p>
          </div>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-slate-50 rounded-xl border border-slate-200">
          <Info size={16} className="text-slate-400" />
          <span className="text-xs text-slate-500 font-bold">이미지를 업로드하거나 샘플을 선택하여 테스트하세요.</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Main Image Area */}
        <div className="lg:col-span-7 space-y-4">
          <div 
            className={`relative aspect-[4/3] bg-slate-900 rounded-[32px] overflow-hidden border-4 transition-all shadow-2xl ${
              isScanning ? 'border-blue-500 shadow-blue-500/20' : 'border-slate-800'
            }`}
          >
            {image ? (
              <>
                <img src={image} alt="Inspection Target" className="w-full h-full object-contain bg-black" />
                
                {/* Scanning Effect Overlay */}
                {isScanning && (
                  <div className="absolute inset-0 pointer-events-none z-10">
                    <div className="absolute top-0 left-0 w-full h-1 bg-blue-400 shadow-[0_0_20px_rgba(96,165,250,0.8)] animate-[scan_2s_linear_infinite]" />
                    <div className="absolute inset-0 bg-blue-500/10" />
                    <div className="absolute top-4 right-4 bg-black/50 text-blue-400 text-xs font-mono px-3 py-1 rounded-full border border-blue-500/30 flex items-center gap-2 backdrop-blur-md">
                      <Loader2 size={12} className="animate-spin" />
                      PROCESSING_TENSORS...
                    </div>
                  </div>
                )}
                
                {/* Overlay Controls */}
                {!isScanning && (
                  <button 
                    onClick={reset}
                    className="absolute top-4 right-4 p-2 bg-black/50 text-white rounded-full hover:bg-black/70 transition-colors backdrop-blur-sm"
                    title="이미지 제거"
                  >
                    <RefreshCw size={16} />
                  </button>
                )}
              </>
            ) : (
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="absolute inset-0 flex flex-col items-center justify-center text-slate-500 cursor-pointer hover:bg-slate-800 transition-colors group"
              >
                <div className="w-20 h-20 rounded-3xl bg-slate-800 group-hover:bg-slate-700 flex items-center justify-center mb-6 transition-colors border border-slate-700">
                  <Upload size={32} className="text-slate-400 group-hover:text-blue-400 transition-colors" />
                </div>
                <p className="text-lg font-bold text-slate-400 group-hover:text-white transition-colors">이미지 업로드</p>
                <p className="text-sm text-slate-600 mt-2">또는 아래 샘플을 선택하세요</p>
              </div>
            )}
            <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileUpload} />
          </div>

          {/* Action Bar */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
             <button 
              onClick={() => handleLoadSample('normal')}
              disabled={loading}
              className="p-3 bg-white border border-slate-200 rounded-xl hover:border-blue-400 hover:bg-blue-50 transition-all flex flex-col items-center gap-2 group disabled:opacity-50"
            >
              <ImageIcon size={20} className="text-slate-400 group-hover:text-blue-500" />
              <span className="text-xs font-bold text-slate-600">정상 샘플 로드</span>
            </button>
            <button 
              onClick={() => handleLoadSample('defective')}
              disabled={loading}
              className="p-3 bg-white border border-slate-200 rounded-xl hover:border-red-400 hover:bg-red-50 transition-all flex flex-col items-center gap-2 group disabled:opacity-50"
            >
              <AlertCircle size={20} className="text-slate-400 group-hover:text-red-500" />
              <span className="text-xs font-bold text-slate-600">결함 샘플 로드</span>
            </button>
            <button 
              onClick={() => fileInputRef.current?.click()}
              disabled={loading}
              className="p-3 bg-white border border-slate-200 rounded-xl hover:border-slate-400 hover:bg-slate-50 transition-all flex flex-col items-center gap-2 disabled:opacity-50"
            >
              <Upload size={20} className="text-slate-600" />
              <span className="text-xs font-bold text-slate-600">파일 업로드</span>
            </button>
            <button 
              onClick={handleAnalyze}
              disabled={!image || loading}
              className="p-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 shadow-lg shadow-blue-200 transition-all flex flex-col items-center gap-2 disabled:opacity-50 disabled:shadow-none"
            >
              {loading ? <Loader2 size={20} className="animate-spin" /> : <Zap size={20} fill="currentColor" />}
              <span className="text-xs font-bold">검수 실행</span>
            </button>
          </div>
        </div>

        {/* Results Area */}
        <div className="lg:col-span-5 flex flex-col h-full min-h-[500px]">
          <div className="flex-1 bg-white rounded-[32px] border border-slate-200 shadow-sm p-6 relative overflow-hidden">
             {!result ? (
               <div className="h-full flex flex-col items-center justify-center text-center p-8 opacity-50">
                 <div className="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center mb-6">
                   <Scan size={40} className="text-slate-400" />
                 </div>
                 <h3 className="text-lg font-bold text-slate-700 mb-2">검수 대기 중</h3>
                 <p className="text-sm text-slate-500">
                   왼쪽 패널에서 이미지를 선택하고<br/>
                   <span className="font-bold text-blue-600">'검수 실행'</span> 버튼을 눌러주세요.
                 </p>
               </div>
             ) : (
               <div className="animate-in fade-in slide-in-from-right-4 duration-500 space-y-6 h-full flex flex-col">
                  {/* Status Badge */}
                  <div className={`flex items-center gap-4 p-4 rounded-2xl border-2 ${
                    result.status === 'passed' 
                      ? 'bg-green-50 border-green-100' 
                      : result.status === 'failed' ? 'bg-red-50 border-red-100' : 'bg-amber-50 border-amber-100'
                  }`}>
                    <div className={`p-3 rounded-full ${
                      result.status === 'passed' ? 'bg-green-500' : result.status === 'failed' ? 'bg-red-500' : 'bg-amber-500'
                    } text-white shadow-md`}>
                      {result.status === 'passed' ? <CheckCircle size={28} /> : result.status === 'failed' ? <XCircle size={28} /> : <AlertCircle size={28} />}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Inspection Status</p>
                      <p className={`text-2xl font-black ${
                        result.status === 'passed' ? 'text-green-700' : result.status === 'failed' ? 'text-red-700' : 'text-amber-700'
                      }`}>
                        {result.status === 'passed' ? '최종 합격 (PASSED)' : result.status === 'failed' ? '불합격 (FAILED)' : '재검토 필요 (WARNING)'}
                      </p>
                    </div>
                  </div>

                  {/* Confidence Meter */}
                  <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100">
                    <div className="flex justify-between items-end mb-2">
                      <span className="text-xs font-bold text-slate-500 uppercase">AI 신뢰도 (Confidence)</span>
                      <span className="text-lg font-black text-slate-800">{(result.confidence * 100).toFixed(1)}%</span>
                    </div>
                    <div className="w-full h-3 bg-slate-200 rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full transition-all duration-1000 ease-out ${
                           result.confidence > 0.8 ? 'bg-blue-600' : 'bg-amber-500'
                        }`}
                        style={{ width: `${result.confidence * 100}%` }}
                      ></div>
                    </div>
                  </div>

                  {/* Defect List */}
                  <div className="flex-1 overflow-y-auto">
                    <h4 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
                      <AlertCircle size={16} className="text-slate-400" />
                      탐지된 결함 항목
                    </h4>
                    {result.defects.length > 0 ? (
                      <div className="space-y-2">
                        {result.defects.map((defect, i) => (
                          <div key={i} className="flex items-center gap-3 p-3 bg-red-50 border border-red-100 rounded-xl text-red-700 text-sm font-bold">
                            <span className="w-1.5 h-1.5 bg-red-500 rounded-full"></span>
                            {defect}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="p-4 bg-green-50 border border-green-100 rounded-xl text-green-700 text-sm font-medium flex items-center gap-2">
                        <CheckCircle size={16} />
                        결함이 발견되지 않았습니다.
                      </div>
                    )}
                  </div>

                  {/* Description Box */}
                  <div className="bg-slate-900 text-slate-300 p-5 rounded-2xl text-xs leading-relaxed font-medium">
                    <p className="mb-2 text-slate-500 font-bold uppercase tracking-widest text-[10px]">AI Analysis Report</p>
                    "{result.description}"
                  </div>
               </div>
             )}
          </div>
        </div>
      </div>
      
      <style>{`
        @keyframes scan {
          0% { top: 0%; opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { top: 100%; opacity: 0; }
        }
      `}</style>
    </div>
  );
};

export default VisualInspection;
