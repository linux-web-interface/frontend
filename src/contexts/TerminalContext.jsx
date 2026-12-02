
import { createContext, useContext, useState } from "react";

const TerminalContext = createContext(null);

export function TerminalProvider({ children }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);

  return (
    <TerminalContext.Provider
      value={{
        isOpen,
        setIsOpen,
        isMinimized,
        setIsMinimized,

        openTerminal: () => {
          setIsOpen(true);
          setIsMinimized(false);
        },

        closeTerminal: () => {
          setIsOpen(false);
          setIsMinimized(false);
        },
      }}
    >
      {children}
    </TerminalContext.Provider>
  );
}

export function useTerminal() {
  const context = useContext(TerminalContext);

  if (!context) {
    throw new Error(
      "useTerminal must be used within TerminalProvider"
    );
  }

  return context;
}
