import React, { useState } from "react";
import { useEscape } from "../utils/useEscape.js";
import { X } from "lucide-react";
import { useStore } from "../context/StoreContext.jsx";
import { register, signIn } from "../services/api.js";

// Sign in / Register window.
// The forms are ready; they will work as soon as api.js is
// connected to a real database.
export default function AuthModal() {
  const { authOpen, setAuthOpen } = useStore();
  const [tab, setTab] = useState("signin");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  useEscape(authOpen, () => {
    setAuthOpen(false);
    setMessage("");
  });

  if (!authOpen) return null;

  const close = () => {
    setAuthOpen(false);
    setMessage("");
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const form = Object.fromEntries(new FormData(e.currentTarget));
    setBusy(true);
    setMessage("");
    try {
      if (tab === "signin") await signIn(form);
      else await register(form);
      close();
    } catch (err) {
      setMessage(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && close()}>
      <div className="modal" role="dialog" aria-modal="true" aria-label="Sign in or register">
        <button type="button" className="modal-close" aria-label="Close" onClick={close}>
          <X size={18} />
        </button>

        <div className="modal-tabs">
          <button
            type="button"
            className={tab === "signin" ? "active" : ""}
            onClick={() => {
              setTab("signin");
              setMessage("");
            }}
          >
            Sign in
          </button>
          <button
            type="button"
            className={tab === "register" ? "active" : ""}
            onClick={() => {
              setTab("register");
              setMessage("");
            }}
          >
            Register
          </button>
        </div>

        <form className="form" onSubmit={onSubmit}>
          {tab === "register" && (
            <label>
              Full name
              <input name="fullName" required autoComplete="name" />
            </label>
          )}
          <label>
            Email
            <input name="email" type="email" required autoComplete="email" />
          </label>
          <label>
            Password
            <input
              name="password"
              type="password"
              required
              minLength={8}
              autoComplete={tab === "signin" ? "current-password" : "new-password"}
            />
          </label>

          {message && <p className="form-note">{message}</p>}

          <button type="submit" className="btn-primary" disabled={busy}>
            {busy ? "Please wait…" : tab === "signin" ? "Sign in" : "Create account"}
          </button>
        </form>
      </div>
    </div>
  );
}
