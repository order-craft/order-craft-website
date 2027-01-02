import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { SESSION_OVER, api, session } from "./api.js";
import Auth from "./Auth.jsx";
import News, { OnePost } from "./News.jsx";
import Orders from "./Orders.jsx";
import Places, { PlacePage } from "./Places.jsx";
import Points from "./Points.jsx";
import Settings from "./Settings.jsx";
import Spending from "./Spending.jsx";
import Tables from "./Tables.jsx";
import { NewsIcon, OrdersIcon, PlacesIcon, SettingsIcon, SpendingIcon } from "./icons.jsx";
import { AccountContext, Loading, Problem } from "./ui.jsx";
import "./account.css";

const TABS = [["news", NewsIcon], ["places", PlacesIcon], ["orders", OrdersIcon], ["spending", SpendingIcon], ["settings", SettingsIcon]];

const readHash = () => {
  const [view = "news", id, sub] = location.hash.replace(/^#\/?/, "").split("/");
  return { view: view || "news", id, sub };
};

export default function Account({ lang, t }) {
  const [me, setMe] = useState(null);
  const [state, setState] = useState(session.get() ? "loading" : "out"); // loading, out, in, failed
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState("");
  const [route, setRoute] = useState(readHash);
  const [message, setMessage] = useState(null);
  const main = useRef(null);

  const toast = useCallback((text, tone = "good") => setMessage({ text, tone, id: Date.now() }), []);
  useEffect(() => {
    if (!message) return undefined;
    const timer = setTimeout(() => setMessage(null), 4500);
    return () => clearTimeout(timer);
  }, [message]);

  const signedOut = useCallback((why = "") => {
    session.clear();
    setMe(null);
    setNotice(why);
    setState("out");
  }, []);

  const load = useCallback(async () => {
    setState("loading");
    try {
      setMe((await api("GET", "/customer/me")).customer);
      setState("in");
    } catch (err) {
      if (!session.get()) return; // SESSION_OVER already moved to the sign-in form
      setError(err);
      setState("failed");
    }
  }, []);

  useEffect(() => {
    const over = () => signedOut(t.sessionOver);
    // Signing in or out in another tab shows here too.
    const other = (e) => e.key === "oc-session" && (e.newValue ? load() : signedOut());
    const moved = () => { setRoute(readHash()); scrollTo(0, 0); main.current?.focus({ preventScroll: true }); };
    addEventListener(SESSION_OVER, over);
    addEventListener("storage", other);
    addEventListener("hashchange", moved);
    if (session.get()) load();
    return () => {
      removeEventListener(SESSION_OVER, over);
      removeEventListener("storage", other);
      removeEventListener("hashchange", moved);
    };
  }, []);

  const value = useMemo(() => ({ t, lang, me, setMe, toast, signedOut }), [t, lang, me]);
  const view = { post: "news", place: "places", tables: "places", points: "places" }[route.view] || route.view;

  return (
    <AccountContext.Provider value={value}>
      <div className="account">
        {state === "out" && <Auth notice={notice} onSignedIn={(customer) => { setMe(customer); setNotice(""); setState("in"); }} />}
        {state === "loading" && <div className="wrap account-main"><Loading /></div>}
        {state === "failed" && <div className="wrap account-main"><Problem error={error} retry={load} /></div>}
        {state === "in" && (
          <>
            <nav className="tabs" aria-label={t.tabs}>
              <div className="wrap">
                {TABS.map(([name, Icon]) => <a key={name} href={`#/${name}`} aria-current={view === name ? "page" : undefined}><Icon />{t[name]}</a>)}
              </div>
            </nav>
            <div className="wrap account-main" ref={main} tabIndex={-1}>
              {route.view === "post" && route.id ? <OnePost id={route.id} />
                : view === "orders" ? <Orders />
                  : view === "spending" ? <Spending />
                    : view === "settings" ? <Settings />
                      : route.view === "place" && route.id ? <PlacePage key={route.id} id={route.id} sub={route.sub} />
                        : route.view === "tables" ? <Tables />
                          : route.view === "points" ? <Points />
                            : view === "places" ? <Places />
                              : <News />}
            </div>
          </>
        )}
        <div className="toasts" role="status">{message && <p key={message.id} className={`toast is-${message.tone}`}>{message.text}</p>}</div>
      </div>
    </AccountContext.Provider>
  );
}
