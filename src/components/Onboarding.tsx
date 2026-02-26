import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { RefreshCw } from 'lucide-react';
import { Action, Importance } from '../types';

interface OnboardingProps {
  onComplete: (dailyObjective: string, firstAction?: Omit<Action, 'id' | 'completed' | 'weeklyCount' | 'createdAt'>) => void;
  isReentry?: boolean;
}

const VERSES = [
  { category: '방향', text: '사람이 마음으로 자기의 길을 계획할지라도 그의 걸음을 인도하시는 이는 여호와시니라. (잠언 16:9)' },
  { category: '지혜', text: '여호와를 경외하는 것이 지혜의 근본이요 거룩하신 자를 아는 것이 명철이니라. (잠언 9:10)' },
  { category: '인내', text: '우리가 선을 행하되 낙심하지 말지니 포기하지 아니하면 때가 이르매 거두리라. (갈라디아서 6:9)' },
  { category: '평안', text: '평안을 너희에게 끼치노니 곧 나의 평안을 너희에게 주노라. (요한복음 14:27)' }
];

export function Onboarding({ onComplete, isReentry = false }: OnboardingProps) {
  const [step, setStep] = useState(isReentry ? 1 : 1); // Re-entry shows Screen 1 + 3. Actually let's manage steps carefully.
  const [dailyObjective, setDailyObjective] = useState('');
  const [actionTitle, setActionTitle] = useState('');
  const [importance, setImportance] = useState<Importance>(2);
  const [verseIndex, setVerseIndex] = useState(() => Math.floor(Math.random() * VERSES.length));

  const handleNext = () => {
    if (isReentry) {
      if (step === 1) setStep(3);
      else if (step === 3) onComplete(dailyObjective);
    } else {
      if (step < 4) setStep(step + 1);
      else onComplete(dailyObjective, { title: actionTitle, importance });
    }
  };

  const refreshVerse = () => {
    setVerseIndex((prev) => (prev + 1) % VERSES.length);
  };

  const currentVerse = VERSES[verseIndex];

  return (
    <div className="h-full w-full bg-[var(--color-bg)] text-[var(--color-text)] flex flex-col px-5 py-12 relative overflow-hidden">
      <AnimatePresence mode="wait">
        {step === 1 && (
          <motion.div 
            key="step1"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="flex-1 flex flex-col justify-center items-center text-center gap-8"
          >
            <h1 className="text-4xl font-light tracking-widest">3:6</h1>
            <div className="flex flex-col gap-4">
              <p className="text-[15px] leading-relaxed font-medium">
                “너는 범사에 그를 인정하라<br/>
                그리하면 네 길을 지도하시리라.”<br/>
                <span className="text-[13px] text-[var(--color-muted)] font-normal mt-2 block">— 잠언 3:6</span>
              </p>
            </div>
            <p className="text-[14px] leading-relaxed text-[var(--color-muted)] mt-8">
              3:6은 하루의 행동을 의미와 연결하는 도구입니다.<br/>
              작은 실행이 당신의 길을 드러냅니다.
            </p>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div 
            key="step2"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="flex-1 flex flex-col justify-center items-center text-center gap-12"
          >
            <h2 className="text-xl font-medium">작은 행동이 길을 만듭니다.</h2>
            
            <div className="flex flex-col items-center gap-3 text-[15px] font-medium text-[var(--color-accent)]">
              <span>Action</span>
              <span className="text-[10px]">↓</span>
              <span>AP</span>
              <span className="text-[10px]">↓</span>
              <span>KR</span>
              <span className="text-[10px]">↓</span>
              <span>Objective</span>
            </div>

            <p className="text-[14px] leading-relaxed text-[var(--color-muted)]">
              오늘의 행동은 AP가 됩니다.<br/>
              반복된 행동은 KR로 정리됩니다.<br/>
              KR이 모이면 방향이 드러납니다.<br/>
              전략은 실행에서 시작됩니다.
            </p>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div 
            key="step3"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="flex-1 flex flex-col gap-8 pt-8"
          >
            <div className="bg-[var(--color-card)] rounded-2xl p-6 shadow-sm border border-[var(--color-border)] flex flex-col gap-4">
              <div className="flex justify-between items-center">
                <span className="text-xs font-medium text-[var(--color-muted)]">📖 오늘의 말씀 ({currentVerse.category})</span>
                <button onClick={refreshVerse} className="text-[var(--color-muted)] hover:text-[var(--color-text)] transition-colors">
                  <RefreshCw size={14} />
                </button>
              </div>
              <p className="text-[14px] leading-relaxed text-[var(--color-text)]">
                {currentVerse.text}
              </p>
            </div>

            <div className="flex flex-col gap-4 mt-4">
              <h2 className="text-lg font-medium">오늘의 기본 목표를 적어보세요.</h2>
              <input 
                type="text"
                value={dailyObjective}
                onChange={(e) => setDailyObjective(e.target.value)}
                placeholder="예: 말씀에 부합하는 하루"
                className="w-full bg-[var(--color-card)] border border-[var(--color-border)] rounded-xl px-4 py-4 text-[15px] focus:outline-none focus:border-[var(--color-accent)] transition-colors"
              />
              <p className="text-[12px] text-[var(--color-muted)]">
                이 문장은 오늘의 행동 기준이 됩니다.
              </p>
            </div>
          </motion.div>
        )}

        {step === 4 && (
          <motion.div 
            key="step4"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="flex-1 flex flex-col gap-8 pt-8"
          >
            <div className="flex flex-col gap-4">
              <h2 className="text-lg font-medium">오늘의 첫 실행을 정하세요.</h2>
              <input 
                type="text"
                value={actionTitle}
                onChange={(e) => setActionTitle(e.target.value)}
                placeholder="예: 가정예배드리기"
                className="w-full bg-[var(--color-card)] border border-[var(--color-border)] rounded-xl px-4 py-4 text-[15px] focus:outline-none focus:border-[var(--color-accent)] transition-colors"
              />
            </div>

            <div className="flex flex-col gap-3">
              <span className="text-[13px] font-medium text-[var(--color-muted)]">중요도 (AP)</span>
              <div className="flex gap-3">
                {[
                  { value: 1, label: '낮음 (1 AP)' },
                  { value: 2, label: '보통 (2 AP)' },
                  { value: 3, label: '높음 (3 AP)' },
                ].map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => setImportance(opt.value as Importance)}
                    className={`flex-1 py-3 rounded-xl text-[13px] font-medium border transition-colors ${
                      importance === opt.value 
                        ? 'bg-[var(--color-text)] text-[var(--color-bg)] border-[var(--color-text)]' 
                        : 'bg-[var(--color-card)] text-[var(--color-muted)] border-[var(--color-border)]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mt-auto pt-8">
        <button 
          onClick={handleNext}
          disabled={(step === 3 && !dailyObjective.trim()) || (step === 4 && !actionTitle.trim())}
          className="w-full bg-[var(--color-text)] text-[var(--color-bg)] py-4 rounded-xl text-[15px] font-medium disabled:opacity-50 transition-opacity active:scale-[0.98] transform"
        >
          {step === 1 ? '시작하기' : step === 2 ? '이해했습니다' : step === 3 && !isReentry ? '다음' : '3:6 시작하기'}
        </button>
      </div>
    </div>
  );
}
