import { useEffect, useState } from 'react';
import { useWindowDimensions } from 'react-native';

import { WIDE_LAYOUT } from '@/constants/spacing';

/** Whether there is room for the side menu. The first render is narrow, like the built pages. */
export function useIsWide(): boolean {
  const { width } = useWindowDimensions();
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => setIsMounted(true), []);

  return isMounted && width >= WIDE_LAYOUT;
}
