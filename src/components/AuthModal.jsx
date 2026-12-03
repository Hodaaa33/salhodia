import React, { useState } from "react";
import { useEscape } from "../utils/useEscape.js";
import { CircleCheck, FlaskConical, LogOut, X } from "lucide-react";
import { useStore } from "../context/StoreContext.jsx";
import { register, signIn } from "../services/api.js";
import { FieldError, useFormCheck } from "../utils/formCheck.jsx";

const AUTH_MESSAGES = {
  fullName: "Please write your full name.",
  email: { empty: "Please write your email.", wrong: "This email doesn't look right. Example: name@example.com" },
  password: { empty: "Please write your password.", wrong: "Your password needs at least 8 characters." },
};

// Sign in / Register window.
// Signed in → shows the member's account with "Sign out".
// (Demo accounts are kept in this browser until api.js is
//  connected to the real database.)
export default function AuthModal() {
  const { authOpen, setAuthOpen, member, signInMember, signOutMember } = useStore();
  const [tab, setTab] = useState("signin");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const { errors, check, onInput, reset } = useFormCheck(AUTH_MESSAGES);

  useEscape(authOpen, () => {
    setAuthOpen(false);
    setMessage("");
    reset();
  });

  if (!authOpen) return null;

  const close = () => {
    setAuthOpen(false);
    setMessage("");
    reset();
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!check(e.currentTarget)) return;
    const form = Object.fromEntries(new FormData(e.currentTarget));
    setBusy(true);
    setMessage("");
    try {
      const m = tab === "signin" ? await signIn(form) : await register(form);
      signInMember(m);
      close();
    } catch (err) {
      setMessage(err.message);
    } finally {
      setBusy(false);
    }
  };

  const switchTab = (next) => {
    setTab(next);
    setMessage("");
    reset();
  };

  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && close()}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={member ? "My account" : "Sign in or register"}>
        <button type="button" className="modal-close" aria-label="Close" onClick={close}>
          <X size={18} />
        </button>

        {member ? (
          /* ---- signed in ---- */
          <div className="account-box">
            <span className="account-avatar" aria-hidden="true">
              {member.fullName.charAt(0).toUpperCase() || "M"}
            </span>
            <h3>{member.fullName}</h3>
            <p className="account-email">{member.email}</p>
            <p className="account-status">
              <CircleCheck size={15} /> Signed in as a Salhodia member
            </p>
            <ul className="account-perks">
              <li>
                <FlaskConical size={15} /> Lab test reader: upload your results (PDF)
              </li>
              <li>10% off with code SAVE10 at checkout</li>
            </ul>
            <div className="btn-row">
              <a
                className="btn-primary"
                href="#/category/lab-tests"
                onClick={close}
              >
                <FlaskConical size={16} /> Read my lab test
              </a>
              <button
                type="button"
                className="btn-ghost"
                onClick={() => {
                  signOutMember();
                  close();
                }}
              >
                <LogOut size={16} /> Sign out
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="modal-tabs">
              <button type="button" className={tab === "signin" ? "active" : ""} onClick={() => switchTab("signin")}>
                Sign in
              </button>
              <button type="button" className={tab === "register" ? "active" : ""} onClick={() => switchTab("register")}>
                Register
              </button>
            </div>

            <form className="form" onSubmit={onSubmit} onInput={onInput} noValidate>
              {tab === "register" && (
                <label className={errors.fullName ? "has-error" : ""}>
                  Full name
                  <input name="fullName" required autoComplete="name" />
                  <FieldError text={errors.fullName} />
                </label>
              )}
              <label className={errors.email ? "has-error" : ""}>
                Email
                <input name="email" type="email" required autoComplete="email" />
                <FieldError text={errors.email} />
              </label>
              <label className={errors.password ? "has-error" : ""}>
                Password
                <input
                  name="password"
                  type="password"
                  required
                  minLength={8}
                  autoComplete={tab === "signin" ? "current-password" : "new-password"}
                />
                <FieldError text={errors.password} />
              </label>

              {message && <p className="form-note">{message}</p>}

              <button type="submit" className="btn-primary" disabled={busy}>
                {busy ? "Please wait…" : tab === "signin" ? "Sign in" : "Create account"}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
