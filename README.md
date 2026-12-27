<img src="assets/banner.svg" alt="TaskFlow: Warm-paper Bauhaus minimalist banner and 5 CSS palettes" width="100%">

<br>

> **TaskFlow v2** is an offline, zero-build personal task manager written in plain [`index.html`](index.html), [`styles.css`](styles.css), and [`app.js`](app.js) with automatic browser `localStorage` persistence.

---

## Core Capabilities

| `Checklist` | `Drag & Drop` | `5.5s Undo Toast` | `JSON Export/Import` | `5 Themes` |
| :---: | :---: | :---: | :---: | :---: |
| Per-task subtasks in `<dialog id="editDialog">` tracked as `done/total` | Native HTML5 drag reordering (`reorderByIds`) in **Manual** sort | Full `undoStack` snapshot restoration across edits, deletes & imports | Portable `taskflow-export-YYYY-MM-DD.json` backup & restore + `Wipe all` | **Dark / Light** modes paired with 5 CSS token palettes (`Aurora`, `Royal`, `Ember`, `Forest`, `Mono`) |

---

## Zero-Backend Data Flow

```mermaid
flowchart LR
    DOM["Browser DOM (index.html + styles.css)"] <--> ENGINE["Vanilla JS Engine (app.js)"]
    ENGINE <--> STORE[("localStorage (taskflow.tasks.v2 & taskflow.prefs.v1)")]
    ENGINE <--> BACKUP["JSON Backup (Export / Import)"]

    style DOM fill:#FAF8F5,stroke:#111827,stroke-width:2px,color:#111827
    style ENGINE fill:#111827,stroke:#111827,stroke-width:2px,color:#FAF8F5
    style STORE fill:#5EEAD4,stroke:#111827,stroke-width:2px,color:#111827
    style BACKUP fill:#FB923C,stroke:#111827,stroke-width:2px,color:#111827
```

---

## Palette Tokens & Keyboard Controls

<table>
  <tr>
    <td width="58%" valign="top">

**CSS Accent Palettes (`styles.css`)**

| Palette | `--a1` | `--a2` |
| :--- | :--- | :--- |
| `aurora` | `#5eead4` | `#60a5fa` |
| `royal` | `#60a5fa` | `#a78bfa` |
| `ember` | `#fb7185` | `#fb923c` |
| `forest` | `#34d399` | `#2dd4bf` |
| `mono` | `#cbd5e1` | `#94a3b8` |

</td>
    <td width="42%" valign="top">

**Shortcuts & Limits (`app.js`)**

| Key / Rule | Behavior |
| :--- | :--- |
| <kbd>N</kbd> | Focus new task title (`120` chars) |
| <kbd>/</kbd> | Focus live search (`title`, `notes`, `tags`) |
| <kbd>Esc</kbd> | Blur input or clear search & tag filter |
| Tags & Sort | Up to `8` tags/task · `Manual` / `Due` / `Priority` / `Created` |

</td>
  </tr>
</table>

---

## Instant Launch

Open [`index.html`](index.html) directly in any browser — no `npm install`, no bundler, no server required:

```bash
start index.html   # Windows  (or: open index.html on macOS)
```
