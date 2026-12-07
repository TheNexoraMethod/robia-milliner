/**
 * The three kinds of 1:1 time a student can book. Shared by the browser and
 * the server, so it has no server-only imports.
 *  - session: 1-hour private session (bought on its own or as a bundle of 4)
 *  - consultation: 30-minute standalone consultation
 *  - bundle_consultation: 20-minute consultation included with the course bundle
 */
export const SESSION_KINDS = {
  session: { minutes: 60, label: "1:1 Session", long: "1:1 Session (1 hour)", one: "1-hour session", many: "1-hour sessions" },
  consultation: { minutes: 30, label: "Consultation", long: "Consultation (30 min)", one: "consultation", many: "consultations" },
  bundle_consultation: {
    minutes: 20,
    label: "Course consultation",
    long: "Course consultation (20 min)",
    one: "20-minute course consultation",
    many: "20-minute course consultations",
  },
} as const;

export type SessionKind = keyof typeof SESSION_KINDS;
export const KIND_ORDER: SessionKind[] = ["session", "consultation", "bundle_consultation"];

export function isSessionKind(value: unknown): value is SessionKind {
  return typeof value === "string" && value in SESSION_KINDS;
}

export type Credits = Record<SessionKind, number>;
export const NO_CREDITS: Credits = { session: 0, consultation: 0, bundle_consultation: 0 };

export const totalCredits = (c: Credits) => KIND_ORDER.reduce((sum, k) => sum + c[k], 0);
