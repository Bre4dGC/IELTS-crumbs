import { useEffect } from 'react';
import { useLocalStorage } from './useLocalStorage';

export type Theme = 'paper' | 'dark';

export function useTheme() {
  const [storedTheme, setTheme] = useLocalStorage<Theme>('ielts_theme', 'paper');
  const theme: Theme = storedTheme === 'dark' ? 'dark' : 'paper';

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'dark' ? '#161513' : '#f2efe9');
    }
  }, [theme]);

  return { theme, setTheme } as const;
}
