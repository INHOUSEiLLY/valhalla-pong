import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";

export type GamePhase = "menu" | "ready" | "playing" | "paused" | "ended";
export type GameMode = "single" | "two-player";
export type Difficulty = "easy" | "medium" | "hard";

interface GameState {
  phase: GamePhase;
  mode: GameMode;
  difficulty: Difficulty;
  
  // Actions
  setMode: (mode: GameMode) => void;
  setDifficulty: (difficulty: Difficulty) => void;
  start: () => void;
  restart: () => void;
  pause: () => void;
  resume: () => void;
  end: () => void;
  backToMenu: () => void;
}

export const useGame = create<GameState>()(
  subscribeWithSelector((set) => ({
    phase: "menu",
    mode: "two-player",
    difficulty: "medium",
    
    setMode: (mode: GameMode) => {
      set({ mode });
    },
    
    setDifficulty: (difficulty: Difficulty) => {
      set({ difficulty });
    },
    
    start: () => {
      set((state) => {
        if (state.phase === "menu" || state.phase === "ready") {
          return { phase: "playing" };
        }
        return {};
      });
    },
    
    restart: () => {
      set(() => ({ phase: "ready" }));
    },
    
    pause: () => {
      set((state) => {
        if (state.phase === "playing") {
          return { phase: "paused" };
        }
        return {};
      });
    },
    
    resume: () => {
      set((state) => {
        if (state.phase === "paused") {
          return { phase: "playing" };
        }
        return {};
      });
    },
    
    end: () => {
      set((state) => {
        if (state.phase === "playing") {
          return { phase: "ended" };
        }
        return {};
      });
    },
    
    backToMenu: () => {
      set(() => ({ phase: "ready" }));
      setTimeout(() => {
        set(() => ({ phase: "menu" }));
      }, 50);
    }
  }))
);
