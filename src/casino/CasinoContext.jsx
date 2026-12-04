// "Casino du Temps" state: memory chips, the room-recommendation bandit,
// and the adaptive croupier — all persisted together in one localStorage
// blob. This context does NOT duplicate memory.jsx's fading-memory logic:
// restoring a memory still goes through useMemory().restore(); this
// context only adds "spending a chip" around that existing call.
import { createContext, useContext, useEffect, useState } from 'react'
import rooms from '../data/rooms.json'
import { useMemory } from '../memory.jsx'
import {
  createBanditState,
  getWeights,
  selectArm,
  updateArm,
} from './bandit.js'
import {
  createCroupierState,
  decideBluff,
  getBluffRate,
  getCroupierLine,
  getGiftLine,
  getOutcomeKey,
  pickWeakestRoom,
  resolveRound,
  updateCroupierState,
} from './croupier.js'

const STORAGE_KEY = 'casino-du-temps-v1'
const STARTING_CHIPS = 10
const GIFT_AMOUNT = 3

const ROOM_IDS = rooms.map((r) => r.id)
const AVATARS = [
  { symbol: '♠', color: '#f2f4ff', label: 'Pique' },
  { symbol: '♥', color: '#ff6b6b', label: 'Cœur' },
  { symbol: '♦', color: '#ffd23f', label: 'Carreau' },
  { symbol: '♣', color: '#7fd8ff', label: 'Trèfle' },
]

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    return JSON.parse(raw)
  } catch {
    return null
  }
}

function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    /* localStorage unavailable (private mode, quota, ...) — fail silently, nothing breaks */
  }
}

// A visitor's localStorage can be running against an older deploy than
// the one serving them right now (this app has redeployed many times
// over the course of the project) — if rooms.json ever changes shape,
// a persisted bandit/croupier whose room-keyed dictionaries no longer
// match today's room ids would otherwise feed the wheel a room id that
// matches no sector, crashing the spin (confirmed: TypeError reading
// 'sweep' off an undefined sector in Roulette.jsx). Rather than trust
// stale data, fall back to a fresh state whenever the ids don't line up
// exactly — indistinguishable from a new visitor, never a crash.
function sameIds(a, b) {
  if (!Array.isArray(a) || a.length !== b.length) return false
  const sortedA = [...a].sort()
  const sortedB = [...b].sort()
  return sortedA.every((id, i) => id === sortedB[i])
}

function validBandit(bandit) {
  return bandit && sameIds(bandit.armIds, ROOM_IDS)
}

function validCroupier(croupier) {
  return croupier && sameIds(Object.keys(croupier.roomSkill ?? {}), ROOM_IDS)
}

function initialState() {
  const saved = loadState()
  return {
    chips: saved?.chips ?? STARTING_CHIPS,
    streak: saved?.streak ?? 0, // consecutive croupier-round wins — context for the optional LLM line
    openedExhibits: saved?.openedExhibits ?? [],
    audioGuideEarned: saved?.audioGuideEarned ?? [],
    likedExhibits: saved?.likedExhibits ?? [],
    avatar: saved?.avatar ?? AVATARS[0],
    soundOn: saved?.soundOn ?? false,
    tapisVert: saved?.tapisVert ?? false,
    konamiUnlocked: saved?.konamiUnlocked ?? false,
    bandit: validBandit(saved?.bandit) ? saved.bandit : createBanditState(ROOM_IDS),
    croupier: validCroupier(saved?.croupier) ? saved.croupier : createCroupierState(ROOM_IDS),
  }
}

const CasinoContext = createContext(null)

