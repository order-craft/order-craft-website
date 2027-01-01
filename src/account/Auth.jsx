import { useState } from "react";
import { api, session } from "./api.js";
import { CodeField, Field, Spinner, fill, useAccount, useSend } from "./ui.jsx";

export default function Auth({ onSignedIn, notice }) {
  const { t, lang } = useAccount();
  const [view, setView] = useState("login");
  const [email, setEmail] = useState("");
  const form = useSend();

  const go = (next) => { form.setError(null); setView(next); };
  const enter = ({ session: token, customer }) => {
    session.set(token);
    onSignedIn(customer);
  };
  const submit = (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    form.send(async () => {
      if (view === "login") enter(await api("POST", "/customer/login", { email, password: data.password }));
      if (view === "register") enter(await api("POST", "/customer/register", { fullName: data.fullName, email, password: data.password, language: lang }));
      if (view === "forgot") {
        await api("POST", "/customer/password/forgot", { email });
        setView("reset");
      }
      if (view === "reset") enter(await api("POST", "/customer/password/reset", { email, code: data.code, password: data.password }));
    });
  };

  const shown = { login: ["email"], register: ["fullName", "email", "password"], forgot: ["email"], reset: ["code", "password"] }[view];
  const problem = form.formError(...shown);
  const title = { login: t.signIn, register: t.signUp, forgot: t.forgotTitle, reset: t.forgotTitle }[view];
  const button = { login: t.signIn, register: t.signUp, forgot: t.sendCode, reset: t.setPassword }[view];
  const newPassword = { autoComplete: "new-password", minLength: 8, hint: t.passwordHint };

  return (
    <div className="auth">
      <div className="wrap auth-grid">
        <div className="auth-copy">
          <h1>{t.welcome}</h1>
          <p className="lead">{t.welcomeLead}</p>
          <ul className="ticks"><li>{t.perk1}</li><li>{t.perk2}</li><li>{t.perk3}</li></ul>
        </div>
        <form key={view} className="menu-card auth-card" onSubmit={submit}>
          <h2>{title}</h2>
          {notice && view === "login" && !form.error && <p className="note" role="status">{notice}</p>}
          {view === "forgot" && <p>{t.forgotLead}</p>}
          {view === "reset" && <p role="status">{fill(t.resetLead, { email })}</p>}
          {view === "register" && <Field id="fullName" label={t.name} hint={t.nameHint} error={form.fieldError("fullName")} autoComplete="name" minLength={2} maxLength={60} required />}
          {view === "reset"
            ? <CodeField error={form.fieldError("code")} />
            : <Field id="email" label={t.email} type="email" value={email} onChange={(e) => setEmail(e.target.value)} error={form.fieldError("email")} autoComplete="email" maxLength={254} required />}
          {view !== "forgot" && (
            <Field
              id="password" type="password" label={view === "reset" ? t.newPassword : t.password} error={form.fieldError("password")} maxLength={72} required
              {...(view === "login" ? { autoComplete: "current-password" } : newPassword)}
              after={view === "login" && <button type="button" className="text-btn" onClick={() => go("forgot")}>{t.forgot}</button>}
            />
          )}
          {problem && <p className="error" role="alert">{problem}</p>}
          <button className="btn btn-green" disabled={form.busy}>{form.busy && <Spinner />}{button}</button>
          {view === "login" && <p className="auth-switch">{t.noAccount} <button type="button" className="text-btn" onClick={() => go("register")}>{t.signUp}</button></p>}
          {view === "register" && <p className="auth-switch">{t.haveAccount} <button type="button" className="text-btn" onClick={() => go("login")}>{t.signIn}</button></p>}
          {(view === "forgot" || view === "reset") && <button type="button" className="text-btn" onClick={() => go(view === "reset" ? "forgot" : "login")}>{t.back}</button>}
        </form>
      </div>
    </div>
  );
}
