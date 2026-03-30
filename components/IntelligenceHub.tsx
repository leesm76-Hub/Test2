
import React, { useState } from 'react';
import { Search, Globe, MapPin, ExternalLink, Loader2, TrendingUp } from 'lucide-react';
import { getMarketIntelligence } from '../geminiService';
import { GroundingLink } from '../types';

const IntelligenceHub: React.FC = () => {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ text: string, links: GroundingLink[] } | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    
    try {
      // 위치 권한 요청 후 검색 실행
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const res = await getMarketIntelligence(query, pos.coords.latitude, pos.coords.longitude);
          setResult(res);
          setLoading(false);
        },
        async () => {
          const res = await getMarketIntelligence(query);
          setResult(res);
          setLoading(false);
        }
      );
    } catch (err) {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="bg-white p-8 rounded-3xl shadow-xl border border-slate-200">
        <div className="flex items-center gap-4 mb-8">
          <div className="p-3 bg-blue-100 rounded-2xl text-blue-600">
            <Globe size={32} />
          </div>
          <div>
            <h2 className="text-2xl font-black text-slate-900">공급망 & 시장 인텔리전스</h2>
            <p className="text-slate-500">실시간 검색 및 지도 데이터를 활용하여 경쟁사 동향과 공급망 리스크를 분석합니다.</p>
          </div>
        </div>

        <form onSubmit={handleSearch} className="relative mb-10">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="예: 니켈 합금의 최신 시장가 분석 및 신규 공급업체 위치 찾기"
            className="w-full px-6 py-5 bg-slate-100 border-2 border-transparent focus:border-blue-500 rounded-2xl outline-none text-lg transition-all pr-32"
          />
          <button
            type="submit"
            disabled={loading}
            className="absolute right-3 top-2.5 bottom-2.5 bg-blue-600 text-white px-6 rounded-xl font-bold flex items-center gap-2 hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? <Loader2 className="animate-spin" /> : <Search size={20} />}
            분석 실행
          </button>
        </form>

        {result && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="lg:col-span-2 space-y-6">
              <div className="p-6 bg-slate-50 rounded-2xl border border-slate-200">
                <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
                  <TrendingUp size={20} className="text-blue-500" />
                  AI 분석 요약
                </h3>
                <div className="prose prose-slate max-w-none text-slate-700 leading-relaxed">
                  {result.text.split('\n').map((para, i) => (
                    <p key={i} className="mb-4">{para}</p>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div className="p-6 bg-blue-50 rounded-2xl border border-blue-100">
                <h3 className="font-bold text-blue-900 mb-4 flex items-center gap-2">
                  <ExternalLink size={18} />
                  신뢰할 수 있는 출처
                </h3>
                <div className="space-y-3">
                  {result.links.length > 0 ? result.links.map((link, i) => (
                    <a
                      key={i}
                      href={link.uri}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block p-3 bg-white rounded-xl border border-blue-200 hover:border-blue-500 transition-all group"
                    >
                      <p className="text-xs font-bold text-blue-600 flex items-center justify-between mb-1">
                        SOURCE {i + 1}
                        <ExternalLink size={12} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                      </p>
                      <p className="text-sm font-medium text-slate-700 truncate">{link.title}</p>
                    </a>
                  )) : (
                    <p className="text-sm text-blue-400 italic">추가적인 출처 데이터가 없습니다.</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default IntelligenceHub;
