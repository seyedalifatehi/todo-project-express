const taskInput = document.getElementById("taskInput");
const addBtn = document.getElementById("addBtn");
const taskList = document.getElementById("taskList");
const searchInput = document.getElementById("searchInput");
const filterBtns = document.querySelectorAll(".filter-btn");

let todos = [];
let currentFilter = "all";

// Load todos
async function loadTodos() {
  try {
    let url = "/api/todos";
    if (currentFilter === "done") url += "?done=true";
    if (currentFilter === "not-done") url += "?done=false";

    const res = await fetch(url);
    if (!res.ok) throw new Error("خطا در بارگذاری کارها");
    todos = await res.json();
    renderTodos();
  } catch (error) {
    console.error(error);
    alert("مشکلی در ارتباط با سرور رخ داد!");
  }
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

  try {
    const res = await fetch("/api/todos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });
    if (!res.ok) throw new Error("خطا در افزودن کار");
    taskInput.value = "";
    loadTodos();
  } catch (error) {
    console.error(error);
    alert("مشکلی در افزودن کار رخ داد!");
  }
}

// Toggle todo
async function toggleTodo(id) {
  try {
    const todo = todos.find((t) => t.id === id);
    if (!todo) return;
    const res = await fetch(`/api/todos/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ done: !todo.done }),
    });
    if (!res.ok) throw new Error("خطا در تغییر وضعیت کار");
    loadTodos();
  } catch (error) {
    console.error(error);
    alert("مشکلی در تغییر وضعیت کار رخ داد!");
  }
}

// Edit todo
async function editTodo(id, text) {
  try {
    const res = await fetch(`/api/todos/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });
    if (!res.ok) throw new Error("خطا در ویرایش کار");
    loadTodos();
  } catch (error) {
    console.error(error);
    alert("مشکلی در ویرایش کار رخ داد!");
  }
}

// Delete todo
async function deleteTodo(id) {
  try {
    const res = await fetch(`/api/todos/${id}`, {
      method: "DELETE",
    });
    if (!res.ok) throw new Error("خطا در حذف کار");
    loadTodos();
  } catch (error) {
    console.error(error);
    alert("مشکلی در حذف کار رخ داد!");
  }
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