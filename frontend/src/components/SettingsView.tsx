import { useState, useEffect } from 'react';
import { GetShortcut, SetShortcut, ClearHistory } from '../../wailsjs/go/main/App';

interface SettingsViewProps {
  onBack: () => void;
  theme: 'dark' | 'light';
  onThemeChange: (theme: 'dark' | 'light') => void;
}

export default function SettingsView({ onBack, theme, onThemeChange }: SettingsViewProps) {
  const [shortcut, setShortcut] = useState('');
  const [message, setMessage] = useState('');
  const [cleared, setCleared] = useState(false);

  useEffect(() => {
    GetShortcut().then((s) => setShortcut(s || ''));
  }, []);

  async function handleSetShortcut() {
    const trimmed = shortcut.trim();
    if (!trimmed) {
      setMessage('Enter a shortcut (e.g. Ctrl+Shift+V)');
      return;
    }
    const registered = await SetShortcut(trimmed);
    if (registered) {
      setMessage(`Shortcut updated to: ${registered}`);
    } else {
      setMessage('Invalid shortcut format. Use Mod+Key (e.g. Ctrl+Shift+V)');
    }
  }

  async function handleClearHistory() {
    await ClearHistory();
    setCleared(true);
    setTimeout(() => setCleared(false), 2000);
  }

  return (
    <div className="settings-view">
      <div className="settings-header" style={{ '--wails-draggable': 'drag' } as React.CSSProperties}>
        <button className="back-btn" onClick={onBack}>
          <svg viewBox="0 0 20 20" fill="currentColor" width="18" height="18">
            <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" />
          </svg>
        </button>
        <h1 className="panel-title">Settings</h1>
      </div>

      <div className="settings-content">
        <div className="setting-group">
          <label className="setting-label">Theme</label>
          <div className="theme-toggle">
            <button
              className={`theme-btn ${theme === 'dark' ? 'active' : ''}`}
              onClick={() => onThemeChange('dark')}
            >
              <svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16">
                <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
              </svg>
              Dark
            </button>
            <button
              className={`theme-btn ${theme === 'light' ? 'active' : ''}`}
              onClick={() => onThemeChange('light')}
            >
              <svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16">
                <path fillRule="evenodd" d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z" clipRule="evenodd" />
              </svg>
              Light
            </button>
          </div>
        </div>

        <div className="setting-group">
          <label className="setting-label">Global Shortcut</label>
          <div className="shortcut-input-row">
            <input
              className="setting-input"
              value={shortcut}
              onChange={(e) => setShortcut(e.target.value)}
              placeholder="e.g. Ctrl+Shift+V"
              autoComplete="off"
              spellCheck={false}
            />
            <button className="setting-btn" onClick={handleSetShortcut}>Save</button>
          </div>
          {message && <p className="setting-message">{message}</p>}
        </div>

        <div className="setting-group">
          <label className="setting-label">History</label>
          <button className="setting-btn danger" onClick={handleClearHistory}>
            {cleared ? 'Cleared!' : 'Clear All History'}
          </button>
          <p className="setting-hint">Pinned items will be preserved</p>
        </div>
      </div>
    </div>
  );
}
