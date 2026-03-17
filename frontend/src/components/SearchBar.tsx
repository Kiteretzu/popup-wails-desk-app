import { useRef, useEffect } from 'react';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  onCommand: (command: string) => void;
  onEscape: () => void;
  onArrowDown: () => void;
  focused: boolean;
  onFocusChange: (focused: boolean) => void;
}

export default function SearchBar({
  value,
  onChange,
  onCommand,
  onEscape,
  onArrowDown,
  focused,
  onFocusChange,
}: SearchBarProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (focused && inputRef.current) {
      inputRef.current.focus();
    }
  }, [focused]);

  const isCommand = value.startsWith('/');

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Escape') {
      e.preventDefault();
      onEscape();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      onArrowDown();
    } else if (e.key === 'Enter' && isCommand) {
      e.preventDefault();
      onCommand(value.trim());
      onChange('');
    }
  }

  return (
    <div className="search-bar">
      <svg className="search-icon" viewBox="0 0 20 20" fill="currentColor" width="16" height="16">
        <path
          fillRule="evenodd"
          d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z"
          clipRule="evenodd"
        />
      </svg>
      <input
        ref={inputRef}
        className={`search-input ${isCommand ? 'command-mode' : ''}`}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        onFocus={() => onFocusChange(true)}
        onBlur={() => onFocusChange(false)}
        placeholder="Search clipboard... or type / for commands"
        autoComplete="off"
        spellCheck={false}
      />
      {isCommand && <span className="command-badge">CMD</span>}
    </div>
  );
}
