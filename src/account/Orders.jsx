import { useState } from "react";
import RateVisit from "./RateVisit.jsx";
import { ScanIcon } from "./icons.jsx";
import { Avatar, Loading, More, Problem, fill, formatters, useAccount, usePages } from "./ui.jsx";

const WEEK = 7 * 24 * 3600 * 1000;
const SERVED = ["delivered", "completed", "archived"];
const canRate = (o) => SERVED.includes(o.status) && Date.now() - new Date(o.date) < WEEK;

export default function Orders() {
  const [rating, setRating] = useState(null);
  const { t, lang } = useAccount();
  const f = formatters(lang);
  const pages = usePages("/customer/orders?limit=12", "orders");
  return (
    <div className="narrow">
      <h1>{t.ordersTitle}</h1>
      <p className="scan-hint"><ScanIcon /><span>{t.ordersHint}</span></p>
      {pages.items === null && (pages.error ? <Problem error={pages.error} retry={pages.retry} /> : <Loading />)}
      {pages.items?.length === 0 && <div className="empty"><h2>{t.emptyOrders}</h2><p>{t.emptyOrdersBody}</p></div>}
      <ul className="orders">
        {pages.items?.map((o) => (
          <li key={o.id} className="order">
            <header>
              <Avatar {...o.place} />
              <div>
                <h2><bdi>{o.place.name}</bdi></h2>
                <p><time dateTime={o.date}>{f.day(o.date)}, {f.time(o.date)}</time>{o.tableNumber != null && <> · {fill(t.table, { n: o.tableNumber })}</>}</p>
              </div>
              <span className={`state ${o.status === "cancelled" ? "is-off" : o.paid ? "is-paid" : ""}`}>{o.paid && o.status !== "cancelled" ? t.paid : t[`s_${o.status}`] || o.status}</span>
            </header>
            <ul>
              {o.items.map((i, n) => (
                <li key={n} className="dish-line"><span><bdi dir="ltr">{i.quantity} ×</bdi> <bdi>{i.name}</bdi></span><i /><span>{o.rewardPoints ? t.k_reward : f.money(i.unitPrice * i.quantity)}</span></li>
              ))}
            </ul>
            <p className="order-total"><span>{t.total}</span><b>{o.rewardPoints ? fill(t.pts, { n: f.count(o.rewardPoints) }) : f.money(o.total)}</b></p>
            {canRate(o) && <button type="button" className="text-btn" onClick={() => setRating(o.id)}>{t.rateVisit}</button>}
          </li>
        ))}
      </ul>
      <More pages={pages} />
      {rating && <RateVisit orderId={rating} onClose={() => setRating(null)} />}
    </div>
  );
}
