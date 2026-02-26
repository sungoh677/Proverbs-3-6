import React, { useState, useEffect } from "react";
import { Sparkles, Loader2 } from "lucide-react";
import { HistoryEntry, Action } from "../types";
import { generatePatternCommentary } from "../services/geminiService";

interface PatternTabProps {
  history: HistoryEntry[];
  actions: Action[];
}

export function PatternTab({ history, actions }: PatternTabProps) {
  const [commentary, setCommentary] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(true);
    generatePatternCommentary(history, actions).then(res => {
      setCommentary(res);
      setIsLoading(false);
    });
  }, [history, actions]);

  const repeatedActions = actions.filter(a => a.weeklyCount >= 3);

  return (
    <div className="flex flex-col gap-8 pb-12">
      {/* AI Commentary Section */}
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-2">
          <Sparkles size={16} className="text-[var(--color-accent)]" />
          <h2 className="text-sm font-bold text-[var(--color-text)] uppercase tracking-wider">
            AI Analysis
          </h2>
        </div>
        <div className="bg-[var(--color-card)] rounded-[32px] p-8 shadow-sm border border-[var(--color-border)] transition-colors">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-8 gap-3 text-[var(--color-muted)]">
              <Loader2 className="animate-spin" size={24} />
              <span className="text-[13px]">패턴을 분석하는 중...</span>
            </div>
          ) : (
            <p className="text-[15px] leading-relaxed text-[var(--color-text)] font-medium whitespace-pre-line">
              {commentary}
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-bold text-[var(--color-muted)] uppercase tracking-wider ml-1">
            반복 감지
          </h2>
        </div>

        <div className="flex flex-col gap-3">
          {repeatedActions.map(action => (
            <div key={action.id} className="bg-[var(--color-card)] rounded-2xl p-5 shadow-sm border border-[var(--color-border)] flex flex-col gap-3 relative overflow-hidden transition-colors">
              <div className="absolute top-0 left-0 w-1 h-full bg-[var(--color-accent)] transition-colors" />
              <p className="text-[15px] leading-relaxed text-[var(--color-text)] font-bold">
                "{action.title}"<br />
                <span className="text-[var(--color-accent)]">이번 주 {action.weeklyCount}회 실행되었습니다.</span>
              </p>
              <p className="text-[12px] text-[var(--color-muted)] font-medium">
                반복되는 행동은 전략 탭에서 KR로 연결할 수 있습니다.
              </p>
            </div>
          ))}
          {repeatedActions.length === 0 && (
            <div className="bg-[var(--color-card)] rounded-2xl p-8 border border-[var(--color-border)] text-center text-[var(--color-muted)] text-sm">
              아직 뚜렷한 반복 패턴이 발견되지 않았습니다.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
