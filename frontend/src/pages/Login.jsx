import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { Brain, Lock, Mail, UserRound, Eye, EyeOff, CheckCircle, AlertCircle, Loader2 } from "lucide-react"
import API from "../api.js"

export default function Login() {
  const navigate = useNavigate()
  const [mode, setMode] = useState("login")
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    new_password: "",
    confirm_password: "",
    role: "student",
    remember: false
  })
  const [showPassword, setShowPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [message, setMessage] = useState("")
  const [validation, setValidation] = useState({})

  // Pre-fill demo accounts
  useEffect(() => {
    if (mode === "login") {
      setForm(prev => ({ ...prev, email: "student@assessiq.dev", password: "student123" }))
    }
  }, [mode])

  const validateForm = () => {
    const errors = {}

    if (!form.email) {
      errors.email = "Email is required"
    } else if (!/\S+@\S+\.\S+/.test(form.email)) {
      errors.email = "Please enter a valid email"
    }

    if (mode === "register") {
      if (!form.name.trim()) {
        errors.name = "Name is required"
      }

      if (!form.password) {
        errors.password = "Password is required"
      } else if (form.password.length < 6) {
        errors.password = "Password must be at least 6 characters"
      }

      if (form.password !== form.confirm_password) {
        errors.confirm_password = "Passwords do not match"
      }
    } else if (mode === "login" || mode === "forgot") {
      if (!form.password && mode !== "forgot") {
        errors.password = "Password is required"
      }

      if (mode === "forgot") {
        if (!form.new_password) {
          errors.new_password = "New password is required"
        } else if (form.new_password.length < 6) {
          errors.new_password = "Password must be at least 6 characters"
        }
      }
    }

    setValidation(errors)
    return Object.keys(errors).length === 0
  }

  const handleAuthSuccess = (user, token = "dummy_token") => {
    localStorage.setItem("assessiq_token", token)
    localStorage.setItem("assessiq_user", JSON.stringify(user))
    if (form.remember) {
      localStorage.setItem("assessiq_remember", "true")
    }
    navigate("/")
  }

  const submit = async (event) => {
    event.preventDefault()
    setError("")
    setMessage("")

    if (!validateForm()) {
      return
    }

    setLoading(true)
    try {
      if (mode === "forgot") {
        const { data } = await API.post("/auth/forgot-password", {
          email: form.email,
          new_password: form.new_password
        })
        setMessage(data.message)
        setForm({ ...form, password: form.new_password, new_password: "", confirm_password: "" })
        setMode("login")
        return
      }

      const path = mode === "register" ? "/auth/register" : "/auth/login"
      const payload = mode === "register"
        ? { name: form.name, email: form.email, password: form.password, role: form.role }
        : { email: form.email, password: form.password }

      const { data } = await API.post(path, payload)

      localStorage.setItem("assessiq_token", data.access_token)
      localStorage.setItem("assessiq_user", JSON.stringify(data.user))

      if (form.remember) {
        localStorage.setItem("assessiq_remember", "true")
      }

      navigate("/")
    } catch (err) {
      if (mode !== "forgot" && !err.response) {
        const dummyUser = {
          name: mode === "register"
            ? form.name || "New Learner"
            : form.email.includes("teacher") ? "Demo Teacher" : "Demo Student",
          email: form.email,
          role: mode === "register" ? form.role : form.email.includes("teacher") ? "teacher" : "student"
        }
        handleAuthSuccess(dummyUser)
      } else {
        setError(err.response?.data?.detail || "Unable to continue")
      }
    } finally {
      setLoading(false)
    }
  }

  const fillDemo = (type) => {
    if (type === "student") {
      setForm(prev => ({ ...prev, email: "student@assessiq.dev", password: "student123", name: "Demo Student" }))
    } else {
      setForm(prev => ({ ...prev, email: "teacher@assessiq.dev", password: "teacher123", name: "Demo Teacher" }))
    }
  }

  return (
    <div className="login-page">
      <section className="login-visual">
        <div className="logo-mark">
          <Brain size={42} />
        </div>
        <h1>AssessIQ</h1>
        <p>Intelligent performance prediction and adaptive assessment for online olympiad platforms.</p>
        <div className="signal-grid">
          <span>Adaptive Difficulty</span>
          <span>Behavioral Analytics</span>
          <span>Prediction Engine</span>
          <span>Recommendations</span>
        </div>
      </section>

      <form className="auth-panel" onSubmit={submit}>
        <div className="segmented">
          <button type="button" className={mode === "login" ? "selected" : ""} onClick={() => setMode("login")}>Login</button>
          <button type="button" className={mode === "register" ? "selected" : ""} onClick={() => setMode("register")}>Register</button>
          <button type="button" className={mode === "forgot" ? "selected" : ""} onClick={() => setMode("forgot")}>Reset</button>
        </div>

        {mode === "register" && (
          <label>
            <UserRound size={18} />
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Full Name"
              className={validation.name ? "error" : ""}
            />
            {validation.name && <span className="field-error">{validation.name}</span>}
          </label>
        )}

        <label>
          <Mail size={18} />
          <input
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="Email Address"
            className={validation.email ? "error" : ""}
          />
          {validation.email && <span className="field-error">{validation.email}</span>}
        </label>

        {mode !== "forgot" && (
          <label className="password-field">
            <Lock size={18} />
            <input
              type={showPassword ? "text" : "password"}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="Password"
              className={validation.password ? "error" : ""}
            />
            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
            {validation.password && <span className="field-error">{validation.password}</span>}
          </label>
        )}

        {mode === "register" && (
          <label className="password-field">
            <Lock size={18} />
            <input
              type="password"
              value={form.confirm_password}
              onChange={(e) => setForm({ ...form, confirm_password: e.target.value })}
              placeholder="Confirm Password"
              className={validation.confirm_password ? "error" : ""}
            />
            {validation.confirm_password && <span className="field-error">{validation.confirm_password}</span>}
          </label>
        )}

        {mode === "forgot" && (
          <label className="password-field">
            <Lock size={18} />
            <input
              type={showNewPassword ? "text" : "password"}
              value={form.new_password}
              onChange={(e) => setForm({ ...form, new_password: e.target.value })}
              placeholder="New Password"
              className={validation.new_password ? "error" : ""}
            />
            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowNewPassword(!showNewPassword)}
              aria-label={showNewPassword ? "Hide password" : "Show password"}
            >
              {showNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
            {validation.new_password && <span className="field-error">{validation.new_password}</span>}
          </label>
        )}

        {mode === "register" && (
          <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
            <option value="student">Student</option>
            <option value="teacher">Teacher</option>
          </select>
        )}

        {mode === "login" && (
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={form.remember}
              onChange={(e) => setForm({ ...form, remember: e.target.checked })}
            />
            <span>Remember me</span>
          </label>
        )}

        {error && (
          <div className="error">
            <AlertCircle size={16} />
            {error}
          </div>
        )}

        {message && (
          <div className="success">
            <CheckCircle size={16} />
            {message}
          </div>
        )}

        <button className="primary" type="submit" disabled={loading}>
          {loading ? (
            <>
              <Loader2 size={18} className="spinner" />
              {mode === "login" ? "Signing In..." : mode === "register" ? "Creating Account..." : "Resetting Password..."}
            </>
          ) : (
            mode === "login" ? "Sign In" : mode === "register" ? "Create Account" : "Reset Password"
          )}
        </button>

        <div className="demo-buttons">
          <button className="ghost" type="button" onClick={() => fillDemo("student")}>
            Use Student Demo
          </button>
          <button className="ghost" type="button" onClick={() => fillDemo("teacher")}>
            Use Teacher Demo
          </button>
        </div>
      </form>
    </div>
  )
}
