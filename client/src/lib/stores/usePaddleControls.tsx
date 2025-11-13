import { create } from "zustand";

interface PaddleControlsState {
  left: {
    up: boolean;
    down: boolean;
  };
  right: {
    up: boolean;
    down: boolean;
  };
  
  setLeftUp: (active: boolean) => void;
  setLeftDown: (active: boolean) => void;
  setRightUp: (active: boolean) => void;
  setRightDown: (active: boolean) => void;
  
  reset: () => void;
}

export const usePaddleControls = create<PaddleControlsState>()((set) => ({
  left: {
    up: false,
    down: false,
  },
  right: {
    up: false,
    down: false,
  },
  
  setLeftUp: (active: boolean) => {
    set((state) => ({
      left: { ...state.left, up: active }
    }));
  },
  
  setLeftDown: (active: boolean) => {
    set((state) => ({
      left: { ...state.left, down: active }
    }));
  },
  
  setRightUp: (active: boolean) => {
    set((state) => ({
      right: { ...state.right, up: active }
    }));
  },
  
  setRightDown: (active: boolean) => {
    set((state) => ({
      right: { ...state.right, down: active }
    }));
  },
  
  reset: () => {
    set({
      left: { up: false, down: false },
      right: { up: false, down: false },
    });
  },
}));
