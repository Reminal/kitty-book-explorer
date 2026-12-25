import { useState } from "react";
import type { FormEvent } from "react";
import type { NewReadingNote } from "./services/bookApi";

type Props = {
  onSubmit: (note: NewReadingNote) => Promise<void>;
};

export default function ReadingNoteForm({ onSubmit }: Props) {
  const [parkCode, setParkCode] = useState("");
  const [parkName, setParkName] = useState("");
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const note = {
      parkCode: parkCode.trim().toLowerCase(),
      parkName: parkName.trim(),
      text: text.trim(),
    };

    if (!/^[a-z0-9]{4,10}$/.test(note.parkCode)) {
      setError("Park code must contain 4–10 letters or numbers.");
      return;
    }

    if (note.parkName.length < 3) {
      setError("Park name must contain at least 3 characters.");
      return;
    }

    if (note.text.length < 10) {
      setError("Note must contain at least 10 characters.");
      return;
    }

    setLoading(true);

    try {
      await onSubmit(note);
      setParkCode("");
      setParkName("");
      setText("");
    } catch {
      setError("Could not save note. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <h2>Add Reading Note</h2>

      <label>
        Park Code
        <input
          value={parkCode}
          onChange={event => setParkCode(event.target.value)}
          required
        />
      </label>

      <label>
        Park Name
        <input
          value={parkName}
          onChange={event => setParkName(event.target.value)}
          required
          minLength={3}
        />
      </label>

      <label>
        Note
        <textarea
          value={text}
          onChange={event => setText(event.target.value)}
          required
          minLength={10}
        />
      </label>

      {error && <p role="alert">{error}</p>}

      <button type="submit" disabled={loading}>
        {loading ? "Saving..." : "Add Note"}
      </button>
    </form>
  );
}