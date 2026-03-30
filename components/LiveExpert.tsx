
import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Volume2, Bot, AlertCircle, Loader2 } from 'lucide-react';
import { GoogleGenAI, Modality, LiveServerMessage } from '@google/genai';

// Custom decoding logic for raw PCM streams as required by guidelines
function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

// Custom encoding logic as required by guidelines
function encode(bytes: Uint8Array) {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

const LiveExpert: React.FC = () => {
  const [isActive, setIsActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState('시스템 대기 중');
  
  const inputAudioContextRef = useRef<AudioContext | null>(null);
  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const sessionRef = useRef<any>(null);
  const nextStartTimeRef = useRef<number>(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());

  const startSession = async () => {
    setLoading(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      const inputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      const outputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      inputAudioContextRef.current = inputAudioContext;
      outputAudioContextRef.current = outputAudioContext;
      
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        callbacks: {
          onopen: () => {
            setStatus('연결 성공: 대화를 시작하세요');
            setIsActive(true);
            setLoading(false);

            const source = inputAudioContext.createMediaStreamSource(stream);
            const scriptProcessor = inputAudioContext.createScriptProcessor(4096, 1, 1);
            
            scriptProcessor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              const l = inputData.length;
              const int16 = new Int16Array(l);
              for (let i = 0; i < l; i++) int16[i] = inputData[i] * 32768;
              
              const pcmData = new Uint8Array(int16.buffer);
              const base64 = encode(pcmData);
              // CRITICAL: Ensure data is only sent after session promise resolves
              sessionPromise.then(session => {
                session.sendRealtimeInput({ media: { data: base64, mimeType: 'audio/pcm;rate=16000' } });
              });
            };
            
            source.connect(scriptProcessor);
            scriptProcessor.connect(inputAudioContext.destination);
          },
          onmessage: async (msg: LiveServerMessage) => {
            const audioData = msg.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
            if (audioData) {
              const audioCtx = outputAudioContextRef.current;
              if (!audioCtx) return;

              // Schedule audio to start at the exact end of previous chunk
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, audioCtx.currentTime);
              const audioBuffer = await decodeAudioData(decode(audioData), audioCtx, 24000, 1);
              
              const source = audioCtx.createBufferSource();
              source.buffer = audioBuffer;
              source.connect(audioCtx.destination);
              source.addEventListener('ended', () => {
                sourcesRef.current.delete(source);
              });
              
              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += audioBuffer.duration;
              sourcesRef.current.add(source);
            }

            // Handle interruption
            if (msg.serverContent?.interrupted) {
              sourcesRef.current.forEach(s => s.stop());
              sourcesRef.current.clear();
              nextStartTimeRef.current = 0;
            }
          },
          onerror: (e) => {
            console.error(e);
            setStatus('연결 오류 발생');
            setIsActive(false);
          },
          onclose: () => {
            setIsActive(false);
            setStatus('연결이 종료되었습니다');
          }
        },
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } } },
          systemInstruction: '당신은 제조 현장 작업자를 위한 전문가 기술 도우미입니다. 모든 답변은 현장에서 바로 적용 가능하도록 한국어로 간결하고 실무적으로 대답하세요.'
        }
      });

      sessionRef.current = await sessionPromise;
    } catch (err) {
      console.error(err);
      setLoading(false);
      setStatus('마이크 접근 권한이 필요합니다');
    }
  };

  const stopSession = () => {
    if (sessionRef.current) {
      sessionRef.current.close();
      sessionRef.current = null;
    }
    setIsActive(false);
    setStatus('시스템 대기 중');
  };

  useEffect(() => {
    return () => {
      stopSession();
    };
  }, []);

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-[#0f172a] text-white p-12 rounded-[40px] shadow-2xl relative overflow-hidden border border-slate-800">
        {/* 애니메이션 배경 효과 */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/20 blur-[120px] rounded-full"></div>
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-indigo-600/10 blur-[100px] rounded-full"></div>

        <div className="relative z-10 flex flex-col items-center text-center">
          <div className={`w-24 h-24 rounded-full flex items-center justify-center mb-8 transition-all duration-500 ${isActive ? 'bg-blue-600 shadow-[0_0_50px_rgba(37,99,235,0.6)] animate-pulse' : 'bg-slate-800'}`}>
            <Bot size={48} className={isActive ? 'text-white' : 'text-slate-500'} />
          </div>

          <h2 className="text-3xl font-black mb-2 tracking-tight">AI 실시간 현장 기술 전문가</h2>
          <p className="text-slate-400 mb-12 max-w-md">두 손이 바쁜 작업 환경에서 음성으로 즉각적인 기술 가이드를 받으세요.</p>

          <div className="flex flex-col items-center gap-6">
            <button
              onClick={isActive ? stopSession : startSession}
              disabled={loading}
              className={`w-20 h-20 rounded-full flex items-center justify-center transition-all shadow-xl ${
                isActive 
                  ? 'bg-red-500 hover:bg-red-600 rotate-0' 
                  : 'bg-blue-600 hover:bg-blue-700 hover:scale-105'
              } disabled:opacity-50`}
            >
              {loading ? <Loader2 className="animate-spin" /> : (isActive ? <MicOff size={32} /> : <Mic size={32} />)}
            </button>
            <p className={`text-sm font-bold tracking-widest uppercase ${isActive ? 'text-blue-400' : 'text-slate-500'}`}>
              {status}
            </p>
          </div>

          {isActive && (
            <div className="mt-12 w-full flex justify-center gap-2">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="w-1 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: `${i * 0.1}s`, height: `${20 + Math.random() * 40}px` }}></div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-6 bg-white rounded-2xl border border-slate-200 flex items-start gap-4">
          <div className="p-2 bg-blue-100 text-blue-600 rounded-lg"><Volume2 size={20} /></div>
          <div>
            <h4 className="font-bold text-slate-900 text-sm">핸즈프리 지원</h4>
            <p className="text-xs text-slate-500 mt-1">작업 중 질문하면 음성으로 즉각 답변합니다.</p>
          </div>
        </div>
        <div className="p-6 bg-white rounded-2xl border border-slate-200 flex items-start gap-4">
          <div className="p-2 bg-amber-100 text-amber-600 rounded-lg"><AlertCircle size={20} /></div>
          <div>
            <h4 className="font-bold text-slate-900 text-sm">긴급 문제 해결</h4>
            <p className="text-xs text-slate-500 mt-1">장비 오류 코드나 공정 이상 발생 시 상담하세요.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LiveExpert;
