import { useEffect, useRef } from 'react';
import { App } from '@capacitor/app';
import { isNative } from '@/lib/native';
import { runBackHandler } from '@/lib/backButton';

/** Back closes an open dialog or editor, then returns Home, then leaves the app. */
export function useBackButton(isHome: boolean, goHome: () => void) {
  const state = useRef({ isHome, goHome });
  state.current = { isHome, goHome };

  useEffect(() => {
    if (!isNative) return;
    const listener = App.addListener('backButton', () => {
      if (document.querySelector('[role="dialog"][data-state="open"]')) {
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      } else if (!runBackHandler()) {
        if (state.current.isHome) App.exitApp();
        else state.current.goHome();
      }
    });
    return () => {
      listener.then(l => l.remove());
    };
  }, []);
}
