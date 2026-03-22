import type { ScrapingSession, ProductResult, ScrapingError } from "./types";

// In-memory session store for demo purposes
// In production, this would be backed by a database
const sessions = new Map<string, ScrapingSession>();

export function getSessions(): ScrapingSession[] {
  return Array.from(sessions.values()).sort(
    (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
  );
}

export function getSession(id: string): ScrapingSession | undefined {
  return sessions.get(id);
}

export function createSession(session: ScrapingSession): ScrapingSession {
  sessions.set(session.id, session);
  return session;
}

export function updateSession(
  id: string,
  updates: Partial<ScrapingSession>
): ScrapingSession | undefined {
  const session = sessions.get(id);
  if (!session) return undefined;

  const updated = { ...session, ...updates };
  sessions.set(id, updated);
  return updated;
}

export function addResult(
  sessionId: string,
  result: ProductResult
): ScrapingSession | undefined {
  const session = sessions.get(sessionId);
  if (!session) return undefined;

  session.results.push(result);
  session.completedProducts += 1;
  if (result.status === "failed") {
    session.failedProducts += 1;
  }
  session.progress = Math.round(
    (session.completedProducts / session.totalProducts) * 100
  );

  if (session.completedProducts >= session.totalProducts) {
    session.status = "completed";
    session.completedAt = new Date();
  }

  sessions.set(sessionId, session);
  return session;
}

export function addError(
  sessionId: string,
  error: ScrapingError
): ScrapingSession | undefined {
  const session = sessions.get(sessionId);
  if (!session) return undefined;

  session.errors.push(error);
  sessions.set(sessionId, session);
  return session;
}

export function deleteSession(id: string): boolean {
  return sessions.delete(id);
}
