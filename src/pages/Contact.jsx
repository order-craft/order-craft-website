import { useState } from "react";
import { SITE, waLink } from "../site.js";
import { Mail, Phone, WhatsApp } from "../components/Icons.jsx";

export default function Contact({ t }) {
  const c = t.contact;
  const [errors, setErrors] = useState({});
  // No server needed: the form writes the message and hands it to WhatsApp or the mail app.
  const submit = (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const f = Object.fromEntries([...new FormData(form)].map(([k, v]) => [k, v.trim()]));
    const missing = Object.fromEntries(["name", "venue"].filter((k) => !f[k]).map((k) => [k, true]));
    setErrors(missing);
    const first = Object.keys(missing)[0];
    if (first) return form.elements[first].focus();
    const text = c.compose(f);
    if (e.nativeEvent.submitter?.value === "mail") location.href = `mailto:${SITE.email}?subject=${encodeURIComponent(c.subject)}&body=${encodeURIComponent(text)}`;
    else window.open(waLink(text), "_blank", "noopener");
  };
  const field = (name, props = {}) => {
    const Tag = props.as || "input";
    const { as, ...rest } = props;
    return (
      <div className={`field field-${name}`}>
        <label htmlFor={name}>{c.fields[name]}</label>
        <Tag id={name} name={name} aria-invalid={errors[name] || undefined} aria-describedby={errors[name] ? `${name}-error` : undefined} onInput={() => errors[name] && setErrors({ ...errors, [name]: undefined })} {...rest} />
        {errors[name] && <p className="error" id={`${name}-error`}>{c.required}</p>}
      </div>
    );
  };
  return (
    <section className="contact"><div className="wrap contact-grid">
      <div>
        <h1>{c.title}</h1>
        <p className="lead">{c.lead}</p>
        <h2>{c.direct}</h2>
        <address className="direct">
          <a href={waLink(t.ui.waText)}><WhatsApp /><span>{t.ui.whatsapp}</span></a>
          <a href={SITE.phoneHref}><Phone /><bdi dir="ltr">{SITE.phoneDisplay}</bdi></a>
          <a href={`mailto:${SITE.email}`}><Mail /><bdi dir="ltr">{SITE.email}</bdi></a>
        </address>
      </div>
      <form className="menu-card form" noValidate onSubmit={submit}>
        {field("name", { autoComplete: "name" })}
        {field("venue", { autoComplete: "organization" })}
        {field("city", { autoComplete: "address-level2" })}
        {field("tables", { type: "number", min: 1, inputMode: "numeric" })}
        {field("message", { as: "textarea", rows: 3 })}
        <div className="actions">
          <button className="btn btn-green" type="submit" value="whatsapp"><WhatsApp />{c.send}</button>
          <button className="btn btn-line" type="submit" value="mail">{c.mail}</button>
        </div>
      </form>
    </div></section>
  );
}
