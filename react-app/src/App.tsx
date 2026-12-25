import { useEffect, useState } from "react";
import type { Book } from "./types";
import { books } from "./data/books";
import ReadingNoteForm from "./ReadingNoteForm";

import {
  getNotes,
  createNote,
  updateNote,
  deleteNote,
} from "./services/bookApi";

import type { ReadingNote } from "./services/bookApi";

type Status = "idle" | "loading" | "success" | "error";

type BookCardProps = {
  book: Book;
};

function BookCard({ book }: BookCardProps) {
  return (
    <article>
      <h2>{book.title}</h2>
      <p>{book.author}</p>
    </article>
  );
}

function BookList({ books }: { books: Book[] }) {
  if (books.length === 0) {
    return <p role="status">No books found.</p>;
  }

  return (
    <section>
      {books.map(book => (
        <BookCard key={book.id} book={book} />
      ))}
    </section>
  );
}

export default function App() {
  const [query, setQuery] = useState("");
  const [notes, setNotes] = useState<ReadingNote[]>([]);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  const visibleBooks = books.filter(book =>
    `${book.title} ${book.author}`
      .toLowerCase()
      .includes(query.trim().toLowerCase())
  );

  useEffect(() => {
    const controller = new AbortController();

    async function loadNotes() {
      setStatus("loading");
      setError("");

      try {
        const result = await getNotes(controller.signal);
        setNotes(result);
        setStatus("success");
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }

        setError("Could not load notes.");
        setStatus("error");
      }
    }

    loadNotes();

    return () => controller.abort();
  }, []);

  async function handleCreate(note: {
    parkCode: string;
    parkName: string;
    text: string;
  }) {
    const created = await createNote(note);
    setNotes(current => [...current, created]);
    setStatus("success");
  }

  async function handleUpdate(id: string, text: string) {
    const updated = await updateNote(id, text);

    setNotes(current =>
      current.map(note => note.id === id ? updated : note)
    );
  }

  async function handleDelete(id: string) {
    await deleteNote(id);

    setNotes(current =>
      current.filter(note => note.id !== id)
    );
  }

  return (
    <main>
      <h1>No Book Library</h1>

      <section>
        <h2>Search Books</h2>

        <input
          value={query}
          onChange={event => setQuery(event.target.value)}
          placeholder="Search books..."
        />

        <button onClick={() => setQuery("")}>
          Clear search
        </button>

        <p>Found {visibleBooks.length} books</p>

        <BookList books={visibleBooks} />
      </section>

      <hr />

      <ReadingNoteForm onSubmit={handleCreate} />

      <hr />

      <section>
        <h2>Reading Notes</h2>

        {status === "loading" && <p>Loading notes...</p>}

        {status === "error" && (
          <p role="alert">{error}</p>
        )}

        {status === "success" && notes.length === 0 && (
          <p>No notes found.</p>
        )}

        {status === "success" && notes.map(note => (
          <article key={note.id}>
            <h3>{note.parkName}</h3>
            <p>Park code: {note.parkCode}</p>
            <p>{note.text}</p>

            <button
              onClick={() => {
                const newText = window.prompt(
                  "Edit note:",
                  note.text
                );

                if (newText !== null) {
                  handleUpdate(note.id, newText).catch(() => {
                    setError("Could not update note.");
                  });
                }
              }}
            >
              Edit
            </button>

            <button
              onClick={() => {
                if (window.confirm("Delete this note?")) {
                  handleDelete(note.id).catch(() => {
                    setError("Could not delete note.");
                  });
                }
              }}
            >
              Delete
            </button>
          </article>
        ))}
      </section>
    </main>
  );
}