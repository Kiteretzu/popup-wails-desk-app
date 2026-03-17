package main

import (
	"strings"

	"golang.design/x/hotkey"
)

// parseShortcut parses a shortcut string like "Cmd+Shift+P" or "Ctrl+Space"
// into modifiers and key. Returns nil modifiers and 0 key if invalid.
func parseShortcut(s string) ([]hotkey.Modifier, hotkey.Key, bool) {
	s = strings.TrimSpace(s)
	if s == "" {
		return nil, 0, false
	}
	parts := strings.Split(s, "+")
	if len(parts) < 2 {
		return nil, 0, false // need at least Mod+Key (e.g. Cmd+P)
	}
	// Allow multiple modifiers + one key (e.g. Cmd+Shift+P)
	var mods []hotkey.Modifier
	var key hotkey.Key
	var keyFound bool
	for _, p := range parts {
		p = strings.TrimSpace(p)
		if p == "" {
			continue
		}
		switch strings.ToLower(p) {
		case "ctrl", "control":
			mods = append(mods, hotkey.ModCtrl)
		case "shift":
			mods = append(mods, hotkey.ModShift)
		case "alt", "option":
			mods = append(mods, hotkey.ModOption)
		case "cmd", "command", "meta", "win":
			mods = append(mods, hotkey.ModCmd)
		default:
			if len(p) == 1 {
				k, ok := runeToKey(p[0])
				if ok {
					key = k
					keyFound = true
				}
			} else {
				k, ok := nameToKey(p)
				if ok {
					key = k
					keyFound = true
				}
			}
		}
	}
	if !keyFound || len(mods) == 0 {
		return nil, 0, false
	}
	return mods, key, true
}

func runeToKey(r byte) (hotkey.Key, bool) {
	switch r {
	case 'a', 'A':
		return hotkey.KeyA, true
	case 'b', 'B':
		return hotkey.KeyB, true
	case 'c', 'C':
		return hotkey.KeyC, true
	case 'd', 'D':
		return hotkey.KeyD, true
	case 'e', 'E':
		return hotkey.KeyE, true
	case 'f', 'F':
		return hotkey.KeyF, true
	case 'g', 'G':
		return hotkey.KeyG, true
	case 'h', 'H':
		return hotkey.KeyH, true
	case 'i', 'I':
		return hotkey.KeyI, true
	case 'j', 'J':
		return hotkey.KeyJ, true
	case 'k', 'K':
		return hotkey.KeyK, true
	case 'l', 'L':
		return hotkey.KeyL, true
	case 'm', 'M':
		return hotkey.KeyM, true
	case 'n', 'N':
		return hotkey.KeyN, true
	case 'o', 'O':
		return hotkey.KeyO, true
	case 'p', 'P':
		return hotkey.KeyP, true
	case 'q', 'Q':
		return hotkey.KeyQ, true
	case 'r', 'R':
		return hotkey.KeyR, true
	case 's', 'S':
		return hotkey.KeyS, true
	case 't', 'T':
		return hotkey.KeyT, true
	case 'u', 'U':
		return hotkey.KeyU, true
	case 'v', 'V':
		return hotkey.KeyV, true
	case 'w', 'W':
		return hotkey.KeyW, true
	case 'x', 'X':
		return hotkey.KeyX, true
	case 'y', 'Y':
		return hotkey.KeyY, true
	case 'z', 'Z':
		return hotkey.KeyZ, true
	case '0':
		return hotkey.Key0, true
	case '1':
		return hotkey.Key1, true
	case '2':
		return hotkey.Key2, true
	case '3':
		return hotkey.Key3, true
	case '4':
		return hotkey.Key4, true
	case '5':
		return hotkey.Key5, true
	case '6':
		return hotkey.Key6, true
	case '7':
		return hotkey.Key7, true
	case '8':
		return hotkey.Key8, true
	case '9':
		return hotkey.Key9, true
	default:
		return 0, false
	}
}

func nameToKey(name string) (hotkey.Key, bool) {
	switch strings.ToUpper(name) {
	case "SPACE":
		return hotkey.KeySpace, true
	case "RETURN", "ENTER":
		return hotkey.KeyReturn, true
	case "ESCAPE", "ESC":
		return hotkey.KeyEscape, true
	case "TAB":
		return hotkey.KeyTab, true
	case "DELETE", "BACKSPACE":
		return hotkey.KeyDelete, true
	case "F1":
		return hotkey.KeyF1, true
	case "F2":
		return hotkey.KeyF2, true
	case "F3":
		return hotkey.KeyF3, true
	case "F4":
		return hotkey.KeyF4, true
	case "F5":
		return hotkey.KeyF5, true
	case "F6":
		return hotkey.KeyF6, true
	case "F7":
		return hotkey.KeyF7, true
	case "F8":
		return hotkey.KeyF8, true
	case "F9":
		return hotkey.KeyF9, true
	case "F10":
		return hotkey.KeyF10, true
	case "F11":
		return hotkey.KeyF11, true
	case "F12":
		return hotkey.KeyF12, true
	default:
		return 0, false
	}
}
