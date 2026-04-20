import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import "./App.css";

const BASE_URL = "https://todo-backend-dqis.onrender.com";

function App() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [token, setToken] = useState(localStorage.getItem("token") || "");

  const [todos, setTodos] = useState([]);
  const [text, setText] = useState("");
  const [isPremium, setIsPremium] = useState(false);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");

  const showMsg = (m) => {
    setMsg(m);
    setTimeout(() => setMsg(""), 2000);
  };

  /* ================= AUTH ================= */

  const signup = async () => {
    try {
      const res = await axios.post(`${BASE_URL}/signup`, {
        email,
        password,
      });

      console.log(res.data);
      showMsg("Account created ✅");
    } catch (err) {
      console.log(err);
      showMsg("Signup failed ❌");
    }
  };

  const login = async () => {
    console.log("LOGIN CLICKED", { email, password });

    try {
      const res = await axios.post(`${BASE_URL}/login`, {
        email,
        password,
      });

      console.log("LOGIN SUCCESS:", res.data);

      setToken(res.data.token);
      localStorage.setItem("token", res.data.token);

      showMsg("Login success ✅");
    } catch (err) {
      console.log(err);
      showMsg("Login failed ❌");
    }
  };

  const logout = () => {
    setToken("");
    localStorage.removeItem("token");
  };

  /* ================= USER ================= */

  const getUser = useCallback(async () => {
    if (!token) return;

    try {
      const res = await axios.get(`${BASE_URL}/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setIsPremium(res.data.isPremium);
    } catch (err) {
      console.log(err);
      logout();
    }
  }, [token]);

  /* ================= TODOS ================= */

  const fetchTodos = useCallback(async () => {
    if (!token) return;

    try {
      setLoading(true);

      const res = await axios.get(`${BASE_URL}/todos`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setTodos(res.data);
    } catch (err) {
      console.log(err);
      logout();
    } finally {
      setLoading(false);
    }
  }, [token]);

  const addTodo = async () => {
    if (!text.trim()) return;

    try {
      const res = await axios.post(
        `${BASE_URL}/todos`,
        { text },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setTodos((prev) => [...prev, res.data]);
      setText("");
    } catch (err) {
      console.log(err);
    }
  };

  const deleteTodo = async (id) => {
    try {
      await axios.delete(`${BASE_URL}/todos/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setTodos((prev) => prev.filter((t) => t._id !== id));
    } catch (err) {
      console.log(err);
    }
  };

  /* ================= PREMIUM ================= */

  const upgrade = async () => {
    try {
      await axios.post(
        `${BASE_URL}/upgrade`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      getUser();
      showMsg("Upgraded 🚀");
    } catch (err) {
      console.log(err);
    }
  };

  /* ================= EFFECT ================= */

  useEffect(() => {
    if (!token) return;

    fetchTodos();
    getUser();
  }, [token, fetchTodos, getUser]);

  /* ================= LOGIN PAGE ================= */

  if (!token) {
    return (
      <div className="auth-shell">
        <div className="auth-card">

          <div className="brand">TODOFLOW</div>
          <div className="tagline">Organize your life effortlessly</div>

          <input
            placeholder="Email"
            onChange={(e) => setEmail(e.target.value)}
          />

          <input
            placeholder="Password"
            type="password"
            onChange={(e) => setPassword(e.target.value)}
          />

          <button className="primary" onClick={login}>
            Login
          </button>

          <button className="secondary" onClick={signup}>
            Signup
          </button>

        </div>
      </div>
    );
  }

  /* ================= MAIN APP ================= */

  return (
    <div className="layout">

      {/* SIDEBAR */}
      <div className="sidebar">

        <div className="logo">TODOFLOW</div>

        <div className={`badge ${isPremium ? "premium" : ""}`}>
          {isPremium ? "Premium User" : "Free User"}
        </div>

        <button className="upgrade" onClick={upgrade}>
          Upgrade
        </button>

        <button className="logout" onClick={logout}>
          Logout
        </button>

      </div>

      {/* MAIN PANEL */}
      <div className="main">

        <div className="header">
          <h1>Your Tasks</h1>
          <p>Stay productive, stay consistent</p>
        </div>

        {/* TOAST */}
        {msg && <div className="toast">{msg}</div>}

        {/* INPUT */}
        <div className="todo-input">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Add a new task..."
          />
          <button onClick={addTodo}>Add</button>
        </div>

        {/* LOADING */}
        {loading && <p className="loading">Loading...</p>}

        {/* EMPTY STATE */}
        {todos.length === 0 && !loading && (
          <div className="empty">No tasks yet 🚀</div>
        )}

        {/* TODOS */}
        <div className="todo-list">
          {todos.map((t) => (
            <div className="todo-card-item" key={t._id}>
              <span>{t.text}</span>
              <button onClick={() => deleteTodo(t._id)}>×</button>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}

export default App;