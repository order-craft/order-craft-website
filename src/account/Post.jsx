import { useEffect, useRef, useState } from "react";
import { api, safeUrl } from "./api.js";
import Comments from "./Comments.jsx";
import { ArrowIcon, CloseIcon, CommentIcon, ShareIcon, SmileIcon } from "./icons.jsx";
import { Avatar, Modal, errorText, fill, formatters, useAccount } from "./ui.jsx";

const EMOJI = { like: "👍", love: "❤️", yummy: "😋", haha: "😂", wow: "😮", sad: "😢", angry: "😡" };
const LONG = 280;

function Gallery({ post }) {
  const { t } = useAccount();
  const [open, setOpen] = useState(null);
  const media = post.media.filter((m) => safeUrl(m.url));
  if (!media.length) return null;
  const label = (i) => fill(t.photo, { n: i + 1, total: media.length, place: post.place.name });
  const show = media.slice(0, 3);
  const step = (by) => setOpen((open + by + media.length) % media.length);
  return (
    <>
      <div className={`gallery g${show.length}`}>
        {show.map((m, i) => (m.type === "video" ? (
          <video key={m.id} src={m.url} controls preload="metadata" playsInline />
        ) : (
          <button key={m.id} type="button" onClick={() => setOpen(i)} aria-label={label(i)}>
            <img src={m.url} alt="" loading="lazy" referrerPolicy="no-referrer" />
            {i === 2 && media.length > 3 && <span aria-hidden="true">+{media.length - 3}</span>}
          </button>
        )))}
      </div>
      {open !== null && (
        <Modal label={label(open)} className="lightbox" onClose={() => setOpen(null)}>
          {media[open].type === "video"
            ? <video src={media[open].url} controls autoPlay playsInline />
            : <img src={media[open].url} alt={label(open)} referrerPolicy="no-referrer" />}
          <form method="dialog"><button className="round" aria-label={t.close}><CloseIcon /></button></form>
          {media.length > 1 && (
            <div className="lightbox-nav">
              <button type="button" className="round flip" aria-label={t.previous} onClick={() => step(-1)}><ArrowIcon /></button>
              <span dir="ltr">{open + 1} / {media.length}</span>
              <button type="button" className="round" aria-label={t.next} onClick={() => step(1)}><ArrowIcon /></button>
            </div>
          )}
        </Modal>
      )}
    </>
  );
}

function Reactions({ post, onChange }) {
  const { t, toast } = useAccount();
  const [open, setOpen] = useState(false);
  const box = useRef(null);
  const busy = useRef(false);
  const mine = post.reactions.mine;

  useEffect(() => {
    if (!open) return undefined;
    const away = (e) => !box.current?.contains(e.target) && setOpen(false);
    const key = (e) => e.key === "Escape" && setOpen(false);
    addEventListener("pointerdown", away);
    addEventListener("keydown", key);
    return () => { removeEventListener("pointerdown", away); removeEventListener("keydown", key); };
  }, [open]);

  const react = async (type) => {
    setOpen(false);
    if (busy.current) return;
    busy.current = true;
    const before = post.reactions;
    const counts = { ...before.counts };
    if (mine) counts[mine] -= 1;
    if (type) counts[type] = (counts[type] || 0) + 1;
    onChange({ ...post, reactions: { mine: type, counts, total: before.total + (type ? 1 : 0) - (mine ? 1 : 0) } });
    try {
      const path = `/customer/posts/${post.id}/reaction`;
      const { reactions } = type ? await api("PUT", path, { type }) : await api("DELETE", path);
      onChange({ ...post, reactions });
    } catch (err) {
      onChange({ ...post, reactions: before });
      toast(errorText(t, err), "bad");
    } finally {
      busy.current = false;
    }
  };

  return (
    <div className="react" ref={box}>
      <button type="button" className={mine ? "is-mine" : ""} aria-pressed={!!mine} onClick={() => react(mine ? null : "like")}>
        <span className="emoji" aria-hidden="true">{EMOJI[mine || "like"]}</span>{t[`r_${mine || "like"}`]}
      </button>
      <button type="button" className="react-more" aria-expanded={open} aria-label={t.chooseReaction} onClick={() => setOpen(!open)}><SmileIcon /></button>
      {open && (
        <div className="picker" role="group" aria-label={t.chooseReaction}>
          {Object.entries(EMOJI).map(([type, emoji], i) => (
            <button key={type} type="button" autoFocus={i === 0} title={t[`r_${type}`]} aria-label={t[`r_${type}`]} aria-pressed={mine === type} onClick={() => react(mine === type ? null : type)}>{emoji}</button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function Post({ post, onChange, open = false }) {
  const { t, lang, toast } = useAccount();
  const f = formatters(lang);
  const [whole, setWhole] = useState(open);
  const [talking, setTalking] = useState(open);
  const { place, reactions } = post;
  const long = post.text.length > LONG || post.text.split("\n").length > 6;
  const top = Object.entries(reactions.counts).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]).slice(0, 3);

  const share = async () => {
    const url = `${location.origin}${location.pathname}#/post/${post.id}`;
    try {
      if (navigator.share && matchMedia("(pointer: coarse)").matches) await navigator.share({ title: post.title || place.name, url });
      else {
        await navigator.clipboard.writeText(url);
        toast(t.linkCopied);
      }
    } catch { /* the person closed the share sheet */ }
  };

  return (
    <article className="post">
      <header className="post-head">
        <Avatar {...place} />
        <div>
          <a href={`#/place/${place.id}`}><bdi>{place.name}</bdi></a>
          <p>
            <a href={`#/post/${post.id}`}><time dateTime={post.publishedAt}>{f.ago(post.publishedAt)}</time></a>
            {post.editedAt && <> · {t.edited}</>}
          </p>
        </div>
        {post.kind !== "news" && <span className={`kind kind-${post.kind}`}>{t[`kind_${post.kind}`]}</span>}
      </header>
      {post.title && <h2 dir="auto">{post.title}</h2>}
      {post.eventStart && (
        <p className="event">
          <span className="leaf" aria-hidden="true"><b>{f.dayNumber(post.eventStart)}</b>{f.monthShort(post.eventStart)}</span>
          <span>{f.dayTime(post.eventStart)}{post.eventEnd && <> – {new Date(post.eventEnd) - new Date(post.eventStart) < 86400000 ? f.time(post.eventEnd) : f.dayTime(post.eventEnd)}</>}</span>
        </p>
      )}
      {post.text && <p className={`post-text ${long && !whole ? "is-cut" : ""}`} dir="auto">{post.text}</p>}
      {long && !whole && <button type="button" className="text-btn post-more" onClick={() => setWhole(true)}>{t.readMore}</button>}
      <Gallery post={post} />
      {(reactions.total > 0 || post.commentCount > 0) && (
        <div className="post-counts">
          <span>{reactions.total > 0 && <><span className="sr">{t.reactions}: </span><span aria-hidden="true">{top.map(([type]) => EMOJI[type]).join("")}</span> {f.count(reactions.total)}</>}</span>
          {post.commentCount > 0 && <span>{t.comments}: {f.count(post.commentCount)}</span>}
        </div>
      )}
      <div className="post-actions">
        <Reactions post={post} onChange={onChange} />
        <button type="button" aria-expanded={talking} onClick={() => setTalking(!talking)}><CommentIcon /><span>{t.comment}</span></button>
        <button type="button" onClick={share}><ShareIcon /><span>{t.share}</span></button>
      </div>
      {talking && <Comments post={post} onCount={(by) => onChange({ ...post, commentCount: Math.max(0, post.commentCount + by) })} />}
    </article>
  );
}
