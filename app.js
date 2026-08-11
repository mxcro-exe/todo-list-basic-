/* TaskFlow v2 — Premium */

const KEYS = {
  tasks: "taskflow.tasks.v2",
  prefs: "taskflow.prefs.v1",
};

const els = {
  form: document.getElementById("taskForm"),
  title: document.getElementById("title"),
  notes: document.getElementById("notes"),
  priority: document.getElementById("priority"),
  due: document.getElementById("due"),
  tags: document.getElementById("tags"),

  list: document.getElementById("list"),
  empty: document.getElementById("emptyState"),
  tagBar: document.getElementById("tagBar"),

  activeCount: document.getElementById("activeCount"),
  completedCount: document.getElementById("completedCount"),

  clearCompleted: document.getElementById("clearCompleted"),

  filterButtons: Array.from(document.querySelectorAll(".seg-btn")),
  search: document.getElementById("search"),
  sortMode: document.getElementById("sortMode"),

  editDialog: document.getElementById("editDialog"),
  editForm: document.getElementById("editForm"),
  editTitle: document.getElementById("editTitle"),
  editNotes: document.getElementById("editNotes"),
  editPriority: document.getElementById("editPriority"),
  editDue: document.getElementById("editDue"),
  editTags: document.getElementById("editTags"),
  subtaskList: document.getElementById("subtaskList"),
  newSubtask: document.getElementById("newSubtask"),
  addSubtask: document.getElementById("addSubtask"),

  settingsDialog: document.getElementById("settingsDialog"),
  openSettings: document.getElementById("openSettings"),
  themeMode: document.getElementById("themeMode"),
  accentTheme: document.getElementById("accentTheme"),
  exportBtn: document.getElementById("exportBtn"),
  importFile: document.getElementById("importFile"),
  wipeAll: document.getElementById("wipeAll"),

  toast: document.getElementById("toast"),
  toastText: document.getElementById("toastText"),
  undoBtn: document.getElementById("undoBtn"),
  dismissToast: document.getElementById("dismissToast"),
};

let state = {
  tasks: loadTasks(),
  filter: "all",
  search: "",
  tag: null,
  sort: "manual", // manual | due | priority | created
  editingId: null,
};

let prefs = loadPrefs();

let undoStack = null;
let toastTimer = null;

applyPrefs();
normalizeOrders();
render();

/* ------------------ Utilities ------------------ */

function uid() {
  return Math.random().toString(16).slice(2) + Date.now().toString(16);
}

function loadTasks() {
  try {
    const raw = localStorage.getItem(KEYS.tasks);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(KEYS.tasks, JSON.stringify(state.tasks));
}

function loadPrefs() {
  try {
    const raw = localStorage.getItem(KEYS.prefs);
    return raw ? JSON.parse(raw) : { mode: "dark", accent: "aurora" };
  } catch {
    return { mode: "dark", accent: "aurora" };
  }
}

function savePrefs() {
  localStorage.setItem(KEYS.prefs, JSON.stringify(prefs));
}

function applyPrefs() {
  document.documentElement.dataset.mode = prefs.mode || "dark";
  document.documentElement.dataset.accent = prefs.accent || "aurora";
  els.themeMode.value = prefs.mode || "dark";
  els.accentTheme.value = prefs.accent || "aurora";
}

function parseTags(str) {
  if (!str) return [];
  const parts = str.split(",").map(s => s.trim()).filter(Boolean);
  // unique (case-insensitive), preserve first casing
  const seen = new Set();
  const out = [];
  for (const p of parts) {
    const key = p.toLowerCase();
    if (!seen.has(key)) { seen.add(key); out.push(p); }
  }
  return out.slice(0, 8);
}

function tagsToString(tags) {
  return (tags || []).join(", ");
}

function fmtDue(isoDate) {
  if (!isoDate) return "";
  const d = new Date(isoDate + "T00:00:00");
  return d.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "2-digit" });
}

function isOverdue(task) {
  if (!task.due || task.completed) return false;
  const today = new Date();
  const due = new Date(task.due + "T00:00:00");
  const t = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  return due < t;
}

function priorityRank(p) {
  return p === "high" ? 0 : p === "medium" ? 1 : 2;
}

/* Ensure every task has an 'order' for manual sort */
function normalizeOrders() {
  let max = -1;
  for (const t of state.tasks) max = Math.max(max, Number.isFinite(t.order) ? t.order : -1);
  for (const t of state.tasks) {
    if (!Number.isFinite(t.order)) t.order = ++max;
    if (!Array.isArray(t.tags)) t.tags = [];
    if (!Array.isArray(t.checklist)) t.checklist = [];
  }
  saveTasks();
}

