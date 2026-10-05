// ============================================
// Kharcha Manager - Theme Context Provider
// ============================================

import React, { createContext, useContext, useMemo } from 'react';
import { LightTheme, DarkTheme, AppTheme } from '../theme';
import { useStore } from '../store';

const ThemeContext = createContext<AppTheme>(DarkTheme);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const themeMode = useStore((s) => s.themeMode);
  const theme = useMemo(() => (themeMode === 'light' ? LightTheme : DarkTheme), [themeMode]);

  return <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>;
};

export const useTheme = () => useContext(ThemeContext);
