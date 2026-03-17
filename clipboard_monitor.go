package main

import (
	"context"
	"sync"
	"time"

	"github.com/atotto/clipboard"
)

type ClipboardMonitor struct {
	history     *HistoryManager
	lastContent string
	mu          sync.Mutex
	cancel      context.CancelFunc
	onNewItem   func(*ClipboardItem)
}

func NewClipboardMonitor(history *HistoryManager, onNewItem func(*ClipboardItem)) *ClipboardMonitor {
	return &ClipboardMonitor{
		history:   history,
		onNewItem: onNewItem,
	}
}

func (m *ClipboardMonitor) Start() {
	ctx, cancel := context.WithCancel(context.Background())
	m.cancel = cancel

	// Seed with current clipboard content to avoid capturing what's already there
	if current, err := clipboard.ReadAll(); err == nil {
		m.mu.Lock()
		m.lastContent = current
		m.mu.Unlock()
	}

	go m.poll(ctx)
}

func (m *ClipboardMonitor) Stop() {
	if m.cancel != nil {
		m.cancel()
	}
}

func (m *ClipboardMonitor) poll(ctx context.Context) {
	ticker := time.NewTicker(500 * time.Millisecond)
	defer ticker.Stop()

	for {
		select {
		case <-ctx.Done():
			return
		case <-ticker.C:
			m.check()
		}
	}
}

func (m *ClipboardMonitor) check() {
	current, err := clipboard.ReadAll()
	if err != nil || current == "" {
		return
	}

	m.mu.Lock()
	changed := current != m.lastContent
	if changed {
		m.lastContent = current
	}
	m.mu.Unlock()

	if !changed {
		return
	}

	item, err := m.history.AddItem(current)
	if err != nil || item == nil {
		return
	}

	if m.onNewItem != nil {
		m.onNewItem(item)
	}
}
