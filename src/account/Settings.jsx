import { useState } from "react";
import { LANGS } from "../site.js";
import { api, session } from "./api.js";
import { Field, Modal, Spinner, VerifyEmail, useAccount, useSend } from "./ui.jsx";

function Profile() {
  const { t, me, setMe, toast } = useAccount();
  const form = useSend();
  const submit = (e) => {
    e.preventDefault();
    const { fullName, language } = Object.fromEntries(new FormData(e.currentTarget));
    form.send(async () => {
      setMe((await api("PATCH", "/customer/me", { fullName, language })).customer);
      toast(t.saved);
    });
  };
  const languages = { ...Object.fromEntries(Object.entries(LANGS).map(([k, l]) => [k, l.label])), it: "Italiano" };
  return (
    <section className="board">
      <h2>{t.profile}</h2>
      <form onSubmit={submit}>
        <Field id="fullName" label={t.name} hint={t.nameHint} defaultValue={me.fullName} error={form.fieldError("fullName")} minLength={2} maxLength={60} autoComplete="name" required />
        <div className="field"><span>{t.email}</span><p><bdi>{me.email}</bdi> <span className={`state ${me.emailVerified ? "is-paid" : ""}`}>{me.emailVerified ? t.verified : t.notVerified}</span></p></div>
        <div className="field">
          <label htmlFor="language">{t.emailLang}</label>
          <select id="language" name="language" defaultValue={me.language}>{Object.entries(languages).map(([k, label]) => <option key={k} value={k}>{label}</option>)}</select>
        </div>
        {form.formError("fullName") && <p className="error" role="alert">{form.formError("fullName")}</p>}
        <button className="btn btn-green" disabled={form.busy}>{form.busy && <Spinner />}{t.save}</button>
      </form>
      {!me.emailVerified && <VerifyEmail />}
    </section>
  );
}

function Password() {
  const { t, me, toast } = useAccount();
  const form = useSend();
  const submit = (e) => {
    e.preventDefault();
    const target = e.currentTarget;
    const { currentPassword, password } = Object.fromEntries(new FormData(target));
    form.send(async () => {
      await api("PUT", "/customer/password", { currentPassword, password });
      target.reset();
      toast(t.passwordChanged);
    });
  };
  return (
    <section className="board">
      <h2>{t.changePassword}</h2>
      <form onSubmit={submit}>
        <input type="email" name="username" autoComplete="username" value={me.email} readOnly hidden />
        <Field id="currentPassword" type="password" label={t.currentPassword} autoComplete="current-password" maxLength={72} required />
        <Field id="password" type="password" label={t.newPassword} hint={t.passwordHint} error={form.fieldError("password")} autoComplete="new-password" minLength={8} maxLength={72} required />
        {form.formError("password") && <p className="error" role="alert">{form.formError("password")}</p>}
        <button className="btn btn-green" disabled={form.busy}>{form.busy && <Spinner />}{t.changePassword}</button>
      </form>
    </section>
  );
}

function Delete() {
  const { t, signedOut } = useAccount();
  const [open, setOpen] = useState(false);
  const form = useSend();
  const submit = (e) => {
    e.preventDefault();
    const { currentPassword } = Object.fromEntries(new FormData(e.currentTarget));
    form.send(async () => {
      await api("DELETE", "/customer/me", { currentPassword });
      signedOut(t.deleted);
    });
  };
  return (
    <section className="board">
      <h2>{t.deleteTitle}</h2>
      <p>{t.deleteLead}</p>
      <button type="button" className="btn btn-line" onClick={() => setOpen(true)}>{t.deleteTitle}</button>
      {open && (
        <Modal label={t.deleteTitle} className="ask" onClose={() => setOpen(false)}>
          <form onSubmit={submit}>
            <h2>{t.deleteTitle}</h2>
            <p>{t.deleteLead}</p>
            <Field id="deletePassword" name="currentPassword" type="password" label={t.currentPassword} autoComplete="current-password" maxLength={72} required />
            {form.formError() && <p className="error" role="alert">{form.formError()}</p>}
            <div className="actions">
              <button className="btn btn-bad" disabled={form.busy}>{form.busy && <Spinner />}{t.deleteConfirm}</button>
              <button type="button" className="btn btn-line" onClick={() => setOpen(false)}>{t.cancel}</button>
            </div>
          </form>
        </Modal>
      )}
    </section>
  );
}

export default function Settings() {
  const { t, toast, signedOut } = useAccount();
  const form = useSend();
  const signOut = async () => {
    // Signing out must work offline too: the server part is best effort.
    await api("POST", "/customer/logout").catch(() => {});
    session.clear();
    signedOut();
  };
  return (
    <div className="narrow settings">
      <h1>{t.settings}</h1>
      <Profile />
      <Password />
      <section className="board">
        <h2>{t.devices}</h2>
        <div className="actions">
          <button type="button" className="btn btn-green" onClick={signOut}>{t.signOut}</button>
          <button type="button" className="btn btn-line" disabled={form.busy} onClick={() => form.send(async () => { await api("POST", "/customer/logout-others"); toast(t.othersOut); })}>{t.signOutOthers}</button>
        </div>
        {form.formError() && <p className="error" role="alert">{form.formError()}</p>}
      </section>
      <Delete />
    </div>
  );
}
