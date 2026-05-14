import { useEffect, useMemo, useState } from "react"
import { Link } from "react-router-dom"
import { ArrowRight, Gauge, LineChart, Radar, Sparkles, UserRoundCheck, UsersRound } from "lucide-react"
import API from "../api.js"

const dummyAnalytics = {
  accuracy: 0.78,
  total_questions: 32
}

const dummyUsers = [
  { name: "Asha Kumar", email: "asha@assessiq.dev", role: "student", status: "online", created_at: "2026-05-14T08:15:00" },
  { name: "Rohan Patel", email: "rohan@assessiq.dev", role: "student", status: "offline", created_at: "2026-05-13T16:42:00" },
  { name: "Priya Singh", email: "priya@assessiq.dev", role: "student", status: "online", created_at: "2026-05-14T09:21:00" },
  { name: "Teacher One", email: "teacher@assessiq.dev", role: "teacher", status: "online", created_at: "2026-05-10T12:00:00" },
  { name: "Aarav Desai", email: "aarav@assessiq.dev", role: "student", status: "offline", created_at: "2026-05-12T10:30:00" }
]

const dummyTests = [
  { id: 1, title: "Olympiad Adaptive Diagnostic", mode: "adaptive", time_limit_minutes: 20, question_limit: 12 },
  { id: 2, title: "Quick Math Speed Challenge", mode: "speed", time_limit_minutes: 10, question_limit: 8 }
]

export default function Dashboard() {
  const [analytics, setAnalytics] = useState(null)
  const [users, setUsers] = useState([])
  const [tests, setTests] = useState([])

  useEffect(() => {
    load()
  }, [])

  const load = async () => {
    try {
      const [analyticsRes, usersRes, testsRes] = await Promise.all([
        API.get("/analytics/me"),
        API.get("/auth/users"),
        API.get("/tests")
      ])
      setAnalytics(analyticsRes.data)
      setUsers(usersRes.data)
      setTests(testsRes.data)
    } catch (err) {
      setAnalytics(dummyAnalytics)
      setUsers(dummyUsers)
      setTests(dummyTests)
    }
  }

  const onlineUsers = useMemo(() => users.filter((user) => user.status === "online"), [users])
  const recentUsers = useMemo(() => [...users].sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, 5), [users])

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <p className="eyebrow">Live learning intelligence</p>
          <h1>Adaptive olympiad readiness, measured beyond marks.</h1>
        </div>
        <Link className="primary link-button" to="/test">Start Test <ArrowRight size={18} /></Link>
      </header>
      <section className="metric-grid">
        <div className="metric"><Gauge /><span>Accuracy</span><strong>{analytics ? `${Math.round(analytics.accuracy * 100)}%` : "--"}</strong></div>
        <div className="metric"><Radar /><span>Behavior Signals</span><strong>{analytics?.total_questions ?? 0} logs</strong></div>
        <div className="metric"><UsersRound /><span>JSON Users</span><strong>{users.length}</strong></div>
        <div className="metric"><UserRoundCheck /><span>Online Now</span><strong>{onlineUsers.length}</strong></div>
      </section>
      <section className="dashboard-grid">
        <div className="panel">
          <h2>Realtime Users</h2>
          <div className="user-list">
            {recentUsers.map((user) => (
              <div className="user-row" key={user.email}>
                <span className={user.status === "online" ? "status-dot online" : "status-dot"}></span>
                <div>
                  <strong>{user.name}</strong>
                  <small>{user.email}</small>
                </div>
                <em>{user.role}</em>
              </div>
            ))}
          </div>
        </div>
        <div className="panel">
          <h2>Active Assessment</h2>
          {tests.map((test) => (
            <div className="test-card" key={test.id}>
              <strong>{test.title}</strong>
              <span>{test.mode} • {test.time_limit_minutes} min • {test.question_limit} questions</span>
            </div>
          ))}
          <div className="quick-actions">
            <Link className="primary link-button" to="/test"><Sparkles size={18} />Begin Adaptive Test</Link>
            <Link className="ghost link-button" to="/analytics"><LineChart size={18} />View Analytics</Link>
          </div>
        </div>
      </section>
      <section className="workflow">
        <div><strong>1</strong><span>Student starts an adaptive diagnostic</span></div>
        <div><strong>2</strong><span>Every answer logs accuracy, speed, revisits, tab switches, and inactivity</span></div>
        <div><strong>3</strong><span>Difficulty changes in real time based on behavioral and correctness signals</span></div>
        <div><strong>4</strong><span>Analytics produce predictions, clusters, anomalies, and recommendations</span></div>
      </section>
    </div>
  )
}
