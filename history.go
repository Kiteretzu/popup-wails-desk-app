package main

import (
	"database/sql"
	"os"
	"path/filepath"
	"strings"
	"sync"
	"time"

	_ "modernc.org/sqlite"
)

const (
	defaultMaxHistory = 100
	previewMaxLen     = 200
)

type ClipboardItem struct {
	ID        int64  `json:"id"`
	Content   string `json:"content"`
	Preview   string `json:"preview"`
	CreatedAt string `json:"created_at"`
	Pinned    bool   `json:"pinned"`
}

type HistoryManager struct {
	db         *sql.DB
	mu         sync.RWMutex
	maxHistory int
}

func NewHistoryManager(maxHistory int) (*HistoryManager, error) {
	dbPath, err := historyDBPath()
	if err != nil {
		return nil, err
	}

	db, err := sql.Open("sqlite", dbPath)
	if err != nil {
		return nil, err
	}

	if _, err := db.Exec("PRAGMA journal_mode=WAL"); err != nil {
		db.Close()
		return nil, err
	}

	if err := createSchema(db); err != nil {
		db.Close()
		return nil, err
	}

	if maxHistory <= 0 {
		maxHistory = defaultMaxHistory
	}

	return &HistoryManager{db: db, maxHistory: maxHistory}, nil
}

func historyDBPath() (string, error) {
	dir, err := os.UserConfigDir()
	if err != nil {
		return "", err
	}
	appDir := filepath.Join(dir, "popup-app")
	_ = os.MkdirAll(appDir, 0700)
	return filepath.Join(appDir, "history.db"), nil
}

func createSchema(db *sql.DB) error {
	schema := `
	CREATE TABLE IF NOT EXISTS clipboard_items (
		id         INTEGER PRIMARY KEY AUTOINCREMENT,
		content    TEXT NOT NULL,
		preview    TEXT NOT NULL,
		created_at DATETIME DEFAULT (datetime('now','localtime')),
		pinned     BOOLEAN DEFAULT 0
	);
	CREATE INDEX IF NOT EXISTS idx_created_at ON clipboard_items(created_at DESC);
	CREATE INDEX IF NOT EXISTS idx_pinned ON clipboard_items(pinned DESC, created_at DESC);
	`
	_, err := db.Exec(schema)
	return err
}

func makePreview(content string) string {
	p := strings.ReplaceAll(content, "\n", " ")
	p = strings.ReplaceAll(p, "\r", "")
	p = strings.Join(strings.Fields(p), " ")
	if len(p) > previewMaxLen {
		p = p[:previewMaxLen]
	}
	return p
}

func (h *HistoryManager) AddItem(content string) (*ClipboardItem, error) {
	content = strings.TrimSpace(content)
	if content == "" {
		return nil, nil
	}

	h.mu.Lock()
	defer h.mu.Unlock()

	// Consecutive dedup: skip if most recent entry has the same content
	var lastContent string
	err := h.db.QueryRow(
		"SELECT content FROM clipboard_items ORDER BY created_at DESC, id DESC LIMIT 1",
	).Scan(&lastContent)
	if err == nil && lastContent == content {
		return nil, nil
	}

	preview := makePreview(content)
	now := time.Now().Format("2006-01-02 15:04:05")

	res, err := h.db.Exec(
		"INSERT INTO clipboard_items (content, preview, created_at) VALUES (?, ?, ?)",
		content, preview, now,
	)
	if err != nil {
		return nil, err
	}

	id, _ := res.LastInsertId()

	// Enforce max history size by removing oldest unpinned entries
	h.enforceMaxSize()

	return &ClipboardItem{
		ID:        id,
		Content:   content,
		Preview:   preview,
		CreatedAt: now,
		Pinned:    false,
	}, nil
}

func (h *HistoryManager) enforceMaxSize() {
	_, _ = h.db.Exec(`
		DELETE FROM clipboard_items
		WHERE pinned = 0
		  AND id NOT IN (
			SELECT id FROM clipboard_items
			ORDER BY pinned DESC, created_at DESC, id DESC
			LIMIT ?
		)`, h.maxHistory)
}

func (h *HistoryManager) GetHistory(limit, offset int) ([]ClipboardItem, error) {
	h.mu.RLock()
	defer h.mu.RUnlock()

	if limit <= 0 {
		limit = 50
	}

	rows, err := h.db.Query(
		"SELECT id, content, preview, created_at, pinned FROM clipboard_items ORDER BY pinned DESC, created_at DESC, id DESC LIMIT ? OFFSET ?",
		limit, offset,
	)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	return scanItems(rows)
}

func (h *HistoryManager) SearchHistory(query string) ([]ClipboardItem, error) {
	h.mu.RLock()
	defer h.mu.RUnlock()

	rows, err := h.db.Query(
		"SELECT id, content, preview, created_at, pinned FROM clipboard_items WHERE content LIKE ? ORDER BY pinned DESC, created_at DESC, id DESC LIMIT 50",
		"%"+query+"%",
	)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	return scanItems(rows)
}

func (h *HistoryManager) GetItem(id int64) (*ClipboardItem, error) {
	h.mu.RLock()
	defer h.mu.RUnlock()

	row := h.db.QueryRow(
		"SELECT id, content, preview, created_at, pinned FROM clipboard_items WHERE id = ?", id,
	)

	var item ClipboardItem
	err := row.Scan(&item.ID, &item.Content, &item.Preview, &item.CreatedAt, &item.Pinned)
	if err != nil {
		return nil, err
	}
	return &item, nil
}

func (h *HistoryManager) PinItem(id int64) error {
	h.mu.Lock()
	defer h.mu.Unlock()
	_, err := h.db.Exec("UPDATE clipboard_items SET pinned = 1 WHERE id = ?", id)
	return err
}

func (h *HistoryManager) UnpinItem(id int64) error {
	h.mu.Lock()
	defer h.mu.Unlock()
	_, err := h.db.Exec("UPDATE clipboard_items SET pinned = 0 WHERE id = ?", id)
	return err
}

func (h *HistoryManager) DeleteItem(id int64) error {
	h.mu.Lock()
	defer h.mu.Unlock()
	_, err := h.db.Exec("DELETE FROM clipboard_items WHERE id = ?", id)
	return err
}

func (h *HistoryManager) ClearHistory() error {
	h.mu.Lock()
	defer h.mu.Unlock()
	_, err := h.db.Exec("DELETE FROM clipboard_items WHERE pinned = 0")
	return err
}

func (h *HistoryManager) Close() error {
	return h.db.Close()
}

func scanItems(rows *sql.Rows) ([]ClipboardItem, error) {
	var items []ClipboardItem
	for rows.Next() {
		var item ClipboardItem
		if err := rows.Scan(&item.ID, &item.Content, &item.Preview, &item.CreatedAt, &item.Pinned); err != nil {
			return nil, err
		}
		items = append(items, item)
	}
	if items == nil {
		items = []ClipboardItem{}
	}
	return items, rows.Err()
}
