import React, { useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "ai_business_assistant_study_organizer";

const initialState = {
  timetable: [],
  tasks: [],
  exams: [],
  goals: [],
  attendance: [],
  notes: [],
};

const formatDateLabel = (date) => {
  if (!date) return "";
  return new Date(date).toLocaleDateString();
};

const daysBetweenToday = (date) => {
  if (!date) return null;
  const target = new Date(date);
  const now = new Date();
  target.setHours(0, 0, 0, 0);
  now.setHours(0, 0, 0, 0);
  return Math.round((target - now) / (1000 * 60 * 60 * 24));
};

const StudyOrganizerPanel = () => {
  const [state, setState] = useState(initialState);

  const [timetableItem, setTimetableItem] = useState({ title: "", day: "Monday", start: "", end: "" });
  const [taskItem, setTaskItem] = useState({ title: "", deadline: "", priority: "Medium" });
  const [examItem, setExamItem] = useState({ subject: "", examDate: "", revisionDate: "" });
  const [goalItem, setGoalItem] = useState({ title: "", period: "Daily", microTasks: "" });

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return;
    try {
      setState({ ...initialState, ...JSON.parse(stored) });
    } catch {
      setState(initialState);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const reminders = useMemo(() => {
    const examReminders = state.exams
      .map((exam) => [
        { text: `Exam: ${exam.subject} on ${formatDateLabel(exam.examDate)}`, daysLeft: daysBetweenToday(exam.examDate) },
        { text: `Revision: ${exam.subject} on ${formatDateLabel(exam.revisionDate)}`, daysLeft: daysBetweenToday(exam.revisionDate) },
      ])
      .flat()
      .filter((item) => item.daysLeft !== null && item.daysLeft >= 0 && item.daysLeft <= 7);

    const taskReminders = state.tasks
      .map((task) => ({ text: `Task: ${task.title} due ${formatDateLabel(task.deadline)}`, daysLeft: daysBetweenToday(task.deadline) }))
      .filter((item) => item.daysLeft !== null && item.daysLeft >= 0 && item.daysLeft <= 3);

    return [...examReminders, ...taskReminders].sort((a, b) => a.daysLeft - b.daysLeft);
  }, [state.exams, state.tasks]);

  const dashboard = useMemo(() => {
    const totalTasks = state.tasks.length;
    const completedTasks = state.tasks.filter((x) => x.done).length;
    const totalGoals = state.goals.length;
    const attendanceTotal = state.attendance.length;
    const attendancePresent = state.attendance.filter((x) => x.status === "Present").length;

    const taskCompletion = totalTasks ? Math.round((completedTasks / totalTasks) * 100) : 0;
    const attendanceRate = attendanceTotal ? Math.round((attendancePresent / attendanceTotal) * 100) : 0;

    let streak = 0;
    const sortedDates = [...state.attendance]
      .filter((x) => x.status === "Present")
      .map((x) => x.date)
      .sort((a, b) => new Date(b) - new Date(a));

    if (sortedDates.length > 0) {
      let cursor = new Date();
      cursor.setHours(0, 0, 0, 0);
      for (const d of sortedDates) {
        const date = new Date(d);
        date.setHours(0, 0, 0, 0);
        const diff = Math.round((cursor - date) / (1000 * 60 * 60 * 24));
        if (diff === 0 || diff === 1) {
          streak += 1;
          cursor = date;
        } else {
          break;
        }
      }
    }

    const points = completedTasks * 10 + attendancePresent * 5 + totalGoals * 20;

    return { totalTasks, completedTasks, taskCompletion, totalGoals, attendanceRate, streak, points };
  }, [state]);

  const addTimetable = () => {
    if (!timetableItem.title.trim() || !timetableItem.start || !timetableItem.end) return;
    setState((prev) => ({ ...prev, timetable: [...prev.timetable, { ...timetableItem, id: Date.now() }] }));
    setTimetableItem({ title: "", day: "Monday", start: "", end: "" });
  };

  const addTask = () => {
    if (!taskItem.title.trim() || !taskItem.deadline) return;
    setState((prev) => ({ ...prev, tasks: [...prev.tasks, { ...taskItem, done: false, id: Date.now() }] }));
    setTaskItem({ title: "", deadline: "", priority: "Medium" });
  };

  const toggleTask = (id) => {
    setState((prev) => ({ ...prev, tasks: prev.tasks.map((task) => (task.id === id ? { ...task, done: !task.done } : task)) }));
  };

  const addExam = () => {
    if (!examItem.subject.trim() || !examItem.examDate || !examItem.revisionDate) return;
    setState((prev) => ({ ...prev, exams: [...prev.exams, { ...examItem, id: Date.now() }] }));
    setExamItem({ subject: "", examDate: "", revisionDate: "" });
  };

  const addGoal = () => {
    if (!goalItem.title.trim()) return;
    const microTasks = goalItem.microTasks.split(",").map((x) => x.trim()).filter(Boolean);
    setState((prev) => ({ ...prev, goals: [...prev.goals, { ...goalItem, microTasks, id: Date.now() }] }));
    setGoalItem({ title: "", period: "Daily", microTasks: "" });
  };

  const markAttendance = (status) => {
    const today = new Date().toISOString().slice(0, 10);
    setState((prev) => {
      const others = prev.attendance.filter((x) => x.date !== today);
      return { ...prev, attendance: [...others, { id: Date.now(), date: today, status }] };
    });
  };

  const handleNotesUpload = (event) => {
    const files = Array.from(event.target.files || []);
    if (!files.length) return;
    const mapped = files.map((file) => ({
      id: `${Date.now()}-${file.name}`,
      name: file.name,
      type: file.type || "unknown",
      uploadedAt: new Date().toISOString(),
    }));
    setState((prev) => ({ ...prev, notes: [...mapped, ...prev.notes].slice(0, 30) }));
    event.target.value = "";
  };

  return (
    <section className="study-panel">
      <h3>Study Organizer</h3>
      <p className="muted-text">Timetable, tasks, exams, reminders, attendance, notes, and goals in one place.</p>

      <div className="widget-grid">
        <div className="widget-card"><strong>Points</strong><p>{dashboard.points}</p></div>
        <div className="widget-card"><strong>Streak</strong><p>{dashboard.streak} day(s)</p></div>
        <div className="widget-card"><strong>Task Completion</strong><p>{dashboard.taskCompletion}%</p></div>
        <div className="widget-card"><strong>Attendance</strong><p>{dashboard.attendanceRate}%</p></div>
      </div>

      <div className="study-card">
        <strong>Dashboard (Visual Graphs)</strong>
        <div className="progress-row"><span>Tasks</span><div className="progress-bar"><div style={{ width: `${dashboard.taskCompletion}%` }} /></div></div>
        <div className="progress-row"><span>Attendance</span><div className="progress-bar"><div style={{ width: `${dashboard.attendanceRate}%` }} /></div></div>
      </div>

      <div className="study-card">
        <strong>Reminders & Notifications</strong>
        {reminders.length === 0 ? <p>No upcoming reminders in the next few days.</p> : (
          <ul>{reminders.map((r, idx) => <li key={`${r.text}-${idx}`}>{r.text} ({r.daysLeft} day(s) left)</li>)}</ul>
        )}
      </div>

      <div className="study-card">
        <strong>Attendance Tracker</strong>
        <div className="inline-actions">
          <button onClick={() => markAttendance("Present")}>Mark Present Today</button>
          <button onClick={() => markAttendance("Absent")}>Mark Absent Today</button>
        </div>
        <ul>
          {state.attendance.sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 10).map((entry) => (
            <li key={`${entry.date}-${entry.status}`}>{formatDateLabel(entry.date)} - {entry.status}</li>
          ))}
        </ul>
      </div>

      <div className="study-card">
        <strong>Notes Upload (PDF/Image)</strong>
        <input type="file" accept="application/pdf,image/*" multiple onChange={handleNotesUpload} />
        <ul>
          {state.notes.map((note) => (
            <li key={note.id}>{note.name} ({note.type}) - {formatDateLabel(note.uploadedAt)}</li>
          ))}
        </ul>
      </div>

      <div className="study-card">
        <strong>Timetable / Schedule</strong>
        <div className="study-form compact">
          <input placeholder="Class / Session title" value={timetableItem.title} onChange={(e) => setTimetableItem({ ...timetableItem, title: e.target.value })} />
          <select value={timetableItem.day} onChange={(e) => setTimetableItem({ ...timetableItem, day: e.target.value })}>
            {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map((d) => <option key={d}>{d}</option>)}
          </select>
          <input type="time" value={timetableItem.start} onChange={(e) => setTimetableItem({ ...timetableItem, start: e.target.value })} />
          <input type="time" value={timetableItem.end} onChange={(e) => setTimetableItem({ ...timetableItem, end: e.target.value })} />
          <button onClick={addTimetable}>Add Schedule</button>
        </div>
        <ul>{state.timetable.map((item) => <li key={item.id}>{item.day}: {item.title} ({item.start}-{item.end})</li>)}</ul>
      </div>

      <div className="study-card">
        <strong>Task & Assignment Management</strong>
        <div className="study-form compact">
          <input placeholder="Homework / Assignment / Project" value={taskItem.title} onChange={(e) => setTaskItem({ ...taskItem, title: e.target.value })} />
          <input type="date" value={taskItem.deadline} onChange={(e) => setTaskItem({ ...taskItem, deadline: e.target.value })} />
          <select value={taskItem.priority} onChange={(e) => setTaskItem({ ...taskItem, priority: e.target.value })}>
            <option>High</option><option>Medium</option><option>Low</option>
          </select>
          <button onClick={addTask}>Add Task</button>
        </div>
        <ul>
          {state.tasks.map((task) => (
            <li key={task.id}><label><input type="checkbox" checked={task.done} onChange={() => toggleTask(task.id)} /> {task.title} - {task.priority} - due {formatDateLabel(task.deadline)}</label></li>
          ))}
        </ul>
      </div>

      <div className="study-card">
        <strong>Exam Planner</strong>
        <div className="study-form compact">
          <input placeholder="Exam subject" value={examItem.subject} onChange={(e) => setExamItem({ ...examItem, subject: e.target.value })} />
          <input type="date" value={examItem.examDate} onChange={(e) => setExamItem({ ...examItem, examDate: e.target.value })} />
          <input type="date" value={examItem.revisionDate} onChange={(e) => setExamItem({ ...examItem, revisionDate: e.target.value })} />
          <button onClick={addExam}>Add Exam</button>
        </div>
        <ul>{state.exams.map((exam) => <li key={exam.id}>{exam.subject} - Exam: {formatDateLabel(exam.examDate)} - Revision: {formatDateLabel(exam.revisionDate)}</li>)}</ul>
      </div>

      <div className="study-card">
        <strong>Goal Setting</strong>
        <div className="study-form compact">
          <input placeholder="Goal title" value={goalItem.title} onChange={(e) => setGoalItem({ ...goalItem, title: e.target.value })} />
          <select value={goalItem.period} onChange={(e) => setGoalItem({ ...goalItem, period: e.target.value })}><option>Daily</option><option>Weekly</option></select>
          <input placeholder="Breakdown tasks (comma separated)" value={goalItem.microTasks} onChange={(e) => setGoalItem({ ...goalItem, microTasks: e.target.value })} />
          <button onClick={addGoal}>Add Goal</button>
        </div>
        <ul>
          {state.goals.map((goal) => (
            <li key={goal.id}>[{goal.period}] {goal.title}
              {goal.microTasks?.length > 0 && <ul>{goal.microTasks.map((task) => <li key={`${goal.id}-${task}`}>{task}</li>)}</ul>}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default StudyOrganizerPanel;
