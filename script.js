// Simple Todo app with localStorage persistence
// Author: ChatGPT — example project

const STORAGE_KEY = "todo_app_tasks_v1";
const todoListEl = document.getElementById("todo-list");
const newTodoEl = document.getElementById("new-todo");
const addBtn = document.getElementById("add-btn");
const countEl = document.getElementById("count");
const filtersEl = document.querySelectorAll(".filter");
const clearCompletedBtn = document.getElementById("clear-completed");

let tasks = []; // {id, text, done, created}

// --- Utilities ---
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2,7);

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}
function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    tasks = raw ? JSON.parse(raw) : [];
  } catch (e) { tasks = []; }
}
function updateCount() {
  const remaining = tasks.filter(t => !t.done).length;
  countEl.textContent = `${remaining} item${remaining !== 1 ? "s" : ""}`;
}
function getActiveFilter(){
  const f = document.querySelector(".filter.active");
  return f ? f.dataset.filter : "all";
}

// --- Rendering ---
function render() {
  todoListEl.innerHTML = "";
  const filter = getActiveFilter();
  const visible = tasks.filter(t => filter === "all" ? true : (filter === "active" ? !t.done : t.done));

  if(visible.length === 0){
    const empty = document.createElement("li");
    empty.className = "todo-item";
    empty.innerHTML = `<div class="todo-text" style="opacity:.6">No tasks — add one above ✨</div>`;
    todoListEl.appendChild(empty);
  } else {
    visible.forEach(task => {
      const li = document.createElement("li");
      li.className = "todo-item";
      li.dataset.id = task.id;

      li.innerHTML = `
        <button class="toggle ${task.done ? "checked" : ""}" aria-label="Toggle complete">${task.done ? '✓' : ''}</button>
        <div class="todo-text ${task.done ? "completed" : ""}" tabindex="0">${escapeHtml(task.text)}</div>
        <button class="small-btn edit" title="Edit">Edit</button>
        <button class="small-btn delete" title="Delete">Delete</button>
      `;
      attachItemEvents(li, task);
      todoListEl.appendChild(li);
    });
  }

  updateCount();
  save();
}

function escapeHtml(str){
  return String(str).replace(/[&<>"'`=\/]/g, s => ({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','`':'&#x60;','=':'&#x3D;','/':'&#x2F;'
  })[s]);
}

// --- Events for a list item ---
function attachItemEvents(li, task){
  const toggleBtn = li.querySelector(".toggle");
  const textDiv = li.querySelector(".todo-text");
  const editBtn = li.querySelector(".edit");
  const deleteBtn = li.querySelector(".delete");

  toggleBtn.addEventListener("click", () => {
    task.done = !task.done;
    render();
  });

  deleteBtn.addEventListener("click", () => {
    tasks = tasks.filter(t => t.id !== task.id);
    render();
  });

  // Edit workflow: open an input in place
  editBtn.addEventListener("click", () => openEdit(li, task));
  textDiv.addEventListener("dblclick", () => openEdit(li, task));

  // keyboard support: Enter to edit when focused
  textDiv.addEventListener("keydown", (e) => {
    if (e.key === "Enter") openEdit(li, task);
  });
}

function openEdit(li, task){
  const current = task.text;
  li.innerHTML = `
    <input class="edit-input" value="${escapeAttribute(current)}" aria-label="Edit todo" />
    <div style="display:flex; gap:8px; margin-left: auto;">
      <button class="small-btn save">Save</button>
      <button class="small-btn cancel">Cancel</button>
    </div>
  `;
  const input = li.querySelector(".edit-input");
  const saveBtn = li.querySelector(".save");
  const cancelBtn = li.querySelector(".cancel");
  input.focus();
  input.select();

  function commit() {
    const v = input.value.trim();
    if (v.length === 0) {
      // If empty after edit, delete the task
      tasks = tasks.filter(t => t.id !== task.id);
    } else {
      task.text = v;
    }
    render();
  }
  function cancel() { render(); }

  saveBtn.addEventListener("click", commit);
  cancelBtn.addEventListener("click", cancel);
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") commit();
    if (e.key === "Escape") cancel();
  });
}

function escapeAttribute(s){
  return String(s).replace(/"/g, '&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

// --- Top-level interactions ---
addBtn.addEventListener("click", () => onAdd());
newTodoEl.addEventListener("keydown", (e) => {
  if (e.key === "Enter") onAdd();
});

function onAdd(){
  const text = newTodoEl.value.trim();
  if (!text) return;
  tasks.unshift({ id: uid(), text, done:false, created: Date.now() });
  newTodoEl.value = "";
  render();
}

filtersEl.forEach(btn => {
  btn.addEventListener("click", () => {
    filtersEl.forEach(b => b.classList.remove("active"));
    filtersEl.forEach(b => b.setAttribute("aria-selected","false"));
    btn.classList.add("active");
    btn.setAttribute("aria-selected","true");
    render();
  });
});

clearCompletedBtn.addEventListener("click", () => {
  tasks = tasks.filter(t => !t.done);
  render();
});

// initial load
load();
render();