/* ------------------ Derived views ------------------ */

function allTags() {
  const map = new Map(); // lower -> display + count
  for (const t of state.tasks) {
    for (const tag of (t.tags || [])) {
      const k = tag.toLowerCase();
      if (!map.has(k)) map.set(k, { label: tag, count: 0 });
      map.get(k).count++;
    }
  }
  return Array.from(map.values())
    .sort((a,b) => b.count - a.count || a.label.localeCompare(b.label));
}

function filteredTasks() {
  const q = state.search.trim().toLowerCase();

  let tasks = state.tasks.filter(t => {
    if (state.filter === "active") return !t.completed;
    if (state.filter === "completed") return t.completed;
    return true;
  });

  if (state.tag) {
    const tagLower = state.tag.toLowerCase();
    tasks = tasks.filter(t => (t.tags || []).some(x => x.toLowerCase() === tagLower));
  }

  if (q) {
    tasks = tasks.filter(t => {
      const hay = (t.title + " " + (t.notes || "") + " " + (t.tags || []).join(" ")).toLowerCase();
      return hay.includes(q);
    });
  }

  // sorting
  if (state.sort === "manual") {
    tasks = tasks.slice().sort((a,b) => a.order - b.order);
  } else if (state.sort === "created") {
    tasks = tasks.slice().sort((a,b) => b.createdAt - a.createdAt);
  } else if (state.sort === "priority") {
    tasks = tasks.slice().sort((a,b) =>
      (a.completed !== b.completed) ? (a.completed ? 1 : -1)
      : priorityRank(a.priority) - priorityRank(b.priority) || (a.order - b.order)
    );
  } else if (state.sort === "due") {
    tasks = tasks.slice().sort((a,b) => {
      const ad = a.due ? new Date(a.due) : null;
      const bd = b.due ? new Date(b.due) : null;
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      if (ad && bd) return ad - bd || (a.order - b.order);
      if (ad && !bd) return -1;
      if (!ad && bd) return 1;
      return a.order - b.order;
    });
  }

  return tasks;
}

/* ------------------ Rendering ------------------ */

function render() {
  // stats
  const active = state.tasks.filter(t => !t.completed).length;
  const completed = state.tasks.filter(t => t.completed).length;
  els.activeCount.textContent = active;
  els.completedCount.textContent = completed;

  // tag bar
  renderTagBar();

  // list
  const items = filteredTasks();
  els.list.innerHTML = "";
  els.empty.classList.toggle("hidden", items.length !== 0);

  for (const task of items) {
    els.list.appendChild(renderItem(task));
  }
}

function renderTagBar() {
  const tags = allTags();
  els.tagBar.innerHTML = "";

  if (tags.length === 0) return;

  const allChip = document.createElement("button");
  allChip.type = "button";
  allChip.className = "chip" + (!state.tag ? " active" : "");
  allChip.textContent = "All tags";
  allChip.addEventListener("click", () => { state.tag = null; render(); });
  els.tagBar.appendChild(allChip);

  for (const t of tags.slice(0, 16)) {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "chip" + (state.tag && state.tag.toLowerCase() === t.label.toLowerCase() ? " active" : "");
    chip.textContent = `${t.label} (${t.count})`;
    chip.addEventListener("click", () => { state.tag = t.label; render(); });
    els.tagBar.appendChild(chip);
  }
}

function checklistProgress(task) {
  const list = task.checklist || [];
  if (!list.length) return null;
  const done = list.filter(x => x.done).length;
  return { done, total: list.length };
}

