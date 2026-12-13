import type { Tournament } from "@/types";

export function getTournamentSchedule(tournaments: Tournament[]): Tournament[] {
  const seen = new Set<number>();
  return tournaments
    .filter((tournament) => {
      if (seen.has(tournament.tournament_id)) return false;
      seen.add(tournament.tournament_id);
      return true;
    })
    .toSorted((a, b) => a.start_date.localeCompare(b.start_date));
}

export function getUpcomingTournaments(
  tournaments: Tournament[],
  today = new Date().toISOString().slice(0, 10),
): Tournament[] {
  return getTournamentSchedule(tournaments).filter(
    (tournament) => tournament.end_date >= today,
  );
}
