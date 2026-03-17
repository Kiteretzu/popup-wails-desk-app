package main

import (
	"fmt"
	"os/exec"
	"runtime"
	"time"

	"github.com/atotto/clipboard"
)

func pasteItem(history *HistoryManager, id int64) error {
	item, err := history.GetItem(id)
	if err != nil {
		return fmt.Errorf("item not found: %w", err)
	}

	if err := clipboard.WriteAll(item.Content); err != nil {
		return fmt.Errorf("failed to write clipboard: %w", err)
	}

	// Small delay so the window can hide before we simulate the keystroke
	time.Sleep(100 * time.Millisecond)

	return simulatePaste()
}

func simulatePaste() error {
	switch runtime.GOOS {
	case "darwin":
		return exec.Command("osascript", "-e",
			`tell application "System Events" to keystroke "v" using command down`,
		).Run()
	case "linux":
		return exec.Command("xdotool", "key", "ctrl+v").Run()
	case "windows":
		return exec.Command("powershell", "-Command",
			`Add-Type -AssemblyName System.Windows.Forms; [System.Windows.Forms.SendKeys]::SendWait("^v")`,
		).Run()
	default:
		return fmt.Errorf("unsupported OS: %s", runtime.GOOS)
	}
}
