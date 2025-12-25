import { useEffect, useState, useRef } from "react"

function Chat({ username }) {
  const SESSIONS_KEY_PREFIX = "chat_sessions_"

  const getSessions = () => {
    const sessionsStr = localStorage.getItem(
      `${SESSIONS_KEY_PREFIX}${username}`
    )
    if (!sessionsStr || sessionsStr === "undefined") return []
    try {
      return JSON.parse(sessionsStr)
    } catch {
      return []
    }
  }

  const saveSessions = (sessions) => {
    localStorage.setItem(
      `${SESSIONS_KEY_PREFIX}${username}`,
      JSON.stringify(sessions)
    )
  }

  const createNewSession = () => {
    const id = `${username}_${crypto.randomUUID()}`
    const newSession = {
      id,
      name: `Session ${new Date().toLocaleString()}`,
      lastUpdated: new Date().toISOString(),
    }
    const sessions = getSessions()
    const updatedSessions = [newSession, ...sessions]
    saveSessions(updatedSessions)
    return newSession
  }

  const [sessions, setSessions] = useState(getSessions)
  const [currentSession, setCurrentSession] = useState(null)
  const [msgs, setMsgs] = useState([])
  const [text, setText] = useState("")
  const chatEndRef = useRef(null)

  // On mount: create or load last session
  useEffect(() => {
    if (sessions.length === 0) {
      const newSession = createNewSession()
      setSessions(getSessions())
      setCurrentSession(newSession)
    } else {
      setCurrentSession(sessions[0])
    }
  }, [])

  // Scroll chat to bottom on messages change
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [msgs])

  // Load messages for current session
  useEffect(() => {
    if (!currentSession || !username) return

    const fetchHistory = async () => {
      try {
        const res = await fetch(
          `http://localhost:8080/api/chat/history/${currentSession.id}/${username}`
        )
        if (!res.ok) {
          throw new Error(`Failed to fetch history: ${res.statusText}`)
        }
        const data = await res.json()
        setMsgs(data)
      } catch (error) {
        console.error("Error fetching chat history:", error)
        alert("Failed to load chat history. Check console for details.")
      }
    }

    fetchHistory()
  }, [currentSession, username])

  // Send message to current session
  const send = async () => {
    if (!text.trim() || !currentSession || !username) return

    try {
      const res = await fetch(
        `http://localhost:8080/api/chat/send?sessionId=${currentSession.id}&user=${username}`,
        {
          method: "POST",
          headers: { "Content-Type": "text/plain" },
          body: text,
        }
      )

      if (!res.ok) {
        throw new Error(`Failed to send message: ${res.statusText}`)
      }

      const botReply = await res.json()

      const newMsgs = [
        ...msgs,
        { sender: "USER", message: text, timestamp: new Date().toISOString() },
        { ...botReply, timestamp: new Date().toISOString() },
      ]

      setMsgs(newMsgs)
      setText("")

      // Update session lastUpdated
      const updatedSessions = sessions.map((s) =>
        s.id === currentSession.id
          ? { ...s, lastUpdated: new Date().toISOString() }
          : s
      )
      setSessions(updatedSessions)
      saveSessions(updatedSessions)
    } catch (error) {
      console.error("Error sending message:", error)
      alert("Failed to send message. Check console for details.")
    }
  }

  // Format ISO timestamp to HH:mm
  const formatTime = (isoString) => {
    if (!isoString) return ""
    const date = new Date(isoString)
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  }

  // Switch session handler
  const switchSession = (session) => {
    setCurrentSession(session)
  }

  // New chat session button
  const newChat = () => {
    const newSession = createNewSession()
    setSessions(getSessions())
    setCurrentSession(newSession)
    setMsgs([])
  }

  return (
    <>
      <style>{`
        * {
          box-sizing: border-box;
        }
        body, html, #root {
          height: 100%;
          margin: 0;
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          background: #f5f7fa;
        }
        .app-container {
          display: flex;
          height: 90vh;
          max-width: 900px;
          margin: 30px auto;
          border-radius: 10px;
          background: white;
          box-shadow: 0 4px 10px rgba(0,0,0,0.1);
          overflow: hidden;
        }
        .sidebar {
          width: 220px;
          border-right: 1px solid #ddd;
          background: #202123;
          color: white;
          display: flex;
          flex-direction: column;
        }
        .sidebar-header {
          padding: 15px 20px;
          font-size: 1.25rem;
          font-weight: 700;
          border-bottom: 1px solid #333;
          user-select: none;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .new-chat-btn {
          background: #0b93f6;
          border: none;
          color: white;
          padding: 6px 10px;
          font-size: 0.9rem;
          border-radius: 6px;
          cursor: pointer;
          user-select: none;
          transition: background-color 0.3s;
        }
        .new-chat-btn:hover {
          background: #0079d1;
        }
        .session-list {
          flex-grow: 1;
          overflow-y: auto;
        }
        .session-item {
          padding: 12px 18px;
          cursor: pointer;
          border-bottom: 1px solid #333;
          user-select: none;
          transition: background-color 0.2s;
        }
        .session-item:hover {
          background-color: #333;
        }
        .session-item.active {
          background-color: #0b93f6;
          font-weight: 700;
        }
        .session-name {
          font-size: 1rem;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .session-time {
          font-size: 0.75rem;
          color: #bbb;
        }
        .chat-container {
          flex-grow: 1;
          display: flex;
          flex-direction: column;
          background: #f7f8fa;
        }
        .chat-header {
          padding: 15px 20px;
          font-size: 1.5rem;
          font-weight: 700;
          border-bottom: 1px solid #ddd;
          background: #202123;
          color: white;
          user-select: none;
        }
        .chat-messages {
          flex-grow: 1;
          padding: 20px;
          overflow-y: auto;
        }
        .message {
          display: flex;
          margin-bottom: 15px;
          max-width: 75%;
          word-break: break-word;
          line-height: 1.4;
          position: relative;
        }
        .message.user {
          margin-left: auto;
          background: #0b93f6;
          color: white;
          border-radius: 20px 20px 0 20px;
          padding: 12px 18px;
          font-weight: 600;
        }
        .message.bot {
          margin-right: auto;
          background: #e5e5ea;
          color: black;
          border-radius: 20px 20px 20px 0;
          padding: 12px 18px;
          font-weight: 500;
        }
        .timestamp {
          font-size: 0.7rem;
          color: #888;
          margin-top: 2px;
          user-select: none;
        }
        .input-area {
          display: flex;
          padding: 15px 20px;
          border-top: 1px solid #ddd;
          background: #fafafa;
        }
        .input-area input {
          flex-grow: 1;
          font-size: 1rem;
          padding: 10px 15px;
          border-radius: 20px;
          border: 1px solid #ccc;
          outline: none;
          transition: border-color 0.2s;
        }
        .input-area input:focus {
          border-color: #0b93f6;
        }
        .input-area button {
          margin-left: 15px;
          background: #0b93f6;
          border: none;
          color: white;
          padding: 10px 20px;
          font-size: 1rem;
          font-weight: 700;
          border-radius: 20px;
          cursor: pointer;
          transition: background-color 0.3s;
        }
        .input-area button:hover:not(:disabled) {
          background: #0079d1;
        }
        .input-area button:disabled {
          background: #99c8ff;
          cursor: not-allowed;
        }
        @media (max-width: 768px) {
          .app-container {
            flex-direction: column;
            height: 100vh;
            max-width: 100%;
          }
          .sidebar {
            width: 100%;
            height: 120px;
            display: flex;
            overflow-x: auto;
            border-right: none;
            border-bottom: 1px solid #ddd;
          }
          .session-list {
            flex-grow: 0;
            display: flex;
            flex-direction: row;
          }
          .session-item {
            min-width: 120px;
            border-bottom: none;
            border-right: 1px solid #333;
          }
          .chat-container {
            flex-grow: 1;
            height: calc(100vh - 120px);
          }
            .message.bot {
  margin-right: auto;   /* align left */
  background: #e5e5ea;
  color: black;
  border-radius: 20px 20px 20px 0;
  padding: 12px 18px;
  font-weight: 500;
}

.message.user {
  margin-left: auto;    /* align right */
  background: #0b93f6;
  color: white;
  border-radius: 20px 20px 0 20px;
  padding: 12px 18px;
  font-weight: 600;
}
        }
      `}</style>

      <div className="app-container">
        <aside className="sidebar">
          <div className="sidebar-header">
            Chat Sessions
            <button className="new-chat-btn" onClick={newChat}>
              + New Chat
            </button>
          </div>
          <div className="session-list">
            {sessions.map((session) => (
              <div
                key={session.id}
                className={`session-item ${
                  currentSession?.id === session.id ? "active" : ""
                }`}
                onClick={() => switchSession(session)}
              >
                <div className="session-name" title={session.name}>
                  {session.name}
                </div>
                <div className="session-time">
                  {new Date(session.lastUpdated).toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        </aside>

        <section className="chat-container">
          <div className="chat-header">
            {currentSession ? currentSession.name : "Loading..."}
          </div>
          <div className="chat-messages">
            {msgs.length === 0 && (
              <p style={{ color: "#666", textAlign: "center" }}>
                No messages yet.
              </p>
            )}
            {msgs.map((m, i) => (
              <div
                key={i}
                className={`message ${m.sender === "BOT" ? "bot" : "user"}`}
                title={
                  m.timestamp ? new Date(m.timestamp).toLocaleString() : ""
                }
              >
                {m.message}
                <div className="timestamp">
                  {m.timestamp ? formatTime(m.timestamp) : ""}
                </div>
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>

          <div className="input-area">
            <input
              type="text"
              placeholder="Type your message..."
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault()
                  send()
                }
              }}
              rows={1}
            />
            <button onClick={send} disabled={!text.trim()}>
              Send
            </button>
          </div>
        </section>
      </div>
    </>
  )
}

export default Chat
