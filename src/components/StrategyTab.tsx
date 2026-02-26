import React, { useState, useEffect } from "react";
import { KR, Action, HistoryEntry } from "../types";
import { Target, ArrowRight, Plus, Loader2, X, MessageSquare, Check } from "lucide-react";
import { generateKRSuggestion } from "../services/geminiService";
import { motion, AnimatePresence } from "motion/react";

interface StrategyTabProps {
  krs: KR[];
  actions: Action[];
  history: HistoryEntry[];
  onReentry: () => void;
  showToast: (msg: string) => void;
  addKr: (title: string, description?: string, actionIds?: string[]) => void;
  updateActionKr: (actionId: string, krId?: string) => void;
  onOpenChat: () => void;
}

export function StrategyTab({ 
  krs, 
  actions, 
  history,
  onReentry, 
  showToast, 
  addKr,
  updateActionKr,
  onOpenChat
}: StrategyTabProps) {
  const [suggestion, setSuggestion] = useState<{title: string, description: string} | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAddingKr, setIsAddingKr] = useState(false);
  const [newKrTitle, setNewKrTitle] = useState("");
  const [newKrDesc, setNewKrDesc] = useState("");
  const [selectedActionIds, setSelectedActionIds] = useState<string[]>([]);

  // Find an action repeated 3+ times that isn't already in a KR
  const repeatedAction = actions?.find(a => a.weeklyCount >= 3 && !a.krId);

  useEffect(() => {
    if (repeatedAction) {
      setIsLoading(true);
      generateKRSuggestion(repeatedAction.title).then(res => {
        setSuggestion(res);
        setIsLoading(false);
      });
    } else {
      setIsLoading(false);
    }
  }, [repeatedAction]);
  return (
    <div className="flex flex-col gap-6 pb-24">
      {/* AI Chat Entry Card */}
      <div className="bg-[var(--color-card)] rounded-[32px] p-8 shadow-sm border border-[var(--color-border)] flex flex-col gap-6 transition-colors">
        <div className="flex items-start justify-between">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <MessageSquare size={16} className="text-[var(--color-accent)]" />
              <span className="text-[12px] font-bold text-[var(--color-muted)] uppercase tracking-wider">
                AI Guide
              </span>
            </div>
            <p className="text-[15px] leading-relaxed text-[var(--color-text)] font-medium">
              "현재의 실행 리듬이 당신이 지향하는 가치와 일치하고 있나요? 함께 이야기해 보세요."
            </p>
          </div>
        </div>
        <button 
          onClick={onOpenChat}
          className="w-full bg-[var(--color-accent)] text-white py-4 rounded-2xl text-[14px] font-bold shadow-lg shadow-[var(--color-accent)]/20 flex items-center justify-center gap-2 active:scale-[0.98] transition-all"
        >
          AI와 논의하기 <ArrowRight size={16} />
        </button>
      </div>

      {/* KR Suggestion Card */}
      {repeatedAction && (
        <div className="flex flex-col gap-4">
          <h2 className="text-sm font-semibold text-[var(--color-muted)] tracking-wide transition-colors">
            새로운 KR 제안
          </h2>
          <div className="bg-[var(--color-card)] rounded-2xl p-5 shadow-sm border border-[var(--color-accent)] flex flex-col gap-4 transition-colors relative overflow-hidden min-h-[140px]">
            <div className="absolute top-0 left-0 w-1 h-full bg-[var(--color-accent)] transition-colors" />
            
            {isLoading ? (
              <div className="flex flex-col items-center justify-center h-full gap-3 text-[var(--color-muted)] opacity-70 py-4">
                <Loader2 className="animate-spin" size={20} />
                <span className="text-[12px]">반복된 행동의 의미를 찾는 중...</span>
              </div>
            ) : suggestion ? (
              <>
                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-medium text-[var(--color-accent)] bg-[var(--color-accent)]/10 px-2 py-0.5 rounded-full">
                      반복 감지됨
                    </span>
                    <span className="text-[12px] text-[var(--color-muted)]">
                      {repeatedAction.title} ({repeatedAction.weeklyCount}회)
                    </span>
                  </div>
                  <h3 className="text-[16px] font-semibold text-[var(--color-text)] mt-1">
                    {suggestion.title}
                  </h3>
                  <p className="text-[13px] leading-relaxed text-[var(--color-text)] opacity-90">
                    {suggestion.description}
                  </p>
                </div>
                <button onClick={() => { addKr(suggestion.title); showToast("새로운 KR이 추가되었습니다."); }} className="w-full bg-[var(--color-text)] text-[var(--color-bg)] py-3 rounded-xl text-[13px] font-medium transition-opacity active:scale-[0.98] transform flex items-center justify-center gap-2 mt-2">
                  <Plus size={16} /> 이 KR로 연결하기
                </button>
              </>
            ) : null}
          </div>
        </div>
      )}

      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-[var(--color-muted)] tracking-wide transition-colors">
            설정된 KR
          </h2>
          <button onClick={() => showToast("KR 편집 기능은 준비 중입니다.")} className="text-[11px] font-medium text-[var(--color-text)] bg-[var(--color-card)] px-2 py-1 rounded border border-[var(--color-border)] transition-colors">
            편집
          </button>
        </div>

        <div className="flex flex-col gap-3">
          {krs.map((kr) => {
            const linkedActions = actions.filter(a => a.krId === kr.id);
            const progress = linkedActions.length > 0 
              ? Math.round((linkedActions.filter(a => a.completed).length / linkedActions.length) * 100)
              : 0;

            return (
              <div
                key={kr.id}
                className="bg-[var(--color-card)] rounded-[32px] p-8 shadow-sm border border-[var(--color-border)] flex flex-col gap-6 transition-colors"
              >
                <div className="flex justify-between items-start">
                  <div className="flex flex-col gap-1">
                    <h3 className="text-[18px] font-bold text-[var(--color-text)]">
                      {kr.title}
                    </h3>
                    {kr.description && (
                      <p className="text-[13px] text-[var(--color-muted)] leading-relaxed">
                        {kr.description}
                      </p>
                    )}
                  </div>
                  <div className="w-12 h-12 rounded-2xl bg-[var(--color-bg)] flex items-center justify-center text-[var(--color-accent)] border border-[var(--color-border)]">
                    <Target size={20} />
                  </div>
                </div>

                <div className="flex flex-col gap-3">
                  <div className="flex justify-between items-end">
                    <span className="text-[11px] font-bold text-[var(--color-muted)] uppercase tracking-wider">
                      Progress
                    </span>
                    <span className="text-[16px] font-bold text-[var(--color-text)]">
                      {progress}%
                    </span>
                  </div>
                  <div className="h-2 w-full bg-[var(--color-bg)] rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${progress}%` }}
                      className="h-full bg-[var(--color-accent)] rounded-full"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-2 pt-2">
                  <span className="text-[11px] font-bold text-[var(--color-muted)] uppercase tracking-wider">
                    Linked Actions
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {linkedActions.map(a => (
                      <span key={a.id} className="text-[12px] font-medium bg-[var(--color-bg)] border border-[var(--color-border)] px-3 py-1 rounded-full text-[var(--color-text)]">
                        {a.title}
                      </span>
                    ))}
                    {linkedActions.length === 0 && (
                      <span className="text-[12px] text-[var(--color-muted)] italic">연결된 행동 없음</span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
          {krs.length === 0 && (
            <div className="bg-[var(--color-card)] rounded-[32px] p-12 border border-[var(--color-border)] text-center flex flex-col gap-4">
              <div className="w-16 h-16 rounded-full bg-[var(--color-bg)] flex items-center justify-center mx-auto text-[var(--color-muted)]">
                <Target size={32} />
              </div>
              <p className="text-[14px] text-[var(--color-muted)] font-medium">
                설정된 KR이 없습니다.<br />반복되는 행동을 KR로 연결해 보세요.
              </p>
            </div>
          )}
        </div>
      </div>

      <button 
        onClick={onReentry}
        className="mt-4 w-full py-5 rounded-2xl border-2 border-[var(--color-border)] text-[14px] font-bold text-[var(--color-muted)] hover:bg-[var(--color-card)] transition-colors"
      >
        정렬 다시 시작하기
      </button>

      {/* KR FAB */}
      <button 
        onClick={() => setIsAddingKr(true)}
        className="fixed bottom-24 right-6 w-14 h-14 bg-[var(--color-text)] text-[var(--color-bg)] rounded-full flex items-center justify-center shadow-xl hover:scale-105 active:scale-95 transition-transform z-40"
      >
        <Plus size={24} />
      </button>

      {/* KR Creation Sheet */}
      <AnimatePresence>
        {isAddingKr && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsAddingKr(false)}
              className="fixed inset-0 bg-black/20 backdrop-blur-sm z-50"
            />
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ duration: 0.25, ease: "easeInOut" }}
              className="fixed bottom-0 left-0 right-0 bg-[var(--color-bg)] rounded-t-[40px] p-8 pb-12 z-50 shadow-2xl border-t border-[var(--color-border)] flex flex-col gap-8 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex justify-between items-center">
                <h3 className="text-xl font-bold text-[var(--color-text)]">새로운 KR 생성</h3>
                <button onClick={() => setIsAddingKr(false)} className="w-10 h-10 rounded-full bg-[var(--color-card)] flex items-center justify-center text-[var(--color-muted)]">
                  <X size={20} />
                </button>
              </div>

              <div className="flex flex-col gap-6">
                <div className="flex flex-col gap-2">
                  <span className="text-[12px] font-bold text-[var(--color-muted)] uppercase tracking-wider ml-1">KR Name</span>
                  <input 
                    type="text"
                    value={newKrTitle}
                    onChange={(e) => setNewKrTitle(e.target.value)}
                    placeholder="예: 신체적 균형 회복"
                    className="w-full bg-[var(--color-card)] border-2 border-[var(--color-border)] rounded-2xl px-5 py-5 text-[16px] font-medium focus:outline-none focus:border-[var(--color-accent)] transition-all"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <span className="text-[12px] font-bold text-[var(--color-muted)] uppercase tracking-wider ml-1">Description</span>
                  <textarea 
                    value={newKrDesc}
                    onChange={(e) => setNewKrDesc(e.target.value)}
                    placeholder="이 목표가 중요한 이유를 적어주세요."
                    rows={3}
                    className="w-full bg-[var(--color-card)] border-2 border-[var(--color-border)] rounded-2xl px-5 py-4 text-[15px] font-medium focus:outline-none focus:border-[var(--color-accent)] transition-all resize-none"
                  />
                </div>

                <div className="flex flex-col gap-3">
                  <span className="text-[12px] font-bold text-[var(--color-muted)] uppercase tracking-wider ml-1">Link Actions</span>
                  <div className="flex flex-col gap-2">
                    {actions.map(action => (
                      <button
                        key={action.id}
                        onClick={() => {
                          if (selectedActionIds.includes(action.id)) {
                            setSelectedActionIds(selectedActionIds.filter(id => id !== action.id));
                          } else {
                            setSelectedActionIds([...selectedActionIds, action.id]);
                          }
                        }}
                        className={`flex items-center justify-between p-4 rounded-2xl border-2 transition-all ${
                          selectedActionIds.includes(action.id)
                            ? 'bg-[var(--color-accent)]/5 border-[var(--color-accent)] text-[var(--color-text)]'
                            : 'bg-[var(--color-card)] border-[var(--color-border)] text-[var(--color-muted)]'
                        }`}
                      >
                        <span className="text-[14px] font-bold">{action.title}</span>
                        {selectedActionIds.includes(action.id) && <Check size={18} className="text-[var(--color-accent)]" />}
                      </button>
                    ))}
                    {actions.length === 0 && (
                      <p className="text-center py-4 text-[var(--color-muted)] text-sm italic">연결할 수 있는 행동이 없습니다.</p>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-auto pt-4">
                <button 
                  onClick={() => {
                    addKr(newKrTitle, newKrDesc, selectedActionIds);
                    setIsAddingKr(false);
                    setNewKrTitle("");
                    setNewKrDesc("");
                    setSelectedActionIds([]);
                    showToast("새로운 KR이 생성되었습니다.");
                  }}
                  disabled={!newKrTitle.trim()}
                  className="w-full bg-[var(--color-text)] text-[var(--color-bg)] py-5 rounded-2xl text-[16px] font-bold disabled:opacity-50 shadow-xl active:scale-[0.98] transition-all"
                >
                  KR 생성하기
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
