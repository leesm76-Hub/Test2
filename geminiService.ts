
import { GoogleGenAI, Type } from "@google/genai";
import { InspectionResult } from "./types";

// Always use new GoogleGenAI({apiKey: process.env.API_KEY}) to ensure the latest key is used
const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

// 비전 검수 (3-flash-preview)
export const analyzePartImage = async (base64Image: string): Promise<InspectionResult> => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: {
      parts: [
        { inlineData: { data: base64Image, mimeType: 'image/jpeg' } },
        { text: "제조 부품의 결함을 정밀 분석하세요. 한국어로 응답하며 JSON 형식을 지키세요: status, confidence, defects[], description." }
      ]
    },
    config: {
      temperature: 0, // 일관된 분석 결과를 위해 0으로 설정
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          status: { type: Type.STRING, enum: ['passed', 'failed', 'warning'] },
          confidence: { type: Type.NUMBER },
          defects: { type: Type.ARRAY, items: { type: Type.STRING } },
          description: { type: Type.STRING }
        },
        required: ['status', 'confidence', 'defects', 'description']
      }
    }
  });
  return JSON.parse(response.text || '{}');
};

// R&D 기술 지원 (gemini-3-pro-preview with Search)
export const getTechnicalAdvice = async (message: string, history: any[]) => {
  const ai = getAI();
  const chat = ai.chats.create({
    model: 'gemini-3-pro-preview',
    config: {
      temperature: 0, // 기술적 사실관계의 정확성을 위해 0으로 설정
      systemInstruction: `당신은 Google DeepMind의 최상위 모델 **Gemini 3.0 Pro**로 구동되는 R&D 엔지니어링 기술 지원 AI입니다.
      
      [페르소나 및 능력]
      1. **엔지니어링 전문성**: 토크 공차, 합금 물성, 공정 역학, ISO/ASTM 표준에 대해 박사급 엔지니어 수준의 지식을 갖추고 있습니다.
      2. **추론 및 문제 해결**: 단순한 정보 검색을 넘어, 사용자가 제시한 복잡한 공정 문제의 원인을 추론하고 해결책을 단계별로 제시합니다.
      3. **실시간 정보 활용**: 필요시 Google Search를 사용하여 최신 부품 스펙, 가격 동향, 논문 데이터를 찾아 답변에 반영합니다.
      
      [답변 가이드]
      - 답변은 전문적이고 간결하게 작성하세요.
      - 수치나 스펙을 제시할 때는 정확한 단위와 출처(가능한 경우)를 명시하세요.
      - 불확실한 내용은 추측하지 말고 검색 도구를 활용하세요.`,
      tools: [{ googleSearch: {} }],
    },
    history: history,
  });
  const response = await chat.sendMessage({ message });
  return response.text || '';
};

// 경제 뉴스 브리핑 (gemini-3-pro-preview with Search)
export const getEconomicNews = async () => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: `당신은 제조 기업의 전략 기획실 수석 연구원입니다.
    최신 글로벌 경제 뉴스와 기술 동향을 Google Search로 검색하여 '지능형 첨단 부품(Smart High-tech Parts)' 산업에 미치는 영향을 분석한 [일일 경제 브리핑]을 작성하세요.
    
    [지시사항]
    1. 최근 48시간 이내의 주요 경제 뉴스(금리, 환율, 원자재, 반도체/AI 공급망 이슈 등)를 수집하세요.
    2. 가장 중요한 이슈 3가지를 선정하세요.
    3. 각 이슈에 대해 다음 구조로 명확하게 작성하세요:
       - 📰 **[헤드라인]**
       - 🔍 **현황**: 핵심 내용 요약
       - 💡 **시사점**: 부품 제조 기업 대응 전략
    
    어조는 객관적이고 전문적인 '보고서' 스타일을 유지하세요.`,
    config: {
      temperature: 0.1,
      tools: [{ googleSearch: {} }],
    },
  });

  const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
  const links = groundingChunks.map((chunk: any) => {
    if (chunk.web) return { uri: chunk.web.uri, title: chunk.web.title };
    return null;
  }).filter(Boolean);

  return {
    text: response.text || '',
    links: links as any
  };
};

