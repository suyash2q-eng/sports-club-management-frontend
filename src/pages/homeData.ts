import type { Tournament } from "@/types";

export function getUpcomingTournaments(
  tournaments: Tournament[],
  today = new Date().toISOString().slice(0, 10),
): Tournament[] {
  const seen = new Set<number>();
  return tournaments
    .filter((tournament) => {
      if (tournament.end_date < today || seen.has(tournament.tournament_id)) {
        return false;
      }
      seen.add(tournament.tournament_id);
      return true;
    })
    .toSorted((a, b) => a.start_date.localeCompare(b.start_date));
}
