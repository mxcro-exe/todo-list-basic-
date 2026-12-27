<img src="assets/banner.svg" alt="TaskFlow: Warm-paper Bauhaus minimalist banner and 5 CSS palettes" width="100%">

<br><br>

[![Zero Build](https://img.shields.io/badge/Zero_Build-HTML5_%2B_CSS3_%2B_JS-111827?style=for-the-badge&logo=javascript&logoColor=F7DF1E)](app.js)
[![Storage](https://img.shields.io/badge/Persistence-LocalStorage_v2-0F766E?style=for-the-badge)](app.js)
[![Themes](https://img.shields.io/badge/Themes-5_Palettes_%2B_Dark%2FLight-7C3AED?style=for-the-badge)](styles.css)
[![Drag & Drop](https://img.shields.io/badge/Interactions-HTML5_DnD_%2B_5.5s_Undo-EA580C?style=for-the-badge)](#)

> **✨ TaskFlow v2** — An offline-first, zero-dependency personal task workspace crafted in plain [`index.html`](index.html), [`styles.css`](styles.css), and [`app.js`](app.js) with native `<dialog>` checklists, HTML5 drag-and-drop sorting, 5.5-second undo snapshots, and 5 switchable CSS token palettes.

---

## 🎯 Core Capabilities

| ✅ Subtask Checklists | 🔀 Drag & Drop | ↩️ 5.5s Undo Toast | 💾 JSON Backup | 🎨 5 Theme Palettes |
| :---: | :---: | :---: | :---: | :---: |
| Nested subtasks per task inside `<dialog id="editDialog">` tracked as `done/total` | Native HTML5 drag reordering (`reorderByIds`) in **Manual** sort mode | Full `undoStack` state snapshots across edits, deletes & imports | Portable `taskflow-export-YYYY-MM-DD.json` export/import + `Wipe all` | **Dark / Light** modes paired with `Aurora`, `Royal`, `Ember`, `Forest`, & `Mono` tokens |

---

## 🔄 Zero-Backend Data Architecture

```mermaid
flowchart LR
    DOM["🖥️ Browser DOM<br/>index.html + dialog + CSS Variables"] <--> ENGINE["⚙️ Vanilla JS Engine (app.js)<br/>undoStack · reorderByIds · Filter/Sort"]
    ENGINE <--> STORE[("🗄️ Browser localStorage<br/>taskflow.tasks.v2 & taskflow.prefs.v1")]
    ENGINE <--> BACKUP["📦 Portable JSON Backup<br/>taskflow-export-YYYY-MM-DD.json"]

    style DOM fill:#FAF8F5,stroke:#111827,stroke-width:2px,color:#111827
    style ENGINE fill:#111827,stroke:#111827,stroke-width:2px,color:#FAF8F5
    style STORE fill:#5EEAD4,stroke:#111827,stroke-width:2px,color:#111827
    style BACKUP fill:#FB923C,stroke:#111827,stroke-width:2px,color:#111827
```

---

## 🎨 Palette Tokens, Tools & Keyboard Controls

<table>
  <tr>
    <td width="52%" valign="top">

**🎨 5 CSS Accent Palettes (`styles.css`)**

| Palette | Primary `--a1` | Secondary `--a2` | Vibe |
| :--- | :--- | :--- | :--- |
| **`aurora`** | `#5eead4` | `#60a5fa` | Cool mint & sky |
| **`royal`** | `#60a5fa` | `#a78bfa` | Electric indigo |
| **`ember`** | `#fb7185` | `#fb923c` | Coral & warm sunset |
| **`forest`** | `#34d399` | `#2dd4bf` | Deep emerald teal |
| **`mono`** | `#cbd5e1` | `#94a3b8` | Crisp neutral slate |

</td>
    <td width="48%" valign="top">

**⌨️ Keyboard Shortcuts & Engine Rules (`app.js`)**

| Shortcut / Spec | Behavior |
| :--- | :--- |
| <kbd>N</kbd> | Focus quick task title input (max `120` chars) |
| <kbd>/</kbd> | Focus live search across `title`, `notes`, & `tags` |
| <kbd>Esc</kbd> | Blur active input or clear active search/tag filter |
| **Tags & Sorting** | Up to `8` tags/task · `Manual`, `Due`, `Priority`, `Created` |
| **Storage Keys** | `taskflow.tasks.v2` (tasks) & `taskflow.prefs.v1` (theme) |

</td>
  </tr>
</table>

---

## 🚀 Instant Launch (Zero Setup)

No `npm install`, no bundler, and no backend server required — open [`index.html`](index.html) directly in any desktop or mobile browser:

```bash
git clone https://github.com/mxcro-exe/todo-list-basic-.git
cd todo-list-basic-
start index.html   # Windows  |  open index.html (macOS)  |  xdg-open index.html (Linux)
```

<details>
<summary><b>📁 Minimal 4-File Codebase</b></summary>

```text
todo-list-basic-/
├── assets/banner.svg   # 🎨 Warm-paper Bauhaus 5-palette header artwork
├── index.html          # 🧱 Semantic layout + native <dialog id="editDialog">
├── styles.css          # 🎨 Light/Dark variables + 5 CSS theme palettes
├── app.js              # ⚙️ LocalStorage engine, undoStack, DnD reorder & JSON export
└── README.md
```

</details>
