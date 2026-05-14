import { useEffect, useMemo, useRef, useState } from "react"
import { useNavigate } from "react-router-dom"
import { Clock, Eye, Save, Send, Zap } from "lucide-react"
import API from "../api.js"

const letters = ["A", "B", "C", "D"]

const dummyQuestions = [
  {
    id: 0,
    text: "What is 18 + 27?",
    options: ["35", "45", "55", "40"],
    topic: "Arithmetic",
    subtopic: "Addition",
    difficulty: 1,
    correct_option: "B",
    explanation: "Add tens and ones separately: 10+20 and 8+7."
  },
  {
    id: 1,
    text: "If x + 9 = 21, what is x?",
    options: ["10", "11", "12", "13"],
    topic: "Algebra",
    subtopic: "Linear equations",
    difficulty: 1,
    correct_option: "C",
    explanation: "Subtract 9 from both sides."
  },
  {
    id: 2,
    text: "A triangle has angles 50 and 60 degrees. Find the third angle.",
    options: ["60", "70", "80", "90"],
    topic: "Geometry",
    subtopic: "Angles",
    difficulty: 2,
    correct_option: "B",
    explanation: "Angles in a triangle add to 180 degrees."
  }
]

export default function TestInterface() {
  const navigate = useNavigate()
  const [question, setQuestion] = useState(null)
  const [attemptId, setAttemptId] = useState(null)
  const [selected, setSelected] = useState("")
  const [difficulty, setDifficulty] = useState(2)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [offlineMode, setOfflineMode] = useState(false)
  const [dummyIndex, setDummyIndex] = useState(0)
  const [elapsed, setElapsed] = useState(0)
  const [answerChanges, setAnswerChanges] = useState(0)
  const [revisitCount, setRevisitCount] = useState(0)
  const [tabSwitches, setTabSwitches] = useState(0)
  const [inactivity, setInactivity] = useState(0)
  const startedAt = useRef(Date.now())
  const lastActive = useRef(Date.now())

  useEffect(() => {
    start()
  }, [])

  useEffect(() => {
    const tick = setInterval(() => {
      setElapsed(Math.floor((Date.now() - startedAt.current) / 1000))
      if (Date.now() - lastActive.current > 15000) setInactivity((value) => value + 1)
    }, 1000)
    const activity = () => {
      lastActive.current = Date.now()
    }
    const visibility = () => {
      if (document.hidden) setTabSwitches((value) => value + 1)
    }
    window.addEventListener("mousemove", activity)
    window.addEventListener("keydown", activity)
    document.addEventListener("visibilitychange", visibility)
    return () => {
      clearInterval(tick)
      window.removeEventListener("mousemove", activity)
      window.removeEventListener("keydown", activity)
      document.removeEventListener("visibilitychange", visibility)
    }
  }, [])

  const timer = useMemo(() => {
    const min = String(Math.floor(elapsed / 60)).padStart(2, "0")
    const sec = String(elapsed % 60).padStart(2, "0")
    return `${min}:${sec}`
  }, [elapsed])

  const start = async () => {
    setError("")
    try {
      const { data } = await API.post("/tests/start", { test_id: 1 })
      if (!data.question) {
        throw new Error("No questions available")
      }
      setAttemptId(data.attempt_id)
      setQuestion(data.question)
      setOfflineMode(false)
      setDummyIndex(0)
      resetQuestionState()
    } catch (err) {
      const fallback = dummyQuestions[0]
      setAttemptId("offline")
      setQuestion(fallback)
      setDifficulty(fallback.difficulty)
      setOfflineMode(true)
      setDummyIndex(0)
      resetQuestionState()
    }
  }

  const resetQuestionState = () => {
    startedAt.current = Date.now()
    lastActive.current = Date.now()
    setElapsed(0)
    setSelected("")
    setResult(null)
    setAnswerChanges(0)
    setRevisitCount(0)
    setTabSwitches(0)
    setInactivity(0)
  }

  const choose = (letter) => {
    if (selected && selected !== letter) setAnswerChanges((value) => value + 1)
    if (selected === letter) setRevisitCount((value) => value + 1)
    setSelected(letter)
  }

  const submit = async () => {
    if (!selected || !question || loading) return
    setLoading(true)
    const time_taken = (Date.now() - startedAt.current) / 1000

    if (offlineMode) {
      const is_correct = selected === question.correct_option
      const feedback = {
        completed: dummyIndex >= dummyQuestions.length - 1,
        is_correct,
        explanation: question.explanation,
        score: Math.round((is_correct ? 100 : 0)),
        next_question: dummyQuestions[Math.min(dummyIndex + 1, dummyQuestions.length - 1)],
        difficulty: question.difficulty
      }
      setResult({ is_correct, explanation: question.explanation })
      setDifficulty(question.difficulty)
      setLoading(false)
      setTimeout(() => {
        if (feedback.completed) navigate("/analytics")
        else {
          setDummyIndex((v) => v + 1)
          setQuestion(feedback.next_question)
          resetQuestionState()
        }
      }, 1100)
      return
    }

    try {
      const { data } = await API.post("/tests/answer", {
        attempt_id: attemptId,
        question_id: question.id,
        selected_option: selected,
        time_taken,
        revisit_count: revisitCount,
        answer_changes: answerChanges,
        tab_switches: tabSwitches,
        inactivity_seconds: inactivity
      })
      setResult(data)
      setDifficulty(data.difficulty)
      setLoading(false)
      setTimeout(() => {
        if (data.completed) navigate("/analytics")
        else {
          setQuestion(data.next_question)
          resetQuestionState()
        }
      }, 1100)
    } catch (err) {
      setError("Unable to submit answer. Please try again.")
      setLoading(false)
    }
  }

  if (!question) return <div className="page"><div className="loading">Preparing adaptive test...</div></div>

  return (
    <div className="page test-page">
      <header className="test-topbar">
        <div><p className="eyebrow">Adaptive test</p><h1>{question.topic}</h1></div>
        <div className="test-stats">
          <span><Clock size={17} />{timer}</span>
          <span><Zap size={17} />Level {difficulty}</span>
          <span><Eye size={17} />{tabSwitches}</span>
          <span><Save size={17} />Auto-save</span>
        </div>
      </header>
      {error && <div className="error" style={{ marginBottom: 16 }}>{error}</div>}
      <section className="question-zone">
        <div className="question-meta">
          <span>{question.subtopic}</span>
          <span>Difficulty {question.difficulty}</span>
        </div>
        <h2>{question.text}</h2>
        <div className="options">
          {question.options.map((option, index) => (
            <button key={option} className={selected === letters[index] ? "option selected" : "option"} onClick={() => choose(letters[index])}>
              <strong>{letters[index]}</strong>
              <span>{option}</span>
            </button>
          ))}
        </div>
        {result && <div className={result.is_correct ? "feedback good" : "feedback bad"}>{result.is_correct ? "Correct" : "Needs review"}: {result.explanation}</div>}
        <button className="primary submit-answer" onClick={submit} disabled={!selected || loading}><Send size={18} />Submit Answer</button>
      </section>
    </div>
  )
}

