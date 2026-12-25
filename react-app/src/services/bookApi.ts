import type { Book } from "../types";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:3000";

export const getBooks = () => requestJson<Book[]>("/api/books");

export class ApiError extends Error {
  constructor(
    public status: number,
    public body: unknown,
    message: string,
  ) {
    super(message);
  }
}

async function requestJson<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, options);
  const text = await response.text();
  const body = text ? JSON.parse(text) : null;

  if (!response.ok) {
    const message =
      typeof body === "object" && body && "title" in body
        ? String(body.title)
        : `HTTP ${response.status}`;
    throw new ApiError(response.status, body, message);
  }

  return body as T;
}

export type ReadingNote = {
  id: string;
  parkCode: string;
  parkName: string;
  text: string;
  createdAt: string;
  updatedAt: string;
};

export type NewReadingNote = Pick<ReadingNote, "parkCode" | "parkName" | "text">;

export const getNotes = (signal?: AbortSignal) =>
  requestJson<ReadingNote[]>("/api/notes");

export const createNote = (input: NewReadingNote) =>
  requestJson<ReadingNote>("/api/notes", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });

export const updateNote = (id: string, text: string) =>
  requestJson<ReadingNote>(`/api/notes/${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text }),
  });

export async function deleteNote(id: string): Promise<void> {
  const response = await fetch(
    `${API_BASE_URL}/api/notes/${encodeURIComponent(id)}`,
    { method: "DELETE" },
  );
  if (!response.ok) throw new ApiError(response.status, null, `HTTP ${response.status}`);
}