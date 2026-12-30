import { useLocalStorage } from './useLocalStorage';

export type PageStyle = 'blank' | 'ruled' | 'grid';

export function usePageStyle() {
  const [stored, setPageStyle] = useLocalStorage<PageStyle>(
    'ielts_page_style',
    'blank',
  );
  const pageStyle: PageStyle =
    stored === 'ruled' || stored === 'grid' ? stored : 'blank';
  return { pageStyle, setPageStyle } as const;
}

export function pageStyleClass(style: PageStyle): string {
  if (style === 'ruled') return 'paper-ruled';
  if (style === 'grid') return 'paper-grid';
  return '';
}
