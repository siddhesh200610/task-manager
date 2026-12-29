import { useEffect, useState } from "react";
import { api } from "./api";
import Notifications from "./Notifications";
const columns = { todo: "To Do", "in-progress": "In Progress", done: "Done" };

export default function Dashboard({ logout }) {
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);

  const load = () => api("/tasks").then(setTasks).catch(logout);

  useEffect(() => {
    load();
    api("/tasks/users").then(setUsers).catch(logout);
  }, []);

  const run = (promise) => promise.then(load).catch((e) => alert(e.message));

  const addTask = (e) => {
    e.preventDefault();
    const form = e.target;
    const data = Object.fromEntries(new FormData(form));
    if (!data.assignedTo) delete data.assignedTo;
    run(api("/tasks", "POST", data).then(() => form.reset()));
  };

  return (
    <div className="page">
      <header>
        <h2>Task Manager</h2>
        <button onClick={logout}>Logout</button>
      </header>
      <Notifications onChange={load} />

      <form className="row" onSubmit={addTask}>
        <input name="title" placeholder="Task title" required />
        <input name="description" placeholder="Description" />
        <input name="dueDate" type="date" />
        <select name="assignedTo">
          <option value="">Assign to...</option>
          {users.map((u) => <option key={u._id} value={u._id}>{u.name}</option>)}
        </select>
        <button>Add</button>
      </form>

      <div className="board">
        {Object.entries(columns).map(([status, label]) => (
          <section key={status}>
            <h3>{label}</h3>
            {tasks.filter((t) => t.status === status).map((t) => (
              <article key={t._id}>
                <b>{t.title}</b>
                <p>{t.description}</p>
                <small>
                  {t.assignedTo ? `Assigned: ${t.assignedTo.name}` : "Unassigned"}
                  {t.dueDate && ` | Due: ${t.dueDate.slice(0, 10)}`}
                </small>
                <select value={t.status} onChange={(e) => run(api(`/tasks/${t._id}`, "PUT", { status: e.target.value }))}>
                  {Object.entries(columns).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </select>
                <button onClick={() => run(api(`/tasks/${t._id}`, "DELETE"))}>Delete</button>
              </article>
            ))}
          </section>
        ))}
      </div>
    </div>
  );
}