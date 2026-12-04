import React, { useState } from "react";
import { CircleAlert } from "lucide-react";

// ============================================================
// Our own form warnings (instead of the browser's grey
// "Please fill in this field." bubble).
//
// Rule 1 — clarity: the message says exactly what to write.
// Rule 2 — consistency: every form uses the same red message
//          under the field.
// Rule 3 — feedback: the message disappears as soon as the
//          customer starts fixing the field.
//
// messages = { fieldName: "text" }  or
//            { fieldName: { empty: "...", wrong: "..." } }
// ============================================================
export function useFormCheck(messages) {
  const [errors, setErrors] = useState({});

  // Returns true when everything is fine; otherwise shows the messages
  // and puts the cursor in the first wrong field.
  const check = (form) => {
    const found = {};
    let first = null;
    for (const el of form.elements) {
      if (!el.name || !messages[el.name]) continue;
      const empty = el.required && !String(el.value).trim();
      const tooShort = !empty && el.minLength > 0 && String(el.value).trim().length < el.minLength;
      // data-match="password" → must be the same as the "password" field
      const different = !empty && el.dataset.match && el.value !== form.elements[el.dataset.match]?.value;
      if (!empty && !tooShort && !different && el.validity.valid) continue;
      const m = messages[el.name];
      found[el.name] = typeof m === "string" ? m : empty ? m.empty : m.wrong || m.empty;
      if (!first) first = el;
    }
    setErrors(found);
    if (first) {
      // slide the wrong field to the middle of the screen, then put the cursor in it
      first.scrollIntoView({ behavior: "smooth", block: "center" });
      first.focus({ preventScroll: true });
    }
    return !first;
  };

  // put on the <form>: hides a field's message while it is being fixed
  const onInput = (e) => {
    const name = e.target.name;
    if (name && errors[name]) setErrors(({ [name]: _gone, ...rest }) => rest);
  };

  const reset = () => setErrors({});

  return { errors, check, onInput, reset };
}

// The red message shown under a field
export function FieldError({ text }) {
  if (!text) return null;
  return (
    <span className="field-error" role="alert">
      <CircleAlert size={14} aria-hidden="true" /> {text}
    </span>
  );
}
