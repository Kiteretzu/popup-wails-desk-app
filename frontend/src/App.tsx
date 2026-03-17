import { useState, useEffect } from 'react';
import './App.css';
import ClipboardPanel from './components/ClipboardPanel';
import SettingsView from './components/SettingsView';
import { EventsOn } from '../wailsjs/runtime/runtime';

type View = 'clipboard' | 'settings';
type Theme = 'dark' | 'light';

function App() {
  const [view, setView] = useState<View>('clipboard');
  const [theme, setTheme] = useState<Theme>(() => {
    return (localStorage.getItem('theme') as Theme) || 'dark';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    const unsub = EventsOn('showPopup', () => {
      setView('clipboard');
    });
    return () => { unsub(); };
  }, []);

  return (
    <div id="App">
      {view === 'clipboard' ? (
        <ClipboardPanel onOpenSettings={() => setView('settings')} />
      ) : (
        <SettingsView
          onBack={() => setView('clipboard')}
          theme={theme}
          onThemeChange={setTheme}
        />
      )}
    </div>
  );
}

export default App;