function renderItem(task) {
  const li = document.createElement("li");
  li.className = "item" + (task.completed ? " completed" : "");
  li.dataset.id = task.id;
  li.draggable = (state.sort === "manual"); // only manual reorder
  if (state.sort !== "manual") li.title = "Switch sort to Manual to drag reorder";

  // Drag & drop (manual only)
  li.addEventListener("dragstart", (e) => {
    if (state.sort !== "manual") return e.preventDefault();
    li.classList.add("dragging");
    e.dataTransfer.setData("text/plain", task.id);
    e.dataTransfer.effectAllowed = "move";
  });
  li.addEventListener("dragend", () => {
    li.classList.remove("dragging");
    document.querySelectorAll(".drop-target").forEach(x => x.classList.remove("drop-target"));
  });
  li.addEventListener("dragover", (e) => {
    if (state.sort !== "manual") return;
    e.preventDefault();
    li.classList.add("drop-target");
  });
  li.addEventListener("dragleave", () => li.classList.remove("drop-target"));
  li.addEventListener("drop", (e) => {
    if (state.sort !== "manual") return;
    e.preventDefault();
    li.classList.remove("drop-target");
    const fromId = e.dataTransfer.getData("text/plain");
    const toId = task.id;
    if (!fromId || fromId === toId) return;
    reorderByIds(fromId, toId);
  });

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.className = "chk";
  checkbox.checked = task.completed;
  checkbox.addEventListener("change", () => toggleComplete(task.id));

  const main = document.createElement("div");

  const titleLine = document.createElement("div");
  titleLine.className = "titleline";

  const title = document.createElement("p");
  title.className = "task-title";
  title.textContent = task.title;

  const prBadge = document.createElement("span");
  prBadge.className = `badge ${task.priority}`;
  prBadge.textContent = task.priority[0].toUpperCase() + task.priority.slice(1);

  titleLine.appendChild(title);
  titleLine.appendChild(prBadge);

  const meta = document.createElement("div");
  meta.className = "meta";

  if (task.due) {
    const due = document.createElement("span");
    due.className = "badge";
    const overdue = isOverdue(task);
    due.style.borderColor = overdue
      ? "color-mix(in srgb, #fb7185 55%, transparent)"
      : "";
    due.textContent = overdue ? `Overdue • ${fmtDue(task.due)}` : `Due • ${fmtDue(task.due)}`;
    meta.appendChild(due);
  }

  const prog = checklistProgress(task);
  if (prog) {
    const c = document.createElement("span");
    c.className = "badge";
    c.textContent = `Checklist • ${prog.done}/${prog.total}`;
    meta.appendChild(c);
  }

  for (const tag of (task.tags || []).slice(0, 4)) {
    const t = document.createElement("span");
    t.className = "badge tag";
    t.textContent = `#${tag}`;
    meta.appendChild(t);
  }

  if (task.notes) {
    const notes = document.createElement("span");
    notes.className = "badge";
    notes.textContent = "Notes";
    meta.appendChild(notes);
  }

  main.appendChild(titleLine);
  if (meta.childNodes.length) main.appendChild(meta);

  const actions = document.createElement("div");
  actions.className = "item-actions";

  const handle = document.createElement("div");
  handle.className = "drag-handle";
  handle.title = (state.sort === "manual") ? "Drag to reorder" : "Manual sort required";
  handle.textContent = "⋮⋮";

  const editBtn = document.createElement("button");
  editBtn.className = "icon-btn";
  editBtn.type = "button";
  editBtn.title = "Edit";
  editBtn.textContent = "✎";
  editBtn.addEventListener("click", () => openEdit(task.id));

  const delBtn = document.createElement("button");
  delBtn.className = "icon-btn";
  delBtn.type = "button";
  delBtn.title = "Delete";
  delBtn.textContent = "🗑";
  delBtn.addEventListener("click", () => removeTaskAnimated(task.id, li));

  actions.appendChild(handle);
  actions.appendChild(editBtn);
  actions.appendChild(delBtn);

  li.appendChild(checkbox);
  li.appendChild(main);
  li.appendChild(actions);

  return li;
}

/* ------------------ Core actions ------------------ */

function addTask({ title, notes, priority, due, tags }) {
  const maxOrder = state.tasks.reduce((m,t) => Math.max(m, Number.isFinite(t.order) ? t.order : -1), -1);

  const t = {
    id: uid(),
    title: title.trim(),
    notes: (notes || "").trim(),
    priority,
    due: due || "",
    tags: parseTags(tags || ""),
    checklist: [],
    completed: false,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    order: maxOrder + 1,
  };

  state.tasks.push(t);
  saveTasks();
  render();
}

function toggleComplete(id) {
  const t = state.tasks.find(x => x.id === id);
  if (!t) return;
  snapshotUndo("Task updated", () => {});
  t.completed = !t.completed;
  t.updatedAt = Date.now();
  saveTasks();
  render();
}

function removeTaskAnimated(id, liEl) {
  const idx = state.tasks.findIndex(x => x.id === id);
  if (idx < 0) return;

  const removed = state.tasks[idx];
  snapshotUndo("Task deleted", () => {
    state.tasks.splice(idx, 0, removed);
    saveTasks();
    render();
  });

  // smooth exit animation
  liEl.animate(
    [
      { transform: "translateY(0)", opacity: 1 },
      { transform: "translateY(10px) scale(.99)", opacity: 0 }
    ],
    { duration: 180, easing: "cubic-bezier(.2,.9,.2,1)" }
  ).onfinish = () => {
    state.tasks = state.tasks.filter(x => x.id !== id);
    saveTasks();
    render();
  };
}

