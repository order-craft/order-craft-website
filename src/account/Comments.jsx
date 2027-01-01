import { useRef, useState } from "react";
import { api } from "./api.js";
import { CloseIcon } from "./icons.jsx";
import { Avatar, Loading, More, Problem, Spinner, VerifyEmail, errorText, formatters, useAccount, usePages, useSend } from "./ui.jsx";

function Comment({ comment, onReply, onRemove }) {
  const { t, lang } = useAccount();
  const [asking, setAsking] = useState(false);
  const { author } = comment;
  const isPlace = author.type === "place";
  return (
    <div className="comment">
      <Avatar {...author} size="small" />
      <div>
        <div className={`bubble ${isPlace ? "is-place" : ""}`}>
          <strong><bdi>{author.name}</bdi>{isPlace && <span>{t.fromPlace}</span>}</strong>
          <p dir="auto">{comment.text}</p>
        </div>
        {asking ? (
          <p className="comment-tools">{t.removeComment}
            <button type="button" className="is-bad" onClick={() => onRemove(comment)}>{t.remove}</button>
            <button type="button" onClick={() => setAsking(false)}>{t.cancel}</button>
          </p>
        ) : (
          <p className="comment-tools">
            <time dateTime={comment.createdAt}>{formatters(lang).ago(comment.createdAt)}</time>
            {onReply && <button type="button" onClick={() => onReply(comment)}>{t.reply}</button>}
            {comment.canDelete && <button type="button" onClick={() => setAsking(true)}>{t.remove}</button>}
          </p>
        )}
      </div>
    </div>
  );
}

export default function Comments({ post, onCount }) {
  const { t, me, toast } = useAccount();
  const pages = usePages(`/customer/posts/${post.id}/comments`, "comments");
  const [replyTo, setReplyTo] = useState(null);
  const [text, setText] = useState("");
  const box = useRef(null);
  const form = useSend();

  const reply = (comment) => {
    setReplyTo(comment);
    box.current?.focus();
  };
  const submit = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    form.send(async () => {
      const { comment } = await api("POST", `/customer/posts/${post.id}/comments`, { text, ...(replyTo && { parentId: replyTo.id }) });
      pages.update((items) => (comment.parentId
        ? items.map((c) => (c.id === comment.parentId ? { ...c, replies: [...c.replies, comment] } : c))
        : [comment, ...(items || [])]));
      onCount(1);
      setText("");
      setReplyTo(null);
    });
  };
  const remove = async (comment) => {
    try {
      const { removed } = await api("DELETE", `/customer/comments/${comment.id}`);
      pages.update((items) => items.filter((c) => c.id !== comment.id).map((c) => ({ ...c, replies: c.replies.filter((r) => r.id !== comment.id) })));
      onCount(-removed);
    } catch (err) {
      toast(errorText(t, err), "bad");
    }
  };

  const canWrite = post.commentsEnabled && me.emailVerified;
  return (
    <section className="comments" aria-label={t.comments}>
      {!post.commentsEnabled && <p className="quiet">{t.commentsOff}</p>}
      {post.commentsEnabled && !me.emailVerified && <VerifyEmail />}
      {canWrite && (
        <form className="write" onSubmit={submit}>
          {replyTo && (
            <p className="reply-to">{t.replyTo.split("{name}")[0]}<bdi>{replyTo.author.name}</bdi>{t.replyTo.split("{name}")[1]}
              <button type="button" aria-label={t.cancel} onClick={() => setReplyTo(null)}><CloseIcon /></button>
            </p>
          )}
          <Avatar name={me.fullName} size="small" />
          <textarea
            ref={box} rows={1} dir="auto" value={text} maxLength={1000} aria-label={t.writeComment} placeholder={t.writeComment}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && (e.ctrlKey || e.metaKey) && submit(e)}
          />
          <button className="btn btn-green" disabled={form.busy || !text.trim()}>{form.busy ? <Spinner /> : t.send}</button>
          {form.error && <p className="error" role="alert">{errorText(t, form.error)}</p>}
        </form>
      )}
      {pages.items === null && (pages.error ? <Problem error={pages.error} retry={pages.retry} /> : <Loading rows={1} />)}
      {pages.items?.length === 0 && canWrite && <p className="quiet">{t.noComments}</p>}
      {pages.items?.map((c) => (
        <div key={c.id}>
          <Comment comment={c} onReply={canWrite ? reply : null} onRemove={remove} />
          {c.replies.length > 0 && <div className="replies">{c.replies.map((r) => <Comment key={r.id} comment={r} onReply={canWrite ? () => reply({ ...c, author: r.author }) : null} onRemove={remove} />)}</div>}
        </div>
      ))}
      <More pages={pages} />
    </section>
  );
}
