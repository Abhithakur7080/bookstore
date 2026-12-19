import { createContext, useContext, useState, type ReactNode } from "react";
import AuthModal from "./AuthModal";

export type AuthModalMode = "login" | "signup";

interface AuthModalContextValue {
  open: boolean;
  mode: AuthModalMode;
  openAuthModal: (mode?: AuthModalMode) => void;
  closeAuthModal: () => void;
  setMode: (mode: AuthModalMode) => void;
}

const AuthModalContext = createContext<AuthModalContextValue | null>(null);

export const AuthModalProvider = ({ children }: { children: ReactNode }) => {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<AuthModalMode>("login");

  const openAuthModal = (targetMode: AuthModalMode = "login") => {
    setMode(targetMode);
    setOpen(true);
  };

  const closeAuthModal = () => setOpen(false);

  return (
    <AuthModalContext.Provider
      value={{ open, mode, openAuthModal, closeAuthModal, setMode }}
    >
      {children}
      <AuthModal
        open={open}
        onOpenChange={setOpen}
        mode={mode}
        onModeChange={setMode}
      />
    </AuthModalContext.Provider>
  );
};

export const useAuthModal = () => {
  const ctx = useContext(AuthModalContext);
  if (!ctx) {
    throw new Error("useAuthModal must be used inside AuthModalProvider");
  }
  return ctx;
};
