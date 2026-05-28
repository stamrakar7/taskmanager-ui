import { useState } from "react";
import axios from "axios";

const AUTH_URL = "http://localhost:8081";
const TASK_URL = "http://localhost:8080";

function App() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [token, setToken] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [newTask, setNewTask] = useState({
    title: "",
    description: "",
    status: "TODO",
    priority: "MEDIUM"
  });
  const [creating, setCreating] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const response = await axios.post(
        `${AUTH_URL}/auth/login`,
        { email, password }
      );
      setToken(response.data.token);
      setUser(response.data);
      fetchTasks(response.data.token);
    } catch (err) {
      setError("Invalid email or password!");
    }
    setLoading(false);
  };

  const fetchTasks = async (authToken) => {
    try {
      const response = await axios.get(
        `${TASK_URL}/api/tasks`,
        {
          headers: {
            Authorization: `Bearer ${authToken}`
          }
        }
      );
      setTasks(response.data);
    } catch (err) {
      setError("Failed to fetch tasks!");
    }
  };

  const handleLogout = () => {
    setToken(null);
    setUser(null);
    setTasks([]);
    setEmail("");
    setPassword("");
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      await axios.post(
        `${TASK_URL}/api/tasks`,
        newTask,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );
      setNewTask({
        title: "",
        description: "",
        status: "TODO",
        priority: "MEDIUM"
      });
      setShowForm(false);
      fetchTasks(token);
    } catch (err) {
      setError("Failed to create task!");
    }
    setCreating(false);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "TODO": return "#6c757d";
      case "IN_PROGRESS": return "#007bff";
      case "IN_REVIEW": return "#fd7e14";
      case "DONE": return "#28a745";
      default: return "#6c757d";
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case "LOW": return "#28a745";
      case "MEDIUM": return "#fd7e14";
      case "HIGH": return "#dc3545";
      case "CRITICAL": return "#6f42c1";
      default: return "#6c757d";
    }
  };

  if (!token) {
    return (
      <div style={styles.container}>
        <div style={styles.loginCard}>
          <h1 style={styles.title}>🚀 Task Manager</h1>
          <p style={styles.subtitle}>
            Enterprise Microservices Demo
          </p>
          <form onSubmit={handleLogin}>
            <div style={styles.inputGroup}>
              <label style={styles.label}>Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={styles.input}
                placeholder="bishwa@test.com"
                required
              />
            </div>
            <div style={styles.inputGroup}>
              <label style={styles.label}>Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={styles.input}
                placeholder="password123"
                required
              />
            </div>
            {error && (
              <p style={styles.error}>{error}</p>
            )}
            <button
              type="submit"
              style={styles.button}
              disabled={loading}>
              {loading ? "Logging in..." : "Login"}
            </button>
          </form>
          <div style={styles.info}>
            <p>🔐 Auth Service: port 8081</p>
            <p>📋 Task Service: port 8080</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.dashboard}>

        {/* Header */}
        <div style={styles.header}>
          <div>
            <h1 style={styles.dashTitle}>
              📋 Task Manager
            </h1>
            <p style={styles.welcome}>
              Welcome, {user?.name}!
              Role: <strong>{user?.role}</strong>
            </p>
          </div>
          <button
            onClick={handleLogout}
            style={styles.logoutBtn}>
            Logout
          </button>
        </div>

        {/* Stats */}
        <div style={styles.stats}>
          <div style={styles.statCard}>
            <h3>{tasks.length}</h3>
            <p>Total Tasks</p>
          </div>
          <div style={styles.statCard}>
            <h3>
              {tasks.filter(t =>
                t.status === "TODO").length}
            </h3>
            <p>Todo</p>
          </div>
          <div style={styles.statCard}>
            <h3>
              {tasks.filter(t =>
                t.status === "IN_PROGRESS").length}
            </h3>
            <p>In Progress</p>
          </div>
          <div style={styles.statCard}>
            <h3>
              {tasks.filter(t =>
                t.status === "DONE").length}
            </h3>
            <p>Done</p>
          </div>
        </div>

        {/* Task List */}
        <div style={styles.taskList}>
          <div style={styles.taskListHeader}>
            <h2 style={styles.taskTitle}>All Tasks</h2>
            <button
              onClick={() => setShowForm(!showForm)}
              style={styles.addBtn}>
              {showForm ? "Cancel" : "+ Add Task"}
            </button>
          </div>

          {/* Create Task Form */}
          {showForm && (
            <form
              onSubmit={handleCreateTask}
              style={styles.form}>
              <div style={styles.inputGroup}>
                <label style={styles.label}>Title</label>
                <input
                  type="text"
                  value={newTask.title}
                  onChange={(e) => setNewTask({
                    ...newTask,
                    title: e.target.value})}
                  style={styles.input}
                  placeholder="Task title"
                  required
                />
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.label}>
                  Description
                </label>
                <textarea
                  value={newTask.description}
                  onChange={(e) => setNewTask({
                    ...newTask,
                    description: e.target.value})}
                  style={{
                    ...styles.input,
                    height: "80px"
                  }}
                  placeholder="Task description"
                />
              </div>

              <div style={styles.formRow}>
                <div style={{flex: 1}}>
                  <label style={styles.label}>
                    Status
                  </label>
                  <select
                    value={newTask.status}
                    onChange={(e) => setNewTask({
                      ...newTask,
                      status: e.target.value})}
                    style={styles.input}>
                    <option value="TODO">TODO</option>
                    <option value="IN_PROGRESS">
                      IN PROGRESS
                    </option>
                    <option value="IN_REVIEW">
                      IN REVIEW
                    </option>
                    <option value="DONE">DONE</option>
                  </select>
                </div>

                <div style={{
                  flex: 1,
                  marginLeft: "15px"}}>
                  <label style={styles.label}>
                    Priority
                  </label>
                  <select
                    value={newTask.priority}
                    onChange={(e) => setNewTask({
                      ...newTask,
                      priority: e.target.value})}
                    style={styles.input}>
                    <option value="LOW">LOW</option>
                    <option value="MEDIUM">MEDIUM</option>
                    <option value="HIGH">HIGH</option>
                    <option value="CRITICAL">
                      CRITICAL
                    </option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                style={{...styles.button, marginTop: "15px"}}
                disabled={creating}>
                {creating ? "Creating..." : "Create Task"}
              </button>
            </form>
          )}

          {/* Task Cards */}
          {tasks.length === 0 ? (
            <div style={styles.empty}>
              <p>No tasks yet! Click + Add Task</p>
            </div>
          ) : (
            tasks.map(task => (
              <div key={task.id} style={styles.taskCard}>
                <div style={styles.taskHeader}>
                  <h3 style={styles.taskName}>
                    {task.title}
                  </h3>
                  <div style={styles.badges}>
                    <span style={{
                      ...styles.badge,
                      background: getStatusColor(
                        task.status)
                    }}>
                      {task.status}
                    </span>
                    <span style={{
                      ...styles.badge,
                      background: getPriorityColor(
                        task.priority)
                    }}>
                      {task.priority}
                    </span>
                  </div>
                </div>
                {task.description && (
                  <p style={styles.taskDesc}>
                    {task.description}
                  </p>
                )}
                <p style={styles.taskDate}>
                  Created: {new Date(task.createdAt)
                    .toLocaleDateString()}
                </p>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div style={styles.footer}>
          <p>
            🔐 Auth Service →
            🔑 JWT Token →
            📋 Task Service
          </p>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    background: "linear-gradient(135deg, #667eea, #764ba2)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    fontFamily: "Arial, sans-serif",
    padding: "20px"
  },
  loginCard: {
    background: "white",
    borderRadius: "16px",
    padding: "40px",
    width: "100%",
    maxWidth: "400px",
    boxShadow: "0 20px 60px rgba(0,0,0,0.3)"
  },
  title: {
    textAlign: "center",
    color: "#333",
    marginBottom: "8px"
  },
  subtitle: {
    textAlign: "center",
    color: "#666",
    marginBottom: "30px",
    fontSize: "14px"
  },
  inputGroup: {
    marginBottom: "20px"
  },
  label: {
    display: "block",
    marginBottom: "8px",
    color: "#333",
    fontWeight: "bold",
    fontSize: "14px"
  },
  input: {
    width: "100%",
    padding: "12px",
    borderRadius: "8px",
    border: "2px solid #e0e0e0",
    fontSize: "16px",
    outline: "none",
    boxSizing: "border-box"
  },
  button: {
    width: "100%",
    padding: "14px",
    background: "linear-gradient(135deg, #667eea, #764ba2)",
    color: "white",
    border: "none",
    borderRadius: "8px",
    fontSize: "16px",
    fontWeight: "bold",
    cursor: "pointer",
    marginTop: "10px"
  },
  error: {
    color: "#dc3545",
    textAlign: "center",
    marginBottom: "10px"
  },
  info: {
    marginTop: "20px",
    padding: "15px",
    background: "#f8f9fa",
    borderRadius: "8px",
    fontSize: "12px",
    color: "#666"
  },
  dashboard: {
    background: "white",
    borderRadius: "16px",
    padding: "30px",
    width: "100%",
    maxWidth: "800px",
    boxShadow: "0 20px 60px rgba(0,0,0,0.3)"
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "30px",
    borderBottom: "2px solid #f0f0f0",
    paddingBottom: "20px"
  },
  dashTitle: {
    margin: 0,
    color: "#333"
  },
  welcome: {
    margin: "5px 0 0",
    color: "#666",
    fontSize: "14px"
  },
  logoutBtn: {
    padding: "10px 20px",
    background: "#dc3545",
    color: "white",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "bold"
  },
  stats: {
    display: "grid",
    gridTemplateColumns: "repeat(4, 1fr)",
    gap: "15px",
    marginBottom: "30px"
  },
  statCard: {
    background: "linear-gradient(135deg, #667eea, #764ba2)",
    color: "white",
    borderRadius: "12px",
    padding: "20px",
    textAlign: "center"
  },
  taskList: {
    marginBottom: "20px"
  },
  taskListHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "15px"
  },
  taskTitle: {
    color: "#333",
    margin: 0
  },
  addBtn: {
    padding: "10px 20px",
    background: "linear-gradient(135deg, #667eea, #764ba2)",
    color: "white",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "bold"
  },
  form: {
    background: "#f8f9fa",
    borderRadius: "12px",
    padding: "20px",
    marginBottom: "20px"
  },
  formRow: {
    display: "flex",
    marginBottom: "0px"
  },
  empty: {
    textAlign: "center",
    color: "#666",
    padding: "40px"
  },
  taskCard: {
    border: "2px solid #f0f0f0",
    borderRadius: "12px",
    padding: "20px",
    marginBottom: "15px"
  },
  taskHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "10px"
  },
  taskName: {
    margin: 0,
    color: "#333"
  },
  badges: {
    display: "flex",
    gap: "8px"
  },
  badge: {
    padding: "4px 12px",
    borderRadius: "20px",
    color: "white",
    fontSize: "12px",
    fontWeight: "bold"
  },
  taskDesc: {
    color: "#666",
    margin: "8px 0"
  },
  taskDate: {
    color: "#999",
    fontSize: "12px",
    margin: 0
  },
  footer: {
    textAlign: "center",
    color: "#999",
    fontSize: "12px",
    borderTop: "2px solid #f0f0f0",
    paddingTop: "20px"
  }
};

export default App;