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

  /* ================= EFFECT (FIXED FOR VERCEL) ================= */

  useEffect(() => {
    if (!token) return;

    fetchTodos();
    getUser();

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  /* ================= LOGIN UI ================= */

  if (!token) {
    return (
      <div>
        <h1>Login</h1>

        <input
          placeholder="email"
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          placeholder="password"
          type="password"
          onChange={(e) => setPassword(e.target.value)}
        />

        <button onClick={login}>Login</button>
        <button onClick={signup}>Signup</button>
      </div>
    );
  }

  /* ================= APP ================= */

  return (
    <div>
      <h1>Todo App</h1>

      <button onClick={logout}>Logout</button>
      <button onClick={upgrade}>Upgrade</button>

      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="todo"
      />

      <button onClick={addTodo}>Add</button>

      {loading && <p>Loading...</p>}

      {todos.map((t) => (
        <div key={t._id}>
          {t.text}
          <button onClick={() => deleteTodo(t._id)}>X</button>
        </div>
      ))}
    </div>
  );
}

export default App;