"use client";

import { useEffect, useState } from "react";
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import { createCode, isValidCode, normalizeCode } from "@/lib/codes";
import { getDatabase } from "@/lib/firebase";

const STORAGE_KEY = "together-lists";

export default function Home() {
  const [lists, setLists] = useState([]);
  const [activeCode, setActiveCode] = useState("");
  const [tasks, setTasks] = useState([]);
  const [listName, setListName] = useState("");
  const [joinCode, setJoinCode] = useState("");
  const [taskText, setTaskText] = useState("");
  const [busy, setBusy] = useState(false);
  const [loadingTasks, setLoadingTasks] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      if (!Array.isArray(saved) || !saved.every(
        (list) => list && typeof list.name === "string" && isValidCode(list.code),
      )) {
        throw new Error("Saved lists have an invalid format.");
      }
      setLists(saved);
      if (saved.length) setActiveCode(saved[0].code);
    } catch {
      setError("Could not read saved lists from this browser. You can still join with a code.");
    }
  }, []);

  useEffect(() => {
    if (!activeCode) return;
    let unsubscribe;
    setTasks([]);
    setLoadingTasks(true);
    try {
      const tasksQuery = query(
        collection(getDatabase(), "lists", activeCode, "tasks"),
        orderBy("createdAt"),
      );
      unsubscribe = onSnapshot(
        tasksQuery,
        (snapshot) => {
          setTasks(snapshot.docs.map((item) => ({ id: item.id, ...item.data() })));
          setLoadingTasks(false);
        },
        () => {
          setError("Could not load tasks. Check your connection and Firebase security rules.");
          setLoadingTasks(false);
        },
      );
    } catch (caught) {
      setError(caught.message);
      setLoadingTasks(false);
    }
    return () => unsubscribe?.();
  }, [activeCode]);

  const activeList = lists.find((list) => list.code === activeCode);
  const remaining = tasks.filter((task) => !task.completed).length;

  function rememberList(list) {
    const updated = [...lists.filter((item) => item.code !== list.code), list];
    setLists(updated);
    setActiveCode(list.code);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch {
      setError("This browser could not save the list. Keep its share code to access it later.");
    }
  }

  async function createList(event) {
    event.preventDefault();
    const name = listName.trim();
    if (!name || busy) return;
    setError("");
    setNotice("");
    setBusy(true);
    try {
      const code = createCode();
      await setDoc(doc(getDatabase(), "lists", code), { name, createdAt: serverTimestamp() });
      rememberList({ code, name });
      setListName("");
    } catch (caught) {
      setError(`Could not create the list: ${caught.message}`);
    } finally {
      setBusy(false);
    }
  }

  async function joinList(event) {
    event.preventDefault();
    const code = normalizeCode(joinCode);
    setError("");
    setNotice("");
    if (!isValidCode(code)) {
      setError("Enter a valid 32-character share code.");
      return;
    }
    if (busy) return;
    setBusy(true);
    try {
      const snapshot = await getDoc(doc(getDatabase(), "lists", code));
      if (!snapshot.exists()) {
        setError("No list was found for that code.");
        return;
      }
      rememberList({ code, name: snapshot.data().name });
      setJoinCode("");
    } catch (caught) {
      setError(`Could not join the list: ${caught.message}`);
    } finally {
      setBusy(false);
    }
  }

  async function addTask(event) {
    event.preventDefault();
    const text = taskText.trim();
    if (!text || !activeCode || busy) return;
    setError("");
    setBusy(true);
    try {
      const task = doc(collection(getDatabase(), "lists", activeCode, "tasks"));
      await setDoc(task, { text, completed: false, createdAt: serverTimestamp() });
      setTaskText("");
    } catch (caught) {
      setError(`Could not add the task: ${caught.message}`);
    } finally {
      setBusy(false);
    }
  }

  async function changeTask(task, remove = false) {
    setError("");
    try {
      const reference = doc(getDatabase(), "lists", activeCode, "tasks", task.id);
      if (remove) await deleteDoc(reference);
      else await updateDoc(reference, { completed: !task.completed });
    } catch (caught) {
      setError(`Could not ${remove ? "delete" : "update"} the task: ${caught.message}`);
    }
  }

  async function copyCode() {
    setError("");
    try {
      await navigator.clipboard.writeText(activeCode);
      setNotice("Share code copied.");
    } catch {
      setError("Could not copy the code. Select and copy it manually.");
    }
  }

  return (
    <main className="shell">
      <header className="header">
        <a className="brand" href="/" aria-label="Together home">
          <span className="brand-icon" aria-hidden="true">✓</span>
          <span>TOGETHER<span className="brand-dot">!</span></span>
        </a>
        <span className="header-note"><span className="status-dot" /> THE GET-IT-DONE CLUB</span>
        <a className="header-link" href="#workspace">LET&apos;S GO <span aria-hidden="true">↗</span></a>
      </header>

      <div className="intro">
        <div className="intro-copy">
          <p className="eyebrow"><span aria-hidden="true">✦</span> LESS TALK. MORE CHECKMARKS.</p>
          <h1>BIG PLANS.<br /><em>SMALL TASKS.</em></h1>
          <p className="subtitle">Make a list. Rally your people.<br />Get the good stuff done together.</p>
          <a className="intro-link" href="#workspace">LET&apos;S MAKE IT HAPPEN <span aria-hidden="true">↘</span></a>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="art-spark art-spark-one">✳</div>
          <div className="art-card art-card-back"><span>THE PLAN</span><strong>DO<br />THE<br />THING.</strong></div>
          <div className="art-card art-card-front">
            <span className="art-card-label">YOUR TO-DO LIST <b>★</b></span>
            <div className="art-line"><span>✓</span> DREAM IT UP</div>
            <div className="art-line"><span>✓</span> WRITE IT DOWN</div>
            <div className="art-line"><span>✓</span> MAKE IT HAPPEN</div>
            <div className="art-bottom">GOOD JOB, YOU! <span>✦</span></div>
          </div>
          <div className="art-sticker">LET&apos;S<br />DO THIS<br /><span>☺</span></div>
          <div className="art-spark art-spark-two">✦</div>
        </div>
      </div>

      {(error || notice) && (
        <div className="messages">
          {error && <div className="message error" role="alert"><span>{error}</span><button type="button" onClick={() => setError("")} aria-label="Dismiss error">×</button></div>}
          {notice && <div className="message success" role="status"><span>{notice}</span><button type="button" onClick={() => setNotice("")} aria-label="Dismiss notification">×</button></div>}
        </div>
      )}

      <div className="ticker" aria-hidden="true">
        <span>BIG IDEAS ✳ LITTLE STEPS ✳ BETTER TOGETHER ✳ BIG IDEAS ✳ LITTLE STEPS ✳ BETTER TOGETHER ✳</span>
      </div>

      <div className="workspace-heading" id="workspace">
        <div><p className="eyebrow">THE FUN STARTS HERE ↓</p><h2>YOUR GET-STUFF-DONE ZONE<span>.</span></h2></div>
        <p>ALL YOUR PLANS.<br />ONE HAPPY PLACE. <span aria-hidden="true">✳</span></p>
      </div>

      <div className="workspace">
        <aside className="sidebar">
          <div className="section-heading"><span>YOUR LISTS <span aria-hidden="true">↘</span></span><span className="count-badge">{String(lists.length).padStart(2, "0")}</span></div>
          <nav aria-label="Your lists" className="list-nav">
            {lists.length === 0 && <p className="muted small">No lists yet. Let&apos;s change that!</p>}
            {lists.map((list) => (
              <button
                type="button"
                key={list.code}
                className={`list-button ${activeCode === list.code ? "active" : ""}`}
                onClick={() => { setActiveCode(list.code); setError(""); setNotice(""); }}
                aria-current={activeCode === list.code ? "page" : undefined}
              >
                <span className="list-bullet" aria-hidden="true">✳</span><span>{list.name}</span><span className="arrow" aria-hidden="true">↗</span>
              </button>
            ))}
          </nav>
          <div className="sidebar-divider" />
          <form onSubmit={createList} className="sidebar-form">
            <label htmlFor="list-name"><span>01</span> CREATE A LIST</label>
            <div className="compact-input">
              <input id="list-name" value={listName} onChange={(event) => setListName(event.target.value)} placeholder="Give it a name..." maxLength={60} required />
              <button type="submit" disabled={busy} aria-label="Create list">+</button>
            </div>
          </form>
          <form onSubmit={joinList} className="sidebar-form">
            <label htmlFor="join-code"><span>02</span> JOIN A LIST</label>
            <div className="compact-input">
              <input id="join-code" value={joinCode} onChange={(event) => setJoinCode(event.target.value)} placeholder="Paste share code" maxLength={64} required />
              <button type="submit" disabled={busy} aria-label="Join list">→</button>
            </div>
          </form>
          <div className="sidebar-tip"><span aria-hidden="true">✹</span><p>GOOD THINGS<br /><strong>HAPPEN TOGETHER.</strong></p></div>
        </aside>

        <section className="board" aria-label="Tasks">
          {activeList ? (
            <>
              <div className="board-top">
                <div>
                  <p className="eyebrow">THE PLAN OF ATTACK <span aria-hidden="true">✳</span></p>
                  <h2>{activeList.name}</h2>
                  <p className="board-subtitle">{remaining} {remaining === 1 ? "thing" : "things"} left to do. You&apos;ve got this!</p>
                </div>
                <span className="board-stamp" aria-hidden="true">✷</span>
              </div>
              <form className="task-form" onSubmit={addTask}>
                <span aria-hidden="true">+</span>
                <input aria-label="New task" value={taskText} onChange={(event) => setTaskText(event.target.value)} placeholder="What are we doing?" maxLength={160} required />
                <button type="submit" disabled={busy}>ADD TASK <span aria-hidden="true">↗</span></button>
              </form>
              <div className="task-heading"><span>THE TO-DO&apos;S <span aria-hidden="true">✳</span></span><span>{String(tasks.length).padStart(2, "0")} TASKS</span></div>
              {loadingTasks ? <p className="empty">Loading your tasks...</p> : tasks.length === 0 ? (
                <div className="empty"><span className="empty-icon" aria-hidden="true">☺</span><p>A FRESH SLATE!</p><span>Add your first task above. Big things start small.</span></div>
              ) : (
                <ul className="task-list">
                  {tasks.map((task) => (
                    <li key={task.id}>
                      <label className={task.completed ? "completed" : ""}>
                        <input type="checkbox" checked={task.completed} onChange={() => changeTask(task)} />
                        <span>{task.text}</span>
                      </label>
                      <button className="delete-button" type="button" onClick={() => changeTask(task, true)} aria-label={`Delete ${task.text}`}>×</button>
                    </li>
                  ))}
                </ul>
              )}
              <div className="share-box">
                <div><p className="share-title">BRING YOUR PEOPLE IN <span aria-hidden="true">✦</span></p><p>Anyone with this code can view and edit this list.</p><code>{activeCode}</code></div>
                <button type="button" onClick={copyCode}>COPY CODE ↗</button>
              </div>
            </>
          ) : (
            <div className="welcome">
              <span className="welcome-sticker" aria-hidden="true">✳</span>
              <p className="eyebrow">A LITTLE SPACE FOR BIG IDEAS</p>
              <h2>LET&apos;S GET<br /><span>THIS STARTED.</span></h2>
              <p>Create a list or join one with a share code.<br />Your next great idea is waiting.</p>
              <a href="#list-name">CREATE YOUR FIRST LIST <span aria-hidden="true">↗</span></a>
              <span className="welcome-doodle" aria-hidden="true">↖ YOUR MOVE!</span>
            </div>
          )}
        </section>
      </div>
      <footer><span>TOGETHER! <span aria-hidden="true">✳</span> THE GET-IT-DONE CLUB</span><span>GOOD PLANS. GREAT PEOPLE.</span></footer>
    </main>
  );
}
