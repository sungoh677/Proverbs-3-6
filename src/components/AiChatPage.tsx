import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ArrowLeft, Send, Loader2, Sparkles } from "lucide-react";
import { HistoryEntry, Action, KR } from "../types";
import { generateChatResponse } from "../services/geminiService";
import Markdown from "react-markdown";

interface Message {
  role: 'user' | 'model';
  text: string;
}

interface AiChatPageProps {
  history: HistoryEntry[];
  actions: Action[];
  krs: KR[];
  onBack: () => void;
}

const QUICK_QUESTIONS = [
  "현재 내 실행 리듬은 어떤가요?",
  "반복되는 행동을 어떻게 KR로 연결할까요?",
  "내 목표와 현재 행동이 일치하나요?",
  "더 나은 정렬을 위한 조언을 해주세요."
];

export function AiChatPage({ history, actions, krs, onBack }: AiChatPageProps) {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'model', text: "안녕하세요. 당신의 실행과 정렬을 돕는 AI 가이드입니다. 현재 데이터와 흐름을 바탕으로 어떤 이야기를 나눠볼까요?" }
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async (text?: string) => {
    const userMsg = text || input.trim();
    if (!userMsg || isLoading) return;

    if (!text) setInput("");
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsLoading(true);

    try {
      const chatHistory = messages.map(m => ({
        role: m.role,
        parts: [{ text: m.text }]
      }));

      const response = await generateChatResponse(userMsg, history, actions, krs, chatHistory);
      setMessages(prev => [...prev, { role: 'model', text: response }]);
    } catch (error) {
      setMessages(prev => [...prev, { role: 'model', text: "죄송합니다. 응답을 생성하는 중 오류가 발생했습니다." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-[var(--color-bg)] z-[60] flex flex-col">
      {/* Header */}
      <div className="flex items-center gap-4 p-6 border-b border-[var(--color-border)] bg-[var(--color-bg)]">
        <button onClick={onBack} className="p-2 -ml-2 hover:bg-[var(--color-card)] rounded-full transition-colors">
          <ArrowLeft size={20} />
        </button>
        <div className="flex flex-col">
          <h2 className="text-lg font-bold text-[var(--color-text)]">AI Guide</h2>
          <span className="text-[11px] text-[var(--color-muted)] font-medium uppercase tracking-wider">Discuss your Strategy</span>
        </div>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 flex flex-col gap-6">
        {messages.map((msg, i) => (
          <div 
            key={i} 
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div 
              className={`max-w-[85%] p-5 rounded-[24px] text-[15px] leading-relaxed shadow-sm ${
                msg.role === 'user' 
                  ? 'bg-[var(--color-accent)] text-white rounded-tr-none' 
                  : 'bg-[var(--color-card)] text-[var(--color-text)] border border-[var(--color-border)] rounded-tl-none'
              }`}
            >
              <div className="markdown-body">
                <Markdown>{msg.text}</Markdown>
              </div>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-[var(--color-card)] border border-[var(--color-border)] p-5 rounded-[24px] rounded-tl-none flex items-center gap-3 text-[var(--color-muted)] shadow-sm">
              <Loader2 size={18} className="animate-spin text-[var(--color-accent)]" />
              <span className="text-[14px] font-medium">분석 중...</span>
            </div>
          </div>
        )}
      </div>

      {/* Quick Questions & Input */}
      <div className="p-6 border-t border-[var(--color-border)] bg-[var(--color-bg)] flex flex-col gap-4">
        {messages.length === 1 && !isLoading && (
          <div className="flex flex-wrap gap-2">
            {QUICK_QUESTIONS.map((q, i) => (
              <button
                key={i}
                onClick={() => handleSend(q)}
                className="bg-[var(--color-card)] border border-[var(--color-border)] px-4 py-2 rounded-full text-[12px] font-medium text-[var(--color-text)] hover:border-[var(--color-accent)] hover:text-[var(--color-accent)] transition-all flex items-center gap-1.5"
              >
                <Sparkles size={12} />
                {q}
              </button>
            ))}
          </div>
        )}
        
        <div className="relative">
          <input 
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="AI 가이드에게 질문하기..."
            className="w-full bg-[var(--color-card)] border-2 border-[var(--color-border)] rounded-2xl pl-5 pr-14 py-5 text-[16px] font-medium focus:outline-none focus:border-[var(--color-accent)] transition-all"
          />
          <button 
            onClick={() => handleSend()}
            disabled={!input.trim() || isLoading}
            className="absolute right-2 top-1/2 -translate-y-1/2 w-12 h-12 bg-[var(--color-accent)] text-white rounded-xl flex items-center justify-center disabled:opacity-50 shadow-lg shadow-[var(--color-accent)]/20 active:scale-95 transition-all"
          >
            <Send size={20} />
          </button>
        </div>
      </div>
    </div>
  );
}
