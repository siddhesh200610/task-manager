import { useState } from "react";
import { api } from "./api";

export default function Login({ login }) {
  const [isRegister, setIsRegister] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target));
    try {
      const res = await api(isRegister ? "/auth/register" : "/auth/login", "POST", data);
      login(res.token);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <form className="box" onSubmit={submit}>
      <h2>{isRegister ? "Register" : "Login"}</h2>
      {isRegister && <input name="name" placeholder="Name" required />}
      <input name="email" type="email" placeholder="Email" required />
      <input name="password" type="password" placeholder="Password" required />
      <button>{isRegister ? "Register" : "Login"}</button>
      <p className="error">{error}</p>
      <button type="button" onClick={() => setIsRegister(!isRegister)}>
        {isRegister ? "Login pe jao" : "Naya account banao"}
      </button>
    </form>
  );
}