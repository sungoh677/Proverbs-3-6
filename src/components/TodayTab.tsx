import React, { useState, useEffect } from "react";
import { Action, Importance, HistoryEntry, KR } from "../types";
import { motion, AnimatePresence } from "motion/react";
import { Plus, Check, X, Loader2, RotateCcw, AlertCircle, Target, Sparkles } from "lucide-react";
import { generateDailyComment } from "../services/geminiService";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Cell } from "recharts";
import { ClosingRitual } from "./ClosingRitual";

interface TodayTabProps {
  actions: Action[];
  history: HistoryEntry[];
  krs: KR[];
  toggleAction: (id: string) => void;
  addAction: (title: string, importance: Importance) => void;
  updateActionKr?: (actionId: string, krId?: string) => void;
  currentAP: number;
  dailyGoal: number;
  dailyObjective?: string;
  isDayEnded: boolean;
  onEndDay: () => void;
  onUndoEndDay: () => void;
}

export function TodayTab({
  actions,
  history,
  krs,
  toggleAction,
  addAction,
  updateActionKr,
  currentAP,
  dailyGoal,
  dailyObjective,
  isDayEnded,
  onEndDay,
  onUndoEndDay,
}: TodayTabProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [editingAction, setEditingAction] = useState<Action | null>(null);
  const [newTitle, setNewTitle] = useState("");
  const [newImportance, setNewImportance] = useState<Importance>(2);
  const [showUndoConfirm, setShowUndoConfirm] = useState(false);

  const [aiComment, setAiComment] = useState("흐름이 유지되고 있습니다.\n오늘도 이어가봅시다.");
  const [isCommentLoading, setIsCommentLoading] = useState(true);
  
  const [isClosingRitualActive, setIsClosingRitualActive] = useState(false);
  const [isDimming, setIsDimming] = useState(false);
  const [isGlowing, setIsGlowing] = useState(false);

  useEffect(() => {
    setIsCommentLoading(true);
    generateDailyComment(dailyObjective || "", actions).then(comment => {
      setAiComment(comment);
      setIsCommentLoading(false);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Run once on mount

  const handleEndDay = async () => {
    // 1. Visual Effect Start
    setIsDimming(true);
    setIsGlowing(true);
    
    // 2. Haptic feedback
    if (window.navigator.vibrate) {
      window.navigator.vibrate(10);
    }

    // 3. Wait for animation (1 second)
    setTimeout(() => {
      setIsClosingRitualActive(true);
      setIsDimming(false);
      setIsGlowing(false);
    }, 1200);
  };

  const trendData = history.slice(-7).map(h => ({
    day: new Date(h.date).toLocaleDateString('ko-KR', { weekday: 'short' }),
    ap: h.totalAp
  }));

  // Add today to trend data if not ended
  if (!isDayEnded) {
    trendData.push({
      day: new Date().toLocaleDateString('ko-KR', { weekday: 'short' }),
      ap: currentAP
    });
  }

  const pendingActions = actions.filter((a) => !a.completed);
  const completedActions = actions.filter((a) => a.completed);

  const progress = Math.min((currentAP / dailyGoal) * 100, 100);
  const isExpanded = currentAP >= dailyGoal;
  const nextGoal = isExpanded ? dailyGoal + 2 : dailyGoal;
  const expandedProgress = isExpanded
    ? Math.min(((currentAP - dailyGoal) / (nextGoal - dailyGoal)) * 100, 100)
    : 0;

  const handleSave = () => {
    if (newTitle.trim()) {
      addAction(newTitle.trim(), newImportance);
      setNewTitle("");
      setNewImportance(2);
      setIsAdding(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 pb-24">
      {/* AI Summary Card */}
      <div className="bg-[var(--color-card)] rounded-2xl p-5 shadow-sm border border-[var(--color-border)] transition-colors min-h-[90px] flex items-center">
        {isCommentLoading ? (
          <div className="flex items-center gap-2 w-full justify-center opacity-50">
            <Loader2 className="animate-spin" size={16} />
            <span className="text-[12px]">생각하는 중...</span>
          </div>
        ) : (
          <p className="text-[14px] leading-relaxed text-[var(--color-text)] opacity-90 whitespace-pre-line font-medium">
            {aiComment}
          </p>
        )}
      </div>

      {/* InBody Style Dashboard */}
      <div className="bg-[var(--color-card)] rounded-[32px] p-8 shadow-sm border border-[var(--color-border)] flex flex-col gap-8 transition-colors">
        <div className="flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-[12px] font-bold text-[var(--color-muted)] uppercase tracking-[0.1em] mb-1">
              Daily Action Point
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-5xl font-bold tracking-tighter text-[var(--color-text)]">
                {currentAP}
              </span>
              <span className="text-xl font-medium text-[var(--color-muted)]">
                / {isExpanded ? nextGoal : dailyGoal} AP
              </span>
            </div>
          </div>

          {/* Prominent Circular Progress */}
          <div className="relative w-24 h-24">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
              <circle
                cx="50" cy="50" r="42"
                fill="transparent"
                stroke="var(--color-border)"
                strokeWidth="10"
                className="opacity-20"
              />
              <motion.circle
                cx="50" cy="50" r="42"
                fill="transparent"
                stroke="var(--color-accent)"
                strokeWidth="10"
                strokeLinecap="round"
                initial={{ strokeDasharray: "0 263.8" }}
                animate={{ 
                  strokeDasharray: isGlowing ? "263.8 263.8" : `${(progress / 100) * 263.8} 263.8`,
                  filter: isGlowing ? "drop-shadow(0 0 8px var(--color-accent))" : "none"
                }}
                transition={{ duration: isGlowing ? 1 : 1, ease: "easeOut" }}
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-[14px] font-bold text-[var(--color-accent)]">
                {isGlowing ? "100%" : `${Math.round(progress)}%`}
              </span>
            </div>
          </div>
        </div>

        {/* Weekly Trend Mini Graph */}
        <div className="flex flex-col gap-3">
          <span className="text-[11px] font-bold text-[var(--color-muted)] uppercase tracking-wider">
            Weekly Trend
          </span>
          <div className="h-20 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trendData}>
                <Bar dataKey="ap" radius={[4, 4, 0, 0]}>
                  {trendData.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={index === trendData.length - 1 ? "var(--color-accent)" : "var(--color-border)"} 
                    />
                  ))}
                </Bar>
                <XAxis 
                  dataKey="day" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fill: "var(--color-muted)", fontWeight: 600 }}
                  interval={0}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Daily Objective */}
      {dailyObjective && (
        <div className="bg-[var(--color-card)] rounded-2xl p-5 border border-[var(--color-border)]">
          <span className="text-[11px] font-bold text-[var(--color-muted)] uppercase tracking-wider mb-2 block">
            Today's Objective
          </span>
          <p className="text-[16px] text-[var(--color-text)] font-semibold leading-tight">
            "{dailyObjective}"
          </p>
        </div>
      )}

      {/* Actions List */}
      <div className="flex flex-col gap-4">
        <h2 className="text-sm font-semibold text-[var(--color-muted)] tracking-wide">
          오늘 할 일
        </h2>
        <div className="flex flex-col gap-3">
          <AnimatePresence mode="popLayout">
            {pendingActions.map((action) => (
              <ActionCard
                key={action.id}
                action={action}
                onToggle={() => toggleAction(action.id)}
                onClick={() => setEditingAction(action)}
                krs={krs}
              />
            ))}
          </AnimatePresence>
          {pendingActions.length === 0 && actions.length > 0 && (
            <div className="text-center py-8 text-sm text-[var(--color-muted)]">
              모든 할 일을 완료했습니다.
            </div>
          )}
        </div>
      </div>

      {/* Completed Actions */}
      {completedActions.length > 0 && (
        <div className="flex flex-col gap-4 mt-4">
          <h2 className="text-sm font-semibold text-[var(--color-muted)] tracking-wide">
            완료된 일
          </h2>
          <div className="flex flex-col gap-3 opacity-60">
            <AnimatePresence mode="popLayout">
              {completedActions.map((action) => (
                <ActionCard
                  key={action.id}
                  action={action}
                  onToggle={() => toggleAction(action.id)}
                  onClick={() => setEditingAction(action)}
                  krs={krs}
                />
              ))}
            </AnimatePresence>
          </div>
        </div>
      )}

      {/* Day Closing Button */}
      {!isDayEnded ? (
        <button 
          onClick={handleEndDay}
          className="mt-8 w-full py-4 rounded-2xl bg-[var(--color-text)] text-[var(--color-bg)] text-[14px] font-bold shadow-lg active:scale-[0.98] transition-all"
        >
          오늘 마무리
        </button>
      ) : (
        <button 
          onClick={() => setShowUndoConfirm(true)}
          className="mt-8 w-full py-4 rounded-2xl border-2 border-[var(--color-border)] text-[14px] font-bold text-[var(--color-muted)] flex items-center justify-center gap-2 hover:bg-[var(--color-card)] transition-colors"
        >
          <RotateCcw size={16} /> 마무리 취소
        </button>
      )}

      {/* Undo Confirmation Modal */}
      <AnimatePresence>
        {showUndoConfirm && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowUndoConfirm(false)}
              className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[100]"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[85%] max-w-[320px] bg-[var(--color-bg)] rounded-[32px] p-8 z-[101] shadow-2xl border border-[var(--color-border)] flex flex-col items-center text-center gap-6"
            >
              <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center text-red-500">
                <AlertCircle size={32} />
              </div>
              <div className="flex flex-col gap-2">
                <h3 className="text-lg font-bold text-[var(--color-text)]">마무리를 취소할까요?</h3>
                <p className="text-sm text-[var(--color-muted)] leading-relaxed">
                  오늘의 실행 상태가 복구되며<br />기록 탭의 데이터가 삭제됩니다.
                </p>
              </div>
              <div className="flex flex-col w-full gap-3">
                <button 
                  onClick={() => {
                    onUndoEndDay();
                    setShowUndoConfirm(false);
                  }}
                  className="w-full py-4 bg-red-500 text-white rounded-2xl font-bold text-[14px] active:scale-[0.98] transition-transform"
                >
                  취소 확인
                </button>
                <button 
                  onClick={() => setShowUndoConfirm(false)}
                  className="w-full py-4 bg-[var(--color-card)] text-[var(--color-text)] rounded-2xl font-bold text-[14px] border border-[var(--color-border)]"
                >
                  돌아가기
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* FAB */}
      <button 
        onClick={() => setIsAdding(true)}
        className="fixed bottom-24 right-6 w-14 h-14 bg-[var(--color-accent)] text-white rounded-full flex items-center justify-center shadow-md hover:scale-105 active:scale-95 transition-transform z-40"
      >
        <Plus size={24} />
      </button>

      {/* Bottom Sheet for Action Creation */}
      <AnimatePresence>
        {isAdding && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsAdding(false)}
              className="fixed inset-0 bg-black/20 backdrop-blur-sm z-50"
            />
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ duration: 0.25, ease: "easeInOut" }}
              className="fixed bottom-0 left-0 right-0 bg-[var(--color-bg)] rounded-t-[40px] p-8 pb-12 z-50 shadow-2xl border-t border-[var(--color-border)] flex flex-col gap-8 max-h-[80vh] overflow-y-auto"
            >
              <div className="flex justify-between items-center">
                <h3 className="text-xl font-bold text-[var(--color-text)]">새로운 Action 추가</h3>
                <button onClick={() => setIsAdding(false)} className="w-10 h-10 rounded-full bg-[var(--color-card)] flex items-center justify-center text-[var(--color-muted)]">
                  <X size={20} />
                </button>
              </div>

              <div className="flex flex-col gap-6">
                <div className="flex flex-col gap-2">
                  <span className="text-[12px] font-bold text-[var(--color-muted)] uppercase tracking-wider ml-1">Action Name</span>
                  <input 
                    type="text"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="예: 가정예배드리기"
                    autoFocus
                    className="w-full bg-[var(--color-card)] border-2 border-[var(--color-border)] rounded-2xl px-5 py-5 text-[16px] font-medium focus:outline-none focus:border-[var(--color-accent)] transition-all"
                  />
                </div>

                <div className="flex flex-col gap-3">
                  <span className="text-[12px] font-bold text-[var(--color-muted)] uppercase tracking-wider ml-1">Importance (AP)</span>
                  <div className="flex gap-3">
                    {[
                      { value: 1, label: '낮음 (1)' },
                      { value: 2, label: '보통 (2)' },
                      { value: 3, label: '높음 (3)' },
                    ].map((opt) => (
                      <button
                        key={opt.value}
                        onClick={() => setNewImportance(opt.value as Importance)}
                        className={`flex-1 py-4 rounded-2xl text-[14px] font-bold border-2 transition-all ${
                          newImportance === opt.value 
                            ? 'bg-[var(--color-accent)] text-white border-[var(--color-accent)] shadow-lg shadow-[var(--color-accent)]/20' 
                            : 'bg-[var(--color-card)] text-[var(--color-muted)] border-[var(--color-border)]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-auto pt-4">
                <button 
                  onClick={handleSave}
                  disabled={!newTitle.trim()}
                  className="w-full bg-[var(--color-text)] text-[var(--color-bg)] py-5 rounded-2xl text-[16px] font-bold disabled:opacity-50 shadow-xl active:scale-[0.98] transition-all"
                >
                  확인
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Action Detail / KR Linking Sheet */}
      <AnimatePresence>
        {editingAction && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setEditingAction(null)}
              className="fixed inset-0 bg-black/20 backdrop-blur-sm z-50"
            />
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ duration: 0.25, ease: "easeInOut" }}
              className="fixed bottom-0 left-0 right-0 bg-[var(--color-bg)] rounded-t-[40px] p-8 pb-12 z-50 shadow-2xl border-t border-[var(--color-border)] flex flex-col gap-8"
            >
              <div className="flex justify-between items-center">
                <h3 className="text-xl font-bold text-[var(--color-text)]">Action Detail</h3>
                <button onClick={() => setEditingAction(null)} className="w-10 h-10 rounded-full bg-[var(--color-card)] flex items-center justify-center text-[var(--color-muted)]">
                  <X size={20} />
                </button>
              </div>

              <div className="flex flex-col gap-6">
                <div className="flex flex-col gap-1">
                  <span className="text-[12px] font-bold text-[var(--color-muted)] uppercase tracking-wider ml-1">Title</span>
                  <p className="text-2xl font-bold text-[var(--color-text)] px-1">{editingAction.title}</p>
                </div>

                <div className="flex flex-col gap-3">
                  <span className="text-[12px] font-bold text-[var(--color-muted)] uppercase tracking-wider ml-1">Link to KR</span>
                  <div className="flex flex-col gap-2">
                    <button
                      onClick={() => updateActionKr?.(editingAction.id, undefined)}
                      className={`flex items-center justify-between p-4 rounded-2xl border-2 transition-all ${
                        !editingAction.krId
                          ? 'bg-[var(--color-accent)]/5 border-[var(--color-accent)] text-[var(--color-text)]'
                          : 'bg-[var(--color-card)] border-[var(--color-border)] text-[var(--color-muted)]'
                      }`}
                    >
                      <span className="text-[14px] font-bold">연결 없음</span>
                      {!editingAction.krId && <Check size={18} className="text-[var(--color-accent)]" />}
                    </button>
                    {krs.map(kr => (
                      <button
                        key={kr.id}
                        onClick={() => updateActionKr?.(editingAction.id, kr.id)}
                        className={`flex items-center justify-between p-4 rounded-2xl border-2 transition-all ${
                          editingAction.krId === kr.id
                            ? 'bg-[var(--color-accent)]/5 border-[var(--color-accent)] text-[var(--color-text)]'
                            : 'bg-[var(--color-card)] border-[var(--color-border)] text-[var(--color-muted)]'
                        }`}
                      >
                        <span className="text-[14px] font-bold">{kr.title}</span>
                        {editingAction.krId === kr.id && <Check size={18} className="text-[var(--color-accent)]" />}
                      </button>
                    ))}
                    {krs.length === 0 && (
                      <p className="text-[13px] text-[var(--color-muted)] text-center py-4 italic">
                        전략 탭에서 KR을 먼저 생성해 주세요.
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <button 
                onClick={() => setEditingAction(null)}
                className="w-full bg-[var(--color-text)] text-[var(--color-bg)] py-5 rounded-2xl text-[16px] font-bold shadow-xl active:scale-[0.98] transition-all"
              >
                닫기
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Closing Ritual Overlay */}
      <AnimatePresence>
        {isClosingRitualActive && (
          <ClosingRitual
            objective={dailyObjective || ""}
            actions={actions}
            onComplete={() => {
              setIsClosingRitualActive(false);
              onEndDay();
            }}
            onCancel={() => setIsClosingRitualActive(false)}
          />
        )}
      </AnimatePresence>

      {/* Screen Dimming Overlay */}
      <AnimatePresence>
        {isDimming && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/20 z-[65] pointer-events-none"
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function ActionCard({
  action,
  onToggle,
  onClick,
  krs,
}: {
  action: Action;
  onToggle: () => void;
  onClick: () => void;
  krs: KR[];
  key?: React.Key;
}) {
  const dots = Array.from({ length: 3 }).map((_, i) => i < action.importance);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.25, ease: "easeInOut" }}
      onClick={onClick}
      className={`bg-[var(--color-card)] rounded-2xl p-4 shadow-sm border border-[var(--color-border)] flex items-center gap-4 transition-colors cursor-pointer active:scale-[0.98] ${action.completed ? "bg-opacity-50" : ""}`}
    >
      <button
        onClick={(e) => {
          e.stopPropagation();
          onToggle();
        }}
        className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
          action.completed
            ? "bg-[var(--color-accent)] border-[var(--color-accent)] text-white"
            : "border-[var(--color-muted)] text-transparent hover:border-[var(--color-accent)]"
        }`}
      >
        <Check size={14} strokeWidth={3} />
      </button>

      <div className="flex-1 flex flex-col gap-1">
        <div className="flex items-center gap-2">
          <div className="flex gap-0.5">
            {dots.map((filled, i) => (
              <div
                key={i}
                className={`w-1.5 h-1.5 rounded-full transition-colors ${filled ? "bg-[var(--color-text)]" : "bg-[var(--color-border)]"}`}
              />
            ))}
          </div>
          <span
            className={`text-[10px] font-medium text-[var(--color-muted)] ${action.completed ? "line-through" : ""}`}
          >
            {action.importance} AP
          </span>
          {action.krId && (
            <div className="flex items-center gap-1 ml-1">
              <Target size={10} className="text-[var(--color-accent)]" />
              <span className="text-[10px] font-bold text-[var(--color-accent)] uppercase tracking-wider">
                {krs.find(k => k.id === action.krId)?.title}
              </span>
            </div>
          )}
        </div>
        <span
          className={`text-[15px] font-medium transition-colors ${action.completed ? "line-through text-[var(--color-muted)]" : "text-[var(--color-text)]"}`}
        >
          {action.title}
        </span>
      </div>

      <div className="text-[10px] font-medium text-[var(--color-muted)] bg-[var(--color-bg)] px-2 py-1 rounded-md transition-colors">
        이번 주 {action.weeklyCount}회
      </div>
    </motion.div>
  );
}
