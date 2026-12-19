import { RefTool, type RefEntry } from '../../components/reftool';

const ENTRIES: RefEntry[] = [
 {
  "title": "Copy / Paste / Cut",
  "code": "Ctrl+C / Ctrl+V / Ctrl+X",
  "desc": "Windows shortcut",
  "group": "Windows",
  "keywords": "shortcut hotkey"
 },
 {
  "title": "Copy / Paste / Cut",
  "code": "Cmd+C / Cmd+V / Cmd+X",
  "desc": "macOS shortcut",
  "group": "macOS",
  "keywords": "shortcut hotkey"
 },
 {
  "title": "Undo / Redo",
  "code": "Ctrl+Z / Ctrl+Y",
  "desc": "Windows shortcut",
  "group": "Windows",
  "keywords": "shortcut hotkey"
 },
 {
  "title": "Undo / Redo",
  "code": "Cmd+Z / Cmd+Shift+Z",
  "desc": "macOS shortcut",
  "group": "macOS",
  "keywords": "shortcut hotkey"
 },
 {
  "title": "Select all",
  "code": "Ctrl+A",
  "desc": "Windows shortcut",
  "group": "Windows",
  "keywords": "shortcut hotkey"
 },
 {
  "title": "Select all",
  "code": "Cmd+A",
  "desc": "macOS shortcut",
  "group": "macOS",
  "keywords": "shortcut hotkey"
 },
 {
  "title": "Find",
  "code": "Ctrl+F",
  "desc": "Windows shortcut",
  "group": "Windows",
  "keywords": "shortcut hotkey"
 },
 {
  "title": "Find",
  "code": "Cmd+F",
  "desc": "macOS shortcut",
  "group": "macOS",
  "keywords": "shortcut hotkey"
 },
 {
  "title": "Switch app",
  "code": "Alt+Tab",
  "desc": "Windows shortcut",
  "group": "Windows",
  "keywords": "shortcut hotkey"
 },
 {
  "title": "Switch app",
  "code": "Cmd+Tab",
  "desc": "macOS shortcut",
  "group": "macOS",
  "keywords": "shortcut hotkey"
 },
 {
  "title": "Task manager",
  "code": "Ctrl+Shift+Esc",
  "desc": "Windows shortcut",
  "group": "Windows",
  "keywords": "shortcut hotkey"
 },
 {
  "title": "Force quit",
  "code": "Cmd+Option+Esc",
  "desc": "macOS shortcut",
  "group": "macOS",
  "keywords": "shortcut hotkey"
 },
 {
  "title": "Screenshot region",
  "code": "Win+Shift+S",
  "desc": "Windows shortcut",
  "group": "Windows",
  "keywords": "shortcut hotkey"
 },
 {
  "title": "Screenshot region",
  "code": "Cmd+Shift+4",
  "desc": "macOS shortcut",
  "group": "macOS",
  "keywords": "shortcut hotkey"
 },
 {
  "title": "Lock screen",
  "code": "Win+L",
  "desc": "Windows shortcut",
  "group": "Windows",
  "keywords": "shortcut hotkey"
 },
 {
  "title": "Lock screen",
  "code": "Cmd+Ctrl+Q",
  "desc": "macOS shortcut",
  "group": "macOS",
  "keywords": "shortcut hotkey"
 },
 {
  "title": "File explorer / Finder",
  "code": "Win+E",
  "desc": "Windows shortcut",
  "group": "Windows",
  "keywords": "shortcut hotkey"
 },
 {
  "title": "Finder window",
  "code": "Cmd+N (in Finder)",
  "desc": "macOS shortcut",
  "group": "macOS",
  "keywords": "shortcut hotkey"
 },
 {
  "title": "Virtual desktop",
  "code": "Win+Ctrl+D / Win+Ctrl+\u2190\u2192",
  "desc": "Windows shortcut",
  "group": "Windows",
  "keywords": "shortcut hotkey"
 },
 {
  "title": "Mission Control",
  "code": "Ctrl+\u2191",
  "desc": "macOS shortcut",
  "group": "macOS",
  "keywords": "shortcut hotkey"
 },
 {
  "title": "Emoji picker",
  "code": "Win+.",
  "desc": "Windows shortcut",
  "group": "Windows",
  "keywords": "shortcut hotkey"
 },
 {
  "title": "Emoji picker",
  "code": "Cmd+Ctrl+Space",
  "desc": "macOS shortcut",
  "group": "macOS",
  "keywords": "shortcut hotkey"
 },
 {
  "title": "Command palette",
  "code": "Ctrl+Shift+P",
  "desc": "VS Code shortcut",
  "group": "VS Code",
  "keywords": "shortcut hotkey"
 },
 {
  "title": "Quick open file",
  "code": "Ctrl+P",
  "desc": "VS Code shortcut",
  "group": "VS Code",
  "keywords": "shortcut hotkey"
 },
 {
  "title": "Find in files",
  "code": "Ctrl+Shift+F",
  "desc": "VS Code shortcut",
  "group": "VS Code",
  "keywords": "shortcut hotkey"
 },
 {
  "title": "Go to definition",
  "code": "F12",
  "desc": "VS Code shortcut",
  "group": "VS Code",
  "keywords": "shortcut hotkey"
 },
 {
  "title": "Rename symbol",
  "code": "F2",
  "desc": "VS Code shortcut",
  "group": "VS Code",
  "keywords": "shortcut hotkey"
 },
 {
  "title": "Toggle terminal",
  "code": "Ctrl+`",
  "desc": "VS Code shortcut",
  "group": "VS Code",
  "keywords": "shortcut hotkey"
 },
 {
  "title": "Toggle sidebar",
  "code": "Ctrl+B",
  "desc": "VS Code shortcut",
  "group": "VS Code",
  "keywords": "shortcut hotkey"
 },
 {
  "title": "Comment line",
  "code": "Ctrl+/",
  "desc": "VS Code shortcut",
  "group": "VS Code",
  "keywords": "shortcut hotkey"
 },
 {
  "title": "Format document",
  "code": "Shift+Alt+F",
  "desc": "VS Code shortcut",
  "group": "VS Code",
  "keywords": "shortcut hotkey"
 },
 {
  "title": "Multi-cursor",
  "code": "Alt+Click / Ctrl+Alt+\u2193",
  "desc": "VS Code shortcut",
  "group": "VS Code",
  "keywords": "shortcut hotkey"
 },
 {
  "title": "Duplicate line",
  "code": "Shift+Alt+\u2193",
  "desc": "VS Code shortcut",
  "group": "VS Code",
  "keywords": "shortcut hotkey"
 },
 {
  "title": "Move line",
  "code": "Alt+\u2191 / Alt+\u2193",
  "desc": "VS Code shortcut",
  "group": "VS Code",
  "keywords": "shortcut hotkey"
 },
 {
  "title": "New tab",
  "code": "Ctrl+T",
  "desc": "Browser shortcut",
  "group": "Browser",
  "keywords": "shortcut hotkey"
 },
 {
  "title": "Close tab",
  "code": "Ctrl+W",
  "desc": "Browser shortcut",
  "group": "Browser",
  "keywords": "shortcut hotkey"
 },
 {
  "title": "Reopen closed tab",
  "code": "Ctrl+Shift+T",
  "desc": "Browser shortcut",
  "group": "Browser",
  "keywords": "shortcut hotkey"
 },
 {
  "title": "Address bar",
  "code": "Ctrl+L",
  "desc": "Browser shortcut",
  "group": "Browser",
  "keywords": "shortcut hotkey"
 },
 {
  "title": "Hard refresh",
  "code": "Ctrl+Shift+R",
  "desc": "Browser shortcut",
  "group": "Browser",
  "keywords": "shortcut hotkey"
 },
 {
  "title": "DevTools",
  "code": "Ctrl+Shift+I / F12",
  "desc": "Browser shortcut",
  "group": "Browser",
  "keywords": "shortcut hotkey"
 }
];

export default function KeyboardShortcuts() {
  return <RefTool entries={ENTRIES} placeholder="Search shortcuts — e.g. screenshot, VS Code, undo…" />;
}
