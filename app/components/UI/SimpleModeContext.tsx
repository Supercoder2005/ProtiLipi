'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

interface SimpleModeContextType {
  simpleMode: boolean;
  toggleSimpleMode: () => void;
}

const SimpleModeContext = createContext<SimpleModeContextType>({
  simpleMode: false,
  toggleSimpleMode: () => {},
});

export function SimpleModeProvider({ children }: { children: React.ReactNode }) {
  const [simpleMode, setSimpleMode] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('pl-simple-mode');
      if (saved === 'true') setSimpleMode(true);
    } catch {}
  }, []);

  const toggleSimpleMode = () => {
    setSimpleMode(prev => {
      const next = !prev;
      try { localStorage.setItem('pl-simple-mode', String(next)); } catch {}
      return next;
    });
  };

  return (
    <SimpleModeContext.Provider value={{ simpleMode, toggleSimpleMode }}>
      <div className={simpleMode ? 'simple-mode' : ''}>
        {children}
      </div>
    </SimpleModeContext.Provider>
  );
}

export const useSimpleMode = () => useContext(SimpleModeContext);
