import { useState, useEffect, useCallback, useRef } from 'react';
import { ClipboardEntry } from '../types';
import SearchBar from './SearchBar';
import ClipboardItemRow from './ClipboardItemRow';
import {
  GetHistory,
  SearchHistory,
  SelectAndPaste,
  PinItem,
  UnpinItem,
  DeleteItem,
  ClearHistory,
  ClosePopup,
} from '../../wailsjs/go/main/App';
import { EventsOn } from '../../wailsjs/runtime/runtime';

interface ClipboardPanelProps {
  onOpenSettings: () => void;
}

export default function ClipboardPanel({ onOpenSettings }: ClipboardPanelProps) {
  const [items, setItems] = useState<ClipboardEntry[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  const loadHistory = useCallback(async () => {
    try {
      const data = searchQuery
        ? await SearchHistory(searchQuery)
        : await GetHistory(50, 0);
      setItems(data || []);
      setSelectedIndex(0);
    } catch (err) {
      console.error('Failed to load history:', err);
    }
  }, [searchQuery]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  useEffect(() => {
    const unsub = EventsOn('clipboardChanged', () => {
      loadHistory();
    });
    return () => { unsub(); };
  }, [loadHistory]);

  useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    const selectedEl = el.querySelector('.clipboard-item.selected');
    if (selectedEl) {
      selectedEl.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }, [selectedIndex]);

  const handlePaste = useCallback(async (id: number) => {
    try {
      await SelectAndPaste(id);
    } catch (err) {
      console.error('Failed to paste:', err);
    }
  }, []);

  const handlePin = useCallback(async (id: number) => {
    const item = items.find((i) => i.id === id);
    if (!item) return;
    try {
      if (item.pinned) {
        await UnpinItem(id);
      } else {
        await PinItem(id);
      }
      await loadHistory();
    } catch (err) {
      console.error('Failed to toggle pin:', err);
    }
  }, [items, loadHistory]);

  const handleDelete = useCallback(async (id: number) => {
    try {
      await DeleteItem(id);
      await loadHistory();
    } catch (err) {
      console.error('Failed to delete:', err);
    }
  }, [loadHistory]);

  const handleCommand = useCallback(async (cmd: string) => {
    const command = cmd.toLowerCase();
    if (command === '/clear') {
      await ClearHistory();
      await loadHistory();
    } else if (command === '/pin' && items[selectedIndex]) {
      await handlePin(items[selectedIndex].id);
    } else if (command === '/delete' && items[selectedIndex]) {
      await handleDelete(items[selectedIndex].id);
    }
  }, [items, selectedIndex, loadHistory, handlePin, handleDelete]);

  function handleKeyDown(e: React.KeyboardEvent) {
    if (searchFocused && e.key !== 'Escape' && e.key !== 'ArrowDown') return;

    switch (e.key) {
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex((prev) => Math.max(0, prev - 1));
        break;
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex((prev) => Math.min(items.length - 1, prev + 1));
        break;
      case 'Enter':
        e.preventDefault();
        if (items[selectedIndex]) {
          handlePaste(items[selectedIndex].id);
        }
        break;
      case 'Escape':
        e.preventDefault();
        ClosePopup();
        break;
      default:
        if (e.key >= '1' && e.key <= '9' && !searchFocused) {
          const idx = parseInt(e.key) - 1;
          if (items[idx]) {
            e.preventDefault();
            handlePaste(items[idx].id);
          }
        }
        break;
    }
  }

  return (
    <div className="clipboard-panel" onKeyDown={handleKeyDown} tabIndex={0}>
      <div className="panel-header" style={{ '--wails-draggable': 'drag' } as React.CSSProperties}>
        <h1 className="panel-title">Clipboard</h1>
        <div className="header-actions">
          <button className="icon-btn" onClick={onOpenSettings} title="Settings">
            <svg viewBox="0 0 20 20" fill="currentColor" width="18" height="18">
              <path fillRule="evenodd" d="M11.49 3.17c-.38-1.56-2.6-1.56-2.98 0a1.532 1.532 0 01-2.286.948c-1.372-.836-2.942.734-2.106 2.106.54.886.061 2.042-.947 2.287-1.561.379-1.561 2.6 0 2.978a1.532 1.532 0 01.947 2.287c-.836 1.372.734 2.942 2.106 2.106a1.532 1.532 0 012.287.947c.379 1.561 2.6 1.561 2.978 0a1.533 1.533 0 012.287-.947c1.372.836 2.942-.734 2.106-2.106a1.533 1.533 0 01.947-2.287c1.561-.379 1.561-2.6 0-2.978a1.532 1.532 0 01-.947-2.287c.836-1.372-.734-2.942-2.106-2.106a1.532 1.532 0 01-2.287-.947zM10 13a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" />
            </svg>
          </button>
        </div>
      </div>

      <SearchBar
        value={searchQuery}
        onChange={setSearchQuery}
        onCommand={handleCommand}
        onEscape={() => ClosePopup()}
        onArrowDown={() => {
          setSearchFocused(false);
          setSelectedIndex(0);
        }}
        focused={searchFocused}
        onFocusChange={setSearchFocused}
      />

      <div className="clipboard-list" ref={listRef} role="listbox">
        {items.length === 0 ? (
          <div className="empty-state">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" width="48" height="48" strokeWidth="1.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.666 3.888A2.25 2.25 0 0013.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0c.055.194.084.4.084.612v0a.75.75 0 01-.75.75H9.75a.75.75 0 01-.75-.75v0c0-.212.03-.418.084-.612m7.332 0c.646.049 1.288.11 1.927.184 1.1.128 1.907 1.077 1.907 2.185V19.5a2.25 2.25 0 01-2.25 2.25H6.75A2.25 2.25 0 014.5 19.5V6.257c0-1.108.806-2.057 1.907-2.185a48.208 48.208 0 011.927-.184" />
            </svg>
            <p>No clipboard history yet</p>
            <p className="empty-hint">Copy something to get started</p>
          </div>
        ) : (
          items.map((item, i) => (
            <ClipboardItemRow
              key={item.id}
              item={item}
              index={i}
              selected={i === selectedIndex}
              onSelect={handlePaste}
              onPin={handlePin}
              onDelete={handleDelete}
            />
          ))
        )}
      </div>

      <div className="panel-footer">
        <span className="hint">
          <kbd>↑↓</kbd> navigate <kbd>Enter</kbd> paste <kbd>Esc</kbd> close <kbd>1-9</kbd> quick paste
        </span>
      </div>
    </div>
  );
}
