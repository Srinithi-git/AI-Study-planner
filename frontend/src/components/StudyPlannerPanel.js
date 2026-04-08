import React, { useMemo, useState } from "react";
import { fetchStudyIdeas, generateStudyPlan } from "../api";

const buildLocalPlan = (goal, days, hoursPerDay) => {
  const totalHours = days * hoursPerDay;
  const foundationDays = Math.max(1, Math.round(days * 0.3));
  const practiceDays = Math.max(1, Math.round(days * 0.5));
  const revisionDays = Math.max(1, days - foundationDays - practiceDays);

  return {
    goal,
    days,
    hoursPerDay,
    totalHours,
    weeklyFocus: [
      `Foundation (${foundationDays} days): learn core concepts for ${goal}`,
      `Practice (${practiceDays} days): solve tasks and build mini projects`,
      `Revision (${revisionDays} days): mock tests, recap weak topics, interview Q&A`,
    ],
    dailyTemplate: [
      "20 min: quick revision of previous day",
      "60-90 min: focused concept learning",
      "45-60 min: problem solving or implementation",
      "15 min: notes + plan next day",
    ],
  };
};

const smartSuggestions = (goal) => {
  const g = goal.toLowerCase();
  const base = [
    { task: "Review yesterday notes", priority: "Medium" },
    { task: "Solve 2 practice problems", priority: "High" },
    { task: "Create short summary notes", priority: "Low" },
  ];

  if (g.includes("java") || g.includes("spring")) {
    return [
      { task: "Build one REST endpoint and test it", priority: "High" },
      { task: "Practice 5 Java core interview questions", priority: "High" },
      { task: "Revise Spring annotations cheat sheet", priority: "Medium" },
      ...base,
    ];
  }

  if (g.includes("react") || g.includes("frontend")) {
    return [
      { task: "Build one reusable component with props", priority: "High" },
      { task: "Practice hooks: useState/useEffect exercise", priority: "High" },
      { task: "Refactor one screen for responsive UI", priority: "Medium" },
      ...base,
    ];
  }

  return [
    { task: "Define top 3 outcomes for this week", priority: "High" },
    { task: "Complete one focused deep-work session", priority: "High" },
    { task: "Create flashcards for key concepts", priority: "Medium" },
    ...base,
  ];
};

const quickDoubtReply = (question) => {
  const q = question.toLowerCase();
  if (q.includes("how to start")) return "Start with basics for 3 days, then switch to daily practice + revision cycle.";
  if (q.includes("revision")) return "Use 1-3-7 revision rule: revise after 1 day, 3 days, and 7 days.";
  if (q.includes("time") || q.includes("manage")) return "Use 90-minute deep work blocks and keep phone away during sessions.";
  if (q.includes("stress") || q.includes("anxious")) return "Break tasks into 25-min sessions, start with easiest task, and track wins daily.";
  return "Focus on one topic at a time, practice immediately, and end with a quick recap note.";
};

const StudyPlannerPanel = () => {
  const [goal, setGoal] = useState("Java Spring Boot interview prep");
  const [days, setDays] = useState(30);
  const [hoursPerDay, setHoursPerDay] = useState(2);
  const [plan, setPlan] = useState(null);
  const [ideas, setIdeas] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [mode, setMode] = useState("Not generated yet");
  const [doubt, setDoubt] = useState("");
  const [doubtReply, setDoubtReply] = useState("");

  const suggestions = useMemo(() => smartSuggestions(goal), [goal]);

  const priorityReminders = useMemo(() => {
    return suggestions
      .filter((s) => s.priority === "High")
      .slice(0, 3)
      .map((s, i) => `Priority ${i + 1}: ${s.task}`);
  }, [suggestions]);

  const handleGeneratePlan = async () => {
    const parsedDays = Number(days);
    const parsedHours = Number(hoursPerDay);

    if (!goal.trim() || parsedDays < 1 || parsedHours < 1) {
      setError("Enter valid goal, days, and hours/day.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      const response = await generateStudyPlan({
        goal: goal.trim(),
        days: parsedDays,
        hoursPerDay: parsedHours,
      });
      setPlan(response.data);
      setMode("Generated from backend API");
    } catch {
      // Always generate a usable local plan even when backend/API is unavailable.
      setPlan(buildLocalPlan(goal.trim(), parsedDays, parsedHours));
      setMode("Generated locally (offline fallback)");
      setError("");
    } finally {
      setLoading(false);
    }
  };

  const handleLoadIdeas = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await fetchStudyIdeas();
      setIdeas(response.data.ideas || []);
    } catch (err) {
      setError(err?.response?.data?.error || "Failed to load study ideas.");
    } finally {
      setLoading(false);
    }
  };

  const handleAskDoubt = () => {
    if (!doubt.trim()) return;
    setDoubtReply(quickDoubtReply(doubt));
  };

  return (
    <section className="study-panel">
      <h3>Study Planner</h3>
      <div className="study-form">
        <input value={goal} onChange={(e) => setGoal(e.target.value)} placeholder="Your study goal" />
        <input type="number" min="1" max="365" value={days} onChange={(e) => setDays(e.target.value)} placeholder="Days" />
        <input type="number" min="1" max="16" value={hoursPerDay} onChange={(e) => setHoursPerDay(e.target.value)} placeholder="Hours per day" />
        <button onClick={handleGeneratePlan} disabled={loading}>Auto-generate Study Plan</button>
        <button onClick={handleLoadIdeas} disabled={loading}>Load Study Ideas</button>
      </div>

      {error && <p className="error-text">{error}</p>}

      <div className="study-card">
        <strong>Priority-based Reminders</strong>
        <ul>
          {priorityReminders.map((r) => <li key={r}>{r}</li>)}
        </ul>
      </div>

      <div className="study-card">
        <strong>Smart Task Suggestions</strong>
        <ul>
          {suggestions.map((item) => <li key={`${item.task}-${item.priority}`}>{item.task} ({item.priority})</li>)}
        </ul>
      </div>

      <div className="study-card">
        <strong>Chatbot for Doubts</strong>
        <div className="inline-actions">
          <input
            value={doubt}
            onChange={(e) => setDoubt(e.target.value)}
            placeholder="Ask study doubt (e.g., how to revise fast?)"
          />
          <button onClick={handleAskDoubt}>Ask</button>
        </div>
        {doubtReply && <p>{doubtReply}</p>}
      </div>

      {plan && (
        <div className="study-card">
          <strong>Plan for: {plan.goal}</strong>
          <p className="muted-text">{mode}</p>
          <p>Total Hours: {plan.totalHours}</p>
          <p>Duration: {plan.days} days ({plan.hoursPerDay}h/day)</p>
          <p>Weekly Focus:</p>
          <ul>
            {plan.weeklyFocus?.map((item) => <li key={item}>{item}</li>)}
          </ul>
          <p>Daily Template:</p>
          <ul>
            {plan.dailyTemplate?.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </div>
      )}

      {ideas.length > 0 && (
        <div className="study-card">
          <strong>Study Planner Ideas</strong>
          {ideas.map((idea) => (
            <div key={idea.title} className="idea-item">
              <p><strong>{idea.title}</strong> - {idea.description}</p>
              <ul>
                {idea.steps?.map((step) => <li key={step}>{step}</li>)}
              </ul>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};

export default StudyPlannerPanel;