function clearCompleted() {
  const before = state.tasks.slice();
  const removed = state.tasks.filter(t => t.completed).length;
  if (!removed) return;

  snapshotUndo(`Cleared ${removed} completed`, () => {
    state.tasks = before;
    saveTasks();
    render();
  });

  state.tasks = state.tasks.filter(t => !t.completed);
  saveTasks();
  render();
}

function reorderByIds(fromId, toId) {
  // reorder within the current rendered list order (manual sort only)
  const view = filteredTasks(); // already manual-sorted if manual
  const fromIndex = view.findIndex(x => x.id === fromId);
  const toIndex = view.findIndex(x => x.id === toId);
  if (fromIndex < 0 || toIndex < 0) return;

  snapshotUndo("Reordered tasks", () => {});

  const moved = view.splice(fromIndex, 1)[0];
  view.splice(toIndex, 0, moved);

  // Reassign orders based on this view order, but keep others stable
  const idToOrder = new Map();
  let base = 0;
  for (const t of view) idToOrder.set(t.id, base++);

  // Apply a big offset to ensure view items come first in their order range
  // but keep the relative order of tasks not in view by appending after.
  const notInView = state.tasks.filter(t => !idToOrder.has(t.id)).sort((a,b) => a.order - b.order);
  let i = 0;
  for (const t of view) t.order = i++;
  for (const t of notInView) t.order = i++;

  saveTasks();
  render();
}

/* ------------------ Edit modal + checklist ------------------ */

function openEdit(id) {
  const t = state.tasks.find(x => x.id === id);
  if (!t) return;

  state.editingId = id;
  els.editTitle.value = t.title;
  els.editNotes.value = t.notes || "";
  els.editPriority.value = t.priority;
  els.editDue.value = t.due || "";
  els.editTags.value = tagsToString(t.tags || "");

  renderChecklist(t);
  els.newSubtask.value = "";

  els.editDialog.showModal();
}

function renderChecklist(task) {
  els.subtaskList.innerHTML = "";
  const list = task.checklist || [];

  if (!list.length) {
    const li = document.createElement("li");
    li.className = "subitem";
    li.innerHTML = `<div class="subleft"><span class="subtext" style="opacity:.7">No subtasks yet</span></div>`;
    els.subtaskList.appendChild(li);
    return;
  }

  for (const item of list) {
    const li = document.createElement("li");
    li.className = "subitem" + (item.done ? " done" : "");

    const left = document.createElement("div");
    left.className = "subleft";

    const chk = document.createElement("input");
    chk.type = "checkbox";
    chk.checked = !!item.done;
    chk.addEventListener("change", () => {
      item.done = chk.checked;
      saveTasks();
      renderChecklist(task);
      render();
    });

    const txt = document.createElement("div");
    txt.className = "subtext";
    txt.textContent = item.text;

    left.appendChild(chk);
    left.appendChild(txt);

    const del = document.createElement("button");
    del.type = "button";
    del.className = "icon-btn small";
    del.textContent = "🗑";
    del.title = "Remove subtask";
    del.addEventListener("click", () => {
      task.checklist = task.checklist.filter(x => x.id !== item.id);
      saveTasks();
      renderChecklist(task);
      render();
    });

    li.appendChild(left);
    li.appendChild(del);
    els.subtaskList.appendChild(li);
  }
}

function addChecklistItem() {
  const id = state.editingId;
  const t = state.tasks.find(x => x.id === id);
  if (!t) return;

  const text = els.newSubtask.value.trim();
  if (!text) return;

  if (!Array.isArray(t.checklist)) t.checklist = [];
  t.checklist.push({ id: uid(), text, done: false });
  t.updatedAt = Date.now();

  els.newSubtask.value = "";
  saveTasks();
  renderChecklist(t);
  render();
}

function saveEdit() {
  const id = state.editingId;
  const t = state.tasks.find(x => x.id === id);
  if (!t) return;

  snapshotUndo("Task edited", () => {});

  t.title = els.editTitle.value.trim();
  t.notes = (els.editNotes.value || "").trim();
  t.priority = els.editPriority.value;
  t.due = els.editDue.value || "";
  t.tags = parseTags(els.editTags.value || "");
  t.updatedAt = Date.now();

  saveTasks();
  render();
}

/* ------------------ Undo toast ------------------ */

