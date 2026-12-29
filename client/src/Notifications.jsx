import { useEffect, useState } from "react";
import { io } from "socket.io-client";
import { api } from "./api";

export default function Notifications({ onChange }) {
  const [list, setList] = useState([]);

  useEffect(() => {
    const load = () => api("/tasks/notifications").then(setList).catch(() => {});
    load();
    const socket = io("http://localhost:5000", {
      auth: { token: localStorage.getItem("token") },
    });
    socket.on("notify", load);
    socket.on("tasks:changed", onChange);
    return () => socket.disconnect();
  }, []);

  return (
    <div>
      <h4>Notifications</h4>
      {list.length === 0 && <small>Koi notification nahi</small>}
      {list.map((n) => <p key={n._id}>🔔 {n.message}</p>)}
    </div>
  );
}