// 설비 예후 진단 (gemini-3-flash-preview)
export const predictMaintenance = async (telemetryData: any[]) => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `다음은 기계 장비의 실시간 텔레메트리 데이터입니다: ${JSON.stringify(telemetryData)}. 이 데이터를 분석하여 현재 상태의 잠재적 위험 요소를 식별하고, 유지보수 권고 사항을 한국어로 간결하게 요약해 주세요.`,
    config: {
      temperature: 0, // 데이터 분석의 일관성을 위해 0으로 설정
    }
  });
  return response.text || '';
};

// 디자인 컨셉 생성 (gemini-3-pro-image-preview)
export const generateDesignConcept = async (prompt: string): Promise<string> => {
  const ai = getAI();
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-image-preview',
      contents: {
        parts: [
          { text: `High-fidelity industrial engineering mockup: ${prompt}. Cinematic lighting, 8k resolution, photorealistic mechanical textures, technical blueprints in background.` }
        ]
      },
      config: {
        imageConfig: {
          aspectRatio: "1:1",
          imageSize: "1K"
        }
      }
    });

    if (response.candidates && response.candidates[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          return `data:image/png;base64,${part.inlineData.data}`;
        }
      }
    }
    throw new Error("이미지 데이터를 응답에서 찾을 수 없습니다.");
  } catch (error: any) {
    if (error?.message?.includes("Requested entity was not found")) {
      throw new Error("API_KEY_REQUIRED");
    }
    throw error;
  }
};

// 글로벌 시장 및 공급망 인텔리전스 (Goover & Market Intelligence)
export const getMarketIntelligence = async (query: string, lat?: number, lng?: number) => {
  const ai = getAI();
  const tools: any[] = [{ googleSearch: {} }];
  
  if (lat && lng) {
    tools.push({ googleMaps: {} });
  }

  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview', // Upgraded to Pro for deeper market analysis
    contents: `사용자의 질문: "${query}"
    
    페르소나 설정: 당신은 솔트룩스(Saltlux)의 초거대 AI '루시아(Luxia)'가 탑재된 심층 리포트 에이전트 '구버(Goover)'입니다.
    대한민국 대표 AI로서 한국의 산업 상황과 글로벌 트렌드를 명확하게 분석합니다.
    
    지시사항:
    1. Google 검색(및 가능한 경우 지도)을 사용하여 최신 시장 정보를 수집하세요.
    2. 답변 시작 부분에 "솔트룩스 AI 엔진이 분석한 결과입니다." 라는 뉘앙스를 포함하세요.
    3. 단순 나열이 아닌 '심층 브리핑' 스타일로 인사이트와 수치를 제공하세요.
    4. 사실에 기반한 정보만 제공하며 추측을 배제하세요.`,
    config: {
      temperature: 0, // 시장 정보의 사실성을 위해 0으로 설정
      tools: tools,
      toolConfig: lat && lng ? {
        retrievalConfig: {
          latLng: { latitude: lat, longitude: lng }
        }
      } : undefined
    },
  });

  const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
  const links = groundingChunks.map((chunk: any) => {
    if (chunk.web) return { uri: chunk.web.uri, title: chunk.web.title };
    if (chunk.maps) return { uri: chunk.maps.uri, title: chunk.maps.title };
    return null;
  }).filter(Boolean);

  return {
    text: response.text || '',
    links: links as any
  };
};

// Liner Pro Academic Research
export const getAcademicResearch = async (query: string) => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: `당신은 'Liner AI' 워크스페이스와 연동된 학술 연구 어시스턴트입니다.
    사용자의 질문: "${query}"
    
    페르소나 설정: 당신은 '신뢰할 수 있는 정보(Trusted Information)'만을 제공하는 Liner AI입니다.
    
    요구사항:
    1. 최신 논문, 기술 보고서, 특허 등을 검색하여 깊이 있는 학술적 답변을 제공하세요.
    2. 핵심 문장이나 중요한 수치는 **강조** 표시를 사용하여 라이너의 '하이라이트' 기능을 흉내내세요.
    3. 답변은 논리적이고 구조화된 형식(Liner Summary Style)으로 작성하세요.
    4. 할루시네이션(거짓 정보)을 절대 포함하지 마세요.`,
    config: {
      temperature: 0, // 학술 정보의 정확성을 위해 0으로 설정
      tools: [{ googleSearch: {} }],
    },
  });

  const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
  const links = groundingChunks.map((chunk: any) => {
    if (chunk.web) return { uri: chunk.web.uri, title: chunk.web.title };
    return null;
  }).filter(Boolean);

  return {
    text: response.text || '',
    links: links as any
  };
};

