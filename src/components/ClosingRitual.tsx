import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, Check, BookOpen, Quote, Loader2, Sparkles } from "lucide-react";
import { Action, NightReflection } from "../types";
import { generateNightReflection, generateNightImage, generateShortPrayer } from "../services/geminiService";

interface ClosingRitualProps {
  objective: string;
  actions: Action[];
  onComplete: () => void;
  onCancel: () => void;
}

export function ClosingRitual({ objective, actions, onComplete, onCancel }: ClosingRitualProps) {
  const [reflection, setReflection] = useState<NightReflection | null>(null);
  const [imageUrl, setImageUrl] = useState<string>("");
  const [prayer, setPrayer] = useState<string>("");
  const [isLoading, setIsLoading] = useState(true);
  const [isGeneratingPrayer, setIsGeneratingPrayer] = useState(false);

  const completedActions = actions.filter(a => a.completed);
  const totalAp = completedActions.reduce((sum, a) => sum + a.importance, 0);

  useEffect(() => {
    async function loadReflection() {
      const res = await generateNightReflection(objective, actions);
      setReflection(res);
      
      const img = await generateNightImage(res.verse.text);
      setImageUrl(img);
      
      setIsLoading(false);
    }
    loadReflection();
  }, [objective, actions]);

  const handleGeneratePrayer = async () => {
    if (!reflection) return;
    setIsGeneratingPrayer(true);
    const res = await generateShortPrayer(objective, actions, reflection.verse.text);
    setPrayer(res);
    setIsGeneratingPrayer(false);
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-md z-[70] flex flex-col overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="min-h-full w-full max-w-lg mx-auto bg-[var(--color-bg)] shadow-2xl flex flex-col p-8 pb-12 gap-10"
      >
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-bold text-[var(--color-text)]">오늘을 마무리합니다.</h2>
          <button onClick={onCancel} className="w-10 h-10 rounded-full bg-[var(--color-card)] flex items-center justify-center text-[var(--color-muted)]">
            <X size={20} />
          </button>
        </div>

        {/* Summary Section */}
        <div className="flex flex-col gap-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-[var(--color-card)] p-5 rounded-3xl border border-[var(--color-border)] flex flex-col gap-1">
              <span className="text-[11px] font-bold text-[var(--color-muted)] uppercase tracking-wider">오늘 획득 AP</span>
              <span className="text-2xl font-bold text-[var(--color-text)]">{totalAp} AP</span>
            </div>
            <div className="bg-[var(--color-card)] p-5 rounded-3xl border border-[var(--color-border)] flex flex-col gap-1">
              <span className="text-[11px] font-bold text-[var(--color-muted)] uppercase tracking-wider">완료한 Action</span>
              <span className="text-2xl font-bold text-[var(--color-text)]">{completedActions.length}개</span>
            </div>
          </div>

          {isLoading ? (
            <div className="h-20 flex items-center justify-center gap-3 text-[var(--color-muted)]">
              <Loader2 size={18} className="animate-spin" />
              <span className="text-[14px]">오늘을 돌아보는 중...</span>
            </div>
          ) : (
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }}
              className="bg-[var(--color-accent)]/5 border border-[var(--color-accent)]/20 p-6 rounded-3xl"
            >
              <p className="text-[16px] font-bold text-[var(--color-text)] text-center italic">
                "{reflection?.summary}"
              </p>
            </motion.div>
          )}
        </div>

        {/* Verse & Commentary Section */}
        {!isLoading && reflection && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }} 
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col gap-8"
          >
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-2 text-[var(--color-accent)]">
                <BookOpen size={18} />
                <span className="text-[13px] font-bold uppercase tracking-widest">오늘의 밤 말씀</span>
              </div>
              <div className="bg-[var(--color-card)] p-8 rounded-[40px] border border-[var(--color-border)] relative overflow-hidden">
                <Quote size={40} className="absolute -top-2 -left-2 text-[var(--color-accent)]/10" />
                <p className="text-[17px] leading-relaxed text-[var(--color-text)] font-medium mb-4 relative z-10">
                  {reflection.verse.text}
                </p>
                <span className="text-[13px] text-[var(--color-muted)] font-bold">— {reflection.verse.reference}</span>
              </div>
            </div>

            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-2 text-[var(--color-muted)]">
                <Sparkles size={16} />
                <span className="text-[12px] font-bold uppercase tracking-widest">AI Commentary</span>
              </div>
              <p className="text-[15px] leading-relaxed text-[var(--color-muted)] font-medium px-1">
                {reflection.commentary}
              </p>
            </div>

            {/* Image Section */}
            {imageUrl && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="rounded-[40px] overflow-hidden shadow-lg border border-[var(--color-border)]"
              >
                <img 
                  src={imageUrl} 
                  alt="Night Reflection" 
                  className="w-full aspect-video object-cover"
                  referrerPolicy="no-referrer"
                />
              </motion.div>
            )}

            {/* Prayer Section */}
            <div className="flex flex-col gap-4">
              {prayer ? (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-[var(--color-card)] p-8 rounded-[40px] border border-[var(--color-border)] italic text-[15px] leading-relaxed text-[var(--color-text)]"
                >
                  {prayer.split('\n').map((line, i) => (
                    <p key={i}>{line}</p>
                  ))}
                </motion.div>
              ) : (
                <button
                  onClick={handleGeneratePrayer}
                  disabled={isGeneratingPrayer}
                  className="w-full py-5 rounded-2xl border-2 border-[var(--color-border)] text-[var(--color-text)] font-bold flex items-center justify-center gap-3 hover:bg-[var(--color-card)] transition-all active:scale-[0.98]"
                >
                  {isGeneratingPrayer ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      <span>기도문을 작성하는 중...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles size={18} className="text-[var(--color-accent)]" />
                      <span>짧은 기도로 마무리</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </motion.div>
        )}

        {/* Action Buttons */}
        <div className="mt-auto flex flex-col gap-3 pt-8">
          <button
            onClick={onComplete}
            className="w-full bg-[var(--color-text)] text-[var(--color-bg)] py-5 rounded-2xl text-[16px] font-bold shadow-xl active:scale-[0.98] transition-all"
          >
            완료
          </button>
          <button
            onClick={onCancel}
            className="w-full py-4 text-[var(--color-muted)] font-bold hover:text-[var(--color-text)] transition-colors"
          >
            마무리 취소
          </button>
        </div>
      </motion.div>
    </div>
  );
}
