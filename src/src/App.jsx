
import { useEffect, useMemo, useState } from "react";
import {
  AlarmClock, BookOpen, Check, CheckCircle2, Circle,
  Clock3, Flame, LayoutDashboard, Plus, Search, Settings2,
  Sparkles, Target, Trash2, X
} from "lucide-react";

function today() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
}
function tomorrow() {
  const d = new Date(); d.setDate(d.getDate()+1);
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
}
const starterSubjects = [
  { id: "s1", name: "Mathematics", color: "#8b7cf6" },
  { id: "s2", name: "Computer Science", color: "#35b7a4" },
  { id: "s3", name: "Physics", color: "#f3a64a" }
];
const starterTasks = [
  { id: "t1", title: "Review lecture notes", subjectId: "s1", date: today(), priority: "High", done: false, minutes: 45 },
  { id: "t2", title: "Finish problem set", subjectId: "s2", date: today(), priority: "Medium", done: false, minutes: 60 },
  { id: "t3", title: "Read chapter 4", subjectId: "s3", date: tomorrow(), priority: "Low", done: true, minutes: 30 }
];
function readStorage(key, fallback) {
  try { const value = localStorage.getItem(key); return value ? JSON.parse(value) : fallback; }
  catch { return fallback; }
}
function prettyDate(date) {
  if (date === today()) return "Today";
  if (date === tomorrow()) return "Tomorrow";
  return new Date(`${date}T00:00:00`).toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export default function App() {
  const [subjects, setSubjects] = useState(() => readStorage("studyflow-subjects", starterSubjects));
  const [tasks, setTasks] = useState(() => readStorage("studyflow-tasks", starterTasks));
  const [activeView, setActiveView] = useState("overview");
  const [filter, setFilter] = useState("All tasks");
  const [search, setSearch] = useState("");
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [showSubjectForm, setShowSubjectForm] = useState(false);
  const [newSubject, setNewSubject] = useState("");
  const [form, setForm] = useState({ title: "", subjectId: starterSubjects[0].id, date: today(), priority: "Medium", minutes: 30 });
  const [focusMinutes, setFocusMinutes] = useState(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [timerRunning, setTimerRunning] = useState(false);
  const [sessionDone, setSessionDone] = useState(false);

  useEffect(() => localStorage.setItem("studyflow-subjects", JSON.stringify(subjects)), [subjects]);
  useEffect(() => localStorage.setItem("studyflow-tasks", JSON.stringify(tasks)), [tasks]);
  useEffect(() => {
    if (!timerRunning) return;
    const timer = setInterval(() => setSecondsLeft(s => {
      if (s <= 1) { setTimerRunning(false); setSessionDone(true); return 0; }
      return s - 1;
    }), 1000);
    return () => clearInterval(timer);
  }, [timerRunning]);

  const completed = tasks.filter(t => t.done).length;
  const progress = tasks.length ? Math.round(completed / tasks.length * 100) : 0;
  const visibleTasks = useMemo(() => tasks.filter(task => {
    const subject = subjects.find(s => s.id === task.subjectId);
    const matchesSearch = `${task.title} ${subject?.name || ""}`.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === "All tasks" || (filter === "Completed" ? task.done : !task.done);
    const matchesView = activeView !== "today" || task.date === today();
    const matchesSubject = activeView !== "subjects" || true;
    return matchesSearch && matchesFilter && matchesView && matchesSubject;
  }).sort((a,b) => a.date.localeCompare(b.date)), [tasks, subjects, search, filter, activeView]);

  function addTask(e) {
    e.preventDefault();
    if (!form.title.trim()) return;
    setTasks(prev => [{ ...form, id: crypto.randomUUID(), title: form.title.trim(), done: false, minutes: Number(form.minutes) }, ...prev]);
    setForm(f => ({ ...f, title: "" }));
    setShowTaskForm(false);
  }
  function toggleTask(id) { setTasks(prev => prev.map(t => t.id === id ? { ...t, done: !t.done } : t)); }
  function deleteTask(id) { setTasks(prev => prev.filter(t => t.id !== id)); }
  function addSubject(e) {
    e.preventDefault();
    if (!newSubject.trim()) return;
    const colors = ["#8b7cf6", "#35b7a4", "#f3a64a", "#e879a7", "#5b9ded"];
    setSubjects(prev => [...prev, { id: crypto.randomUUID(), name: newSubject.trim(), color: colors[prev.length % colors.length] }]);
    setNewSubject(""); setShowSubjectForm(false);
  }
  function setTimer(value) {
    setFocusMinutes(value); setSecondsLeft(value * 60); setTimerRunning(false); setSessionDone(false);
  }
  const currentTitle = activeView === "today" ? "Today's plan" : activeView === "subjects" ? "Your subjects" : "Your overview";

  return <div className="app-shell">
    <aside className="sidebar">
      <a className="brand" href="#" onClick={e => {e.preventDefault(); setActiveView("overview");}}>
        <span className="brand-mark"><Sparkles size={20}/></span><span>studyflow</span>
      </a>
      <div className="workspace-label">WORKSPACE</div>
      <nav>
        <button className={`nav-item ${activeView === "overview" ? "active" : ""}`} onClick={() => setActiveView("overview")}><LayoutDashboard size={18}/> Overview</button>
        <button className={`nav-item ${activeView === "today" ? "active" : ""}`} onClick={() => setActiveView("today")}><CheckCircle2 size={18}/> Today's tasks</button>
        <button className={`nav-item ${activeView === "subjects" ? "active" : ""}`} onClick={() => setActiveView("subjects")}><BookOpen size={18}/> Subjects</button>
      </nav>
      <div className="sidebar-section">
        <div className="section-heading"><span>MY SUBJECTS</span><button className="icon-button tiny" aria-label="Add subject" onClick={() => setShowSubjectForm(true)}><Plus size={16}/></button></div>
        {subjects.map(s => <div className="subject-link" key={s.id}><span className="subject-dot" style={{background:s.color}}/>{s.name}<span className="subject-count">{tasks.filter(t=>t.subjectId===s.id).length}</span></div>)}
        {subjects.length === 0 && <p className="muted small">Add your first subject.</p>}
      </div>
      <div className="sidebar-bottom">
        <div className="mini-tip"><span className="tip-icon"><Flame size={17}/></span><div><strong>Small steps add up.</strong><p>Stay consistent, one session at a time.</p></div></div>
        <div className="profile"><div className="avatar">S</div><div><strong>My workspace</strong><span>Personal account</span></div><Settings2 size={17} className="profile-settings"/></div>
      </div>
    </aside>

    <main className="main-content">
      <header className="topbar">
        <div className="breadcrumb">Workspace <span>/</span> <strong>{activeView === "overview" ? "Overview" : activeView === "today" ? "Today's tasks" : "Subjects"}</strong></div>
        <div className="top-actions"><span className="date-label">{new Date().toLocaleDateString(undefined,{weekday:"short",month:"short",day:"numeric"})}</span><button className="primary-button top-add" onClick={() => setShowTaskForm(true)}><Plus size={17}/> Add task</button></div>
      </header>

      <div className="page-wrap">
        <section className="welcome-row">
          <div><div className="eyebrow">YOUR PERSONAL STUDY SPACE</div><h1>{currentTitle}<span className="wave">✦</span></h1><p className="subtitle">{activeView === "today" ? "A clear plan makes it easier to get started." : "Make space for focused work and meaningful progress."}</p></div>
          <div className="welcome-art"><div className="art-orbit orbit-one"/><div className="art-orbit orbit-two"/><div className="art-book"><BookOpen size={35}/></div><span className="art-star star-a">✦</span><span className="art-star star-b">✧</span></div>
        </section>

        {activeView !== "subjects" && <section className="stats-grid">
          <div className="stat-card"><div className="stat-icon purple"><Target size={19}/></div><div><span className="stat-label">Total tasks</span><strong>{tasks.length}</strong><small>Across all subjects</small></div></div>
          <div className="stat-card"><div className="stat-icon green"><Check size={19}/></div><div><span className="stat-label">Completed</span><strong>{completed}</strong><small>Nice work so far</small></div></div>
          <div className="stat-card"><div className="stat-icon orange"><Clock3 size={19}/></div><div><span className="stat-label">Remaining</span><strong>{tasks.length-completed}</strong><small>One task at a time</small></div></div>
          <div className="stat-card progress-stat"><div className="progress-ring" style={{"--progress":`${progress}%`}}><span>{progress}%</span></div><div><span className="stat-label">Overall progress</span><strong>{progress}%</strong><small>Keep the momentum</small></div></div>
        </section>}

        <div className="content-grid">
          <section className="panel task-panel">
            <div className="panel-header"><div><h2>{activeView === "subjects" ? "Subject library" : "Tasks"}</h2><p>{activeView === "subjects" ? "Organise your learning areas." : "Keep your next steps clear and manageable."}</p></div>{activeView === "subjects" ? <button className="secondary-button" onClick={() => setShowSubjectForm(true)}><Plus size={16}/> Add subject</button> : <button className="secondary-button" onClick={() => setShowTaskForm(true)}><Plus size={16}/> New task</button>}</div>
            {activeView === "subjects" ? <div className="subject-grid">{subjects.map(s=><div className="subject-card" key={s.id}><span className="large-subject-dot" style={{background:s.color}}/><h3>{s.name}</h3><p>{tasks.filter(t=>t.subjectId===s.id).length} tasks</p><div className="subject-progress"><span style={{width:`${tasks.filter(t=>t.subjectId===s.id).length ? tasks.filter(t=>t.subjectId===s.id&&t.done).length/tasks.filter(t=>t.subjectId===s.id).length*100 : 0}%`,background:s.color}}/></div></div>)}{!subjects.length&&<div className="empty-state">No subjects yet. Add one to organise your tasks.</div>}</div> : <>
              <div className="task-toolbar"><div className="filter-tabs">{["All tasks","Pending","Completed"].map(f=><button key={f} className={filter===f?"selected":""} onClick={()=>setFilter(f)}>{f}</button>)}</div><label className="search-box"><Search size={15}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search tasks"/></label></div>
              <div className="task-list">{visibleTasks.map(task=>{const subject=subjects.find(s=>s.id===task.subjectId);return <div className={`task-row ${task.done?"is-done":""}`} key={task.id}><button className={`check-button ${task.done?"checked":""}`} onClick={()=>toggleTask(task.id)} aria-label={task.done?"Mark as pending":"Mark as completed"}>{task.done?<Check size={15}/>:<Circle size={19}/>}</button><div className="task-main"><strong>{task.title}</strong><div className="task-meta"><span className="task-subject"><i style={{background:subject?.color||"#aaa"}}/>{subject?.name||"No subject"}</span><span><Clock3 size={12}/>{task.minutes} min</span><span>{prettyDate(task.date)}</span></div></div><span className={`priority ${task.priority.toLowerCase()}`}>{task.priority}</span><button className="delete-button" onClick={()=>deleteTask(task.id)} aria-label="Delete task"><Trash2 size={16}/></button></div>})}
              {!visibleTasks.length&&<div className="empty-state"><div className="empty-icon"><CheckCircle2 size={23}/></div><strong>Nothing here right now</strong><span>Add a task or change your filters to see it here.</span><button className="text-button" onClick={()=>setShowTaskForm(true)}>Create a task <span>→</span></button></div>}
              </div>
              <div className="task-footer"><span>Showing {visibleTasks.length} of {tasks.length} tasks</span><span><span className="footer-dot"/> Saved automatically</span></div>
            </>}
          </section>

          <aside className="right-column">
            <section className="panel focus-panel"><div className="panel-header compact"><div><h2><AlarmClock size={18}/> Focus timer</h2><p>Make time for deep work.</p></div></div><div className="timer-wrap"><div className="timer-ring"><div className="timer-inner"><span className="timer-time">{String(Math.floor(secondsLeft/60)).padStart(2,"0")}:{String(secondsLeft%60).padStart(2,"0")}</span><span className="timer-caption">FOCUS SESSION</span></div></div></div><div className="timer-presets">{[15,25,45].map(n=><button key={n} className={focusMinutes===n?"active":""} onClick={()=>setTimer(n)}>{n} min</button>)}</div><button className="timer-button" onClick={()=>{if(sessionDone){setSecondsLeft(focusMinutes*60);setSessionDone(false);setTimerRunning(false);}else setTimerRunning(v=>!v);}}>{sessionDone?"Start another session":timerRunning?"Pause session":"Start focusing"}</button>{sessionDone&&<p className="session-message">Session complete — great focus!</p>}</section>
            <section className="panel progress-panel"><div className="panel-header compact"><div><h2>Weekly momentum</h2><p>Your task completion snapshot.</p></div><span className="sparkle-badge"><Sparkles size={15}/></span></div><div className="weekly-bars">{["M","T","W","T","F","S","S"].map((day,i)=><div className="bar-column" key={i}><div className="bar-track"><span style={{height:`${[38,65,48,82,55,25,12][i]}%`}}/></div><small>{day}</small></div>)}</div><div className="weekly-note"><span className="note-dot"/> A little progress every day goes a long way.</div></section>
          </aside>
        </div>
        <footer className="page-footer">Made for curious minds <span>✦</span> StudyFlow keeps your data on this device.</footer>
      </div>
    </main>

    {showTaskForm&&<div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setShowTaskForm(false);}}><form className="modal" onSubmit={addTask}><div className="modal-heading"><div><span className="eyebrow">PLAN YOUR NEXT STEP</span><h2>Create a task</h2></div><button type="button" className="icon-button" onClick={()=>setShowTaskForm(false)}><X size={19}/></button></div><label className="field-label">Task name<input autoFocus required value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder="e.g. Revise chapter 2"/></label><div className="form-row"><label className="field-label">Subject<select value={form.subjectId} onChange={e=>setForm({...form,subjectId:e.target.value})}>{subjects.map(s=><option value={s.id} key={s.id}>{s.name}</option>)}</select></label><label className="field-label">Due date<input type="date" required value={form.date} onChange={e=>setForm({...form,date:e.target.value})}/></label></div><div className="form-row"><label className="field-label">Priority<select value={form.priority} onChange={e=>setForm({...form,priority:e.target.value})}><option>Low</option><option>Medium</option><option>High</option></select></label><label className="field-label">Estimated minutes<input type="number" min="5" max="600" value={form.minutes} onChange={e=>setForm({...form,minutes:e.target.value})}/></label></div><div className="modal-actions"><button type="button" className="secondary-button" onClick={()=>setShowTaskForm(false)}>Cancel</button><button className="primary-button" type="submit"><Plus size={16}/> Create task</button></div></form></div>}
    {showSubjectForm&&<div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setShowSubjectForm(false);}}><form className="modal small-modal" onSubmit={addSubject}><div className="modal-heading"><div><span className="eyebrow">STAY ORGANISED</span><h2>Add a subject</h2></div><button type="button" className="icon-button" onClick={()=>setShowSubjectForm(false)}><X size={19}/></button></div><label className="field-label">Subject name<input autoFocus required value={newSubject} onChange={e=>setNewSubject(e.target.value)} placeholder="e.g. Biology"/></label><div className="modal-actions"><button type="button" className="secondary-button" onClick={()=>setShowSubjectForm(false)}>Cancel</button><button className="primary-button" type="submit"><Plus size={16}/> Add subject</button></div></form></div>}
  </div>;
}
