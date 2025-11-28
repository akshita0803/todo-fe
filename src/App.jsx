import { useEffect, useState } from "react";
import "./App.css";

const STORAGE_KEY = "todos_v1";

function App() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [todos, setTodos] = useState([]);
  const [editingId, setEditingId] = useState(null);

  // load from localStorage
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setTodos(JSON.parse(raw));
    } catch (e) {
      console.error("Failed to load todos", e);
    }
  }, []);

  // persist
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
    } catch (e) {
      console.error("Failed to save todos", e);
    }
  }, [todos]);

  useEffect(() => {
    try {
      fetchTodos();
    } catch (e) {
      console.error("Failed to fetch todos", e);
    }
  }, []);

  async function fetchTodos() {
    const result = await fetch("http://localhost:3000/todos");
    const data = await result.json();
    setTodos(data);
  }

  async function addTodo() {
    if (!title.trim()) return;
    const newTodo = {
      id: Date.now().toString(),
      title: title.trim(),
      description: description.trim(),
      createdAt: new Date().toISOString(),
    };
    // setTodos((t) => [newTodo, ...t]);
    // api call
    const result = await fetch("http://localhost:3000/todos", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(newTodo),
    });
    const savedTodo = await result.json();
    setTodos((t) => [savedTodo, ...t]);
    setTitle("");
    setDescription("");
  }

  function removeTodo(id) {
    setTodos((t) => t.filter((x) => x.id !== id));
    if (editingId === id) cancelEdit();
  }

  function startEdit(todo) {
    setEditingId(todo.id);
  }

  function cancelEdit() {
    setEditingId(null);
  }

  function saveEdit(id, newTitle, newDescription) {
    if (!newTitle.trim()) return;
    setTodos((t) =>
      t.map((it) =>
        it.id === id
          ? {
              ...it,
              title: newTitle.trim(),
              description: newDescription.trim(),
            }
          : it
      )
    );
    cancelEdit();
  }

  return (
    <div className="app-root">
      <header>
        <h1>Simple Todo</h1>
        <p className="subtitle">
          Add, edit, and delete todos (stored in localStorage)
        </p>
      </header>

      <section className="todo-form">
        <input
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && addTodo()}
        />
        <textarea
          placeholder="Description (optional)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
        />
        <div className="form-actions">
          <button className="primary" onClick={addTodo}>
            Add Todo
          </button>
          <button
            className="secondary"
            onClick={() => {
              setTitle("");
              setDescription("");
            }}
          >
            Clear
          </button>
        </div>
      </section>

      <section className="todo-list">
        {todos.length === 0 ? (
          <p className="empty">No todos yet — add one above.</p>
        ) : (
          todos.map((todo) => (
            <article className="todo-item" key={todo.id}>
              {editingId === todo.id ? (
                <EditTodoForm
                  todo={todo}
                  onSave={saveEdit}
                  onCancel={cancelEdit}
                />
              ) : (
                <div className="view">
                  <div className="meta">
                    <h3>{todo.title}</h3>
                    <time>{new Date(todo.createdAt).toLocaleString()}</time>
                  </div>
                  <p className="desc">{todo.description}</p>
                  <div className="item-actions">
                    <button onClick={() => startEdit(todo)}>Edit</button>
                    <button
                      onClick={() => removeTodo(todo.id)}
                      className="danger"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              )}
            </article>
          ))
        )}
      </section>
    </div>
  );
}

function EditTodoForm({ todo, onSave, onCancel }) {
  const [title, setTitle] = useState(todo.title);
  const [description, setDescription] = useState(todo.description);
  return (
    <div className="editing">
      <input value={title} onChange={(e) => setTitle(e.target.value)} />
      <textarea
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        rows={3}
      />
      <div className="item-actions">
        <button
          onClick={() => onSave(todo.id, title, description)}
          className="primary"
        >
          Save
        </button>
        <button onClick={onCancel} className="secondary">
          Cancel
        </button>
      </div>
    </div>
  );
}

export default App;
