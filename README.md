<div align="center">

<img src="assets/banner.svg" alt="TaskFlow: Premium local-first task manager" width="100%">

<br>

**A zero-build, local-first personal task manager with subtask checklists, drag-and-drop sorting, JSON portability, and a 5-palette theme engine.**

![HTML5](https://img.shields.io/badge/HTML5-Zero_Build-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-Glassmorphism-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6%2B_Vanilla-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![LocalStorage](https://img.shields.io/badge/Storage-LocalStorage-0F766E?style=for-the-badge)
![Themes](https://img.shields.io/badge/Themes-Dark%2FLight_%2B_5_Palettes-7C3AED?style=for-the-badge)

[**💡 Overview**](#-overview) &nbsp;•&nbsp; [**🔄 Workflow**](#-task-workflow) &nbsp;•&nbsp; [**✨ Features**](#-features) &nbsp;•&nbsp; [**🚀 Quick Start**](#-quick-start) &nbsp;•&nbsp; [**🧩 Architecture**](#-architecture)

</div>

---

## 💡 Overview

**TaskFlow** (`TaskFlow v2`) is a lightweight, offline-ready web application built solely with [`index.html`](index.html), [`styles.css`](styles.css), and [`app.js`](app.js). It requires no package installer, bundler, or backend server—tasks and theme preferences auto-save directly to browser `localStorage` (`taskflow.tasks.v2` and `taskflow.prefs.v1`).

> [!TIP]
> Keyboard power-user shortcuts are built in: press <kbd>N</kbd> to jump to a new task, <kbd>/</kbd> to focus live search, and <kbd>Esc</kbd> to blur inputs or clear active search and tag filters.

---

## 🔄 Task Workflow

```mermaid
flowchart LR
    A(["➕ Create Task (Title, Notes, Due, Tags)"]) --> B(["💾 Auto-Save to localStorage"]) --> C(["🏷️ Filter, Search and Sort"]) --> D(["✅ Edit Modal and Subtask Checklist"]) --> E(["↩️ 5.5s Toast Undo Snapshot"]) --> F(["📦 Export or Import JSON"])
    classDef blue fill:#2563eb,stroke:#93c5fd,color:#fff
    classDef violet fill:#7c3aed,stroke:#c4b5fd,color:#fff
    classDef teal fill:#0f766e,stroke:#5eead4,color:#fff
    classDef amber fill:#d97706,stroke:#fcd34d,color:#fff
    class A,B blue
    class C,D violet
    class E amber
    class F teal
```

---

## ✨ Features

<table>
<tr>
<td width="50%" valign="top">

#### 📝 Rich Task Capture & Overdue Badges
Supports titles (`120` chars max), notes (`800` chars max), **Low / Medium / High** priorities, due dates with automatic **Overdue** border highlighting, and up to 8 deduplicated tags per task.

</td>
<td width="50%" valign="top">

#### ✅ Edit Modal & Subtask Checklists
Clicking edit opens a native `<dialog>` modal (`#editDialog`) where you can update all fields and manage per-task checklist items, tracked as a `Checklist • done/total` badge on the card.

</td>
</tr>
<tr>
<td width="50%" valign="top">

#### 🔎 Smart Filters, Tag Chips & Sorting
Switch between **All / Active / Completed** tabs, filter by top tag chips (up to 16 tags with live counts), search across title/notes/tags, and sort by **Manual**, **Due date**, **Priority**, or **Created**.

</td>
<td width="50%" valign="top">

#### ↕️ Drag-and-Drop Manual Reorder
In **Manual** sort mode, task cards become draggable with drop-target outlines (`reorderByIds`), updating persistent display order across refreshes.

</td>
</tr>
<tr>
<td width="50%" valign="top">

#### ↩️ Snapshot Undo Toast & Animations
Completing, editing, deleting (with smooth exit animation), clearing completed tasks, reordering, or importing captures a full state snapshot in a 5.5-second **Undo** toast.

</td>
<td width="50%" valign="top">

#### 🎨 Theme Engine & JSON Backup
Toggle **Dark / Light** mode and 5 CSS variable accent palettes (**Aurora**, **Royal**, **Ember**, **Forest**, **Mono**), plus **Export JSON** (`taskflow-export-YYYY-MM-DD.json`), **Import JSON**, and **Wipe all**.

</td>
</tr>
</table>

### ⌨️ Keyboard Shortcuts

| Keys | Action |
| --- | --- |
| <kbd>N</kbd> | Focus the new task title field |
| <kbd>/</kbd> | Focus the task search input |
| <kbd>Esc</kbd> | Blur the active input or clear search and tag filters |

---

## 🚀 Quick Start

### Option 1: Open Directly (Zero Setup)

```bash
git clone https://github.com/mxcro-exe/todo-list-basic-.git
cd todo-list-basic-
```

Open [`index.html`](index.html) directly in any modern browser (`start index.html` on Windows or `open index.html` on macOS).

### Option 2: Serve Over Local HTTP

```bash
python -m http.server 8080
```

Then visit `http://localhost:8080`.

---

## 🧩 Architecture

```mermaid
flowchart LR
    DOM["🖼️ index.html (Form, Task List, Edit and Settings Dialogs)"] <--> JS["⚙️ app.js (State, Filters, Undo Stack, Drag and Drop)"]
    CSS["🎨 styles.css (Dark/Light Mode and 5 Accent Palettes)"] --> DOM
    JS <--> LS[("🗄️ localStorage (taskflow.tasks.v2 and prefs.v1)")]
    JS <--> IO["📦 JSON Export and Import"]
    classDef ui fill:#2563eb,stroke:#93c5fd,color:#fff
    classDef core fill:#7c3aed,stroke:#c4b5fd,color:#fff
    classDef data fill:#0f766e,stroke:#5eead4,color:#fff
    classDef io fill:#d97706,stroke:#fcd34d,color:#fff
    class DOM,CSS ui
    class JS core
    class LS data
    class IO io
```

<details>
<summary><b>📁 Project Structure</b></summary>

<br>

```text
todo-list-basic-/
├── assets/
│   └── banner.svg     # Repository SVG header banner
├── index.html         # Semantic layout, task form, list, edit & settings <dialog> modals
├── styles.css         # Glassmorphic CSS design tokens, Dark/Light modes & 5 palettes
├── app.js             # LocalStorage persistence, filtering, drag-drop, checklist & undo toast
└── README.md          # Repository documentation
```

</details>
