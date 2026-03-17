package main

import (
	"context"
	"os"
	"path/filepath"
	"sync"

	"github.com/wailsapp/wails/v2/pkg/runtime"
	"golang.design/x/hotkey"
)

type App struct {
	ctx             context.Context
	mu              sync.Mutex
	currentShortcut string
	currentHotkey   *hotkey.Hotkey
	history         *HistoryManager
	monitor         *ClipboardMonitor
}

func NewApp() *App {
	return &App{}
}

func (a *App) startup(ctx context.Context) {
	a.ctx = ctx

	hm, err := NewHistoryManager(defaultMaxHistory)
	if err != nil {
		println("Failed to init history DB:", err.Error())
		return
	}
	a.history = hm

	a.monitor = NewClipboardMonitor(hm, func(item *ClipboardItem) {
		runtime.EventsEmit(a.ctx, "clipboardChanged", item)
	})
	a.monitor.Start()

	saved := a.loadShortcut()
	if saved == "" {
		saved = "Ctrl+Shift+V"
	}
	a.setShortcutInternal(saved)
}

func (a *App) shutdown(ctx context.Context) {
	if a.monitor != nil {
		a.monitor.Stop()
	}
	if a.history != nil {
		a.history.Close()
	}
}

// --- Shortcut config persistence ---

func shortcutConfigPath() (string, error) {
	dir, err := os.UserConfigDir()
	if err != nil {
		return "", err
	}
	appDir := filepath.Join(dir, "popup-app")
	_ = os.MkdirAll(appDir, 0700)
	return filepath.Join(appDir, "shortcut.txt"), nil
}

func (a *App) loadShortcut() string {
	path, err := shortcutConfigPath()
	if err != nil {
		return ""
	}
	b, _ := os.ReadFile(path)
	return string(b)
}

func (a *App) saveShortcut(s string) {
	path, err := shortcutConfigPath()
	if err != nil {
		return
	}
	_ = os.WriteFile(path, []byte(s), 0600)
}

func (a *App) setShortcutInternal(shortcut string) {
	a.mu.Lock()
	if a.currentHotkey != nil {
		_ = a.currentHotkey.Unregister()
		a.currentHotkey = nil
	}
	a.currentShortcut = ""
	a.mu.Unlock()

	mods, key, ok := parseShortcut(shortcut)
	if !ok {
		return
	}

	hk := hotkey.New(mods, key)
	if err := hk.Register(); err != nil {
		return
	}

	a.mu.Lock()
	a.currentShortcut = shortcut
	a.currentHotkey = hk
	a.mu.Unlock()

	go func() {
		for range hk.Keydown() {
			runtime.WindowShow(a.ctx)
			runtime.WindowSetAlwaysOnTop(a.ctx, true)
			runtime.WindowCenter(a.ctx)
			runtime.EventsEmit(a.ctx, "showPopup")
		}
	}()
}

// --- Frontend-exposed methods ---

func (a *App) ClosePopup() {
	runtime.WindowHide(a.ctx)
}

func (a *App) SetShortcut(shortcut string) (string, error) {
	a.setShortcutInternal(shortcut)
	if a.currentShortcut != "" {
		a.saveShortcut(a.currentShortcut)
		return a.currentShortcut, nil
	}
	return "", nil
}

func (a *App) GetShortcut() string {
	a.mu.Lock()
	defer a.mu.Unlock()
	return a.currentShortcut
}

func (a *App) GetHistory(limit, offset int) ([]ClipboardItem, error) {
	if a.history == nil {
		return []ClipboardItem{}, nil
	}
	return a.history.GetHistory(limit, offset)
}

func (a *App) SearchHistory(query string) ([]ClipboardItem, error) {
	if a.history == nil {
		return []ClipboardItem{}, nil
	}
	return a.history.SearchHistory(query)
}

func (a *App) PinItem(id int64) error {
	if a.history == nil {
		return nil
	}
	return a.history.PinItem(id)
}

func (a *App) UnpinItem(id int64) error {
	if a.history == nil {
		return nil
	}
	return a.history.UnpinItem(id)
}

func (a *App) DeleteItem(id int64) error {
	if a.history == nil {
		return nil
	}
	return a.history.DeleteItem(id)
}

func (a *App) ClearHistory() error {
	if a.history == nil {
		return nil
	}
	return a.history.ClearHistory()
}

func (a *App) SelectAndPaste(id int64) error {
	if a.history == nil {
		return nil
	}
	runtime.WindowHide(a.ctx)
	return pasteItem(a.history, id)
}
