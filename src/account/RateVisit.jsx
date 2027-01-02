import { useEffect, useState } from "react";
import { api } from "./api.js";
import { StarIcon } from "./icons.jsx";
import { Loading, Modal, Problem, Spinner, fill, useAccount, useSend } from "./ui.jsx";

const STARS = [1, 2, 3, 4, 5];

/** Stars for the people who served one order. */
export default function RateVisit({ orderId, onClose }) {
  const { t, toast } = useAccount();
  const path = `/customer/orders/${orderId}/staff-rating`;
  const [info, setInfo] = useState(null);
  const [error, setError] = useState(null);
  const [stars, setStars] = useState({});
  const form = useSend();
  const load = () => { setError(null); api("GET", path).then(setInfo, setError); };
  useEffect(load, []);
  const submit = (e) => {
    e.preventDefault();
    const comment = new FormData(e.currentTarget).get("comment");
    form.send(async () => {
      await api("POST", path, { ratings: stars, comment });
      toast(t.ratingSent);
      onClose();
    });
  };
  return (
    <Modal label={t.rateVisit} className="ask" onClose={onClose}>
      {!info && (error ? <Problem error={error} retry={load} /> : <Loading rows={1} />)}
      {info && !info.canRate && (
        <form method="dialog"><h2>{t.rateVisit}</h2><p>{t.cannotRate}</p><div className="actions"><button className="btn btn-line">{t.close}</button></div></form>
      )}
      {info?.canRate && (
        <form onSubmit={submit}>
          <h2>{t.rateVisit}</h2>
          {info.team.filter((m) => m.stars == null).map((m) => (
            <fieldset key={m.role} className="rate">
              <legend>{t[`role_${m.role}`]}{m.name && <> · <bdi>{m.name}</bdi></>}</legend>
              <div>
                {STARS.map((n) => (
                  <label key={n} className={n <= (stars[m.role] || 0) ? "is-on" : ""}>
                    <input type="radio" className="sr" name={`stars-${m.role}`} value={n} checked={stars[m.role] === n} onChange={() => setStars({ ...stars, [m.role]: n })} />
                    <StarIcon size={34} /><span className="sr">{fill(t.starsOf, { n })}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          ))}
          <div className="field">
            <label htmlFor="comment">{t.ratingComment}</label>
            <textarea id="comment" name="comment" rows={2} maxLength={500} dir="auto" />
          </div>
          <p className="hint">{t.ratingPrivate}</p>
          {form.formError() && <p className="error" role="alert">{form.formError()}</p>}
          <div className="actions">
            <button className="btn btn-green" disabled={form.busy || !Object.keys(stars).length}>{form.busy && <Spinner />}{t.send}</button>
            <button type="button" className="btn btn-line" onClick={onClose}>{t.cancel}</button>
          </div>
        </form>
      )}
    </Modal>
  );
}
