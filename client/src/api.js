const BASE = import.meta.env.VITE_API_URL ;

export const api = {
  read: async () => {
    const res = await fetch(`${BASE}/api/todos`);
    if (!res.ok) throw new Error(`API read failed: ${res.status}`);
    return res.json();
  },
  create: async (newTodo) => {
    const res = await fetch(`${BASE}/api/todos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newTodo),
    });
    if (!res.ok) throw new Error(`API create failed: ${res.status}`);
    return res.json();
  },
  update: async (id) => {
    const res = await fetch(`${BASE}/api/todos/${id}`, { method: 'PUT' });
    if (!res.ok) throw new Error(`API update failed: ${res.status}`);
    return res.json();
  },
  delete: async (id) => {
    const res = await fetch(`${BASE}/api/todos/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error(`API delete failed: ${res.status}`);
  },
};
