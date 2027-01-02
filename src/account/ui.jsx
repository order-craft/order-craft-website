import { createContext, useContext, useEffect, useRef, useState } from "react";
import { LANGS } from "../site.js";
import { ApiError, api, safeUrl } from "./api.js";

export const AccountContext = createContext(null);
/** { t, lang, me, setMe, toast, signedOut } */
export const useAccount = () => useContext(AccountContext);

export const fill = (text, values) => text.replace(/\{(\w+)\}/g, (_, key) => values[key] ?? "");

export const errorText = (t, err) => {
  if (!(err instanceof ApiError)) console.error(err);
  return t.errors[err.code] || t.errors[`field_${err.field}`] || t.errors.UNKNOWN;
};

const dateLocale = { fr: "fr-TN", ar: "ar-TN", en: "en-GB" };
export const formatters = (lang) => {
  const number = (options) => new Intl.NumberFormat(LANGS[lang].locale, options);
  const date = (options) => {
    const f = new Intl.DateTimeFormat(dateLocale[lang], { hourCycle: "h23", ...options });
    return (value) => f.format(new Date(value));
  };
  const cents = number({ minimumFractionDigits: 0, maximumFractionDigits: 3 });
  const unit = lang === "ar" ? "د.ت" : "TND";
  const relative = new Intl.RelativeTimeFormat(dateLocale[lang], { numeric: "auto" });
  const day = date({ day: "numeric", month: "long", year: "numeric" });
  return {
    money: (n) => `${cents.format(n)} ${unit}`,
    count: (n) => number().format(n),
    decimal: (n) => number({ maximumFractionDigits: 1 }).format(n),
    percent: (n) => number({ style: "percent", maximumFractionDigits: 0 }).format(n),
    day,
    dayTime: date({ weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }),
    time: date({ hour: "2-digit", minute: "2-digit" }),
    dayNumber: date({ day: "numeric" }),
    monthShort: date({ month: "short" }),
    monthLong: date({ month: "long", year: "numeric" }),
    weekday: date({ weekday: "short", timeZone: "UTC" }),
    ago: (value) => {
      const minutes = Math.round((new Date(value) - Date.now()) / 60000);
      if (minutes > -60) return relative.format(Math.min(0, minutes), "minute");
      if (minutes > -1440) return relative.format(Math.round(minutes / 60), "hour");
      if (minutes > -10080) return relative.format(Math.round(minutes / 1440), "day");
      return day(value);
    },
  };
};

/** Loads a page of something and the pages after it: by cursor, or by page number. */
export function usePages(path, key, by = "cursor") {
  const [state, setState] = useState({ items: null, cursor: null, error: null, busy: false });
  const run = useRef(0);
  const load = async (cursor) => {
    const id = ++run.current;
    setState((s) => ({ items: cursor ? s.items : null, cursor: null, error: null, busy: true }));
    try {
      const page = await api("GET", path + (cursor ? `${path.includes("?") ? "&" : "?"}${by}=${encodeURIComponent(cursor)}` : ""));
      if (id !== run.current) return;
      setState((s) => ({ items: [...(cursor ? s.items : []), ...page[key]], cursor: by === "page" ? page.nextPage : page.nextCursor, error: null, busy: false }));
    } catch (error) {
      if (id === run.current) setState((s) => ({ ...s, cursor, error, busy: false }));
    }
  };
  useEffect(() => {
    load();
    return () => { run.current++; };
  }, [path]);
  const update = (change) => setState((s) => ({ ...s, items: change(s.items) }));
  return { ...state, more: () => load(state.cursor), retry: () => load(state.cursor), update };
}

export function Avatar({ name, color, logo, size = "" }) {
  const [broken, setBroken] = useState(false);
  const src = !broken && safeUrl(logo);
  return (
    <span className={`avatar ${size}`} style={{ "--avatar": color || "#4d5a53" }} aria-hidden="true">
      {src ? <img src={src} alt="" onError={() => setBroken(true)} /> : (name || "?").trim().charAt(0).toUpperCase()}
    </span>
  );
}

export const Spinner = () => <span className="spinner" aria-hidden="true" />;

