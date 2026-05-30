"use client";

import { useState } from "react";
import styles from "./SubscribeForm.module.css";

const STATUS = {
  IDLE: "idle",
  LOADING: "loading",
  SUCCESS: "success",
  ERROR: "error",
};

// light client-side check; the server validates authoritatively too
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function SubscribeForm() {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [status, setStatus] = useState(STATUS.IDLE);
  const [message, setMessage] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();

    if (!EMAIL_RE.test(email)) {
      setStatus(STATUS.ERROR);
      setMessage("Please enter a valid email address.");
      return;
    }

    setStatus(STATUS.LOADING);
    setMessage("");

    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, name }),
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Something went wrong. Please try again.");
      }

      setStatus(STATUS.SUCCESS);
      setMessage(data.message || "You're on the list. Stand by for updates.");
      setEmail("");
      setName("");
    } catch (err) {
      setStatus(STATUS.ERROR);
      setMessage(err.message);
    }
  }

  const isLoading = status === STATUS.LOADING;
  const isSuccess = status === STATUS.SUCCESS;

  return (
    <section id="subscribe" className={styles.wrap} data-testid="subscribe">
      <div className={styles.inner}>
        <p className="eyebrow">Mission updates</p>
        <h2 className={styles.title}>Get Launch Updates</h2>
        <p className={styles.lede}>
          Sign up to receive news on upcoming flights, vehicle milestones, and
          mission coverage — delivered straight to your inbox.
        </p>

        {isSuccess ? (
          <div className={styles.successCard} role="status" aria-live="polite">
            <span className={styles.check} aria-hidden="true">
              ✓
            </span>
            <p>{message}</p>
            <button
              type="button"
              className="btn"
              onClick={() => setStatus(STATUS.IDLE)}
            >
              Sign up another
            </button>
          </div>
        ) : (
          <form
            className={styles.form}
            onSubmit={handleSubmit}
            noValidate
            aria-describedby="subscribe-msg"
          >
            <div className={styles.fields}>
              <label className={styles.field}>
                <span className={styles.label}>Name (optional)</span>
                <input
                  type="text"
                  name="name"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={styles.input}
                  placeholder="Ada Lovelace"
                  disabled={isLoading}
                />
              </label>
              <label className={styles.field}>
                <span className={styles.label}>Email</span>
                <input
                  type="email"
                  name="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={styles.input}
                  placeholder="you@example.com"
                  disabled={isLoading}
                  aria-invalid={status === STATUS.ERROR}
                />
              </label>
            </div>

            <button
              type="submit"
              className={`btn btn--solid ${styles.submit}`}
              disabled={isLoading}
            >
              {isLoading ? "Submitting…" : "Notify Me"}
            </button>
          </form>
        )}

        <p
          id="subscribe-msg"
          className={`${styles.msg} ${
            status === STATUS.ERROR ? styles.error : ""
          }`}
          aria-live="polite"
        >
          {!isSuccess && message}
        </p>
      </div>
    </section>
  );
}
