const express = require("express");
const app = express();

app.use(express.json());
app.use(express.static("public"));

// Simple request logger
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// In-memory data store
let todos = [];
let id = 1;

// GET all todos (with optional filtering)
app.get("/api/todos", (req, res) => {
  const { done } = req.query;
  let filtered = todos;
  if (done === "true") filtered = todos.filter((t) => t.done);
  if (done === "false") filtered = todos.filter((t) => !t.done);
  res.json(filtered);
});

// POST - create a new todo
app.post("/api/todos", (req, res) => {
  const { text } = req.body;
  if (!text || !text.trim()) {
    return res.status(400).json({ error: "متن کار الزامی است." });
  }
  const todo = { id: id++, text: text.trim(), done: false };
  todos.push(todo);
  res.status(201).json(todo);
});

// PUT - toggle done
app.put("/api/todos/:id/toggle", (req, res) => {
  const todo = todos.find((t) => t.id == req.params.id);
  if (!todo) return res.status(404).json({ error: "کار پیدا نشد." });
  todo.done = !todo.done;
  res.json(todo);
});

// PUT - edit text
app.put("/api/todos/:id", (req, res) => {
  const todo = todos.find((t) => t.id == req.params.id);
  if (!todo) return res.status(404).json({ error: "کار پیدا نشد." });

  const { text } = req.body;
  if (!text || !text.trim())
    return res.status(400).json({ error: "متن کار الزامی است." });

  todo.text = text.trim();
  res.json(todo);
});

// DELETE - remove todo
app.delete("/api/todos/:id", (req, res) => {
  const prevLength = todos.length;
  todos = todos.filter((t) => t.id != req.params.id);
  if (todos.length === prevLength)
    return res.status(404).json({ error: "کار پیدا نشد." });
  res.status(204).end();
});

// 404 handler
app.use((req, res) => res.status(404).json({ error: "آدرس پیدا نشد." }));

// Central error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: "مشکلی رخ داده است!" });
});

const PORT = 3000;
app.listen(PORT, () =>
  console.log(`🚀 Server running at http://localhost:${PORT}`)
);
