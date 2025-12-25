import { useState } from "react"
import Chat from "./Chat"

/* ------------------ CONSTANTS ------------------ */

const USERS_KEY = "chat_users"

/* ------------------ HELPERS ------------------ */

function loadUsers() {
  const users = localStorage.getItem(USERS_KEY)
  if (users) return JSON.parse(users)

  const defaults = {
    Bhanu: "Bhanu",
    Prakash: "Prakash",
  }
  localStorage.setItem(USERS_KEY, JSON.stringify(defaults))
  return defaults
}
localStorage.clear()

/* ------------------ LOGIN / SIGNUP ------------------ */

function LoginSignup({ onLogin }) {
  const [mode, setMode] = useState("login")
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")

  const handleSubmit = (e) => {
    e.preventDefault()
    setError("")

    if (!username || !password) {
      setError("Username and password required")
      return
    }

    const users = loadUsers()

    if (mode === "login") {
      if (!users[username] || users[username] !== password) {
        setError("Invalid username or password")
        return
      }
      onLogin(username)
    } else {
      if (users[username]) {
        setError("User already exists")
        return
      }
      users[username] = password
      localStorage.setItem(USERS_KEY, JSON.stringify(users))
      onLogin(username)
    }
  }

  return (
    <div style={styles.loginBox}>
      <h2>{mode === "login" ? "Login" : "Sign Up"}</h2>

      <form onSubmit={handleSubmit} style={styles.form}>
        <input
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          style={styles.input}
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={styles.input}
        />

        {error && <div style={styles.error}>{error}</div>}

        <button style={styles.button}>
          {mode === "login" ? "Login" : "Create Account"}
        </button>
      </form>

      <p>
        {mode === "login" ? (
          <>
            New user?{" "}
            <span style={styles.link} onClick={() => setMode("signup")}>
              Sign up
            </span>
          </>
        ) : (
          <>
            Already have an account?{" "}
            <span style={styles.link} onClick={() => setMode("login")}>
              Login
            </span>
          </>
        )}
      </p>
    </div>
  )
}

/* ------------------ APP ------------------ */

export default function App() {
  const [user, setUser] = useState(localStorage.getItem("username"))

  const handleLogin = (username) => {
    localStorage.setItem("username", username)
    setUser(username)
  }

  const logout = () => {
    localStorage.removeItem("username")
    setUser(null)
  }

  if (!user) {
    return <LoginSignup onLogin={handleLogin} />
  }

  return (
    <>
      <div style={styles.topBar}>
        Logged in as <b>{user}</b>
        <button onClick={logout} style={styles.logoutBtn}>
          Logout
        </button>
      </div>
      {/* Pass username as prop */}
      <Chat key={user} username={user} />
    </>
  )
}

/* ------------------ STYLES ------------------ */

const styles = {
  loginBox: {
    maxWidth: 400,
    margin: "120px auto",
    padding: 25,
    borderRadius: 10,
    boxShadow: "0 6px 20px rgba(0,0,0,0.15)",
    textAlign: "center",
    fontFamily: "Segoe UI",
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: 15,
  },
  input: {
    padding: "10px",
    fontSize: 16,
    borderRadius: 6,
    border: "1px solid #ccc",
  },
  button: {
    background: "#0b93f6",
    color: "white",
    border: "none",
    padding: "10px",
    fontSize: 16,
    borderRadius: 6,
    cursor: "pointer",
  },
  error: {
    color: "red",
    fontSize: 14,
  },
  link: {
    color: "#0b93f6",
    cursor: "pointer",
    fontWeight: "bold",
  },
  topBar: {
    background: "#202123",
    color: "white",
    padding: "10px 20px",
    display: "flex",
    justifyContent: "space-between",
  },
  logoutBtn: {
    background: "#f44336",
    color: "white",
    border: "none",
    borderRadius: 6,
    padding: "6px 12px",
    cursor: "pointer",
  },
}
