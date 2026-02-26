import React from "react";
import { HistoryEntry } from "../types";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Cell, Tooltip } from "recharts";

interface HistoryTabProps {
  history: HistoryEntry[];
}

export function HistoryTab({ history }: HistoryTabProps) {
  // Calculate weekly stats
  const last7Days = Array.from({ length: 7 }).map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const dateStr = d.toISOString().split('T')[0];
    const entry = history.find(h => h.date === dateStr);
    return {
      day: d.toLocaleDateString('ko-KR', { weekday: 'short' }),
      ap: entry ? entry.totalAp : 0,
      fullDate: dateStr
    };
  });

  const avgAp = history.length > 0 
    ? (history.reduce((sum, h) => sum + h.totalAp, 0) / history.length).toFixed(1)
    : "0.0";
  
  const zeroApDays = last7Days.filter(d => d.ap === 0).length;

  return (
    <div className="flex flex-col gap-8 pb-12">
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-[var(--color-card)] rounded-3xl p-6 shadow-sm border border-[var(--color-border)] flex flex-col gap-1 transition-colors">
          <span className="text-[11px] font-bold text-[var(--color-muted)] uppercase tracking-wider">
            주간 평균 AP
          </span>
          <span className="text-3xl font-bold text-[var(--color-text)]">
            {avgAp}
          </span>
        </div>
        <div className="bg-[var(--color-card)] rounded-3xl p-6 shadow-sm border border-[var(--color-border)] flex flex-col gap-1 transition-colors">
          <span className="text-[11px] font-bold text-[var(--color-muted)] uppercase tracking-wider">
            0 AP 일수
          </span>
          <span className="text-3xl font-bold text-[var(--color-text)]">
            {zeroApDays}일
          </span>
        </div>
      </div>

      {/* Weekly Bar Graph */}
      <div className="bg-[var(--color-card)] rounded-[32px] p-8 shadow-sm border border-[var(--color-border)] flex flex-col gap-6 transition-colors">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-[var(--color-text)] uppercase tracking-wider">
            Weekly AP Trend
          </h3>
          <span className="text-[11px] font-medium text-[var(--color-muted)]">
            최근 7일
          </span>
        </div>
        
        <div className="h-48 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={last7Days}>
              <Bar dataKey="ap" radius={[6, 6, 0, 0]} barSize={32}>
                {last7Days.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={entry.fullDate === new Date().toISOString().split('T')[0] ? "var(--color-accent)" : "var(--color-border)"} 
                  />
                ))}
              </Bar>
              <XAxis 
                dataKey="day" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fontSize: 12, fill: "var(--color-muted)", fontWeight: 600 }}
              />
              <YAxis hide domain={[0, 'auto']} />
              <Tooltip 
                cursor={{ fill: 'transparent' }}
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    return (
                      <div className="bg-[var(--color-text)] text-[var(--color-bg)] px-3 py-1.5 rounded-lg text-[12px] font-bold shadow-xl">
                        {payload[0].value} AP
                      </div>
                    );
                  }
                  return null;
                }}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <h3 className="text-sm font-bold text-[var(--color-muted)] uppercase tracking-wider ml-1">
          최근 기록
        </h3>
        <div className="flex flex-col gap-3">
          {history.slice(-5).reverse().map((entry, i) => (
            <div
              key={entry.id}
              className="bg-[var(--color-card)] rounded-2xl p-5 shadow-sm border border-[var(--color-border)] flex justify-between items-center transition-colors"
            >
              <div className="flex flex-col gap-1">
                <span className="text-[15px] font-bold text-[var(--color-text)]">
                  {entry.objective || "목표 없음"}
                </span>
                <span className="text-[11px] text-[var(--color-muted)] font-medium">
                  {entry.date}
                </span>
              </div>
              <div className="bg-[var(--color-bg)] px-3 py-1.5 rounded-xl border border-[var(--color-border)]">
                <span className="text-[13px] font-bold text-[var(--color-accent)]">
                  {entry.totalAp} AP
                </span>
              </div>
            </div>
          ))}
          {history.length === 0 && (
            <div className="text-center py-12 text-[var(--color-muted)] text-sm">
              아직 기록된 데이터가 없습니다.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
