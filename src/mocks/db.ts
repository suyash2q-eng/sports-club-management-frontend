import type { AuthUser } from "@/types";
import { ApiError } from "@/services/errors";
import {
  DEMO_DB_KEY,
  DEMO_DB_VERSION,
  DEMO_SESSION_KEY,
  createSeedDb,
} from "./seed";
import type { DemoDb, DemoUser } from "./seed";

export interface StoredSession {
  user: AuthUser;
  expiresAt: string;
  issuedAt: string;
}

export const MY_RECEIPTS_KEY = "matchday-my-receipts";

function isDemoDb(value: unknown): value is DemoDb {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<DemoDb>;
  return (
    candidate.version === DEMO_DB_VERSION &&
    Array.isArray(candidate.users) &&
    Array.isArray(candidate.sports)
  );
}

const LEGACY_EGO_COACH_NAMES: Readonly<Record<string, string>> = {
  "Ego Jinpachi": "Kabir Khanna",
  "Ego (Archery)": "Riya Mehta",
  "Ego (Volleyball)": "Neha Rao",
  "Ego (Athletics)": "Arjun Menon",
  "Ego (Cycling)": "Aditya Patil",
  "Ego (Table Tennis)": "Ananya Shah",
  "Ego (Squash)": "Devika Nair",
};

export function migrateDemoDb(value: unknown): DemoDb | null {
  if (isDemoDb(value)) return value;
  if (!value || typeof value !== "object") return null;
  const legacy = value as Partial<DemoDb>;
  if (
    legacy.version !== 2 ||
    !Array.isArray(legacy.users) ||
    !Array.isArray(legacy.coaches) ||
    !Array.isArray(legacy.members) ||
    !Array.isArray(legacy.memberMemberships) ||
    !Array.isArray(legacy.payments) ||
    !Array.isArray(legacy.trainingSessions) ||
    !Array.isArray(legacy.attendance) ||
    !Array.isArray(legacy.tournamentRegistrations)
  ) {
    return null;
  }

  const db = legacy as DemoDb;
  const previousNames = new Map<number, string>();
  for (const coach of db.coaches) {
    const replacement = LEGACY_EGO_COACH_NAMES[coach.name];
    if (!replacement) continue;
    previousNames.set(coach.coach_id, coach.name);
    coach.name = replacement;
    coach.is_demo = true;
  }
  for (const session of db.trainingSessions) {
    const previousName = previousNames.get(session.coach_id);
    if (previousName && session.coach_name === previousName) {
      session.coach_name =
        db.coaches.find((coach) => coach.coach_id === session.coach_id)?.name ??
        session.coach_name;
    }
  }
  db.version = DEMO_DB_VERSION;
  return db;
}

export function loadDb(): DemoDb {
  try {
    const raw = localStorage.getItem(DEMO_DB_KEY);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      const previousVersion = (parsed as Partial<DemoDb>).version;
      const database = migrateDemoDb(parsed);
      if (database) {
        if (previousVersion !== database.version) saveDb(database);
        return database;
      }
    }
  } catch {
    // fall through to a fresh database
  }
  const fresh = structuredClone(createSeedDb());
  saveDb(fresh);
  return fresh;
}

export function saveDb(db: DemoDb): void {
  localStorage.setItem(DEMO_DB_KEY, JSON.stringify(db));
}

export function updateDb(mutator: (db: DemoDb) => void): DemoDb {
  const db = loadDb();
  mutator(db);
  saveDb(db);
  return db;
}

export function resetDb(): DemoDb {
  const fresh = structuredClone(createSeedDb());
  fresh.version = DEMO_DB_VERSION;
  saveDb(fresh);
  return fresh;
}

export function toPublicUser(user: DemoUser): AuthUser {
  return {
    id: user.id,
    username: user.username,
    email: user.email,
    name: user.name,
    role: user.role,
    isStaff: user.isStaff,
    isSuperuser: user.isSuperuser,
  };
}

export function loginDemo(username: string, password: string): AuthUser {
  const db = loadDb();
  const needle = username.trim().toLowerCase();
  const user = db.users.find(
    (entry) =>
      entry.username.toLowerCase() === needle ||
      entry.email.toLowerCase() === needle,
  );
  if (!user || user.password !== password) {
    throw new ApiError("Invalid username or password.", 401);
  }
  return toPublicUser(user);
}

export function signupDemo(input: {
  username: string;
  email: string;
  name: string;
  password: string;
}): AuthUser {
  const db = loadDb();
  const username = input.username.trim();
  const email = input.email.trim().toLowerCase();
  const name = input.name.trim();

  if (!/^[a-zA-Z0-9_@.+-]{3,30}$/.test(username)) {
    throw new ApiError(
      "Username must be 3–30 characters (letters, digits, or @/./+/-/_).",
    );
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new ApiError("Enter a valid email address.");
  }
  if (input.password.length < 8) {
    throw new ApiError("Password must be at least 8 characters.");
  }
  const conflict = db.users.some(
    (entry) =>
      entry.username.toLowerCase() === username.toLowerCase() ||
      entry.email.toLowerCase() === email,
  );
  if (conflict)
    throw new ApiError(
      "An account with this username or email already exists.",
      409,
    );

  const nextId = Math.max(0, ...db.users.map((entry) => entry.id)) + 1;
  db.users.push({
    id: nextId,
    username,
    email,
    name: name || username,
    role: "member",
    isStaff: false,
    isSuperuser: false,
    password: input.password,
  });
  saveDb(db);
  return toPublicUser(db.users[db.users.length - 1]);
}

export function readSession(): StoredSession | null {
  try {
    const raw = localStorage.getItem(DEMO_SESSION_KEY);
    if (!raw) return null;
    const session = JSON.parse(raw) as StoredSession;
    if (!session.user || !session.expiresAt) return null;
    if (new Date(session.expiresAt).getTime() <= Date.now()) {
      localStorage.removeItem(DEMO_SESSION_KEY);
      return null;
    }
    return session;
  } catch {
    return null;
  }
}

export function writeSession(user: AuthUser): StoredSession {
  const issuedAt = new Date().toISOString();
  const expiresAt = new Date(
    Date.now() + 7 * 24 * 60 * 60 * 1000,
  ).toISOString();
  const session: StoredSession = { user, issuedAt, expiresAt };
  localStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(session));
  return session;
}

export function clearSession(): void {
  localStorage.removeItem(DEMO_SESSION_KEY);
}

export function readMyReceipts(): string[] {
  try {
    const raw = localStorage.getItem(MY_RECEIPTS_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === "string")
      : [];
  } catch {
    return [];
  }
}

export function rememberReceipt(receiptNo: string): void {
  const receipts = [
    ...readMyReceipts().filter((item) => item !== receiptNo),
    receiptNo,
  ].slice(-20);
  localStorage.setItem(MY_RECEIPTS_KEY, JSON.stringify(receipts));
}
