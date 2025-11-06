const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
app.use(express.json());
app.use(express.static("public"));

// Logging middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// Data file for persistence
const DATA_FILE = path.join(__dirname, "todos.json");
let todos = [];
let id = 1;

// Load todos from file
function loadTodos() {
  if (fs.existsSync(DATA_FILE)) {
    try {
      const data = fs.readFileSync(DATA_FILE, "utf8");
      todos = JSON.parse(data);
      if (todos.length > 0) id = Math.max(...todos.map((t) => t.id)) + 1;
    } catch (err) {
      console.error("Error reading todos file:", err);
      todos = [];
    }
  }
}

// Save todos to file
function saveTodos() {
  fs.writeFileSync(DATA_FILE, JSON.stringify(todos, null, 2));
}

loadTodos();

// Get all todos
app.get("/api/todos", (req, res) => {
  const { done } = req.query;
  let filtered = todos;
  if (done === "true") filtered = todos.filter((t) => t.done);
  if (done === "false") filtered = todos.filter((t) => !t.done);
  res.json(filtered);
});

// Create todo
app.post("/api/todos", (req, res) => {
  const { text } = req.body;
  if (!text || !text.trim())
    return res.status(400).json({ error: "Text is required" });

  const todo = { id: id++, text: text.trim(), done: false };
  todos.push(todo);
  saveTodos();
  res.status(201).json(todo);
});

// Toggle todo done
app.put("/api/todos/:id/toggle", (req, res) => {
  const todo = todos.find((t) => t.id == req.params.id);
  if (!todo) return res.status(404).json({ error: "Todo not found" });
  todo.done = !todo.done;
  saveTodos();
  res.json(todo);
});

// Edit todo text
app.put("/api/todos/:id", (req, res) => {
  const todo = todos.find((t) => t.id == req.params.id);
  if (!todo) return res.status(404).json({ error: "Todo not found" });

  const { text } = req.body;
  if (!text || !text.trim())
    return res.status(400).json({ error: "Text is required" });

  todo.text = text.trim();
  saveTodos();
  res.json(todo);
});

// Delete todo
app.delete("/api/todos/:id", (req, res) => {
  const prevLength = todos.length;
  todos = todos.filter((t) => t.id != req.params.id);
  if (todos.length === prevLength)
    return res.status(404).json({ error: "Todo not found" });

  saveTodos();
  res.status(204).end();
});

// 404 handler
app.use((req, res) => res.status(404).json({ error: "Route not found" }));

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: "Something went wrong!" });
});

// Start server
const PORT = 3000;
app.listen(PORT, () =>
  console.log(`Server running on http://localhost:${PORT}`)
);
