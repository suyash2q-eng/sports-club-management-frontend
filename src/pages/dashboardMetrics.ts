import type { TrainingSession } from "@/types";

export function getDailySessionCounts(
  sessions: Array<{ session_date: string }>,
  days: string[],
): number[] {
  const countByDay = new Map<string, number>();
  sessions.forEach((session) => {
    countByDay.set(
      session.session_date,
      (countByDay.get(session.session_date) || 0) + 1,
    );
  });
  return days.map((day) => countByDay.get(day) || 0);
}

export function getSportSessionDistribution(sessions: TrainingSession[]) {
  const sessionsBySport = new Map<
    number,
    { sport_id: number; sport_name: string; sessions: number }
  >();
  sessions.forEach(({ sport_id, sport_name }) => {
    const group = sessionsBySport.get(sport_id);
    if (group) group.sessions += 1;
    else sessionsBySport.set(sport_id, { sport_id, sport_name, sessions: 1 });
  });
  return [...sessionsBySport.values()].sort(
    (a, b) => b.sessions - a.sessions || a.sport_name.localeCompare(b.sport_name),
  );
}