export function Loading({ rows = 3 }) {
  const { t } = useAccount();
  return (
    <div className="skeletons" role="status">
      <span className="sr">{t.loading}</span>
      {Array.from({ length: rows }, (_, i) => <div key={i} className="skeleton" />)}
    </div>
  );
}

export function Problem({ error, retry }) {
  const { t } = useAccount();
  return (
    <div className="empty" role="alert">
      <p>{errorText(t, error)}</p>
      {retry && <button type="button" className="btn btn-line" onClick={retry}>{t.retry}</button>}
    </div>
  );
}

export function More({ pages }) {
  const { t } = useAccount();
  if (pages.error && pages.items) return <Problem error={pages.error} retry={pages.retry} />;
  if (!pages.items || (!pages.cursor && !pages.busy)) return null;
  return (
    <button type="button" className="btn btn-line more" disabled={pages.busy} onClick={pages.more}>
      {pages.busy && <Spinner />}{t.more}
    </button>
  );
}

export function Field({ id, label, hint, error, type = "text", after, ...input }) {
  const { t } = useAccount();
  const [shown, setShown] = useState(false);
  const secret = type === "password";
  const described = [error && `${id}-error`, hint && `${id}-hint`].filter(Boolean).join(" ") || undefined;
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className="field-in">
        <input
          id={id} name={id} type={secret && shown ? "text" : type} aria-describedby={described} aria-invalid={error ? true : undefined}
          dir={type === "email" || secret ? "ltr" : undefined} {...input}
        />
        {secret && (
          <button type="button" className="field-show" aria-controls={id} aria-pressed={shown} onClick={() => setShown(!shown)}>
            {shown ? t.hide : t.show}
          </button>
        )}
      </div>
      {error && <p className="error" id={`${id}-error`}>{error}</p>}
      {hint && <p className="hint" id={`${id}-hint`}>{hint}</p>}
      {after}
    </div>
  );
}

/** State of one form: what is being sent and what went wrong, next to the right field. */
export function useSend() {
  const { t } = useAccount();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const send = async (work) => {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      await work();
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  };
  const fieldError = (field) => (error?.field === field ? errorText(t, error) : undefined);
  const formError = (...fields) => (error && !fields.includes(error.field) ? errorText(t, error) : null);
  return { busy, send, error, setError, fieldError, formError };
}

export const CodeField = (props) => {
  const { t } = useAccount();
  return <Field id="code" label={t.code} inputMode="numeric" autoComplete="one-time-code" maxLength={6} pattern="\d{6}" required dir="ltr" {...props} />;
};

/** Six digits from the email. Shown before commenting and in the settings. */
export function VerifyEmail({ onDone, title }) {
  const { t, me, setMe, toast } = useAccount();
  const form = useSend();
  const submit = (e) => {
    e.preventDefault();
    const code = new FormData(e.currentTarget).get("code");
    form.send(async () => {
      const { customer } = await api("POST", "/customer/verify-email", { code });
      setMe(customer);
      toast(t.verified);
      onDone?.();
    });
  };
  const resend = () => form.send(async () => {
    await api("POST", "/customer/verify-email/resend");
    toast(t.resent);
  });
  const [before, after] = t.verifyLead.split("{email}");
  return (
    <form className="verify" onSubmit={submit}>
      <div>
        <h3>{title || t.verifyTitle}</h3>
        <p>{before}<bdi>{me.email}</bdi>{after}</p>
      </div>
      <CodeField error={form.fieldError("code")} />
      {form.formError("code") && <p className="error" role="alert">{form.formError("code")}</p>}
      <div className="actions">
        <button className="btn btn-green" disabled={form.busy}>{form.busy && <Spinner />}{t.confirm}</button>
        <button type="button" className="text-btn" disabled={form.busy} onClick={resend}>{t.resend}</button>
      </div>
    </form>
  );
}

/** A native modal: focus stays inside and Escape closes it. */
export function Modal({ label, className = "", onClose, children }) {
  const ref = useRef(null);
  useEffect(() => {
    ref.current.showModal();
    document.documentElement.style.overflow = "hidden";
    return () => { document.documentElement.style.overflow = ""; };
  }, []);
  return (
    <dialog ref={ref} className={className} aria-label={label} onClose={onClose} onClick={(e) => e.target === ref.current && ref.current.close()}>
      {children}
    </dialog>
  );
}
