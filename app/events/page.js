"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import {
  clearAuthToken,
  getAuthRole,
  getAuthToken,
} from "../lib/auth.js";

const apiUrl = "http://localhost:8001/api/events";

export default function EventsPage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  // কম্পোনেন্টটি মাউন্ট হওয়ার পর একবারই ইভেন্টগুলো লোড হবে, কারণ dependency array খালি ([])
  useEffect(() => {
    setIsAuthenticated(Boolean(getAuthToken()));
    setIsAdmin(getAuthRole() === "admin");

    async function loadEvents() {
      try {
        const response = await fetch(apiUrl);

        if (!response.ok) {
          throw new Error("Could not load events");
        }

        setEvents(await response.json());
      } catch {
        setError(
          "Could not connect to the API. Start the backend and try again.",
        );
      } finally {
        setLoading(false);
      }
    }

    loadEvents();
  }, []);

  async function deleteEvent(id) {
    if (!window.confirm("Delete this event?")) {
      return;
    }

    const token = getAuthToken();
    if (!token) {
      setError("Sign in to manage events.");
      return;
    }

    try {
      const response = await fetch(`${apiUrl}/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.ok) {
        if (response.status === 401) {
          clearAuthToken();
          setIsAuthenticated(false);
          setIsAdmin(false);
          setError("Your session expired. Sign in again to manage events.");
          return;
        }
        if (response.status === 403) {
          setError("Admins only.");
          return;
        }
        throw new Error("Could not delete event");
      }

      setEvents((currentEvents) =>
        currentEvents.filter((event) => event.id !== id),
      );
      setError("");
    } catch {
      setError("Could not delete the event. Please try again.");
    }
  }

  function signOut() {
    clearAuthToken();
    setIsAuthenticated(false);
    setIsAdmin(false);
    setError("");
  }

  return (
    <main>
      <h1>Events</h1>
      <nav aria-label="Event navigation">
        {isAuthenticated ? (
          <Link href="/events/new">Create an event</Link>
        ) : (
          <Link href="/auth">Sign in to create an event</Link>
        )}
        {" · "}
        {isAuthenticated ? (
          <button type="button" onClick={signOut}>Sign out</button>
        ) : (
          <Link href="/auth">Sign in</Link>
        )}
      </nav>
      {loading && <p>Loading events...</p>}
      {error && (
        <p role="alert">
          {error}{" "}
          {!isAuthenticated && <Link href="/auth">Sign in</Link>}
        </p>
      )}

      <ul>
        {events.map((event) => (
          <li key={event.id}>
            <h2>{event.title}</h2>
            <p>{event.description}</p>
            <p>Type: {event.type}</p>
            <p>Location: {event.location}</p>
            <p>Date: {event.date}</p>
            {isAdmin && (
              <>
                <Link href={`/events/${event.id}/edit`}>Edit</Link>{" "}
                <button type="button" onClick={() => deleteEvent(event.id)}>
                  Delete
                </button>
              </>
            )}
          </li>
        ))}
      </ul>

      <Link href="/">Home</Link>
    </main>
  );
}