function snapshotUndo(message, undoFn) {
  undoStack = {
    // store a full snapshot for robust undo
    tasks: JSON.parse(JSON.stringify(state.tasks)),
    filter: state.filter,
    search: state.search,
    tag: state.tag,
    sort: state.sort,
    message,
    undoFn,
  };
  showToast(message);
}

function showToast(message) {
  els.toastText.textContent = message;
  els.toast.classList.remove("hidden");

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => hideToast(), 5500);
}

function hideToast() {
  els.toast.classList.add("hidden");
  clearTimeout(toastTimer);
  toastTimer = null;
}

/* ------------------ Import / Export ------------------ */

function exportJSON() {
  const payload = {
    version: 2,
    exportedAt: new Date().toISOString(),
    tasks: state.tasks,
    prefs,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = `taskflow-export-${new Date().toISOString().slice(0,10)}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();

  URL.revokeObjectURL(url);
}

async function importJSON(file) {
  const text = await file.text();
  const data = JSON.parse(text);

  if (!data || !Array.isArray(data.tasks)) throw new Error("Invalid file.");

  snapshotUndo("Imported data", () => {});

  state.tasks = data.tasks;
  saveTasks();

  if (data.prefs) {
    prefs = data.prefs;
    savePrefs();
    applyPrefs();
  }

  normalizeOrders();
  render();
}

/* ------------------ Events ------------------ */

els.form.addEventListener("submit", (e) => {
  e.preventDefault();
  addTask({
    title: els.title.value,
    notes: els.notes.value,
    priority: els.priority.value,
    due: els.due.value,
    tags: els.tags.value,
  });
  els.form.reset();
  els.priority.value = "medium";
  els.title.focus();
});

els.clearCompleted.addEventListener("click", clearCompleted);

els.filterButtons.forEach(btn => {
  btn.addEventListener("click", () => {
    els.filterButtons.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    state.filter = btn.dataset.filter;
    render();
  });
});

els.search.addEventListener("input", () => {
  state.search = els.search.value;
  render();
});

els.sortMode.addEventListener("change", () => {
  state.sort = els.sortMode.value;
  render();
});

els.editForm.addEventListener("submit", (e) => {
  const v = (e.submitter && e.submitter.value) || "save";
  if (v === "save") {
    if (!els.editTitle.value.trim()) return;
    saveEdit();
  }
  state.editingId = null;
});

els.addSubtask.addEventListener("click", addChecklistItem);
els.newSubtask.addEventListener("keydown", (e) => {
  if (e.key === "Enter") { e.preventDefault(); addChecklistItem(); }
});

els.openSettings.addEventListener("click", () => els.settingsDialog.showModal());

els.themeMode.addEventListener("change", () => {
  prefs.mode = els.themeMode.value;
  savePrefs();
  applyPrefs();
});

els.accentTheme.addEventListener("change", () => {
  prefs.accent = els.accentTheme.value;
  savePrefs();
  applyPrefs();
});

els.exportBtn.addEventListener("click", exportJSON);

els.importFile.addEventListener("change", async () => {
  const file = els.importFile.files && els.importFile.files[0];
  if (!file) return;
  try {
    await importJSON(file);
  } catch (err) {
    alert("Import failed: " + (err?.message || err));
  } finally {
    els.importFile.value = "";
  }
});

els.wipeAll.addEventListener("click", () => {
  if (!confirm("Wipe all tasks? This cannot be undone (unless you exported).")) return;
  state.tasks = [];
  saveTasks();
  render();
});

els.undoBtn.addEventListener("click", () => {
  if (!undoStack) return;
  state.tasks = undoStack.tasks;
  state.filter = undoStack.filter;
  state.search = undoStack.search;
  state.tag = undoStack.tag;
  state.sort = undoStack.sort;

  // sync UI
  els.search.value = state.search;
  els.sortMode.value = state.sort;
  els.filterButtons.forEach(b => b.classList.toggle("active", b.dataset.filter === state.filter));

  saveTasks();
  render();
  hideToast();
  undoStack = null;
});

els.dismissToast.addEventListener("click", hideToast);

/* Keyboard shortcuts */
document.addEventListener("keydown", (e) => {
  if (e.target && ["INPUT","TEXTAREA","SELECT"].includes(e.target.tagName)) {
    if (e.key === "Escape") e.target.blur();
    return;
  }
  if (e.key === "/" ) { e.preventDefault(); els.search.focus(); }
  if (e.key.toLowerCase() === "n") { e.preventDefault(); els.title.focus(); }
  if (e.key === "Escape") {
    state.search = "";
    els.search.value = "";
    state.tag = null;
    render();
  }
});