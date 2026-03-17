import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ThemeConfig, ThemeId, allThemes, MOTION } from './themes';

type ThemeContextType = {
  theme: ThemeConfig;
  themeId: ThemeId;
  setTheme: (id: ThemeId) => void;
  allThemes: ThemeConfig[];
  isTransitioning: boolean;
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [themeId, setThemeIdState] = useState<ThemeId>('motion');
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const loadTheme = async () => {
      try {
        const storedTheme = await AsyncStorage.getItem('justvent_theme');
        if (storedTheme && allThemes.find(t => t.id === storedTheme)) {
          setThemeIdState(storedTheme as ThemeId);
        }
      } catch (e) {
        console.error('Failed to load theme', e);
      } finally {
        setIsLoaded(true);
      }
    };
    loadTheme();
  }, []);

  const setTheme = async (id: ThemeId) => {
    if (id === themeId) return;
    
    setIsTransitioning(true);
    
    setTimeout(async () => {
      setThemeIdState(id);
      try {
        await AsyncStorage.setItem('justvent_theme', id);
      } catch (e) {
        console.error('Failed to save theme', e);
      }
      
      setIsTransitioning(false);
    }, 150);
  };

  const theme = allThemes.find(t => t.id === themeId) || MOTION;

  if (!isLoaded) return null; // We can return null while evaluating asyncstorage

  return (
    <ThemeContext.Provider value={{ theme, themeId, setTheme, allThemes, isTransitioning }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
