import { useState, useEffect } from 'react';
import { api } from './api';
import { CheckSquare, Trash2 } from 'lucide-react';

function App() {
  const [todos, setTodos] = useState([]);
  const [title, setTitle] = useState('');

  // Load todos once on component mount
  useEffect(() => {
    const fetchData = async () => {
      const data = await api.read();
      setTodos(data || []);
    };
    fetchData();
  }, []);

  // Add a new todo
  const handleAdd = async () => {
    if (!title.trim()) return;

    const newTodo = await api.create({ title });
    setTodos((prev) => [...prev, newTodo]); // Add instantly to state
    setTitle('');
  };

  // Toggle completed status
  const handleToggle = async (id) => {
    const updatedTodo = await api.update(id);
    setTodos((prev) => prev.map((todo) => (todo._id === id ? updatedTodo : todo)));
  };

  // Delete a todo
  const handleDelete = async (id) => {
    await api.delete(id);
    setTodos((prev) => prev.filter((todo) => todo._id !== id));
  };

  const total = todos.length;
  const completedCount = todos.filter((t) => t.completed).length;
  const percent = total === 0 ? 0 : Math.round((completedCount / total) * 100);
  const progressColor = percent < 50 ? 'bg-red-500' : 'bg-green-500';

  return (
    <div className="min-h-screen flex items-start justify-center py-12 px-4 bg-linear-to-br from-slate-50 to-slate-100">
      <div className="w-full max-w-2xl bg-white/80 backdrop-blur-sm rounded-xl shadow-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-3xl font-extrabold text-slate-800">To-Do List</h1>
          <div className="text-sm text-slate-600">{completedCount} / {total} completed</div>
        </div>

        {/* Progress bar */}
        <div className="mb-4">
          <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden">
            <div
              className={`${progressColor} h-full transition-all`}
              style={{ width: `${percent}%` }}
            />
          </div>
          <div className="mt-2 text-sm font-medium">
            <span className={`${percent < 50 ? 'text-red-600' : 'text-green-600'}`}>{percent}%</span>
            <span className="text-slate-500"> completed</span>
          </div>
        </div>

        <div className="flex gap-3 mb-6">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="flex-1 border border-slate-200 p-3 rounded-lg outline-none focus:ring-2 focus:ring-sky-400"
            placeholder="Add new todo"
          />
          <button
            onClick={handleAdd}
            className="bg-sky-600 text-white px-5 rounded-lg hover:bg-sky-700 transition"
          >
            Add
          </button>
        </div>

        <ul className="space-y-3">
          {todos.map((todo) => (
            <li
              key={todo._id}
              className="flex items-center justify-between bg-white border border-slate-100 rounded-lg p-3 shadow-sm hover:shadow transition"
            >
              <div className="flex items-center gap-3">
                <button
                  onClick={() => handleToggle(todo._id)}
                  className="p-1 rounded hover:bg-slate-100"
                  aria-label={todo.completed ? 'Mark as incomplete' : 'Mark as complete'}
                >
                  <CheckSquare
                    size={20}
                    className={todo.completed ? 'text-green-600' : 'text-slate-400'}
                    strokeWidth={2.5}
                  />
                </button>
                <span className={`${todo.completed ? 'line-through text-slate-400' : 'text-slate-800'}`}>
                  {todo.title}
                </span>
              </div>

              <button
                onClick={() => handleDelete(todo._id)}
                className="text-red-500 hover:text-red-700 p-1 rounded"
                aria-label="Delete todo"
              >
                <Trash2 size={18} strokeWidth={2.5} />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default App;
