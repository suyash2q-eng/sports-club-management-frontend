import type { Tournament } from "@/types";

export type TournamentPhase = "upcoming" | "ongoing" | "completed";

export function getTournamentPhase(
  tournament: Pick<Tournament, "start_date" | "end_date">,
  today: string,
): TournamentPhase {
  if (tournament.end_date < today) return "completed";
  if (tournament.start_date > today) return "upcoming";
  return "ongoing";
}
