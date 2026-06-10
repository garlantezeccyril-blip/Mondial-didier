export interface Team {
  id: string;
  name: string;
  code: string;
  flag: string; // Emoji flag representation
  group: string; // A - L
  fifaRank: number;
}

export interface Group {
  letter: string;
  teams: Team[];
}

export interface GroupStanding {
  teamId: string;
  teamName: string;
  flag: string;
  points: number;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  goalsDifference: number;
}

export interface Match {
  id: string;
  stage: 'group' | 'round_of_32' | 'round_of_16' | 'quarter_final' | 'semi_final' | 'third_place' | 'final';
  groupLetter?: string;
  homeTeam: Team | string; // Team object, or string placeholder like "1er Groupe A"
  awayTeam: Team | string;
  homeScore?: number;
  awayScore?: number;
  date: string;
  time: string;
  stadiumId: string;
  status: 'scheduled' | 'live' | 'completed';
  winnerId?: string; // For knockouts
  liveMinutes?: number;
}

export interface Stadium {
  id: string;
  name: string;
  city: string;
  country: 'USA' | 'Canada' | 'Mexique';
  capacity: number;
  imageUrl: string;
  matchesScheduled: string[];
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'didier';
  text: string;
  timestamp: string;
}
