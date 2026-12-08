// ----- State -----
let tasks = loadTasks();
let filter = "all";

// ----- Elements -----
const form = document.getElementById("task-form");
const input = document.getElementById("task-input");
const list = document.getElementById("task-list");
const empty = document.getElementById("empty");
const counter = document.getElementById("counter");
const clearDone = document.getElementById("clear-done");
const themeToggle = document.getElementById("theme-toggle");
const filterButtons = document.querySelectorAll(".filter");

// ----- Storage (localStorage keeps tasks after refresh) -----
function loadTasks() {
  try {
    return JSON.parse(localStorage.getItem("tasks")) || [];
  } catch {
    return [];
  }
}
function saveTasks() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

// ----- Actions -----
function addTask(text) {
  tasks.push({ id: Date.now(), text, done: false });
  update();
}
function toggleTask(id) {
  const t = tasks.find((t) => t.id === id);
  t.done = !t.done;
  update();
}
function deleteTask(id) {
  tasks = tasks.filter((t) => t.id !== id);
  update();
}
function editTask(id, text) {
  const t = tasks.find((t) => t.id === id);
  if (text.trim()) t.text = text.trim();
  update();
}

// ----- Rendering -----
function render() {
  list.innerHTML = "";
  const visible = tasks.filter((t) =>
    filter === "all" ? true : filter === "done" ? t.done : !t.done
  );

  visible.forEach((task) => {
    const li = document.createElement("li");
    if (task.done) li.classList.add("done");

    const check = document.createElement("input");
    check.type = "checkbox";
    check.checked = task.done;
    check.setAttribute("aria-label", "Mark as done");
    check.addEventListener("change", () => toggleTask(task.id));

    const span = document.createElement("span");
    span.className = "text";
    span.textContent = task.text; // textContent is safe against HTML injection

    const actions = document.createElement("div");
    actions.className = "actions";

    const editBtn = document.createElement("button");
    editBtn.textContent = "✏️";
    editBtn.setAttribute("aria-label", "Edit task");
    editBtn.addEventListener("click", () => startEdit(li, span, task));

    const delBtn = document.createElement("button");
    delBtn.textContent = "🗑️";
    delBtn.setAttribute("aria-label", "Delete task");
    delBtn.addEventListener("click", () => deleteTask(task.id));

    actions.append(editBtn, delBtn);
    li.append(check, span, actions);
    list.appendChild(li);
  });

  empty.hidden = visible.length > 0;
  const left = tasks.filter((t) => !t.done).length;
  counter.textContent = `${left} ${left === 1 ? "task" : "tasks"} left`;
}

function startEdit(li, span, task) {
  const editor = document.createElement("input");
  editor.className = "edit-input";
  editor.value = task.text;
  li.replaceChild(editor, span);
  editor.focus();
  const finish = () => editTask(task.id, editor.value);
  editor.addEventListener("blur", finish);
  editor.addEventListener("keydown", (e) => {
    if (e.key === "Enter") editor.blur();
  });
}

function update() {
  saveTasks();
  render();
}

// ----- Events -----
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text) return;
  addTask(text);
  input.value = "";
});

filterButtons.forEach((btn) =>
  btn.addEventListener("click", () => {
    filter = btn.dataset.filter;
    filterButtons.forEach((b) => b.classList.toggle("active", b === btn));
    render();
  })
);

clearDone.addEventListener("click", () => {
  tasks = tasks.filter((t) => !t.done);
  update();
});

// ----- Dark mode -----
function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  themeToggle.textContent = theme === "dark" ? "☀️" : "🌙";
}
applyTheme(localStorage.getItem("theme") || "light");
themeToggle.addEventListener("click", () => {
  const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  localStorage.setItem("theme", next);
  applyTheme(next);
});

render();