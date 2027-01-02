import { useState } from "react";
import { api } from "./api.js";
import { PlacesNav } from "./Places.jsx";
import { Avatar, Field, Loading, Modal, More, Problem, Spinner, VerifyEmail, errorText, fill, formatters, useAccount, usePages, useSend } from "./ui.jsx";

const two = (n) => String(n).padStart(2, "0");
const dayValue = (d) => `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
const inDays = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d; };

/** Asks a café for a table. The café answers; nothing is booked before that. */
export function BookTable({ place, maxParty, onClose }) {
  const { t, me, toast } = useAccount();
  const form = useSend();
  const submit = (e) => {
    e.preventDefault();
    const { day, time, partySize, phone, note } = Object.fromEntries(new FormData(e.currentTarget));
    const start = new Date(`${day}T${time}`); // the customer's own clock
    form.send(async () => {
      await api("POST", "/customer/reservations", { place: place.id, start: start.toISOString(), partySize: Number(partySize), phone, note });
      toast(t.tableAsked);
      onClose();
      location.hash = "#/tables";
    });
  };
  const fields = ["start", "partySize", "phone", "note"];
  return (
    <Modal label={t.askTable} className="ask" onClose={onClose}>
      {me.emailVerified ? (
        <form onSubmit={submit}>
          <h2>{t.askTable}</h2>
          <p><b><bdi>{place.name}</bdi></b><br />{t.askTableLead}</p>
          <div className="pair">
            <Field id="day" type="date" label={t.day} min={dayValue(new Date())} max={dayValue(inDays(60))} defaultValue={dayValue(inDays(1))} required error={form.fieldError("start")} />
            <Field id="time" type="time" label={t.time} step={300} defaultValue="19:00" required />
          </div>
          <Field id="partySize" type="number" inputMode="numeric" label={t.people} min={1} max={maxParty} defaultValue={Math.min(2, maxParty)} required error={form.fieldError("partySize")} />
          <Field id="phone" type="tel" label={t.phone} hint={t.phoneHint} autoComplete="tel" maxLength={20} required dir="ltr" error={form.fieldError("phone")} />
          <div className="field">
            <label htmlFor="note">{t.note}</label>
            <textarea id="note" name="note" rows={2} maxLength={300} placeholder={t.notePlaceholder} dir="auto" />
            {form.fieldError("note") && <p className="error">{form.fieldError("note")}</p>}
          </div>
          {form.formError(...fields) && <p className="error" role="alert">{form.formError(...fields)}</p>}
          <div className="actions">
            <button className="btn btn-green" disabled={form.busy}>{form.busy && <Spinner />}{t.sendRequest}</button>
            <button type="button" className="btn btn-line" onClick={onClose}>{t.cancel}</button>
          </div>
        </form>
      ) : <VerifyEmail title={t.verifyForTable} />}
    </Modal>
  );
}

const TONES = { confirmed: "is-paid", done: "is-paid", declined: "is-off", cancelled: "is-off", missed: "is-off", expired: "is-off" };
const isOpen = (r) => ["requested", "confirmed"].includes(r.status) && new Date(r.start) > new Date();

function Table({ r, onChange }) {
  const { t, lang, toast } = useAccount();
  const f = formatters(lang);
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const cancel = async () => {
    setBusy(true);
    try {
      onChange((await api("POST", `/customer/reservations/${r.id}/cancel`)).reservation);
      toast(t.tableCancelled);
    } catch (err) {
      toast(errorText(t, err), "bad");
    }
    setBusy(false);
    setAsking(false);
  };
  return (
    <li className="order">
      <header>
        <Avatar {...r.place} />
        <div>
          <h2>{r.place ? <a href={`#/place/${r.place.id}`}><bdi>{r.place.name}</bdi></a> : t.fromPlace}</h2>
          <p><time dateTime={r.start}>{f.dayTime(r.start)}</time></p>
        </div>
        <span className={`state ${TONES[r.status] || ""}`}>{t[`t_${r.status}`] || r.status}</span>
      </header>
      <p>{fill(t.forPeople, { n: f.count(r.partySize) })}{r.table && r.status === "confirmed" && <> · {fill(t.table, { n: r.table.number })}</>}</p>
      {r.note && <p className="quiet" dir="auto">{r.note}</p>}
      {r.reply && <div className="bubble is-place"><strong>{t.fromPlace}</strong><p dir="auto">{r.reply}</p></div>}
      {isOpen(r) && (asking ? (
        <p className="comment-tools">{t.cancelTable}
          <button type="button" className="is-bad" disabled={busy} onClick={cancel}>{t.yesCancel}</button>
          <button type="button" onClick={() => setAsking(false)}>{t.keepIt}</button>
        </p>
      ) : <button type="button" className="text-btn" onClick={() => setAsking(true)}>{t.cancelRequest}</button>)}
    </li>
  );
}

export default function Tables() {
  const { t } = useAccount();
  const pages = usePages("/customer/reservations?limit=12", "reservations");
  const change = (r) => pages.update((items) => items.map((i) => (i.id === r.id ? r : i)));
  return (
    <div className="narrow">
      <h1>{t.tablesTitle}</h1>
      <PlacesNav view="tables" />
      {pages.items === null && (pages.error ? <Problem error={pages.error} retry={pages.retry} /> : <Loading />)}
      {pages.items?.length === 0 && (
        <div className="empty"><h2>{t.emptyTables}</h2><p>{t.emptyTablesBody}</p><a className="btn btn-green" href="#/places">{t.v_places}</a></div>
      )}
      <ul className="orders">{pages.items?.map((r) => <Table key={r.id} r={r} onChange={change} />)}</ul>
      <More pages={pages} />
    </div>
  );
}
