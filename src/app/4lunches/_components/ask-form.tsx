"use client";

import { useState, type FormEvent } from "react";
import { Arrow } from "./art";

/**
 * The footer's question box. Nothing is sent yet: there is no inbox behind it, and the note says so
 * instead of pretending. Wire onSubmit to the real endpoint when there is one.
 */
export function AskForm() {
  const [note, setNote] = useState("");
  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    setNote("Got it. Sending isn’t switched on yet, so nothing went out.");
  };

  return (
    <form className="ask" id="ask" onSubmit={onSubmit}>
      <textarea name="question" aria-label="Your question" placeholder="What do you want to know?" required />
      <button className="btn -on-yellow" type="submit">
        <span className="btn_i -h"><Arrow /></span>
        <span className="btn_l">Send</span>
        <span className="btn_i"><Arrow /></span>
      </button>
      <p className="ask_note" role="status">{note}</p>
    </form>
  );
}
