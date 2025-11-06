const taskInput = document.getElementById("taskInput");
const addBtn = document.getElementById("addBtn");
const taskList = document.getElementById("taskList");
const searchInput = document.getElementById("searchInput");
const filterBtns = document.querySelectorAll(".filter-btn");

let todos = [];
let currentFilter = "all";

// Load todos
async function loadTodos() {
  let url = "/api/todos";
  if (currentFilter === "done") url += "?done=true";
  if (currentFilter === "not-done") url += "?done=false";

  const res = await fetch(url);
  todos = await res.json();
  renderTodos();
}

// Render todos
function renderTodos() {
  const searchText = searchInput.value.trim().toLowerCase();
  taskList.innerHTML = "";

  todos
    .filter((todo) => todo.text.toLowerCase().includes(searchText))
    .forEach((todo) => {
      const li = document.createElement("li");
      li.className = todo.done ? "done" : "";

      const span = document.createElement("span");
      span.className = "text";
      span.textContent = todo.text;
      span.onclick = () => toggleTodo(todo.id);

      // Buttons container
      const btnGroup = document.createElement("div");
      btnGroup.className = "btn-group";

      // Edit button
      const editBtn = document.createElement("button");
      editBtn.textContent = "ویرایش";
      editBtn.className = "edit-btn";
      editBtn.onclick = (e) => {
        e.stopPropagation();
        const newText = prompt("متن جدید را وارد کنید:", todo.text);
        if (newText !== null) editTodo(todo.id, newText);
      };

      // Delete button
      const delBtn = document.createElement("button");
      delBtn.textContent = "حذف";
      delBtn.className = "delete-btn";
      delBtn.onclick = (e) => {
        e.stopPropagation();
        deleteTodo(todo.id);
      };

      btnGroup.appendChild(editBtn);
      btnGroup.appendChild(delBtn);

      li.appendChild(span);
      li.appendChild(btnGroup);
      taskList.appendChild(li);
    });
}

// Add todo
async function addTodo() {
  const text = taskInput.value.trim();
  if (!text) return;

  await fetch("/api/todos", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text }),
  });
  taskInput.value = "";
  loadTodos();
}

// Toggle todo
async function toggleTodo(id) {
  await fetch(`/api/todos/${id}/toggle`, { method: "PUT" });
  loadTodos();
}

// Edit todo
async function editTodo(id, text) {
  await fetch(`/api/todos/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text }),
  });
  loadTodos();
}

// Delete todo
async function deleteTodo(id) {
  await fetch(`/api/todos/${id}`, { method: "DELETE" });
  loadTodos();
}

// Filter buttons
filterBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterBtns.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    currentFilter = btn.dataset.filter;
    loadTodos();
  });
});

// Search
searchInput.addEventListener("input", renderTodos);

// Add button
addBtn.addEventListener("click", addTodo);

// Enter key
taskInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") addTodo();
});

// Initial load
loadTodos();