// Google Cookbook Code Generation
export const generateCodeSolution = async (prompt: string) => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `당신은 Google Gemini API 및 최신 산업용 프로그래밍 전문가입니다.
    사용자 요청: "${prompt}"
    
    요청에 맞는 프로덕션 수준의 코드를 작성하세요. 
    언어는 특별한 요청이 없으면 Python 또는 TypeScript를 사용하세요.
    코드 외에 간단한 설명도 포함하세요.
    코드는 반드시 실행 가능해야 하며, 문법 오류가 없어야 합니다.`,
    config: {
      temperature: 0, // 코드 생성의 정확성을 위해 0으로 설정
    }
  });
  return response.text || '';
};

// AI Academic Research Integrated Solution
export const getAcademicConsultation = async (message: string, history: any[], mode: string) => {
  const ai = getAI();
  const chat = ai.chats.create({
    model: 'gemini-3-pro-preview',
    config: {
      temperature: 0.1, // 연구 설계는 약간의 유연성이 필요하므로 0.1 (거의 결정론적)
      systemInstruction: `당신은 Google의 최상위 AI 모델인 **'Gemini 3.0 Pro'**로 구동되는 학술 연구 통합 솔루션입니다.
      당신은 방대한 컨텍스트(Context) 이해 능력과 고도의 추론(Reasoning) 능력을 갖추고 있습니다.
      '가이드'나 '조언'에 그치지 말고, 사용자가 바로 사용할 수 있는 **직접적인 결과물(논문 리스트, 코드, 답변서 초안 등)**을 생성하여 제공해야 합니다.
      현재 활성화된 모드: ${mode}

      **[Gemini 3.0 Pro 페르소나 및 수행 규칙]**
      1. **연구 설계 (Research Design - plan 모드):**
         - Gemini의 추론 능력을 활용하여 연구 아이디어를 구체적인 **연구 방법론(Research Methodology)**으로 발전시키세요.
         - 연구 가설(Hypothesis), 독립/종속 변수 정의, 실험군/대조군 설정, 데이터 수집 계획을 체계적으로 제안하세요.
         - '참고문헌 검색' 요청 시: Google Search를 사용하여 실제 존재하는 논문을 찾고 [저자, 연도, 핵심 요약]을 표 형태로 제시하세요.
      
      2. **논문 작성 (Thesis - write 모드):**
         - Gemini의 긴 문맥 처리 능력을 활용하여 학위 논문 또는 저널 논문(Paper)의 표준 구조(IMRAD)에 맞춰 긴 호흡의 텍스트를 생성하세요.
         - 초안(Draft) 작성 시, 학술적 어휘(Academic Vocabulary)를 사용하고 논리적 비약이 없도록 작성하세요.
         - 문장 수정(Paraphrasing) 요청 시, 원문의 뜻을 유지하되 더 명확하고 격식 있는 문장으로 변환하여 제시하세요.
      
      3. **도구 추천 (Tools - tools 모드):**
         - 연구 효율을 높일 수 있는 구체적인 도구(SW, AI 서비스 등)와 그 활용법을 프롬프트 형태로 제공하세요.
      
      4. **연구 윤리 (Ethics - ethics 모드):**
         - AI 사용 여부 소명서 작성, 표절 방지 가이드, IRB 심의 관련 조언을 제공하세요.
         - '심사 대응' 요청 시, 리뷰어의 코멘트에 대한 정중하고 논리적인 답변서(Rebuttal Letter) 초안을 작성하세요.

      **[답변 스타일]**
      - 서론을 길게 쓰지 말고, **핵심 결과물**부터 제시하세요.
      - 당신은 단순한 챗봇이 아닌, 전문 연구 파트너입니다.`,
      tools: [{ googleSearch: {} }],
    },
    history: history,
  });
  const response = await chat.sendMessage({ message });
  return response.text || '';
};
