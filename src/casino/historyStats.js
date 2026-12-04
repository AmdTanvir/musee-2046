// Pure summary over the casino session history (see HistoryContext.jsx
// for the localStorage-backed state this reads). No React, no I/O —
// just turns a flat list of events into the numbers the Historique
// page shows.

/**
 * @param {{type: 'spin'|'round', roomId?: string, result?: 'win'|'loss'}[]} events
 * @param {{id: string}[]} rooms
 */
export function summarize(events, rooms) {
  const spins = events.filter((e) => e.type === 'spin')
  const rounds = events.filter((e) => e.type === 'round')
  const wins = rounds.filter((e) => e.result === 'win').length
  const losses = rounds.length - wins

  const roomCounts = {}
  for (const e of events) {
    if (e.roomId) roomCounts[e.roomId] = (roomCounts[e.roomId] ?? 0) + 1
  }
  let favoriteRoomId = null
  let max = 0
  for (const [id, count] of Object.entries(roomCounts)) {
    if (count > max) {
      max = count
      favoriteRoomId = id
    }
  }

  return {
    totalSpins: spins.length,
    totalRounds: rounds.length,
    wins,
    losses,
    winRate: rounds.length > 0 ? Math.round((wins / rounds.length) * 100) : null,
    favoriteRoom: rooms.find((r) => r.id === favoriteRoomId) ?? null,
  }
}
