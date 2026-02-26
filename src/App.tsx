/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Layout } from "./components/Layout";
import { TodayTab } from "./components/TodayTab";
import { HistoryTab } from "./components/HistoryTab";
import { PatternTab } from "./components/PatternTab";
import { StrategyTab } from "./components/StrategyTab";
import { Onboarding } from "./components/Onboarding";
import { Action, KR, AppState, Importance, HistoryEntry } from "./types";
import { motion, AnimatePresence } from "motion/react";
import { AiChatPage } from "./components/AiChatPage";

const INITIAL_ACTIONS: Action[] = [];
const INITIAL_KRS: KR[] = [];
const INITIAL_HISTORY: HistoryEntry[] = [
  { id: "h1", date: "2026-02-23", totalAp: 4, actions: [], objective: "균형 잡힌 하루" },
  { id: "h2", date: "2026-02-24", totalAp: 6, actions: [], objective: "성장하는 하루" },
];

export default function App() {
  const [appState, setAppState] = useState<AppState>({
    hasCompletedOnboarding: false,
    dailyObjective: "",
    isDayEnded: false,
  });
  const [isReentry, setIsReentry] = useState(false);
  const [activeTab, setActiveTab] = useState("today");
  const [actions, setActions] = useState<Action[]>(INITIAL_ACTIONS);
  const [krs, setKrs] = useState<KR[]>(INITIAL_KRS);
  const [history, setHistory] = useState<HistoryEntry[]>(INITIAL_HISTORY);
  const [dailyGoal, setDailyGoal] = useState(5);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const addKr = (title: string, description?: string, actionIds?: string[]) => {
    const newKr: KR = { id: Date.now().toString(), title, description, progress: 0 };
    setKrs([...krs, newKr]);
    if (actionIds) {
      setActions(actions.map(a => actionIds.includes(a.id) ? { ...a, krId: newKr.id } : a));
    }
  };

  const updateActionKr = (actionId: string, krId?: string) => {
    setActions(actions.map(a => a.id === actionId ? { ...a, krId } : a));
  };

  const handleOnboardingComplete = (dailyObjective: string, firstAction?: Omit<Action, 'id' | 'completed' | 'weeklyCount' | 'createdAt'>) => {
    setAppState({
      hasCompletedOnboarding: true,
      dailyObjective,
      isDayEnded: false,
    });
    
    if (firstAction) {
      setActions([
        {
          id: Date.now().toString(),
          title: firstAction.title,
          importance: firstAction.importance,
          completed: false,
          weeklyCount: 0,
          createdAt: Date.now(),
        },
        ...actions
      ]);
    }
    
    setIsReentry(false);
    setActiveTab("today");
  };

  const endDay = () => {
    const totalAp = actions.filter(a => a.completed).reduce((sum, a) => sum + a.importance, 0);
    const newEntry: HistoryEntry = {
      id: Date.now().toString(),
      date: new Date().toISOString().split('T')[0],
      totalAp,
      actions: [...actions],
      objective: appState.dailyObjective,
    };
    setHistory([...history, newEntry]);
    setAppState({ ...appState, isDayEnded: true });
    showToast("오늘 하루가 마무리되었습니다.");
  };

  const undoEndDay = () => {
    const today = new Date().toISOString().split('T')[0];
    const newHistory = history.filter(h => h.date !== today);
    setHistory(newHistory);
    setAppState({ ...appState, isDayEnded: false });
    showToast("마무리가 취소되었습니다.");
  };

  const handleReentry = () => {
    setIsReentry(true);
  };

  const toggleAction = (id: string) => {
    setActions(
      actions.map((a) => (a.id === id ? { ...a, completed: !a.completed } : a)),
    );
  };

  const addAction = (title: string, importance: Importance) => {
    setActions([
      {
        id: Date.now().toString(),
        title,
        importance,
        completed: false,
        weeklyCount: 0,
        createdAt: Date.now(),
      },
      ...actions,
    ]);
  };

  const currentAP = actions
    .filter((a) => a.completed)
    .reduce((sum, a) => sum + a.importance, 0);

  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-8 transition-colors duration-300">
      <div className="w-full max-w-[400px] h-[850px] max-h-[90vh] bg-[var(--color-bg)] rounded-[40px] shadow-2xl overflow-hidden relative flex flex-col border-[8px] border-[var(--color-card)] transition-colors duration-300 transform-gpu">
        {(!appState.hasCompletedOnboarding || isReentry) ? (
          <Onboarding onComplete={handleOnboardingComplete} isReentry={isReentry} />
        ) : (
          <Layout activeTab={activeTab} onTabChange={setActiveTab}>
            {activeTab === "today" && (
              <TodayTab
                actions={actions}
                history={history}
                krs={krs}
                toggleAction={toggleAction}
                addAction={addAction}
                updateActionKr={updateActionKr}
                currentAP={currentAP}
                dailyGoal={dailyGoal}
                dailyObjective={appState.dailyObjective}
                isDayEnded={appState.isDayEnded}
                onEndDay={endDay}
                onUndoEndDay={undoEndDay}
              />
            )}
            {activeTab === "history" && <HistoryTab history={history} />}
            {activeTab === "pattern" && <PatternTab history={history} actions={actions} />}
            {activeTab === "strategy" && (
              <StrategyTab 
                krs={krs} 
                actions={actions} 
                history={history}
                onReentry={handleReentry} 
                showToast={showToast} 
                addKr={addKr} 
                updateActionKr={updateActionKr}
                onOpenChat={() => setActiveTab("ai-chat")}
              />
            )}
            {activeTab === "ai-chat" && (
              <AiChatPage 
                history={history} 
                actions={actions} 
                krs={krs} 
                onBack={() => setActiveTab("strategy")} 
              />
            )}
          </Layout>
        )}
        
        <AnimatePresence>
          {toast && (
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 50 }}
              className="absolute bottom-24 left-1/2 -translate-x-1/2 bg-[var(--color-text)] text-[var(--color-bg)] px-5 py-2.5 rounded-full text-[13px] font-medium shadow-xl z-50 whitespace-nowrap"
            >
              {toast}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
