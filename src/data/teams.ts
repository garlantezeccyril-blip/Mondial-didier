import { Team } from "../types";

export const TEAMS: Team[] = [
  // Groupe A
  { id: "mex", name: "Mexique", code: "MEX", flag: "🇲🇽", group: "A", fifaRank: 15 },
  { id: "ecu", name: "Équateur", code: "ECU", flag: "🇪🇨", group: "A", fifaRank: 31 },
  { id: "sau", name: "Arabie Saoudite", code: "KSA", flag: "🇸🇦", group: "A", fifaRank: 56 },
  { id: "nzl", name: "Nouvelle-Zélande", code: "NZL", flag: "🇳🇿", group: "A", fifaRank: 104 },

  // Groupe B
  { id: "can", name: "Canada", code: "CAN", flag: "🇨🇦", group: "B", fifaRank: 40 },
  { id: "nga", name: "Nigeria", code: "NGA", flag: "🇳🇬", group: "B", fifaRank: 36 },
  { id: "irl", name: "Irlande", code: "IRL", flag: "🇮🇪", group: "B", fifaRank: 62 },
  { id: "aus", name: "Australie", code: "AUS", flag: "🇦🇺", group: "B", fifaRank: 24 },

  // Groupe C
  { id: "usa", name: "États-Unis", code: "USA", flag: "🇺🇸", group: "C", fifaRank: 11 },
  { id: "wal", name: "Pays de Galles", code: "WAL", flag: "🏴󠁧󠁢󠁷󠁬󠁳󠁿", group: "C", fifaRank: 29 },
  { id: "irn", name: "Iran", code: "IRN", flag: "🇮🇷", group: "C", fifaRank: 20 },
  { id: "rou", name: "Roumanie", code: "ROU", flag: "🇷🇴", group: "C", fifaRank: 45 },

  // Groupe D
  { id: "fra", name: "France", code: "FRA", flag: "🇫🇷", group: "D", fifaRank: 2 },
  { id: "mar", name: "Maroc", code: "MAR", flag: "🇲🇦", group: "D", fifaRank: 13 },
  { id: "aut", name: "Autriche", code: "AUT", flag: "🇦🇹", group: "D", fifaRank: 22 },
  { id: "pan", name: "Panama", code: "PAN", flag: "🇵🇦", group: "D", fifaRank: 41 },

  // Groupe E
  { id: "bel", name: "Belgique", code: "BEL", flag: "🇧🇪", group: "E", fifaRank: 3 },
  { id: "alg", name: "Algérie", code: "ALG", flag: "🇩🇿", group: "E", fifaRank: 43 },
  { id: "kor", name: "Corée du Sud", code: "KOR", flag: "🇰🇷", group: "E", fifaRank: 23 },
  { id: "hon", name: "Honduras", code: "HON", flag: "🇭🇳", group: "E", fifaRank: 78 },

  // Groupe F
  { id: "arg", name: "Argentine", code: "ARG", flag: "🇦🇷", group: "F", fifaRank: 1 },
  { id: "ukr", name: "Ukraine", code: "UKR", flag: "🇺🇦", group: "F", fifaRank: 22 },
  { id: "civ", name: "Côte d'Ivoire", code: "CIV", flag: "🇨🇮", group: "F", fifaRank: 38 },
  { id: "chi", name: "Chili", code: "CHI", flag: "🇨🇱", group: "F", fifaRank: 42 },

  // Groupe G
  { id: "esp", name: "Espagne", code: "ESP", flag: "🇪🇸", group: "G", fifaRank: 8 },
  { id: "egy", name: "Égypte", code: "EGY", flag: "🇪🇬", group: "G", fifaRank: 30 },
  { id: "col", name: "Colombie", code: "COL", flag: "🇨🇴", group: "G", fifaRank: 12 },
  { id: "jpn", name: "Japon", code: "JPN", flag: "🇯🇵", group: "G", fifaRank: 18 },

  // Groupe H
  { id: "eng", name: "Angleterre", code: "ENG", flag: "🏴󠁧󠁢󠁥󠁮󠁧󠁿", group: "H", fifaRank: 4 },
  { id: "den", name: "Danemark", code: "DEN", flag: "🇩🇰", group: "H", fifaRank: 21 },
  { id: "mli", name: "Mali", code: "MLI", flag: "🇲🇱", group: "H", fifaRank: 44 },
  { id: "crc", name: "Costa Rica", code: "CRC", flag: "🇨🇷", group: "H", fifaRank: 54 },

  // Groupe I
  { id: "por", name: "Portugal", code: "POR", flag: "🇵🇹", group: "I", fifaRank: 6 },
  { id: "pol", name: "Pologne", code: "POL", flag: "🇵🇱", group: "I", fifaRank: 28 },
  { id: "cmr", name: "Cameroun", code: "CMR", flag: "🇨🇲", group: "I", fifaRank: 49 },
  { id: "ven", name: "Venezuela", code: "VEN", flag: "🇻🇪", group: "I", fifaRank: 50 },

  // Groupe J
  { id: "ger", name: "Allemagne", code: "GER", flag: "🇩🇪", group: "J", fifaRank: 16 },
  { id: "ned", name: "Pays-Bas", code: "NED", flag: "🇳🇱", group: "J", fifaRank: 7 },
  { id: "sco", name: "Écosse", code: "SCO", flag: "🏴󠁧󠁢󠁳󠁣󠁴󠁿", group: "J", fifaRank: 34 },
  { id: "tun", name: "Tunisie", code: "TUN", flag: "🇹🇳", group: "J", fifaRank: 35 },

  // Groupe K
  { id: "ita", name: "Italie", code: "ITA", flag: "🇮🇹", group: "K", fifaRank: 9 },
  { id: "sen", name: "Sénégal", code: "SEN", flag: "🇸🇳", group: "K", fifaRank: 17 },
  { id: "sui", name: "Suisse", code: "SUI", flag: "🇨🇭", group: "K", fifaRank: 19 },
  { id: "per", name: "Pérou", code: "PER", flag: "🇵🇪", group: "K", fifaRank: 32 },

  // Groupe L
  { id: "bra", name: "Brésil", code: "BRA", flag: "🇧🇷", group: "L", fifaRank: 5 },
  { id: "cro", name: "Croatie", code: "CRO", flag: "🇭🇷", group: "L", fifaRank: 10 },
  { id: "gha", name: "Ghana", code: "GHA", flag: "🇬🇭", group: "L", fifaRank: 60 },
  { id: "uru", name: "Uruguay", code: "URU", flag: "🇺🇾", group: "L", fifaRank: 14 }
];

export const GROUPS: { letter: string; name: string }[] = [
  { letter: "A", name: "Groupe A" },
  { letter: "B", name: "Groupe B" },
  { letter: "C", name: "Groupe C" },
  { letter: "D", name: "Groupe D" },
  { letter: "E", name: "Groupe E" },
  { letter: "F", name: "Groupe F" },
  { letter: "G", name: "Groupe G" },
  { letter: "H", name: "Groupe H" },
  { letter: "I", name: "Groupe I" },
  { letter: "J", name: "Groupe J" },
  { letter: "K", name: "Groupe K" },
  { letter: "L", name: "Groupe L" },
];
