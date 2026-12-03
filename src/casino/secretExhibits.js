// Shared by every page that lists exhibits (Rooms, Room, Timeline,
// Roulette's tour, the croupier's draw) so the Konami-code exhibit stays
// genuinely hidden everywhere until unlocked, not just on one page.
export function visibleExhibits(allExhibits, unlocked) {
  return unlocked ? allExhibits : allExhibits.filter((e) => !e.secret)
}
