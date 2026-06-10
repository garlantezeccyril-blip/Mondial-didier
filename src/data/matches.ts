import { Match } from "../types";
import { TEAMS } from "./teams";

// Helper to find a team by its ID
const findTeam = (id: string) => {
  const team = TEAMS.find(t => t.id === id);
  if (!team) {
    throw new Error(`Team with ID ${id} not found.`);
  }
  return team;
};

export const INITIAL_MATCHES: Match[] = [
  // --- Jours d'ouverture ---
  {
    id: "m1",
    stage: "group",
    groupLetter: "A",
    homeTeam: findTeam("mex"),
    awayTeam: findTeam("sau"),
    date: "2026-06-11",
    time: "18:00",
    stadiumId: "azt",
    status: "scheduled"
  },
  {
    id: "m2",
    stage: "group",
    groupLetter: "B",
    homeTeam: findTeam("can"),
    awayTeam: findTeam("irl"),
    date: "2026-06-11",
    time: "21:00",
    stadiumId: "bcp",
    status: "scheduled"
  },
  // --- 12 Juin 2026 ---
  {
    id: "m3",
    stage: "group",
    groupLetter: "C",
    homeTeam: findTeam("usa"),
    awayTeam: findTeam("wal"),
    date: "2026-06-12",
    time: "19:00",
    stadiumId: "sofi",
    status: "scheduled"
  },
  {
    id: "m4",
    stage: "group",
    groupLetter: "D",
    homeTeam: findTeam("fra"),
    awayTeam: findTeam("mar"),
    date: "2026-06-12",
    time: "15:00",
    stadiumId: "met",
    status: "scheduled"
  },
  {
    id: "m5",
    stage: "group",
    groupLetter: "D",
    homeTeam: findTeam("aut"),
    awayTeam: findTeam("pan"),
    date: "2026-06-12",
    time: "18:00",
    stadiumId: "mer",
    status: "scheduled"
  },
  // --- 13 Juin 2026 ---
  {
    id: "m6",
    stage: "group",
    groupLetter: "F",
    homeTeam: findTeam("arg"),
    awayTeam: findTeam("ukr"),
    date: "2026-06-13",
    time: "14:00",
    stadiumId: "mer",
    status: "scheduled"
  },
  {
    id: "m7",
    stage: "group",
    groupLetter: "G",
    homeTeam: findTeam("esp"),
    awayTeam: findTeam("egy"),
    date: "2026-06-13",
    time: "17:00",
    stadiumId: "nrg",
    status: "scheduled"
  },
  {
    id: "m8",
    stage: "group",
    groupLetter: "L",
    homeTeam: findTeam("bra"),
    awayTeam: findTeam("gha"),
    date: "2026-06-13",
    time: "20:00",
    stadiumId: "hard",
    status: "scheduled"
  },
  // --- 14 Juin 2026 ---
  {
    id: "m9",
    stage: "group",
    groupLetter: "H",
    homeTeam: findTeam("eng"),
    awayTeam: findTeam("crc"),
    date: "2026-06-14",
    time: "13:00",
    stadiumId: "lin",
    status: "scheduled"
  },
  {
    id: "m10",
    stage: "group",
    groupLetter: "J",
    homeTeam: findTeam("ger"),
    awayTeam: findTeam("sco"),
    date: "2026-06-14",
    time: "16:00",
    stadiumId: "lum",
    status: "scheduled"
  },
  {
    id: "m11",
    stage: "group",
    groupLetter: "K",
    homeTeam: findTeam("ita"),
    awayTeam: findTeam("sen"),
    date: "2026-06-14",
    time: "19:00",
    stadiumId: "gil",
    status: "scheduled"
  },
  // --- Matchs Journée 2 (Simulations & Chocs clés prévus) ---
  {
    id: "m12",
    stage: "group",
    groupLetter: "A",
    homeTeam: findTeam("ecu"),
    awayTeam: findTeam("sau"),
    date: "2026-06-15",
    time: "15:00",
    stadiumId: "bbv",
    status: "scheduled"
  },
  {
    id: "m13",
    stage: "group",
    groupLetter: "B",
    homeTeam: findTeam("nga"),
    awayTeam: findTeam("aus"),
    date: "2026-06-15",
    time: "18:00",
    stadiumId: "bmo",
    status: "scheduled"
  },
  {
    id: "m14",
    stage: "group",
    groupLetter: "D",
    homeTeam: findTeam("fra"),
    awayTeam: findTeam("aut"),
    date: "2026-06-16",
    time: "20:00",
    stadiumId: "met",
    status: "scheduled"
  },
  {
    id: "m15",
    stage: "group",
    groupLetter: "F",
    homeTeam: findTeam("civ"),
    awayTeam: findTeam("arg"),
    date: "2026-06-17",
    time: "17:00",
    stadiumId: "arr",
    status: "scheduled"
  },
  {
    id: "m16",
    stage: "group",
    groupLetter: "J",
    homeTeam: findTeam("ned"),
    awayTeam: findTeam("ger"),
    date: "2026-06-18",
    time: "21:00",
    stadiumId: "lev",
    status: "scheduled"
  },
  {
    id: "m17",
    stage: "group",
    groupLetter: "L",
    homeTeam: findTeam("uru"),
    awayTeam: findTeam("cro"),
    date: "2026-06-19",
    time: "18:00",
    stadiumId: "att",
    status: "scheduled"
  }
];