export function CasinoProvider({ children }) {
  const { restore } = useMemory()
  const [state, setState] = useState(initialState)
  const [lastGiftLine, setLastGiftLine] = useState(null)

  useEffect(() => saveState(state), [state])

  // ── Chips: earning ─────────────────────────────────────────────────
  // +1 the first time an exhibit is opened (not on repeat visits).
  const registerExhibitOpened = (exhibitId) => {
    let earned = false
    setState((s) => {
      if (s.openedExhibits.includes(exhibitId)) return s
      earned = true
      return { ...s, chips: s.chips + 1, openedExhibits: [...s.openedExhibits, exhibitId] }
    })
    return earned
  }

  // +1 the first time the audio guide is used for a given exhibit — also
  // capped per-exhibit, otherwise replaying the audio guide would be an
  // infinite chip farm.
  const registerAudioGuideListened = (exhibitId) => {
    let earned = false
    setState((s) => {
      if (s.audioGuideEarned.includes(exhibitId)) return s
      earned = true
      return { ...s, chips: s.chips + 1, audioGuideEarned: [...s.audioGuideEarned, exhibitId] }
    })
    return earned
  }

  // "J'ai aimé" — a genuine interest signal for the bandit (see below),
  // capped per-exhibit so clicking it repeatedly can't be gamed either.
  const likeExhibit = (exhibitId, roomId) => {
    let isNew = false
    setState((s) => {
      if (s.likedExhibits.includes(exhibitId)) return s
      isNew = true
      return {
        ...s,
        likedExhibits: [...s.likedExhibits, exhibitId],
        bandit: updateArm(s.bandit, roomId, 1),
      }
    })
    return isNew
  }

  // Used by the carnet de l'enquêteur to reward a correctly-answered
  // card. Kept generic (not "carnet-specific") in case another feature
  // ever needs to grant chips the same honest way — always additive,
  // never real money, same as every other chip-earning path here.
  const earnChips = (amount) => setState((s) => ({ ...s, chips: s.chips + amount }))

  // ── Chips: spending ──────────────────────────────────────────────────
  // "Miser 1 jeton pour restaurer": spend a chip, then defer to the
  // existing fading-memory mechanic to actually restore it.
  const restoreMemory = (exhibitId) => {
    if (state.chips < 1) return false
    setState((s) => ({ ...s, chips: s.chips - 1 }))
    restore(exhibitId)
    return true
  }

  // ── The bandit (Roulette du Destin) ─────────────────────────────────
  const spinWheel = (rng = Math.random) => selectArm(state.bandit, rng)
  const wheelWeights = () => getWeights(state.bandit)
  // A visit "counts" as interest if the visitor lingers, listens, or
  // likes it — see Roulette.jsx for which of these actually fires this.
  const recordRoomInterest = (roomId, reward) => {
    setState((s) => ({ ...s, bandit: updateArm(s.bandit, roomId, reward) }))
  }

  // ── The croupier (Vrai ou Futur ?) ──────────────────────────────────
  const pickCroupierRoom = (roomIds, rng = Math.random) => pickWeakestRoom(state.croupier, roomIds, rng)
  const croupierBluffRate = (roomId, type) => getBluffRate(state.croupier, roomId, type)
  const rollCroupierBluff = (roomId, type, rng = Math.random) => decideBluff(state.croupier, roomId, type, rng)

  /**
   * Resolves one full "Vrai ou Futur ?" round: settles the bet, updates
   * the croupier's skill model, and — if the visitor has just hit 0
   * chips — tops them back up with a gift rather than leaving them
   * stuck. Returns everything the UI needs to narrate the outcome.
   */
  const playCroupierRound = ({ roomId, type, isBluffing, playerBetBluff, betAmount, rng = Math.random }) => {
    const playerWon = resolveRound(isBluffing, playerBetBluff)
    const delta = playerWon ? betAmount : -betAmount
    const outcomeKey = getOutcomeKey(isBluffing, playerWon)
    const line = getCroupierLine(outcomeKey, rng)

    let gifted = false
    let giftLine = null
    let nextStreak = 0

    setState((s) => {
      let nextChips = s.chips + delta
      let nextCroupier = updateCroupierState(s.croupier, roomId, type, playerWon)
      nextStreak = playerWon ? s.streak + 1 : 0
      if (nextChips <= 0) {
        nextChips += GIFT_AMOUNT
        gifted = true
        giftLine = getGiftLine(rng)
      }
      return { ...s, chips: nextChips, croupier: nextCroupier, streak: nextStreak }
    })

    if (gifted) setLastGiftLine(giftLine)
    return { playerWon, delta, outcomeKey, line, gifted, giftLine, streak: nextStreak }
  }

  // ── Preferences (bonus references) ──────────────────────────────────
  const setAvatar = (avatar) => setState((s) => ({ ...s, avatar }))
  const setSoundOn = (soundOn) => setState((s) => ({ ...s, soundOn }))
  const setTapisVert = (tapisVert) => setState((s) => ({ ...s, tapisVert }))
  const unlockKonami = () => setState((s) => ({ ...s, konamiUnlocked: true }))

  const value = {
    chips: state.chips,
    streak: state.streak,
    avatar: state.avatar,
    avatars: AVATARS,
    setAvatar,
    soundOn: state.soundOn,
    setSoundOn,
    tapisVert: state.tapisVert,
    setTapisVert,
    konamiUnlocked: state.konamiUnlocked,
    unlockKonami,
    lastGiftLine,
    clearGiftLine: () => setLastGiftLine(null),

    registerExhibitOpened,
    registerAudioGuideListened,
    likeExhibit,
    restoreMemory,
    canRestore: state.chips >= 1,
    earnChips,
    // Read-only: how many distinct exhibits have been opened so far —
    // used by the carnet de l'enquêteur to know when to reveal itself.
    openedExhibitsCount: state.openedExhibits.length,

    bandit: state.bandit,
    spinWheel,
    wheelWeights,
    recordRoomInterest,
    roomIds: ROOM_IDS,

    pickCroupierRoom,
    croupierBluffRate,
    rollCroupierBluff,
    playCroupierRound,
  }

  return <CasinoContext.Provider value={value}>{children}</CasinoContext.Provider>
}

export const useCasino = () => useContext(CasinoContext)
