const Todo = require('../models/Todo');
const fs = require('fs').promises;
const path = require('path');
const mongoose = require('mongoose');

const DATA_FILE = path.join(__dirname, '..', 'data', 'todos.json');

async function readFileTodos() {
  try {
    const raw = await fs.readFile(DATA_FILE, 'utf8');
    return JSON.parse(raw || '[]');
  } catch (err) {
    if (err.code === 'ENOENT') return [];
    throw err;
  }
}

async function writeFileTodos(todos) {
  await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(todos, null, 2));
}

function isDbConnected() {
  return mongoose.connection && mongoose.connection.readyState === 1;
}

// Get all todos
exports.getTodos = async (req, res) => {
  try {
    if (isDbConnected()) {
      const todos = await Todo.find();
      return res.json(todos);
    }

    const todos = await readFileTodos();
    return res.json(todos);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Create todo
exports.createTodo = async (req, res) => {
  const { title } = req.body;
  try {
    if (isDbConnected()) {
      const newTodo = new Todo({ title });
      await newTodo.save();
      return res.status(201).json(newTodo);
    }

    const todos = await readFileTodos();
    const newTodo = {
      _id: String(Date.now()) + Math.random().toString(36).slice(2, 9),
      title,
      completed: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    todos.push(newTodo);
    await writeFileTodos(todos);
    return res.status(201).json(newTodo);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Update todo (toggle completed)
exports.updateTodo = async (req, res) => {
  try {
    if (isDbConnected()) {
      const todo = await Todo.findById(req.params.id);
      if (!todo) return res.status(404).json({ message: 'Todo not found' });

      todo.completed = !todo.completed;
      await todo.save();
      return res.json(todo);
    }

    const todos = await readFileTodos();
    const idx = todos.findIndex((t) => String(t._id) === String(req.params.id));
    if (idx === -1) return res.status(404).json({ message: 'Todo not found' });
    todos[idx].completed = !todos[idx].completed;
    todos[idx].updatedAt = new Date().toISOString();
    await writeFileTodos(todos);
    return res.json(todos[idx]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Delete todo
exports.deleteTodo = async (req, res) => {
  try {
    if (isDbConnected()) {
      await Todo.findByIdAndDelete(req.params.id);
      return res.json({ message: 'Todo deleted' });
    }

    const todos = await readFileTodos();
    const filtered = todos.filter((t) => String(t._id) !== String(req.params.id));
    await writeFileTodos(filtered);
    return res.json({ message: 'Todo deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
