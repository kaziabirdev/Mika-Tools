import { RefTool, type RefEntry } from '../../components/reftool';

const ENTRIES: RefEntry[] = [
 {
  "title": "button",
  "desc": "Clickable control that triggers an action. Prefer native <button>.",
  "group": "Interactive",
  "keywords": "aria role accessibility"
 },
 {
  "title": "link",
  "desc": "Navigates to another page or location. Prefer native <a href>.",
  "group": "Interactive",
  "keywords": "aria role accessibility"
 },
 {
  "title": "checkbox",
  "desc": "Two/three-state checkable input; aria-checked shows state.",
  "group": "Interactive",
  "keywords": "aria role accessibility"
 },
 {
  "title": "radio",
  "desc": "One of a group of mutually exclusive options.",
  "group": "Interactive",
  "keywords": "aria role accessibility"
 },
 {
  "title": "switch",
  "desc": "On/off toggle; aria-checked true/false.",
  "group": "Interactive",
  "keywords": "aria role accessibility"
 },
 {
  "title": "slider",
  "desc": "Selects a value from a range; needs aria-valuenow/min/max.",
  "group": "Interactive",
  "keywords": "aria role accessibility"
 },
 {
  "title": "textbox",
  "desc": "Text input; use aria-multiline for textarea-like.",
  "group": "Interactive",
  "keywords": "aria role accessibility"
 },
 {
  "title": "combobox",
  "desc": "Input combined with a popup listbox (autocomplete).",
  "group": "Interactive",
  "keywords": "aria role accessibility"
 },
 {
  "title": "listbox",
  "desc": "List of selectable options; children use role=option.",
  "group": "Interactive",
  "keywords": "aria role accessibility"
 },
 {
  "title": "option",
  "desc": "Selectable item inside a listbox.",
  "group": "Interactive",
  "keywords": "aria role accessibility"
 },
 {
  "title": "menu",
  "desc": "List of actions; children use role=menuitem.",
  "group": "Interactive",
  "keywords": "aria role accessibility"
 },
 {
  "title": "menuitem",
  "desc": "Action inside a menu.",
  "group": "Interactive",
  "keywords": "aria role accessibility"
 },
 {
  "title": "tab",
  "desc": "Tab in a tablist; aria-selected marks the active one.",
  "group": "Interactive",
  "keywords": "aria role accessibility"
 },
 {
  "title": "tablist",
  "desc": "Container for tabs.",
  "group": "Interactive",
  "keywords": "aria role accessibility"
 },
 {
  "title": "tabpanel",
  "desc": "Content panel controlled by a tab.",
  "group": "Interactive",
  "keywords": "aria role accessibility"
 },
 {
  "title": "dialog",
  "desc": "Modal or non-modal dialog; aria-modal for modal.",
  "group": "Window",
  "keywords": "aria role accessibility"
 },
 {
  "title": "alertdialog",
  "desc": "Dialog interrupting for an important message/confirmation.",
  "group": "Window",
  "keywords": "aria role accessibility"
 },
 {
  "title": "alert",
  "desc": "Important message announced immediately (assertive).",
  "group": "Live region",
  "keywords": "aria role accessibility"
 },
 {
  "title": "status",
  "desc": "Polite status updates announced when idle.",
  "group": "Live region",
  "keywords": "aria role accessibility"
 },
 {
  "title": "log",
  "desc": "Sequential log/chat updates.",
  "group": "Live region",
  "keywords": "aria role accessibility"
 },
 {
  "title": "progressbar",
  "desc": "Progress of a task; aria-valuenow as percentage.",
  "group": "Range",
  "keywords": "aria role accessibility"
 },
 {
  "title": "meter",
  "desc": "Value within a known range (disk usage, score).",
  "group": "Range",
  "keywords": "aria role accessibility"
 },
 {
  "title": "navigation",
  "desc": "Major navigation links. Native <nav>.",
  "group": "Landmark",
  "keywords": "aria role accessibility"
 },
 {
  "title": "main",
  "desc": "Main content of the page. Native <main>.",
  "group": "Landmark",
  "keywords": "aria role accessibility"
 },
 {
  "title": "banner",
  "desc": "Site header. Native top-level <header>.",
  "group": "Landmark",
  "keywords": "aria role accessibility"
 },
 {
  "title": "contentinfo",
  "desc": "Site footer. Native top-level <footer>.",
  "group": "Landmark",
  "keywords": "aria role accessibility"
 },
 {
  "title": "complementary",
  "desc": "Supporting content, e.g. sidebar. Native <aside>.",
  "group": "Landmark",
  "keywords": "aria role accessibility"
 },
 {
  "title": "search",
  "desc": "Search form/region.",
  "group": "Landmark",
  "keywords": "aria role accessibility"
 },
 {
  "title": "form",
  "desc": "Form with an accessible name (aria-label/labelledby).",
  "group": "Landmark",
  "keywords": "aria role accessibility"
 },
 {
  "title": "region",
  "desc": "Named section; needs an accessible name.",
  "group": "Landmark",
  "keywords": "aria role accessibility"
 },
 {
  "title": "heading",
  "desc": "Heading; aria-level 1-6. Prefer h1-h6.",
  "group": "Structure",
  "keywords": "aria role accessibility"
 },
 {
  "title": "list",
  "desc": "List container. Native <ul>/<ol>.",
  "group": "Structure",
  "keywords": "aria role accessibility"
 },
 {
  "title": "listitem",
  "desc": "Item in a list. Native <li>.",
  "group": "Structure",
  "keywords": "aria role accessibility"
 },
 {
  "title": "table",
  "desc": "Data table with rows/cells. Native <table>.",
  "group": "Structure",
  "keywords": "aria role accessibility"
 },
 {
  "title": "grid",
  "desc": "Interactive grid (spreadsheet-like).",
  "group": "Structure",
  "keywords": "aria role accessibility"
 },
 {
  "title": "row",
  "desc": "Row in a table/grid.",
  "group": "Structure",
  "keywords": "aria role accessibility"
 },
 {
  "title": "cell",
  "desc": "Cell in a table/grid.",
  "group": "Structure",
  "keywords": "aria role accessibility"
 },
 {
  "title": "columnheader",
  "desc": "Column header cell.",
  "group": "Structure",
  "keywords": "aria role accessibility"
 },
 {
  "title": "img",
  "desc": "Image; needs an accessible name. Prefer <img alt>.",
  "group": "Structure",
  "keywords": "aria role accessibility"
 },
 {
  "title": "figure",
  "desc": "Figure with optional caption.",
  "group": "Structure",
  "keywords": "aria role accessibility"
 },
 {
  "title": "separator",
  "desc": "Divider; focusable variant acts as a splitter.",
  "group": "Structure",
  "keywords": "aria role accessibility"
 },
 {
  "title": "tooltip",
  "desc": "Popup describing an element on hover/focus.",
  "group": "Window",
  "keywords": "aria role accessibility"
 },
 {
  "title": "tree",
  "desc": "Tree view of nested expandable items.",
  "group": "Interactive",
  "keywords": "aria role accessibility"
 },
 {
  "title": "treeitem",
  "desc": "Node in a tree; aria-expanded for branches.",
  "group": "Interactive",
  "keywords": "aria role accessibility"
 },
 {
  "title": "spinbutton",
  "desc": "Numeric input with steppers.",
  "group": "Interactive",
  "keywords": "aria role accessibility"
 },
 {
  "title": "searchbox",
  "desc": "Search text input.",
  "group": "Interactive",
  "keywords": "aria role accessibility"
 },
 {
  "title": "none / presentation",
  "desc": "Removes semantic meaning from an element.",
  "group": "Structure",
  "keywords": "aria role accessibility"
 }
];

export default function AriaRoleReference() {
  return <RefTool entries={ENTRIES} placeholder="Search roles — e.g. dialog, landmark, live…" />;
}
