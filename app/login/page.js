'use client'

import { useState } from "react";
import Link from "next/link";
import "./login.css";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  function handleSubmit(e) {
    e.preventDefault();

    // console.log({ email, password });
    // autenticação
  }

  return (
    <main className="login-page main">
      <section className="login-container">
        <h1>Entrar</h1>

        <form className="login-form" onSubmit={handleSubmit}>
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            required
            placeholder="email@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <label htmlFor="password">Senha</label>
          <input
            id="password"
            type="password"
            required
            placeholder="Senha"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <div className="login-actions">
            <button type="submit">Entrar</button>
          </div>
        </form>

        <p className="signup-link">
          Não tem uma conta? <Link href="/signup">Cadastrar</Link>
        </p>
      </section>
    </main>
  );
}