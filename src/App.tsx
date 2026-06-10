import React, { useState, useEffect, useMemo } from "react";
import { 
  Trophy, 
  Flame, 
  MapPin, 
  Users, 
  Calendar, 
  Sparkles, 
  Play, 
  RotateCcw, 
  MessageSquare, 
  Send, 
  Sliders, 
  HelpCircle, 
  ChevronsRight, 
  Info,
  ExternalLink,
  ChevronRight,
  Search,
  CheckCircle2,
  AlertTriangle
} from "lucide-react";
import { Team, Group, GroupStanding, Match, Stadium, ChatMessage } from "./types";
import { TEAMS, GROUPS } from "./data/teams";
import { STADIUMS } from "./data/stadiums";
import { INITIAL_MATCHES } from "./data/matches";

// Fallback countdown helper
const TARGET_DATE = new Date("2026-06-11T18:00:00Z");

export default function App() {
  // State variables
  const [matches, setMatches] = useState<Match[]>(INITIAL_MATCHES);
  const [selectedGroupLetter, setSelectedGroupLetter] = useState<string>("A");
  const [activeTab, setActiveTab] = useState<"dashboard" | "simulator" | "bracket" | "stadiums" | "chat">("dashboard");
  
  // Custom AI Chat state
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      sender: "didier",
      text: "Salut l'ami ! C'est Didier ! Bienvenue sur ton QG tactique pour le Mondial 2026. Ici, pas de langue de bois, on parle de tactique pure, de gegenpressing et de ferveur populaire. Demande-moi une analyse tactique ou prédisons ensemble l'avenir du football !",
      timestamp: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [userInput, setUserInput] = useState<string>("");
  const [selectedMatchForAi, setSelectedMatchForAi] = useState<string>("");
  const [customAiPrompt, setCustomAiPrompt] = useState<string>("");
  const [isAiLoading, setIsAiLoading] = useState<boolean>(false);

  // football-data.org API state
  const [selectedDataSource, setSelectedDataSource] = useState<"local" | "api">("local");
  const [isFetchingApi, setIsFetchingApi] = useState<boolean>(false);
  const [apiStatus, setApiStatus] = useState<"not_fetched" | "success" | "key_missing" | "api_error" | "server_error" | "mock">("not_fetched");
  const [apiMatches, setApiMatches] = useState<any[]>([]);
  const [apiStandings, setApiStandings] = useState<any[]>([]);
  const [apiErrorMessage, setApiErrorMessage] = useState<string>("");
  const [showApiSetupInstructions, setShowApiSetupInstructions] = useState<boolean>(false);

  // Settings API Keys state
  const [showSettingsModal, setShowSettingsModal] = useState<boolean>(false);
  const [userGeminiKey, setUserGeminiKey] = useState<string>(() => localStorage.getItem("user_gemini_api_key") || "");
  const [userFootballKey, setUserFootballKey] = useState<string>(() => localStorage.getItem("user_football_api_key") || "");
  const [tempGeminiKey, setTempGeminiKey] = useState<string>("");
  const [tempFootballKey, setTempFootballKey] = useState<string>("");

  const handleSaveKeys = (geminiKey: string, footballKey: string) => {
    localStorage.setItem("user_gemini_api_key", geminiKey);
    localStorage.setItem("user_football_api_key", footballKey);
    setUserGeminiKey(geminiKey);
    setUserFootballKey(footballKey);
    setShowSettingsModal(false);
    
    // Auto trigger API refresh if user provided keys or switches
    setTimeout(() => {
      fetchFromFootballData(false);
    }, 100);
  };

  // Function to load actual scores / fixtures from football-data.org proxy
  const fetchFromFootballData = async (useDemo: boolean = false) => {
    setIsFetchingApi(true);
    setApiErrorMessage("");
    setShowApiSetupInstructions(false);
    
    if (useDemo) {
      setApiStatus("mock");
      const demoMatches = [
        {
          id: 4801,
          utcDate: "2026-06-11T18:00:00Z",
          status: "FINISHED",
          stage: "GROUP_STAGE",
          group: "GROUP_A",
          homeTeam: { name: "Mexique", tla: "MEX", crest: "https://crests.thetablesleague.com/1022.png" },
          awayTeam: { name: "Suède", tla: "SWE", crest: "https://crests.thetablesleague.com/1023.png" },
          score: { fullTime: { home: 2, away: 1 } }
        },
        {
          id: 4802,
          utcDate: "2026-06-11T20:30:00Z",
          status: "LIVE",
          stage: "GROUP_STAGE",
          group: "GROUP_A",
          homeTeam: { name: "États-Unis", tla: "USA", crest: "https://crests.thetablesleague.com/1024.png" },
          awayTeam: { name: "Australie", tla: "AUS", crest: "https://crests.thetablesleague.com/1025.png" },
          score: { fullTime: { home: 2, away: 2 } }
        },
        {
          id: 4803,
          utcDate: "2026-06-12T15:00:00Z",
          status: "TIMED",
          stage: "GROUP_STAGE",
          group: "GROUP_B",
          homeTeam: { name: "Canada", tla: "CAN", crest: "https://crests.thetablesleague.com/1026.png" },
          awayTeam: { name: "Cameroun", tla: "CMR", crest: "https://crests.thetablesleague.com/1027.png" },
          score: { fullTime: { home: null, away: null } }
        },
        {
          id: 4804,
          utcDate: "2026-06-12T18:00:00Z",
          status: "TIMED",
          stage: "GROUP_STAGE",
          group: "GROUP_C",
          homeTeam: { name: "Argentine", tla: "ARG", crest: "https://crests.thetablesleague.com/1028.png" },
          awayTeam: { name: "Arabie Saoudite", tla: "KSA", crest: "https://crests.thetablesleague.com/1029.png" },
          score: { fullTime: { home: null, away: null } }
        }
      ];
      
      const demoStandings = [
        {
          group: "GROUP_A",
          table: [
            { position: 1, team: { name: "Mexique", tla: "MEX", crest: "https://crests.thetablesleague.com/1022.png" }, playedGames: 1, won: 1, draw: 0, lost: 0, points: 3, goalsFor: 2, goalsAgainst: 1, goalDifference: 1 },
            { position: 2, team: { name: "États-Unis", tla: "USA", crest: "https://crests.thetablesleague.com/1024.png" }, playedGames: 1, won: 0, draw: 1, lost: 0, points: 1, goalsFor: 2, goalsAgainst: 2, goalDifference: 0 },
            { position: 3, team: { name: "Australie", tla: "AUS", crest: "https://crests.thetablesleague.com/1025.png" }, playedGames: 1, won: 0, draw: 1, lost: 0, points: 1, goalsFor: 2, goalsAgainst: 2, goalDifference: 0 },
            { position: 4, team: { name: "Suède", tla: "SWE", crest: "https://crests.thetablesleague.com/1023.png" }, playedGames: 1, won: 0, draw: 0, lost: 1, points: 0, goalsFor: 1, goalsAgainst: 2, goalDifference: -1 }
          ]
        }
      ];
      
      setApiMatches(demoMatches);
      setApiStandings(demoStandings);
      setSelectedDataSource("api");
      setIsFetchingApi(false);
      return;
    }

    try {
      const headers: Record<string, string> = {};
      if (userFootballKey) {
        headers["x-custom-football-data-key"] = userFootballKey;
      }

      const resMatches = await fetch("/api/football-data/matches", { headers });
      const dataMatches = await resMatches.json();
      
      if (dataMatches.status === "api_key_missing") {
        setApiStatus("key_missing");
        setSelectedDataSource("local");
        setShowApiSetupInstructions(true);
        setIsFetchingApi(false);
        return;
      }

      if (dataMatches.status === "api_error" || dataMatches.status === "server_error") {
        setApiStatus("api_error");
        setApiErrorMessage(dataMatches.message);
        setSelectedDataSource("local");
        setIsFetchingApi(false);
        return;
      }

      const resStandings = await fetch("/api/football-data/standings", { headers });
      const dataStandings = await resStandings.json();

      setApiMatches(dataMatches.data || []);
      setApiStandings(dataStandings.data || []);
      setApiStatus("success");
      setSelectedDataSource("api");
    } catch (err: any) {
      console.error(err);
      setApiStatus("server_error");
      setApiErrorMessage("Erreur de connexion lors de l'accès au proxy football-data.org.");
      setSelectedDataSource("local");
    } finally {
      setIsFetchingApi(false);
    }
  };

  // Stadium Filter
  const [stadiumCountryFilter, setStadiumCountryFilter] = useState<string>("all");
  const [stadiumSearch, setStadiumSearch] = useState<string>("");

  // Countdown State
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const calculateTimeLeft = () => {
      const difference = +TARGET_DATE - +new Date();
      if (difference > 0) {
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((difference / 1000 / 60) % 60),
          seconds: Math.floor((difference / 1000) % 60),
        });
      } else {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
      }
    };

    calculateTimeLeft();
    const interval = setInterval(calculateTimeLeft, 1000);
    return () => clearInterval(interval);
  }, []);

  // Compute standings for a given group dynamically
  const getStandingsForGroup = (groupLetter: string): GroupStanding[] => {
    const groupTeams = TEAMS.filter((t) => t.group === groupLetter);
    const groupMatches = matches.filter((m) => m.groupLetter === groupLetter);

    // Prepare initial stats
    const standings: Record<string, GroupStanding> = {};
    groupTeams.forEach((team) => {
      standings[team.id] = {
        teamId: team.id,
        teamName: team.name,
        flag: team.flag,
        points: 0,
        played: 0,
        won: 0,
        drawn: 0,
        lost: 0,
        goalsFor: 0,
        goalsAgainst: 0,
        goalsDifference: 0,
      };
    });

    // Populate from matches
    groupMatches.forEach((match) => {
      if (match.status === "completed" && typeof match.homeScore === "number" && typeof match.awayScore === "number") {
        const homeId = (match.homeTeam as Team).id;
        const awayId = (match.awayTeam as Team).id;

        if (standings[homeId] && standings[awayId]) {
          standings[homeId].played += 1;
          standings[awayId].played += 1;
          standings[homeId].goalsFor += match.homeScore;
          standings[homeId].goalsAgainst += match.awayScore;
          standings[awayId].goalsFor += match.awayScore;
          standings[awayId].goalsAgainst += match.homeScore;

          if (match.homeScore > match.awayScore) {
            standings[homeId].won += 1;
            standings[homeId].points += 3;
            standings[awayId].lost += 1;
          } else if (match.homeScore < match.awayScore) {
            standings[awayId].won += 1;
            standings[awayId].points += 3;
            standings[homeId].lost += 1;
          } else {
            standings[homeId].drawn += 1;
            standings[homeId].points += 1;
            standings[awayId].drawn += 1;
            standings[awayId].points += 1;
          }

          standings[homeId].goalsDifference = standings[homeId].goalsFor - standings[homeId].goalsAgainst;
          standings[awayId].goalsDifference = standings[awayId].goalsFor - standings[awayId].goalsAgainst;
        }
      }
    });

    // Sort by FIFA specifications: Points > Goal Difference > Goals For > Rank
    return Object.values(standings).sort((a, b) => {
      if (b.points !== a.points) return b.points - a.points;
      if (b.goalsDifference !== a.goalsDifference) return b.goalsDifference - a.goalsDifference;
      if (b.goalsFor !== a.goalsFor) return b.goalsFor - a.goalsFor;
      
      const teamA = groupTeams.find(t => t.id === a.teamId);
      const teamB = groupTeams.find(t => t.id === b.teamId);
      return (teamA?.fifaRank || 99) - (teamB?.fifaRank || 99);
    });
  };

  // Safe standings calculations for all groups to determine qualifiers
  const allStandings = useMemo(() => {
    const results: Record<string, GroupStanding[]> = {};
    GROUPS.forEach(g => {
      results[g.letter] = getStandingsForGroup(g.letter);
    });
    return results;
  }, [matches]);

  // Determine top qualifiers (simplified approach for Round of 16 to display a gorgeous bracket)
  // Let's pick 1st placed of groups A to L + 4 best 2nd to form a super high-fidelity 16-team knockout stage!
  const roundOf16Teams = useMemo(() => {
    const winners: Team[] = [];
    GROUPS.forEach((g) => {
      const standing = allStandings[g.letter];
      if (standing && standing[0]) {
        const teamObj = TEAMS.find(t => t.id === standing[0].teamId);
        if (teamObj) winners.push(teamObj);
      }
    });

    // Also pick top 4 runners-up based on points
    const runnersUp: { team: Team; pts: number; diff: number }[] = [];
    GROUPS.forEach((g) => {
      const standing = allStandings[g.letter];
      if (standing && standing[1]) {
        const teamObj = TEAMS.find(t => t.id === standing[1].teamId);
        if (teamObj) {
          runnersUp.push({
            team: teamObj,
            pts: standing[1].points,
            diff: standing[1].goalsDifference
          });
        }
      }
    });

    runnersUp.sort((a, b) => b.pts !== a.pts ? b.pts - a.pts : b.diff - a.diff);
    const selectedRunnersUp = runnersUp.slice(0, 4).map(r => r.team);

    // Fallback if standings are completely empty/unplayed (pre-seed with high-rank teams)
    const seedList = [...winners, ...selectedRunnersUp];
    if (seedList.length < 16) {
      const sortedByRank = [...TEAMS].sort((a, b) => a.fifaRank - b.fifaRank);
      while (seedList.length < 16) {
        const nextTeam = sortedByRank.find(t => !seedList.some(s => s.id === t.id));
        if (nextTeam) seedList.push(nextTeam);
        else break;
      }
    }
    return seedList.slice(0, 16);
  }, [allStandings]);

  // Phase Finale State & Bracket Simulation
  // We keep a separate interactive predictions map for knockouts!
  const [bracketResults, setBracketResults] = useState<Record<string, { winnerId: string; scoreName?: string }>>({
    // Round of 16 (Huitièmes de finale) matchups simulation keys
    'h1': { winnerId: 'fra' },
    'h2': { winnerId: 'arg' },
    'h3': { winnerId: 'bra' },
    'h4': { winnerId: 'eng' },
    'h5': { winnerId: 'esp' },
    'h6': { winnerId: 'ger' },
    'h7': { winnerId: 'por' },
    'h8': { winnerId: 'bel' },
    // Quarters
    'q1': { winnerId: 'fra' },
    'q2': { winnerId: 'bra' },
    'q3': { winnerId: 'esp' },
    'q4': { winnerId: 'por' },
    // Semis
    's1': { winnerId: 'fra' },
    's2': { winnerId: 'esp' },
    // Final
    'f': { winnerId: 'fra' },
  });

  const updateBracketWinner = (matchKey: string, winnerId: string) => {
    setBracketResults(prev => {
      const updated = { ...prev, [matchKey]: { winnerId } };
      
      // Cascade-reset downstream winners if changed to avoid impossible state trees
      if (matchKey === 'h1' || matchKey === 'h2') {
        const t1 = matchKey === 'h1' ? winnerId : prev['h1']?.winnerId;
        const t2 = matchKey === 'h2' ? winnerId : prev['h2']?.winnerId;
        updated['q1'] = { winnerId: t1 || t2 };
      }
      if (matchKey === 'h3' || matchKey === 'h4') {
        const t1 = matchKey === 'h3' ? winnerId : prev['h3']?.winnerId;
        const t2 = matchKey === 'h4' ? winnerId : prev['h4']?.winnerId;
        updated['q2'] = { winnerId: t1 || t2 };
      }
      if (matchKey === 'h5' || matchKey === 'h6') {
        const t1 = matchKey === 'h5' ? winnerId : prev['h5']?.winnerId;
        const t2 = matchKey === 'h6' ? winnerId : prev['h6']?.winnerId;
        updated['q3'] = { winnerId: t1 || t2 };
      }
      if (matchKey === 'h7' || matchKey === 'h8') {
        const t1 = matchKey === 'h7' ? winnerId : prev['h7']?.winnerId;
        const t2 = matchKey === 'h8' ? winnerId : prev['h8']?.winnerId;
        updated['q4'] = { winnerId: t1 || t2 };
      }

      if (matchKey === 'q1' || matchKey === 'q2') {
        const t1 = matchKey === 'q1' ? winnerId : prev['q1']?.winnerId;
        const t2 = matchKey === 'q2' ? winnerId : prev['q2']?.winnerId;
        updated['s1'] = { winnerId: t1 || t2 };
      }
      if (matchKey === 'q3' || matchKey === 'q4') {
        const t1 = matchKey === 'q3' ? winnerId : prev['q3']?.winnerId;
        const t2 = matchKey === 'q4' ? winnerId : prev['q4']?.winnerId;
        updated['s2'] = { winnerId: t1 || t2 };
      }

      if (matchKey === 's1' || matchKey === 's2') {
        const t1 = matchKey === 's1' ? winnerId : prev['s1']?.winnerId;
        const t2 = matchKey === 's2' ? winnerId : prev['s2']?.winnerId;
        updated['f'] = { winnerId: t1 || t2 };
      }

      return updated;
    });
  };

  // Helper trigger to auto-bind bracket values with the dynamically qualified group stage winners!
  const syncGroupWinnersToBracket = () => {
    const list = roundOf16Teams;
    setBracketResults({
      'h1': { winnerId: list[0]?.id || 'fra' },
      'h2': { winnerId: list[1]?.id || 'arg' },
      'h3': { winnerId: list[2]?.id || 'bra' },
      'h4': { winnerId: list[3]?.id || 'eng' },
      'h5': { winnerId: list[4]?.id || 'esp' },
      'h6': { winnerId: list[5]?.id || 'ger' },
      'h7': { winnerId: list[6]?.id || 'por' },
      'h8': { winnerId: list[7]?.id || 'bel' },
      
      'q1': { winnerId: list[0]?.id || 'fra' },
      'q2': { winnerId: list[2]?.id || 'bra' },
      'q3': { winnerId: list[4]?.id || 'esp' },
      'q4': { winnerId: list[6]?.id || 'por' },
      
      's1': { winnerId: list[0]?.id || 'fra' },
      's2': { winnerId: list[4]?.id || 'esp' },
      'f': { winnerId: list[0]?.id || 'fra' },
    });
  };

  // Update a match score manually in the group stage
  const updateMatchScore = (id: string, isHome: boolean, valueStr: string) => {
    const parsedVal = valueStr === "" ? undefined : Math.max(0, parseInt(valueStr) || 0);
    setMatches((prev) =>
      prev.map((m) => {
        if (m.id === id) {
          const updated = { ...m };
          if (isHome) {
            updated.homeScore = parsedVal;
          } else {
            updated.awayScore = parsedVal;
          }
          // Mark completed if both scores defined, otherwise scheduled
          updated.status = (typeof updated.homeScore === "number" && typeof updated.awayScore === "number") ? "completed" : "scheduled";
          return updated;
        }
        return m;
      })
    );
  };

  // Simulate a single match with random realistic football scoring
  const simulateSingleMatch = (id: string) => {
    setMatches((prev) =>
      prev.map((m) => {
        if (m.id === id) {
          const homeT = m.homeTeam as Team;
          const awayT = m.awayTeam as Team;

          // Leverage FIFA ranks to steer probabilities slightly
          const rank1 = homeT.fifaRank || 50;
          const rank2 = awayT.fifaRank || 50;

          const diff = rank2 - rank1; // Positive if home team is superior
          let homeBonus = 0.5 + (diff / 30);
          let awayBonus = 0.5 - (diff / 30);

          let homeScore = Math.max(0, Math.floor(Math.random() * 3 + (Math.random() < homeBonus ? 1 : 0)));
          let awayScore = Math.max(0, Math.floor(Math.random() * 3 + (Math.random() < awayBonus ? 1 : 0)));

          // Limit crazy scores
          if (homeScore > 6) homeScore = 6;
          if (awayScore > 6) awayScore = 6;

          return {
            ...m,
            homeScore,
            awayScore,
            status: "completed" as const
          };
        }
        return m;
      })
    );
  };

  // Simulate all remaining or all group matches in 1 click
  const simulateAllGroupStage = () => {
    setMatches((prev) =>
      prev.map((m) => {
        if (m.stage === "group") {
          const homeT = m.homeTeam as Team;
          const awayT = m.awayTeam as Team;
          const rank1 = homeT.fifaRank || 50;
          const rank2 = awayT.fifaRank || 50;
          const diff = rank2 - rank1;
          const homeBonus = 0.5 + (diff / 40);
          const awayBonus = 0.5 - (diff / 40);

          let hScore = Math.floor(Math.random() * 3);
          if (Math.random() < homeBonus) hScore += 1;
          let aScore = Math.floor(Math.random() * 3);
          if (Math.random() < awayBonus) aScore += 1;

          return {
            ...m,
            homeScore: Math.min(hScore, 7),
            awayScore: Math.min(aScore, 7),
            status: "completed" as const
          };
        }
        return m;
      })
    );
  };

  // Reset all simulated data
  const resetAllMatches = () => {
    setMatches(INITIAL_MATCHES);
    setBracketResults({
      'h1': { winnerId: 'fra' },
      'h2': { winnerId: 'arg' },
      'h3': { winnerId: 'bra' },
      'h4': { winnerId: 'eng' },
      'h5': { winnerId: 'esp' },
      'h6': { winnerId: 'ger' },
      'h7': { winnerId: 'por' },
      'h8': { winnerId: 'bel' },
      'q1': { winnerId: 'fra' },
      'q2': { winnerId: 'bra' },
      'q3': { winnerId: 'esp' },
      'q4': { winnerId: 'por' },
      's1': { winnerId: 'fra' },
      's2': { winnerId: 'esp' },
      'f': { winnerId: 'fra' },
    });
  };

  // Ask AI analyst "Didier"
  const askDidier = async (promptText: string, specificMatch?: string) => {
    if (!promptText.trim() && !specificMatch) return;

    const userMsg: ChatMessage = {
      id: Math.random().toString(),
      sender: "user",
      text: specificMatch 
        ? `Didier, donne-moi ton pronostic sur le choc : ${specificMatch}. ${promptText}`
        : promptText,
      timestamp: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
    };

    setChatMessages(prev => [...prev, userMsg]);
    setUserInput("");
    setIsAiLoading(true);

    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (userGeminiKey) {
        headers["x-custom-gemini-key"] = userGeminiKey;
      }

      const response = await fetch("/api/gemini/analyze", {
        method: "POST",
        headers,
        body: JSON.stringify({
          match: specificMatch || null,
          prompt: promptText
        })
      });

      const data = await response.json();
      
      const didierMsg: ChatMessage = {
        id: Math.random().toString(),
        sender: "didier",
        text: data.text || data.error || "Oups, impossible de se connecter à mon phare d'analyse tactique !",
        timestamp: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
      };
      setChatMessages(prev => [...prev, didierMsg]);
    } catch (e: any) {
      const errorMsg: ChatMessage = {
        id: Math.random().toString(),
        sender: "didier",
        text: "Écoute mon ami, j'ai eu une petite coupure de faisceau là. Vérifie que ta clé API Gemini est bien renseignée dans le panneau de droite ou réessaie !",
        timestamp: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
      };
      setChatMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsAiLoading(false);
    }
  };

  // Pre-configured questions for Didier
  const QUICK_QUESTIONS = [
    { label: "Predict: 🇫🇷 France vs 🇧🇷 Brésil", prompt: "Donne-moi ton analyse complète pour un choc mythique France vs Brésil en finale du mondial 2026." },
    { label: "Qui sera la révélation du tournoi ?", prompt: "D'après ta science du ballon, quelles nations outsider risquent de tout casser en 2026 ?" },
    { label: "L'avantage du pays hôte 🇺🇸🇲🇽🇨🇦", prompt: "Comment juges-tu la préparation et la pression sur les trois pays organisateurs : les USA, le Mexique et le Canada ?" }
  ];

  const getTeamFlag = (teamName: string): string => {
    const tNameLower = teamName.toLowerCase();
    if (tNameLower.includes("france")) return "🇫🇷";
    if (tNameLower.includes("mexic") || tNameLower.includes("mexiq")) return "🇲🇽";
    if (tNameLower.includes("argen")) return "🇦🇷";
    if (tNameLower.includes("brazi") || tNameLower.includes("brés")) return "🇧🇷";
    if (tNameLower.includes("engla") || tNameLower.includes("angl")) return "🏴󠁧󠁢󠁥󠁮󠁧󠁿";
    if (tNameLower.includes("germa") || tNameLower.includes("alle")) return "🇩🇪";
    if (tNameLower.includes("spain") || tNameLower.includes("espa")) return "🇪🇸";
    if (tNameLower.includes("portu")) return "🇵🇹";
    if (tNameLower.includes("belgi") || tNameLower.includes("belg")) return "🇧🇪";
    if (tNameLower.includes("staten") || tNameLower.includes("state") || tNameLower.includes("usa") || tNameLower.includes("unis")) return "🇺🇸";
    if (tNameLower.includes("canad")) return "🇨🇦";
    if (tNameLower.includes("maroc") || tNameLower.includes("moroc")) return "🇲🇦";
    if (tNameLower.includes("saoud") || tNameLower.includes("saudi")) return "🇸🇦";
    if (tNameLower.includes("camer")) return "🇨🇲";
    if (tNameLower.includes("swede") || tNameLower.includes("suèd")) return "🇸🇪";
    if (tNameLower.includes("austr")) return "🇦🇺";
    if (tNameLower.includes("niger")) return "🇳🇬";
    
    const found = TEAMS.find(t => t.name.toLowerCase().includes(tNameLower) || tNameLower.includes(t.name.toLowerCase()));
    return found ? found.flag : "🏳️";
  };

  // Grouped matches of selected letter
  const selectedGroupMatches = useMemo(() => {
    return matches.filter(m => m.groupLetter === selectedGroupLetter);
  }, [matches, selectedGroupLetter]);

  const selectedGroupMatchesApi = useMemo(() => {
    return apiMatches.filter(m => m.group === `GROUP_${selectedGroupLetter}`);
  }, [apiMatches, selectedGroupLetter]);

  // Stadium Filter Logic
  const filteredStadiums = useMemo(() => {
    return STADIUMS.filter(s => {
      const matchesCountry = stadiumCountryFilter === "all" || s.country.toLowerCase() === stadiumCountryFilter.toLowerCase();
      const matchesSearch = s.name.toLowerCase().includes(stadiumSearch.toLowerCase()) || 
                            s.city.toLowerCase().includes(stadiumSearch.toLowerCase());
      return matchesCountry && matchesSearch;
    });
  }, [stadiumCountryFilter, stadiumSearch]);

  return (
    <div className="min-h-screen bg-[#0A001F] text-white font-sans flex flex-col justify-between selection:bg-[#00F5FF]/30 select-none pb-8" id="wc-main-wrapper">
      
      {/* HEADER */}
      <header className="flex flex-col md:flex-row items-center justify-between px-6 md:px-12 py-5 border-b border-white/10 bg-white/[0.02] backdrop-blur-md sticky top-0 z-50">
        <div className="flex items-center gap-3 mb-4 md:mb-0">
          <div className="w-11 h-11 bg-gradient-to-tr from-[#FF0080] to-[#7928CA] rounded-xl flex items-center justify-center font-black text-xl shadow-lg shadow-[#FF0080]/20 text-white">
            26
          </div>
          <div>
            <h1 className="text-xl md:text-2xl font-extrabold tracking-tighter uppercase flex items-center gap-2">
              Coupe du Monde <span className="text-[#00F5FF]">FIFA 2026</span>
            </h1>
            <p className="text-[11px] font-bold tracking-widest text-white/50 uppercase">Canada • Mexique • USA</p>
          </div>
        </div>

        {/* NAVIGATION TABS */}
        <nav className="flex flex-wrap justify-center gap-2 md:gap-4 text-xs font-bold uppercase tracking-wider">
          <button 
            onClick={() => setActiveTab("dashboard")} 
            className={`px-4 py-2.5 rounded-full transition-all duration-200 ${activeTab === "dashboard" ? "bg-[#FF0080] text-white shadow-md shadow-[#FF0080]/30" : "text-white/60 hover:text-white hover:bg-white/5"}`}
          >
            🏠 Accueil & Chocs
          </button>
          <button 
            onClick={() => setActiveTab("simulator")} 
            className={`px-4 py-2.5 rounded-full transition-all duration-200 ${activeTab === "simulator" ? "bg-[#FF0080] text-white shadow-md shadow-[#FF0080]/30" : "text-white/60 hover:text-white hover:bg-white/5"}`}
          >
            📊 Groupes A-L
          </button>
          <button 
            onClick={() => setActiveTab("bracket")} 
            className={`px-4 py-2.5 rounded-full transition-all duration-200 ${activeTab === "bracket" ? "bg-[#FF0080] text-white shadow-md shadow-[#FF0080]/30" : "text-white/60 hover:text-white hover:bg-white/5"}`}
          >
            🏆 Phase Finale
          </button>
          <button 
            onClick={() => setActiveTab("stadiums")} 
            className={`px-4 py-2.5 rounded-full transition-all duration-200 ${activeTab === "stadiums" ? "bg-[#FF0080] text-white shadow-md shadow-[#FF0080]/30" : "text-white/60 hover:text-white hover:bg-white/5"}`}
          >
            🏟️ Temples (16)
          </button>
          <button 
            onClick={() => setActiveTab("chat")} 
            className={`px-4 py-2.5 rounded-full transition-all duration-200 ${activeTab === "chat" ? "bg-[#00F5FF] text-black shadow-md shadow-[#00F5FF]/30" : "text-white/60 hover:text-white hover:bg-white/5"}`}
          >
            💬 Demander à Didier
          </button>
        </nav>

        {/* CONTROL DECK (Quick actions) */}
        <div className="flex flex-wrap gap-2.5 mt-4 md:mt-0 justify-center">
          <button 
            onClick={() => {
              setTempGeminiKey(userGeminiKey);
              setTempFootballKey(userFootballKey);
              setShowSettingsModal(true);
            }}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-[#00F5FF]/10 hover:bg-[#00F5FF]/15 text-white border border-[#00F5FF]/40 hover:border-[#00F5FF] rounded-full text-xs font-black uppercase tracking-wider transition-all cursor-pointer shadow-[0_0_10px_rgba(0,245,255,0.1)]"
            title="Saisir vos clés API personnelles"
            id="btn-settings-overlay-toggle"
          >
            <Sliders size={12} className="text-[#00F5FF]" /> Paramètres ⚙️
          </button>
          <button 
            onClick={simulateAllGroupStage}
            className="flex items-center gap-1.5 px-4 py-2 bg-[#FF0080]/10 text-[#FF0080] border border-[#FF0080]/30 rounded-full text-xs font-black uppercase tracking-wider hover:bg-[#FF0080] hover:text-white transition-all cursor-pointer shadow-[0_0_15px_rgba(255,0,128,0.1)]"
          >
            <Play size={12} /> Auto-Simuler
          </button>
          <button 
            onClick={resetAllMatches}
            className="flex items-center gap-1 px-3 py-2 bg-white/5 border border-white/10 rounded-full text-xs text-white/70 hover:text-white hover:bg-white/10 transition-all cursor-pointer"
            title="Réinitialiser tous les scores"
          >
            <RotateCcw size={12} /> Recommencer
          </button>
        </div>
      </header>

      {/* COUNTDOWN TICKER STRIP */}
      <div className="bg-[#2a043c] border-b border-[#FF0080]/20 py-2.5 px-6 flex flex-wrap items-center justify-center gap-3 md:gap-6 text-center">
        <span className="text-[11px] md:text-xs font-black uppercase tracking-widest text-[#FF0080] flex items-center gap-1.5 animate-pulse">
          <Flame size={14} className="text-[#FF0080]" /> Grand Coup d'envoi le 11 Juin 2026 à l'Estadio Azteca
        </span>
        <div className="flex gap-2.5 text-xs text-semibold font-mono bg-black/40 px-3 py-1 rounded-md border border-white/5">
          <div><span className="font-extrabold text-[#00F5FF]">{timeLeft.days}</span> j</div>
          <div className="text-white/30">•</div>
          <div><span className="font-extrabold text-[#00F5FF]">{timeLeft.hours}</span> h</div>
          <div className="text-white/30">•</div>
          <div><span className="font-extrabold text-[#00F5FF]">{timeLeft.minutes}</span> m</div>
          <div className="text-white/30">•</div>
          <div><span className="font-extrabold text-[#00F5FF]">{timeLeft.seconds}</span> s</div>
        </div>
      </div>

      {/* SOURCE SELECTION DECK & API CONTROL PANEL */}
      <div className="bg-[#0A001F] border-b border-white/5 py-4 px-6 md:px-12 flex flex-col gap-4">
        <div className="max-w-7xl w-full mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex flex-col gap-0.5">
            <span className="text-[10px] font-black tracking-widest text-[#00F5FF] uppercase flex items-center gap-1">
              📡 MODULE DE SYNCHRONISATION EN DIRECT
            </span>
            <span className="text-xs text-white/60">
              {selectedDataSource === "local" 
                ? "Simulateur tactique d'avant-tournoi alimenté localement par formule de probabilité FIFA" 
                : "Synchronisation active avec les données réelles et les scores officiels de football-data.org"}
            </span>
          </div>

          <div className="flex bg-[#110229] border border-white/10 rounded-full p-1.5 gap-1 shadow-inner relative z-10">
            <button
              onClick={() => {
                setSelectedDataSource("local");
                setShowApiSetupInstructions(false);
              }}
              className={`px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5 ${selectedDataSource === "local" ? "bg-gradient-to-r from-[#FF0080] to-[#7928CA] text-white shadow-md shadow-[#FF0080]/20" : "text-white/60 hover:text-white"}`}
            >
              <Sliders size={12} /> Local / Simulation
            </button>
            <button
              onClick={() => {
                if (apiStatus === "not_fetched") {
                  fetchFromFootballData(false);
                } else {
                  setSelectedDataSource("api");
                }
              }}
              disabled={isFetchingApi}
              className={`px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5 ${selectedDataSource === "api" ? "bg-[#00F5FF] text-black shadow-md shadow-[#00F5FF]/20" : "text-white/60 hover:text-white"}`}
            >
              <Info size={12} /> API Temps Réel
            </button>
          </div>
        </div>

        {/* Dynamic info alerts depending on API state */}
        <div className="max-w-7xl w-full mx-auto">
          {isFetchingApi && (
            <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-4 flex items-center gap-3 animate-pulse">
              <div className="w-5 h-5 border-2 border-[#00F5FF] border-t-transparent rounded-full animate-spin"></div>
              <span className="text-xs text-white/50 font-bold">Interrogation de api.football-data.org en cours...</span>
            </div>
          )}

          {!isFetchingApi && apiStatus === "key_missing" && (
            <div className="bg-[#FF0080]/10 border border-[#FF0080]/30 rounded-2xl p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="text-2xl">🔑</span>
                <div>
                  <h4 className="text-sm font-extrabold text-white">Mode API Réel Verrouillé (Clé manquante)</h4>
                  <p className="text-xs text-white/70">La clé API <code className="font-mono bg-black/40 px-1.5 py-0.5 rounded text-[#00F5FF]">FOOTBALL_DATA_API_KEY</code> n'est pas configurée dans les secrets de votre application.</p>
                </div>
              </div>
              <div className="flex gap-2 w-full md:w-auto">
                <button 
                  onClick={() => setShowApiSetupInstructions(prev => !prev)}
                  className="flex-1 md:flex-initial px-4 py-2 bg-white/10 hover:bg-white/15 text-white rounded-xl text-xs font-extrabold uppercase tracking-wider transition-all cursor-pointer"
                >
                  {showApiSetupInstructions ? "Masquer les étapes" : "Comment configurer ? 📋"}
                </button>
                <button 
                  onClick={() => fetchFromFootballData(true)}
                  className="flex-1 md:flex-initial px-4 py-2 bg-[#00F5FF] text-black font-extrabold rounded-xl text-xs uppercase tracking-wider hover:bg-cyan-400 transition-all shadow-[0_0_15px_rgba(0,245,255,0.25)] cursor-pointer"
                >
                  Essayer une Démo API 🚀
                </button>
              </div>
            </div>
          )}

          {!isFetchingApi && apiStatus === "mock" && (
            <div className="bg-[#00F5FF]/5 border border-[#00F5FF]/30 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="text-xl">📡</span>
                <div>
                  <h4 className="text-xs font-black text-[#00F5FF] uppercase">Démonstration active de l'API football-data.org</h4>
                  <p className="text-xs text-white/70">Les données montrées ci-dessous utilisent le vrai format JSON de football-data.org pour que vous puissiez tester le moteur de rendu en direct.</p>
                </div>
              </div>
              <button 
                onClick={() => {
                  setSelectedDataSource("local");
                  setApiStatus("not_fetched");
                }}
                className="text-xs font-bold text-white/50 hover:text-white underline cursor-pointer"
              >
                Retourner aux simulations locales
              </button>
            </div>
          )}

          {!isFetchingApi && (apiStatus === "api_error" || apiStatus === "server_error") && (
            <div className="bg-red-500/10 border border-red-500/30 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <AlertTriangle className="text-red-500" size={20} />
                <div>
                  <h4 className="text-xs font-black text-red-400 uppercase">Erreur de connexion API football-data.org</h4>
                  <p className="text-xs text-white/70">{apiErrorMessage || "Le serveur de football-data.org n'a pas répondu favorablement."}</p>
                </div>
              </div>
              <button 
                onClick={() => fetchFromFootballData(true)}
                className="px-3 py-1.5 bg-white/10 hover:bg-white/15 rounded-lg text-xs font-bold text-white/90 cursor-pointer"
              >
                Lancer la démonstration de secours
              </button>
            </div>
          )}

          {showApiSetupInstructions && (
            <div className="bg-gradient-to-b from-[#180130] to-black border border-white/10 rounded-2xl p-5 space-y-4 shadow-xl mt-3 animate-fadeIn">
              <h4 className="text-sm font-black uppercase text-[#00F5FF] flex items-center gap-1.5">
                <span>📋</span> Guide d'intégration football-data.org (Mondial 2026) :
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <div className="bg-white/[0.02] border border-white/5 rounded-xl p-3.5 space-y-1">
                  <span className="text-sm font-bold text-[#FF0080] block">Étape 1: Jeton Gratuit</span>
                  <p className="text-white/60">Demandez une clé API gratuite dans l'espace développeur sur <a href="https://www.football-data.org/" target="_blank" rel="noopener noreferrer" className="text-[#00F5FF] underline inline-flex items-center gap-0.5 font-bold hover:text-cyan-400">football-data.org <ExternalLink size={10} /></a>.</p>
                </div>
                <div className="bg-white/[0.02] border border-white/5 rounded-xl p-3.5 space-y-1">
                  <span className="text-sm font-bold text-[#FF0080] block">Étape 2: Configuration</span>
                  <p className="text-white/60">Ouvrez le panneau <strong>Settings</strong> &gt; <strong>Secrets</strong> de AI Studio dans l'onglet de droite et créez la variable <code className="font-mono text-[#00F5FF] bg-black/40 px-1 py-0.5 rounded">FOOTBALL_DATA_API_KEY</code>.</p>
                </div>
                <div className="bg-white/[0.02] border border-white/5 rounded-xl p-3.5 space-y-1">
                  <span className="text-sm font-bold text-[#FF0080] block">Étape 3: Profitez du Live</span>
                  <p className="text-white/60">Activez le bouton "API Temps Réel" pour lancer la synchronisation en direct ! Notre proxy Node.js interrogera l'API v4 en toute sécurité sans exposer votre jeton.</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* MAIN CONTAINER */}
      <main className="flex-grow max-w-7xl w-full mx-auto px-4 md:px-8 py-6">
        
        {/* TAB 1: DASHBOARD (ACCUEIL) */}
        {activeTab === "dashboard" && (
          <div className="grid grid-cols-12 gap-6" id="dashboard-tab">
            
            {/* HERO BANNER */}
            <section className="col-span-12 lg:col-span-8 bg-gradient-to-br from-[#4158D0] via-[#C850C0] to-[#FFCC70] rounded-[36px] p-6 md:p-10 flex flex-col justify-between relative overflow-hidden shadow-2xl relative min-h-[360px]">
              <div className="absolute top-6 right-6 md:top-10 md:right-10 text-right">
                <span className="block text-6xl md:text-8xl font-black italic leading-none opacity-25 text-white">2026</span>
                <span className="block text-xs md:text-sm font-black tracking-[0.4em] uppercase mt-2 text-white">UNITED AS ONE</span>
              </div>
              
              <div className="relative z-10 max-w-lg mt-auto pt-16">
                <div className="flex flex-wrap gap-2 mb-4">
                  <span className="px-3.5 py-1 bg-black/30 backdrop-blur-md rounded-full text-[10px] font-black uppercase tracking-wider border border-white/20 text-white">
                    🏆 23ème Édition de la Légende
                  </span>
                  <span className="px-3.5 py-1 bg-[#00F5FF] rounded-full text-[10px] font-black text-black uppercase tracking-wider">
                    ⚡ 3 Nations • 48 Pays
                  </span>
                </div>
                <h2 className="text-4xl md:text-6xl font-black uppercase leading-[0.9] text-white">
                  L'AMÉRIQUE DU NORD <br/>
                  <span className="text-[#00F5FF] font-black">FAIT FRISSONNER</span> LE MONDE !
                </h2>
                <p className="text-sm md:text-base font-medium text-white/90 mt-4 leading-relaxed">
                  Du mythique Estadio Azteca de Mexico City aux gratte-ciel de New York, vivez le plus grand tournoi planétaire de l'histoire du football. Décortiquez les tactiques avec Didier, notre IA experte !
                </p>
                
                <div className="flex gap-3 mt-6">
                  <button 
                    onClick={() => setActiveTab("simulator")}
                    className="px-5 py-2.5 bg-black text-white hover:bg-white/20 hover:text-white rounded-full text-xs font-black uppercase tracking-wider transition-all duration-200"
                  >
                    Simuler les Groupes
                  </button>
                  <button 
                    onClick={() => setActiveTab("stadiums")}
                    className="px-5 py-2.5 bg-white/15 text-white hover:bg-[#00F5FF] hover:text-black rounded-full text-xs font-black uppercase tracking-wider transition-all duration-200 border border-white/10"
                  >
                    Découvrir les Stades
                  </button>
                </div>
              </div>
              <div className="absolute -bottom-20 -right-20 w-80 h-80 bg-white/10 rounded-full blur-3xl"></div>
            </section>

            {/* QUICK STATS & STANDINGS GROUP SELECTOR */}
            <aside className="col-span-12 lg:col-span-4 flex flex-col gap-6">
              
              {/* STAGE QUALIFICATION DIRECT PREVIEW */}
              <div className="bg-[#00F5FF] rounded-[32px] p-6 text-[#0A001F] flex flex-col justify-between shadow-xl min-h-[190px]">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-xl font-black uppercase tracking-tighter italic leading-none">Aperçu Poule LIVE</h3>
                    <p className="text-xs font-bold uppercase opacity-75 mt-1">Groupe {selectedGroupLetter}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <select 
                      value={selectedGroupLetter} 
                      onChange={(e) => setSelectedGroupLetter(e.target.value)}
                      className="bg-black/10 border border-black/15 text-xs font-black rounded-md px-2 py-1 outline-none cursor-pointer"
                    >
                      {GROUPS.map(g => (
                        <option key={g.letter} value={g.letter}>Groupe {g.letter}</option>
                      ))}
                    </select>
                    <span className="text-[10px] font-black tracking-wider px-2 py-0.5 bg-red-500 text-white rounded animate-pulse">LIVE</span>
                  </div>
                </div>

                {/* Micro standings panel list */}
                <div className="mt-4 space-y-2 font-semibold">
                  {selectedDataSource === "api" ? (
                    (() => {
                      const apiGroupData = apiStandings.find((item: any) => item.group === `GROUP_${selectedGroupLetter}`);
                      const apiTable = apiGroupData ? apiGroupData.table : [];
                      
                      if (!apiTable || apiTable.length === 0) {
                        return (
                          <div className="text-center py-4 text-xs text-[#0A001F]/60 font-bold">
                            📡 En attente de données du Groupe {selectedGroupLetter}. Activez une Démo API ou configurez votre clé pour voir les scores réels.
                          </div>
                        );
                      }

                      return apiTable.map((row: any, index: number) => {
                        const flag = getTeamFlag(row.team.name);
                        return (
                          <div 
                            key={row.team.id || row.team.name} 
                            className={`flex items-center justify-between text-xs pb-1.5 border-b border-black/5 ${index < 2 ? 'font-black text-[#0A001F]' : 'text-[#0A001F]/75'}`}
                          >
                            <div className="flex items-center gap-2">
                              <span className="opacity-55 w-3 text-[10px]">{row.position || index + 1}.</span>
                              {row.team.crest ? (
                                <img src={row.team.crest} alt="" className="w-4 h-4 object-contain inline-block" referrerPolicy="no-referrer" />
                              ) : (
                                <span className="text-sm">{flag}</span>
                              )}
                              <span className="truncate max-w-[125px]">{row.team.name}</span>
                            </div>
                            <div className="flex items-center gap-3 font-mono text-[11px]">
                              <span className="opacity-60">{row.playedGames || 0}m</span>
                              <span className="opacity-60" title="Différence de buts">
                                {(row.goalDifference || 0) >= 0 ? `+${row.goalDifference}` : row.goalDifference} DB
                              </span>
                              <span className="bg-black/10 px-1.5 py-0.5 rounded text-xs font-black">{row.points || 0} PTS</span>
                            </div>
                          </div>
                        );
                      });
                    })()
                  ) : (
                    getStandingsForGroup(selectedGroupLetter).map((row, index) => (
                      <div 
                        key={row.teamId} 
                        className={`flex items-center justify-between text-xs pb-1.5 border-b border-black/5 ${index < 2 ? 'font-black text-[#0A001F]' : 'text-[#0A001F]/70'}`}
                      >
                        <div className="flex items-center gap-2">
                          <span className="opacity-55 w-3 text-[10px]">{index + 1}.</span>
                          <span className="text-sm">{row.flag}</span>
                          <span className="truncate max-w-[120px]">{row.teamName}</span>
                        </div>
                        <div className="flex items-center gap-3 font-mono text-[11px]">
                          <span className="opacity-60">{row.played}m</span>
                          <span className="opacity-60" title="Goal Difference">{row.goalsDifference >= 0 ? `+${row.goalsDifference}` : row.goalsDifference} DB</span>
                          <span className="bg-black/10 px-1.5 py-0.5 rounded text-xs font-black">{row.points} PTS</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <button 
                  onClick={() => setActiveTab("simulator")}
                  className="w-full mt-4 py-2 bg-black text-white hover:bg-neutral-800 rounded-xl font-bold text-xs uppercase tracking-wider transition-all"
                >
                  Gérer tous les Matchs du Groupe {selectedGroupLetter} →
                </button>
              </div>

              {/* OUTSTANDING CHOC SPOTLIGHT */}
              <div className="bg-[#FF0080] rounded-[32px] p-6 text-white flex flex-col justify-between shadow-xl min-h-[210px] relative overflow-hidden">
                <div className="flex justify-between items-start z-10">
                  <div>
                    <span className="text-[9px] font-black tracking-widest px-2.5 py-0.5 bg-black/20 rounded-full border border-white/10 uppercase">Choc J1 du Groupe D</span>
                    <h3 className="text-xl font-black uppercase italic leading-none mt-2">Le Choc Initial</h3>
                  </div>
                  <span className="text-xs font-black animate-bounce text-[#00F5FF]">🔥 ATTRACTIF</span>
                </div>

                <div className="flex items-center justify-around my-4 z-10">
                  <div className="text-center">
                    <div className="w-14 h-14 bg-white/10 hover:scale-105 transition-all rounded-full flex items-center justify-center text-3xl mb-1 border border-white/10 shadow-lg">
                      🇫🇷
                    </div>
                    <span className="text-[11px] font-black uppercase tracking-wider block">France</span>
                  </div>
                  <div className="text-center">
                    <span className="text-lg font-black opacity-35 px-2">VS</span>
                    <button 
                      onClick={() => simulateSingleMatch("m4")} 
                      className="px-3 py-1 bg-white text-[#FF0080] rounded-full text-[10px] font-black hover:bg-black hover:text-white transition-all cursor-pointer block mt-1 uppercase"
                    >
                      Coups
                    </button>
                  </div>
                  <div className="text-center">
                    <div className="w-14 h-14 bg-white/10 hover:scale-105 transition-all rounded-full flex items-center justify-center text-3xl mb-1 border border-white/10 shadow-lg">
                      🇲🇦
                    </div>
                    <span className="text-[11px] font-black uppercase tracking-wider block">Maroc</span>
                  </div>
                </div>

                <div className="text-center z-10">
                  <p className="text-[9px] font-black uppercase tracking-widest opacity-80">MetLife Stadium, New York</p>
                  <p className="text-xs font-black text-white/95">
                    {matches.find(m => m.id === "m4")?.status === "completed" ? (
                      <span className="text-[#00F5FF] text-lg font-mono">
                        Score final : {matches.find(m => m.id === "m4")?.homeScore} - {matches.find(m => m.id === "m4")?.awayScore}
                      </span>
                    ) : "Simulez pour débloquer l'historique !"}
                  </p>
                  
                  {/* Quick talk to Didier */}
                  <button 
                    onClick={() => {
                      setSelectedMatchForAi("France vs Maroc");
                      setCustomAiPrompt("Quelle est l'adversité historique ? Le Maroc de 2022 peut-il briser le bloc français en 2026 ?");
                      setActiveTab("chat");
                      askDidier("Quelle est l'adversité historique ? Le Maroc de 2022 peut-il briser le bloc français en 2026 ?", "France vs Maroc");
                    }}
                    className="mt-3.5 w-full py-2 bg-black/40 hover:bg-black/75 rounded-xl text-[10px] font-extrabold uppercase tracking-widest text-[#00F5FF] flex items-center justify-center gap-1 transition-all"
                  >
                    <Sparkles size={11} /> Demander l'analyse tactique à Didier
                  </button>
                </div>
                
                {/* Decorative ball art */}
                <div className="absolute -bottom-10 -left-10 w-28 h-28 bg-[#7928CA]/40 rounded-full blur-xl"></div>
              </div>
            </aside>

            {/* KEY MATCHES J1 GROUP GRID */}
            <section className="col-span-12 bg-white/[0.02] border border-white/10 rounded-[30px] p-6 text-white shadow-xl">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-3">
                <div>
                  <h3 className="text-2xl font-black uppercase tracking-tighter flex items-center gap-2">
                    ⚽ CHOCS DE POULES SELECTIONNÉS <span className="text-xs text-white/40 font-mono">(Simulations en 2026)</span>
                  </h3>
                  <p className="text-sm text-white/50">Cliquez sur les contrôleurs de score pour modifier en temps réel ou simuler individuellement.</p>
                </div>
                <div className="flex gap-2.5">
                  <button 
                    onClick={simulateAllGroupStage}
                    className="px-4 py-2 bg-[#FF0080]/20 hover:bg-[#FF0080] text-white rounded-full text-xs font-bold uppercase tracking-wider transition-all"
                  >
                    Tout simuler J1/J2
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {selectedDataSource === "api" ? (
                  apiMatches.length === 0 ? (
                    <div className="col-span-12 md:col-span-2 lg:col-span-3 text-center py-10 bg-black/20 rounded-2xl border border-white/5 space-y-2">
                      <span className="text-3xl block">📡</span>
                      <p className="text-sm text-white/60 font-bold">Aucun match disponible via l'API actuellement.</p>
                      <p className="text-xs text-white/40">Activez une Démo API pour prévisualiser la structure en direct avec des données pilotes.</p>
                    </div>
                  ) : (
                    apiMatches.map((match: any) => {
                      const homeFlag = getTeamFlag(match.homeTeam.name);
                      const awayFlag = getTeamFlag(match.awayTeam.name);
                      const formattedDate = new Date(match.utcDate).toLocaleDateString('fr-FR', {
                        day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'
                      });

                      const isLive = match.status === "LIVE" || match.status === "IN_PLAY" || match.status === "PAUSED";
                      const isFinished = match.status === "FINISHED";

                      return (
                        <div 
                          key={match.id}
                          className="bg-gradient-to-b from-[#1c0a35] to-black border border-white/5 hover:border-[#00F5FF]/30 rounded-2xl p-4 flex flex-col justify-between transition-all"
                        >
                          <div className="flex justify-between items-center text-[10px] text-white/50 uppercase tracking-widest mb-3 pb-2 border-b border-white/5">
                            <span className="font-extrabold text-[#00F5FF]">
                              ⚽ {match.group ? match.group.replace("_", " ") : "GLOBO J1"}
                            </span>
                            <span className="font-mono text-white/60">{formattedDate}</span>
                          </div>

                          <div className="flex items-center justify-between my-2">
                            <div className="flex items-center gap-2 flex-grow w-5/12">
                              {match.homeTeam.crest ? (
                                <img src={match.homeTeam.crest} alt="" className="w-6 h-6 object-contain" referrerPolicy="no-referrer" />
                              ) : (
                                <span className="text-2xl">{homeFlag}</span>
                              )}
                              <span className="font-extrabold text-xs truncate" title={match.homeTeam.name}>{match.homeTeam.name}</span>
                            </div>

                            <div className="flex items-center justify-center gap-1.5 w-2/12">
                              {isFinished || isLive || typeof match.score?.fullTime?.home === "number" ? (
                                <div className="flex items-center gap-1">
                                  <span className="text-sm font-black text-[#00F5FF]">{match.score?.fullTime?.home}</span>
                                  <span className="text-xs opacity-40 font-bold">-</span>
                                  <span className="text-sm font-black text-[#00F5FF]">{match.score?.fullTime?.away}</span>
                                </div>
                              ) : (
                                <span className="text-[10px] font-black tracking-wider text-white/40 uppercase">vs</span>
                              )}
                            </div>

                            <div className="flex items-center justify-end gap-2 text-right flex-grow w-5/12">
                              <span className="font-extrabold text-xs truncate" title={match.awayTeam.name}>{match.awayTeam.name}</span>
                              {match.awayTeam.crest ? (
                                <img src={match.awayTeam.crest} alt="" className="w-6 h-6 object-contain" referrerPolicy="no-referrer" />
                              ) : (
                                <span className="text-2xl">{awayFlag}</span>
                              )}
                            </div>
                          </div>

                          <div className="flex justify-between items-center mt-3 pt-2 text-[10px] bg-black/20 px-2.5 py-1.5 rounded-lg border border-white/5">
                            <span className="text-white/40 truncate font-mono">Match ID: #{match.id}</span>
                            {isLive ? (
                              <span className="px-2 py-0.5 bg-red-500 text-white rounded text-[8px] font-black animate-pulse uppercase tracking-wider">
                                Direct
                              </span>
                            ) : isFinished ? (
                              <span className="px-2 py-0.5 bg-white/10 text-white/75 rounded text-[8px] font-black uppercase tracking-wider animate-pulse">
                                Terminé
                              </span>
                            ) : (
                              <span className="px-1.5 py-0.5 bg-[#00F5FF]/10 text-[#00F5FF] rounded text-[8px] font-black uppercase tracking-wider">
                                Planifié
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )
                ) : (
                  matches.slice(0, 9).map((match) => {
                    const ht = match.homeTeam as Team;
                    const at = match.awayTeam as Team;
                    const stadium = STADIUMS.find(s => s.id === match.stadiumId);

                    return (
                      <div 
                        key={match.id}
                        className="bg-black/30 border border-white/5 hover:border-[#FF0080]/30 rounded-2xl p-4 flex flex-col justify-between transition-all"
                      >
                        <div className="flex justify-between items-center text-[10px] text-white/50 uppercase tracking-widest mb-3 pb-2 border-b border-white/5">
                          <span className="font-extrabold text-[#00F5FF]">Groupe {match.groupLetter}</span>
                          <span>{match.date} • {match.time}</span>
                        </div>

                        {/* Score control inline row */}
                        <div className="flex items-center justify-between my-2">
                          {/* Home team */}
                          <div className="flex items-center gap-2 flex-grow w-5/12">
                            <span className="text-2xl" title={ht.name}>{ht.flag}</span>
                            <span className="font-bold text-xs truncate" title={ht.name}>{ht.name}</span>
                          </div>

                          {/* Interactive Inputs */}
                          <div className="flex items-center justify-center gap-1 w-3/12">
                            <input 
                              type="number"
                              min="0"
                              placeholder="-"
                              value={typeof match.homeScore === "number" ? match.homeScore : ""}
                              onChange={(e) => updateMatchScore(match.id, true, e.target.value)}
                              className="w-8 h-8 bg-black/60 rounded text-center text-xs font-black text-[#00F5FF] p-0 outline-none border border-white/10"
                            />
                            <span className="text-xs opacity-30 font-bold">-</span>
                            <input 
                              type="number"
                              min="0"
                              placeholder="-"
                              value={typeof match.awayScore === "number" ? match.awayScore : ""}
                              onChange={(e) => updateMatchScore(match.id, false, e.target.value)}
                              className="w-8 h-8 bg-black/60 rounded text-center text-xs font-black text-[#00F5FF] p-0 outline-none border border-white/10"
                            />
                          </div>

                          {/* Away team */}
                          <div className="flex items-center justify-end gap-2 text-right flex-grow w-5/12">
                            <span className="font-bold text-xs truncate" title={at.name}>{at.name}</span>
                            <span className="text-2xl" title={at.name}>{at.flag}</span>
                          </div>
                        </div>

                        <div className="flex justify-between items-center mt-3 pt-2 text-[10px] text-white/50 bg-black/10 px-2.5 py-1.5 rounded-lg font-bold">
                          <div className="flex items-center gap-1 truncate w-7/12">
                            <MapPin size={10} className="text-[#FF0080]" />
                            <span className="truncate">{stadium?.name} ({stadium?.city})</span>
                          </div>
                          <button 
                            onClick={() => simulateSingleMatch(match.id)}
                            className="px-2 py-0.5 bg-[#00F5FF]/10 text-[#00F5FF]/90 border border-[#00F5FF]/20 hover:bg-[#00F5FF] hover:text-black rounded text-[9px] font-bold uppercase tracking-wider transition-all cursor-pointer"
                          >
                            Simuler J1
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </section>
          </div>
        )}

        {/* TAB 2: SIMULATOR (PAPI PILE TOUS LES GROUPES) */}
        {activeTab === "simulator" && (
          <div className="space-y-6" id="simulator-tab">
            <div className="bg-gradient-to-r from-[#21023d] to-[#0A001F] rounded-[28px] p-6 border border-[#FF0080]/15">
              <h2 className="text-3xl font-black uppercase italic tracking-tighter">
                🏆 SIMULATEUR DE GROUPES INTÉGRAL <span className="text-[#00F5FF] font-black">(Groupes A à L)</span>
              </h2>
              <p className="text-sm text-white/75 mt-1">
                La Coupe du Monde 2026 comprend une phase de poules à 48 nations. Modifiez les scores à la main ou cliquez sur 'Auto-simuler tous les matchs' pour propager les résultats et calculer le classement final officiel en live !
              </p>
              
              <div className="flex flex-wrap gap-2.5 mt-4">
                <button 
                  onClick={simulateAllGroupStage}
                  className="px-5 py-2.5 bg-[#00F5FF] text-black font-extrabold rounded-full text-xs uppercase tracking-wider hover:scale-[1.02] shadow-[0_0_20px_rgba(0,245,255,0.4)] transition-all cursor-pointer"
                >
                  ⚡ Auto-Simuler Toute la Phase de Poules
                </button>
                <button 
                  onClick={resetAllMatches}
                  className="px-5 py-2.5 bg-white/10 hover:bg-white/15 text-white font-extrabold rounded-full text-xs uppercase tracking-wider transition-all"
                >
                  🔄 Réinitialiser tous les Groupes
                </button>
                <button 
                  onClick={syncGroupWinnersToBracket}
                  className="px-5 py-2.5 bg-[#FF0080] text-white font-extrabold rounded-full text-xs uppercase tracking-wider hover:bg-opacity-95 shadow-[0_0_15px_rgba(255,0,128,0.3)] transition-all"
                  title="Envoyer les qualifiés dans le tableau final"
                >
                  🚀 Envoyer les qualifiés en Phase Finale
                </button>
              </div>
            </div>

            {/* Naviguer entre tous les groupes de A à L */}
            <div className="flex flex-wrap gap-1.5 p-2 bg-black/40 rounded-2xl border border-white/5">
              {GROUPS.map((g) => {
                const currentStandings = allStandings[g.letter];
                const leader = selectedDataSource === "api" ? (() => {
                  const apiGroupData = apiStandings.find((item: any) => item.group === `GROUP_${g.letter}`);
                  const first = apiGroupData?.table?.[0];
                  return first ? getTeamFlag(first.team.name) : "•";
                })() : (currentStandings && currentStandings[0] ? currentStandings[0].flag : "•");
                return (
                  <button
                    key={g.letter}
                    onClick={() => setSelectedGroupLetter(g.letter)}
                    className={`flex-1 min-w-[70px] py-3 px-2 rounded-xl text-center transition-all cursor-pointer ${selectedGroupLetter === g.letter ? "bg-[#FF0080] text-white font-black scale-105" : "bg-[#0A001F] hover:bg-white/5 border border-white/5 text-white/70"}`}
                  >
                    <div className="text-xs font-black">Poule {g.letter}</div>
                    <div className="text-base mt-0.5">{leader}</div>
                  </button>
                );
              })}
            </div>

            {/* Split Screen Grid: Group Matches on Left, Live-Standings Table on Right */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* MATCHES LISTING FOR ACTIVE GROUP */}
              <div className="lg:col-span-7 bg-white/[0.02] border border-white/10 rounded-[24px] p-5">
                <div className="flex justify-between items-center mb-4 border-b border-white/10 pb-3">
                  <h3 className="text-lg font-black uppercase text-[#00F5FF]">🔥 Matchs de Poules - Groupe {selectedGroupLetter}</h3>
                  {selectedDataSource !== "api" && (
                    <button 
                      onClick={() => {
                        // Simulate only matches of the active group letter
                        const groupMatchIds = selectedGroupMatches.map(m => m.id);
                        setMatches(prev => 
                          prev.map(m => {
                            if (groupMatchIds.includes(m.id)) {
                              const homeT = m.homeTeam as Team;
                              const awayT = m.awayTeam as Team;
                              const rankDiff = (awayT.fifaRank || 50) - (homeT.fifaRank || 50);
                              const homeBonus = 0.5 + (rankDiff / 40);
                              let scoreHome = Math.floor(Math.random() * 3) + (Math.random() < homeBonus ? 1 : 0);
                              let scoreAway = Math.floor(Math.random() * 3) + (Math.random() < (1 - homeBonus) ? 1 : 0);
                              return {
                                ...m,
                                homeScore: Math.min(scoreHome, 6),
                                awayScore: Math.min(scoreAway, 6),
                                status: "completed"
                              };
                            }
                            return m;
                          })
                        );
                      }}
                      className="px-3 py-1 bg-[#00F5FF]/10 text-[#00F5FF] border border-[#00F5FF]/20 rounded-lg text-[10px] font-bold uppercase tracking-wider hover:bg-[#00F5FF] hover:text-black transition-all cursor-pointer"
                    >
                      Simuler Poule {selectedGroupLetter}
                    </button>
                  )}
                </div>

                <div className="space-y-3.5">
                  {selectedDataSource === "api" ? (
                    selectedGroupMatchesApi.length === 0 ? (
                      <div className="text-center py-10 text-xs text-white/40 font-bold bg-black/10 rounded-xl border border-white/5">
                        📡 Aucun match détecté ou programmé par l'API pour cette poule. Lancez la Démo API !
                      </div>
                    ) : (
                      selectedGroupMatchesApi.map((match: any) => {
                        const homeFlag = getTeamFlag(match.homeTeam.name);
                        const awayFlag = getTeamFlag(match.awayTeam.name);
                        const formattedDate = new Date(match.utcDate).toLocaleDateString('fr-FR', {
                          day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'
                        });

                        const isLive = match.status === "LIVE" || match.status === "IN_PLAY" || match.status === "PAUSED";
                        const isFinished = match.status === "FINISHED";

                        return (
                          <div 
                            key={match.id}
                            className="bg-black/40 border border-white/5 rounded-xl p-3 flex flex-wrap items-center justify-between hover:border-white/10 transition-all"
                          >
                            <div className="w-full sm:w-auto text-[9px] text-white/40 uppercase tracking-widest font-mono mb-2 sm:mb-0">
                              {formattedDate} • Match #{match.id}
                            </div>

                            <div className="flex flex-1 items-center justify-between sm:justify-center gap-4 max-w-sm ml-auto mr-auto px-2">
                              {/* Home team */}
                              <div className="flex items-center gap-1.5 w-5/12 justify-end">
                                <span className="text-xs font-black truncate">{match.homeTeam.name}</span>
                                {match.homeTeam.crest ? (
                                  <img src={match.homeTeam.crest} alt="" className="w-5 h-5 object-contain" referrerPolicy="no-referrer" />
                                ) : (
                                  <span className="text-xl">{homeFlag}</span>
                                )}
                              </div>

                              {/* Scores display */}
                              <div className="flex items-center justify-center gap-1 w-2/12 font-mono">
                                <span className="text-xs font-black text-[#00F5FF]">
                                  {isFinished || isLive || typeof match.score?.fullTime?.home === "number" ? match.score?.fullTime?.home : "-"}
                                </span>
                                <span className="text-white/30">:</span>
                                <span className="text-xs font-black text-[#00F5FF]">
                                  {isFinished || isLive || typeof match.score?.fullTime?.away === "number" ? match.score?.fullTime?.away : "-"}
                                </span>
                              </div>

                              {/* Away team */}
                              <div className="flex items-center gap-1.5 w-5/12">
                                {match.awayTeam.crest ? (
                                  <img src={match.awayTeam.crest} alt="" className="w-5 h-5 object-contain" referrerPolicy="no-referrer" />
                                ) : (
                                  <span className="text-xl">{awayFlag}</span>
                                )}
                                <span className="text-xs font-black truncate">{match.awayTeam.name}</span>
                              </div>
                            </div>

                            <div className="w-full sm:w-auto flex justify-end mt-2 sm:mt-0 font-bold">
                              {isLive ? (
                                <span className="p-1 px-2.5 bg-red-500/20 text-red-400 border border-red-500/30 rounded text-[8px] uppercase tracking-wider animate-pulse">
                                  En Direct
                                </span>
                              ) : isFinished ? (
                                <span className="p-1 px-2.5 bg-white/5 text-white/50 rounded text-[8px] uppercase tracking-wider">
                                  Terminé
                                </span>
                              ) : (
                                <span className="p-1 px-2.5 bg-[#00F5FF]/10 text-[#00F5FF] rounded text-[8px] uppercase tracking-wider">
                                  Planifié
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })
                    )
                  ) : (
                    selectedGroupMatches.map((match) => {
                      const ht = match.homeTeam as Team;
                      const at = match.awayTeam as Team;
                      const stadium = STADIUMS.find(s => s.id === match.stadiumId);

                      return (
                        <div 
                          key={match.id}
                          className="bg-black/40 border border-white/5 rounded-xl p-3 flex flex-wrap items-center justify-between hover:border-white/10 transition-all animate-fadeIn"
                        >
                          <div className="w-full sm:w-auto text-[9px] text-white/40 uppercase tracking-widest font-mono mb-2 sm:mb-0">
                            {match.date} • {match.time} ({stadium?.city})
                          </div>

                          {/* Interactive middle score controls */}
                          <div className="flex flex-1 items-center justify-between sm:justify-center gap-4 max-w-sm ml-auto mr-auto px-2">
                            <div className="flex items-center gap-1.5 w-5/12 justify-end">
                              <span className="text-xs font-black truncate">{ht.name}</span>
                              <span className="text-xl">{ht.flag}</span>
                            </div>

                            <div className="flex items-center gap-1 w-2/12 justify-center">
                              <input 
                                type="number"
                                min="0"
                                placeholder="-"
                                value={typeof match.homeScore === "number" ? match.homeScore : ""}
                                onChange={(e) => updateMatchScore(match.id, true, e.target.value)}
                                className="w-7 h-7 bg-black text-center text-xs font-black text-[#00F5FF] rounded outline-none border border-white/10 focus:border-[#FF0080]"
                              />
                              <span className="text-[10px] text-white/30 font-bold">:</span>
                              <input 
                                type="number"
                                min="0"
                                placeholder="-"
                                value={typeof match.awayScore === "number" ? match.awayScore : ""}
                                onChange={(e) => updateMatchScore(match.id, false, e.target.value)}
                                className="w-7 h-7 bg-black text-center text-xs font-black text-[#00F5FF] rounded outline-none border border-white/10 focus:border-[#FF0080]"
                              />
                            </div>

                            <div className="flex items-center gap-1.5 w-5/12">
                              <span className="text-xl">{at.flag}</span>
                              <span className="text-xs font-black truncate">{at.name}</span>
                            </div>
                          </div>

                          <div className="w-full sm:w-auto flex justify-end mt-2 sm:mt-0">
                            <button 
                              onClick={() => simulateSingleMatch(match.id)}
                              className="p-1 px-2.5 bg-white/5 hover:bg-white/15 text-white/80 rounded font-bold text-[9px] uppercase tracking-wider transition-all cursor-pointer"
                            >
                              Simuler J*
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}

                  {selectedDataSource !== "api" && selectedGroupMatches.length === 0 && (
                    <div className="text-center py-8 text-xs text-white/40">
                      Aucun match enregistré à ce jour pour ce groupe. Simulez l'ensemble des matchs ou réinitialisez les données.
                    </div>
                  )}
                </div>
              </div>

              {/* LIVE STANDINGS TABLE RIGHT */}
              <div className="lg:col-span-5 bg-white/[0.02] border border-white/10 rounded-[24px] p-5">
                <div className="border-b border-white/10 pb-3 mb-4 flex justify-between items-center">
                  <h3 className="text-lg font-black uppercase text-[#FF0080] flex items-center gap-1.5">
                    📈 Classement Interactif - Groupe {selectedGroupLetter}
                  </h3>
                  <span className="text-[9px] font-black text-white/40 uppercase">RÈGLES FIFA</span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="text-[10px] text-white/50 border-b border-white/10 pb-2 uppercase tracking-wider font-extrabold">
                        <th className="py-2.5 pr-2">Club</th>
                        <th className="py-2.5 text-center">MJ</th>
                        <th className="py-2.5 text-center">G</th>
                        <th className="py-2.5 text-center">BP</th>
                        <th className="py-2.5 text-center">Diff</th>
                        <th className="py-2.5 text-center">Pts</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {selectedDataSource === "api" ? (
                        (() => {
                          const apiGroupData = apiStandings.find((item: any) => item.group === `GROUP_${selectedGroupLetter}`);
                          const apiTable = apiGroupData ? apiGroupData.table : [];
                          
                          if (!apiTable || apiTable.length === 0) {
                            return (
                              <tr>
                                <td colSpan={6} className="py-8 text-center text-white/40 font-bold text-xs">
                                  📡 Données de poules du Groupe {selectedGroupLetter} indisponibles. Lancez la Démo API !
                                </td>
                              </tr>
                            );
                          }

                          return apiTable.map((row: any, index: number) => {
                            const isQualified = index < 2;
                            const flag = getTeamFlag(row.team.name);
                            return (
                              <tr 
                                key={row.team.id || row.team.name} 
                                className={`hover:bg-white/[0.03] transition-colors ${isQualified ? 'bg-white/[0.02]' : ''}`}
                              >
                                <td className="py-2.5 pl-1 flex items-center gap-2">
                                  <span className={`text-[9px] w-4 font-black ${index === 0 ? 'text-[#00F5FF]' : index === 1 ? 'text-[#FFCC70]' : 'text-white/30'}`}>
                                    {row.position || index + 1}
                                  </span>
                                  {row.team.crest ? (
                                    <img src={row.team.crest} alt="" className="w-5 h-5 object-contain" referrerPolicy="no-referrer" />
                                  ) : (
                                    <span className="text-sm">{flag}</span>
                                  )}
                                  <span className="font-extrabold truncate max-w-[125px]" title={row.team.name}>{row.team.name}</span>
                                  {isQualified && (
                                    <span className="text-[8px] font-black bg-[#00F5FF]/20 text-[#00F5FF] px-1 py-[1px] rounded scale-90">Qualifié</span>
                                  )}
                                </td>
                                <td className="py-2.5 text-center font-mono opacity-80">{row.playedGames || 0}</td>
                                <td className="py-2.5 text-center font-mono opacity-80">{row.won || 0}</td>
                                <td className="py-2.5 text-center font-mono opacity-80">{row.goalsFor || 0}</td>
                                <td className="py-2.5 text-center font-mono font-bold">
                                  {(row.goalDifference || 0) >= 0 ? `+${row.goalDifference}` : row.goalDifference}
                                </td>
                                <td className="py-2.5 text-center">
                                  <span className={`px-2 py-0.5 rounded font-black ${isQualified ? 'bg-[#FF0080]/35 text-white' : 'bg-black/30 text-white/70'}`}>
                                    {row.points || 0}
                                  </span>
                                </td>
                              </tr>
                            );
                          });
                        })()
                      ) : (
                        getStandingsForGroup(selectedGroupLetter).map((row, index) => {
                          const isQualified = index < 2;
                          return (
                            <tr 
                              key={row.teamId} 
                              className={`hover:bg-white/[0.03] transition-colors ${isQualified ? 'bg-white/[0.02]' : ''}`}
                            >
                              <td className="py-2.5 pl-1 flex items-center gap-2">
                                <span className={`text-[9px] w-4 font-black ${index === 0 ? 'text-[#00F5FF]' : index === 1 ? 'text-[#FFCC70]' : 'text-white/30'}`}>
                                  {index + 1}
                                </span>
                                <span className="text-base leading-none">{row.flag}</span>
                                <span className="font-extrabold truncate max-w-[125px]">{row.teamName}</span>
                                {isQualified && (
                                  <span className="text-[8px] font-black bg-[#00F5FF]/20 text-[#00F5FF] px-1 py-[1px] rounded scale-90">Qualifié</span>
                                )}
                              </td>
                              <td className="py-2.5 text-center font-mono opacity-80">{row.played}</td>
                              <td className="py-2.5 text-center font-mono opacity-80">{row.won}</td>
                              <td className="py-2.5 text-center font-mono opacity-80">{row.goalsFor}</td>
                              <td className="py-2.5 text-center font-mono font-bold">
                                {row.goalsDifference > 0 ? `+${row.goalsDifference}` : row.goalsDifference}
                              </td>
                              <td className="py-2.5 text-center">
                                <span className={`px-2 py-0.5 rounded font-black ${isQualified ? 'bg-[#FF0080]/35 text-white' : 'bg-black/30 text-white/70'}`}>
                                  {row.points}
                                </span>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>

                <div className="mt-6 bg-[#2a043c] rounded-2xl p-4 border border-[#FF0080]/20 text-[11px] text-white/75 leading-relaxed">
                  <div className="flex gap-2 items-start">
                    <Info size={14} className="text-[#00F5FF] shrink-0 mt-0.5" />
                    <div>
                      <span className="font-black text-white">Méthode d'avancement automatique :</span> Les deux premières places de chaque poule (A-L) ainsi que les 8 meilleurs troisièmes décrochent leur place pour le <span className="text-[#00F5FF] font-black">Segment des Éliminations Directes</span> (Round of 32). Cliquez sur 'Envoyer les qualifiés' pour mettre à jour la phase finale !
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: BRACKET (TABLEAU FINAL) */}
        {activeTab === "bracket" && (
          <div className="space-y-6" id="bracket-tab">
            <div className="bg-gradient-to-r from-[#170133] to-[#0A001F] rounded-[28px] p-6 border border-[#00F5FF]/20 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <span className="px-3 py-1 bg-[#00F5FF]/20 text-[#00F5FF] border border-[#00F5FF]/30 rounded-full text-[9px] font-black uppercase tracking-wider">
                  SEGMENT EXCLUSIF EXTRÊME
                </span>
                <h2 className="text-3xl font-black uppercase italic tracking-tighter mt-2">
                  🏆 LE CHEMIN DES BRACKETS ILLUSTRES
                </h2>
                <p className="text-sm text-white/70 mt-1 max-w-2xl">
                  Cliquez sur n'importe quel pays dans l'arbre ci-dessous pour le désigner vainqueur et le propulser au tour suivant. Vous pouvez également cliquer sur 'Synchroniser' pour importer directement vos vainqueurs réels de groupes.
                </p>
              </div>
              <button 
                onClick={syncGroupWinnersToBracket}
                className="px-5 py-2.5 bg-[#00F5FF] text-black font-extrabold rounded-full text-xs uppercase tracking-wider hover:scale-105 transition-all shadow-md shadow-[#00F5FF]/20 cursor-pointer self-start md:self-center"
              >
                🔄 Synchroniser Qualifiés Dynamiques
              </button>
            </div>

            {/* SECTIONS / COLUMNS BRACKET */}
            {/* Visualizer for dynamic 16-teams prediction tree */}
            <div className="overflow-x-auto pb-4">
              <div className="min-w-[900px] grid grid-cols-5 gap-4 py-6 px-2 bg-black/40 rounded-[32px] border border-white/5">
                
                {/* COLUMN 1: ROUND OF 16 MATCHES */}
                <div className="space-y-6 flex flex-col justify-around">
                  <div className="text-center font-black text-[10px] text-white/40 tracking-widest uppercase mb-2">Huitièmes de Finale</div>
                  
                  {/* H1 & H2 */}
                  <div className="space-y-3 bg-white/[0.01] p-3 rounded-xl border border-white/5">
                    <div className="text-[9px] font-bold text-center text-white/30 uppercase tracking-wider">Huitième 1</div>
                    {/* Team slot A */}
                    <button 
                      onClick={() => updateBracketWinner('h1', 'fra')}
                      className={`w-full p-2 rounded-lg text-left text-xs font-bold flex items-center justify-between transition-all ${bracketResults['h1']?.winnerId === 'fra' ? 'bg-[#FF0080] text-white border border-[#FF0080]' : 'bg-black/50 hover:bg-neutral-800'}`}
                    >
                      <span>🇫🇷 France</span>
                      {bracketResults['h1']?.winnerId === 'fra' && <span className="text-[10px] font-mono">🏆</span>}
                    </button>
                    {/* Team slot B */}
                    <button 
                      onClick={() => updateBracketWinner('h1', 'mar')}
                      className={`w-full p-2 rounded-lg text-left text-xs font-bold flex items-center justify-between transition-all ${bracketResults['h1']?.winnerId === 'mar' ? 'bg-[#FF0080] text-white border border-[#FF0080]' : 'bg-black/50 hover:bg-neutral-800'}`}
                    >
                      <span>🇲🇦 Maroc</span>
                      {bracketResults['h1']?.winnerId === 'mar' && <span className="text-[10px] font-mono">🏆</span>}
                    </button>
                  </div>

                  {/* H3 & H4 */}
                  <div className="space-y-3 bg-white/[0.01] p-3 rounded-xl border border-white/5">
                    <div className="text-[9px] font-bold text-center text-white/30 uppercase tracking-wider">Huitième 2</div>
                    <button 
                      onClick={() => updateBracketWinner('h2', 'arg')}
                      className={`w-full p-2 rounded-lg text-left text-xs font-bold flex items-center justify-between transition-all ${bracketResults['h2']?.winnerId === 'arg' ? 'bg-[#FF0080] text-white border border-[#FF0080]' : 'bg-black/50 hover:bg-neutral-800'}`}
                    >
                      <span>🇦🇷 Argentine</span>
                      {bracketResults['h2']?.winnerId === 'arg' && <span className="text-[10px] font-mono">🏆</span>}
                    </button>
                    <button 
                      onClick={() => updateBracketWinner('h2', 'ukr')}
                      className={`w-full p-2 rounded-lg text-left text-xs font-bold flex items-center justify-between transition-all ${bracketResults['h2']?.winnerId === 'ukr' ? 'bg-[#FF0080] text-white border border-[#FF0080]' : 'bg-black/50 hover:bg-neutral-800'}`}
                    >
                      <span>🇺🇦 Ukraine</span>
                      {bracketResults['h2']?.winnerId === 'ukr' && <span className="text-[10px] font-mono">🏆</span>}
                    </button>
                  </div>

                  {/* H5 & H6 */}
                  <div className="space-y-3 bg-white/[0.01] p-3 rounded-xl border border-white/5">
                    <div className="text-[9px] font-bold text-center text-white/30 uppercase tracking-wider">Huitième 3</div>
                    <button 
                      onClick={() => updateBracketWinner('h3', 'bra')}
                      className={`w-full p-2 rounded-lg text-left text-xs font-bold flex items-center justify-between transition-all ${bracketResults['h3']?.winnerId === 'bra' ? 'bg-[#FF0080] text-white' : 'bg-black/50 hover:bg-neutral-800'}`}
                    >
                      <span>🇧🇷 Brésil</span>
                    </button>
                    <button 
                      onClick={() => updateBracketWinner('h3', 'usa')}
                      className={`w-full p-2 rounded-lg text-left text-xs font-bold flex items-center justify-between transition-all ${bracketResults['h3']?.winnerId === 'usa' ? 'bg-[#FF0080] text-white' : 'bg-black/50 hover:bg-neutral-800'}`}
                    >
                      <span>🇺🇸 États-Unis</span>
                    </button>
                  </div>

                  {/* H7 & H8 */}
                  <div className="space-y-3 bg-white/[0.01] p-3 rounded-xl border border-white/5">
                    <div className="text-[9px] font-bold text-center text-white/30 uppercase tracking-wider">Huitième 4</div>
                    <button 
                      onClick={() => updateBracketWinner('h4', 'eng')}
                      className={`w-full p-2 rounded-lg text-left text-xs font-bold flex items-center justify-between transition-all ${bracketResults['h4']?.winnerId === 'eng' ? 'bg-[#FF0080] text-white' : 'bg-black/50 hover:bg-neutral-800'}`}
                    >
                      <span>🏴󠁧󠁢󠁥󠁮󠁧󠁿 Angleterre</span>
                    </button>
                    <button 
                      onClick={() => updateBracketWinner('h4', 'sen')}
                      className={`w-full p-2 rounded-lg text-left text-xs font-bold flex items-center justify-between transition-all ${bracketResults['h4']?.winnerId === 'sen' ? 'bg-[#FF0080] text-white' : 'bg-black/50 hover:bg-neutral-800'}`}
                    >
                      <span>🇸🇳 Sénégal</span>
                    </button>
                  </div>
                </div>

                {/* COLUMN 2: QUARTER FINALS */}
                <div className="space-y-12 flex flex-col justify-around border-l border-white/5 pl-3">
                  <div className="text-center font-black text-[10px] text-[#00F5FF] tracking-widest uppercase mb-2">Quarts de Finale</div>

                  {/* Quarter Match 1 */}
                  <div className="space-y-3 bg-red-950/20 p-4 rounded-xl border border-[#FF0080]/20">
                    <div className="text-[9px] font-black text-[#FF0080]/90 uppercase tracking-wider">Quart de Finale 1</div>
                    <button 
                      onClick={() => updateBracketWinner('q1', bracketResults['h1']?.winnerId || 'fra')}
                      className={`w-full p-2.5 rounded-lg text-left text-xs font-extrabold flex items-center justify-between transition-all ${bracketResults['q1']?.winnerId === (bracketResults['h1']?.winnerId || 'fra') ? 'bg-[#00F5FF] text-black' : 'bg-black/50 text-white'}`}
                    >
                      <span>
                        {TEAMS.find(t => t.id === bracketResults['h1']?.winnerId)?.flag} {TEAMS.find(t => t.id === bracketResults['h1']?.winnerId)?.name || "Vainqueur H1"}
                      </span>
                    </button>
                    <button 
                      onClick={() => updateBracketWinner('q1', bracketResults['h2']?.winnerId || 'arg')}
                      className={`w-full p-2.5 rounded-lg text-left text-xs font-extrabold flex items-center justify-between transition-all ${bracketResults['q1']?.winnerId === (bracketResults['h2']?.winnerId || 'arg') ? 'bg-[#00F5FF] text-black' : 'bg-black/50 text-white'}`}
                    >
                      <span>
                        {TEAMS.find(t => t.id === bracketResults['h2']?.winnerId)?.flag} {TEAMS.find(t => t.id === bracketResults['h2']?.winnerId)?.name || "Vainqueur H2"}
                      </span>
                    </button>
                  </div>

                  {/* Quarter Match 2 */}
                  <div className="space-y-3 bg-red-950/20 p-4 rounded-xl border border-[#FF0080]/20">
                    <div className="text-[9px] font-black text-[#FF0080]/90 uppercase tracking-wider">Quart de Finale 2</div>
                    <button 
                      onClick={() => updateBracketWinner('q2', bracketResults['h3']?.winnerId || 'bra')}
                      className={`w-full p-2.5 rounded-lg text-left text-xs font-extrabold flex items-center justify-between transition-all ${bracketResults['q2']?.winnerId === (bracketResults['h3']?.winnerId || 'bra') ? 'bg-[#00F5FF] text-black' : 'bg-black/50 text-white'}`}
                    >
                      <span>
                        {TEAMS.find(t => t.id === bracketResults['h3']?.winnerId)?.flag} {TEAMS.find(t => t.id === bracketResults['h3']?.winnerId)?.name || "Vainqueur H3"}
                      </span>
                    </button>
                    <button 
                      onClick={() => updateBracketWinner('q2', bracketResults['h4']?.winnerId || 'eng')}
                      className={`w-full p-2.5 rounded-lg text-left text-xs font-extrabold flex items-center justify-between transition-all ${bracketResults['q2']?.winnerId === (bracketResults['h4']?.winnerId || 'eng') ? 'bg-[#00F5FF] text-black' : 'bg-black/50 text-white'}`}
                    >
                      <span>
                        {TEAMS.find(t => t.id === bracketResults['h4']?.winnerId)?.flag} {TEAMS.find(t => t.id === bracketResults['h4']?.winnerId)?.name || "Vainqueur H4"}
                      </span>
                    </button>
                  </div>
                </div>

                {/* COLUMN 3: SEMI FINALS */}
                <div className="space-y-24 flex flex-col justify-around border-l border-white/5 pl-3">
                  <div className="text-center font-black text-[10px] text-white/40 tracking-widest uppercase mb-2">Demi-Finales</div>

                  {/* Semi match 1 */}
                  <div className="bg-gradient-to-br from-[#7928CA]/30 to-[#FF0080]/30 p-5 rounded-2xl border border-white/10 space-y-3.5">
                    <div className="text-[9px] font-black text-[#00F5FF] uppercase tracking-wider block text-center">🏆 ½ FINALE DUEL A</div>
                    <button 
                      onClick={() => updateBracketWinner('s1', bracketResults['q1']?.winnerId || 'fra')}
                      className={`w-full p-3 rounded-lg text-left text-xs font-black flex items-center justify-between transition-all ${bracketResults['s1']?.winnerId === (bracketResults['q1']?.winnerId || 'fra') ? 'bg-[#FF0080] text-white shadow-lg' : 'bg-black/60'}`}
                    >
                      <span>
                        {TEAMS.find(t => t.id === bracketResults['q1']?.winnerId)?.flag} {TEAMS.find(t => t.id === bracketResults['q1']?.winnerId)?.name || "Vainqueur Q1"}
                      </span>
                    </button>
                    <button 
                      onClick={() => updateBracketWinner('s1', bracketResults['q2']?.winnerId || 'bra')}
                      className={`w-full p-3 rounded-lg text-left text-xs font-black flex items-center justify-between transition-all ${bracketResults['s1']?.winnerId === (bracketResults['q2']?.winnerId || 'bra') ? 'bg-[#FF0080] text-white shadow-lg' : 'bg-black/60'}`}
                    >
                      <span>
                        {TEAMS.find(t => t.id === bracketResults['q2']?.winnerId)?.flag} {TEAMS.find(t => t.id === bracketResults['q2']?.winnerId)?.name || "Vainqueur Q2"}
                      </span>
                    </button>
                  </div>
                </div>

                {/* COLUMN 4: FINALE STAGE EXQUISITE */}
                <div className="space-y-32 flex flex-col justify-center border-l border-white/5 pl-3">
                  <div className="text-center font-black text-xs text-[#FFCC70] tracking-widest uppercase mb-4">🏆 FINALE • NY 2026</div>

                  {/* The ultimate showdown box */}
                  <div className="bg-gradient-to-tr from-[#FF0080] via-[#C850C0] to-[#00F5FF] p-6 rounded-[28px] text-center shadow-2xl relative overflow-hidden space-y-4">
                    <div className="absolute top-0 right-0 left-0 bg-black/30 py-1 font-black text-[9px] uppercase tracking-widest text-[#00F5FF]">MetLife New York • 19 Juillet</div>
                    <div className="pt-2 text-2xl">🔥</div>

                    <div className="space-y-3">
                      <button 
                        onClick={() => updateBracketWinner('f', bracketResults['s1']?.winnerId || 'fra')}
                        className={`w-full p-3.5 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-2 ${bracketResults['f']?.winnerId === (bracketResults['s1']?.winnerId || 'fra') ? 'bg-black text-white rounded-lg shadow-xl' : 'bg-white/10 text-white'}`}
                      >
                        {TEAMS.find(t => t.id === bracketResults['s1']?.winnerId)?.flag} {TEAMS.find(t => t.id === bracketResults['s1']?.winnerId)?.name || "Finaliste 1"}
                      </button>
                      <div className="text-xs font-black text-black/60">CONTRE</div>
                      <button 
                        onClick={() => updateBracketWinner('f', bracketResults['s2']?.winnerId || 'esp')}
                        className={`w-full p-3.5 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-2 ${bracketResults['f']?.winnerId === (bracketResults['s2']?.winnerId || 'esp') ? 'bg-black text-white rounded-lg shadow-xl' : 'bg-white/10 text-white'}`}
                      >
                        {TEAMS.find(t => t.id === bracketResults['s2']?.winnerId)?.flag} {TEAMS.find(t => t.id === bracketResults['s2']?.winnerId)?.name || "Finaliste 2"}
                      </button>
                    </div>
                  </div>
                </div>

                {/* COLUMN 5: CHAMPION SPOTLIGHT */}
                <div className="flex flex-col justify-center items-center text-center border-l border-white/5 pl-3">
                  <div className="text-[10px] font-black tracking-widest text-white/40 uppercase mb-3 text-[#00F5FF]">CHAMPION FÉLICITÉ</div>
                  
                  <div className="w-24 h-24 bg-gradient-to-tr from-[#FF512F] to-[#DD2476] rounded-full flex items-center justify-center shadow-2xl shadow-[#FF512F]/40 border-2 border-white/20 animate-bounce">
                    <Trophy size={48} className="text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.5)]" />
                  </div>

                  <div className="mt-5">
                    <span className="text-[10px] font-bold text-white/50 block uppercase tracking-widest">Le grand vainqueur 2026 :</span>
                    <h3 className="text-2xl font-black italic uppercase tracking-tighter text-[#00F5FF] mt-1">
                      {bracketResults['f']?.winnerId ? (
                        <>
                          <span className="text-4xl block my-1">
                            {TEAMS.find(t => t.id === bracketResults['f'].winnerId)?.flag}
                          </span>
                          {TEAMS.find(t => t.id === bracketResults['f'].winnerId)?.name}
                        </>
                      ) : "Aucun vainqueur sélectionné"}
                    </h3>
                    
                    {bracketResults['f']?.winnerId && (
                      <div className="mt-4">
                        <button 
                          onClick={() => {
                            const championName = TEAMS.find(t => t.id === bracketResults['f'].winnerId)?.name || 'France';
                            setSelectedMatchForAi(championName);
                            setCustomAiPrompt(`Analyse tactique : comment la nation ${championName} a pu conquérir le trophée ultime en 2026 ?`);
                            setActiveTab("chat");
                            askDidier(`Analyse tactique : comment la nation ${championName} a pu conquérir le trophée ultime en 2026 ?`, championName);
                          }}
                          className="px-3 py-1.5 bg-[#00F5FF]/20 text-[#00F5FF] hover:bg-[#00F5FF] hover:text-black rounded-lg text-[10px] font-extrabold uppercase tracking-wider flex items-center gap-1 transition-all mx-auto shadow-md"
                        >
                          <Sparkles size={11} /> Demander le debrief de Didier
                        </button>
                      </div>
                    )}
                  </div>
                </div>

              </div>
            </div>

            {/* Note about simplistic bracket design */}
            <div className="bg-purple-950/20 border border-purple-900 rounded-2xl p-4 flex gap-3 text-xs text-white/80 max-w-4xl mx-auto">
              <Info size={18} className="text-[#00F5FF] shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-white">À propos de l'arborescence :</span> Ce tableau interactif simule le parcours à partir des huitièmes de finale. Vous pouvez tester n'importe quelle configuration de vainqueur en cliquant directement sur l'équipe souhaitée !
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: STADIUMS DIRECTORY */}
        {activeTab === "stadiums" && (
          <div className="space-y-6" id="stadiums-tab">
            <div className="bg-gradient-to-r from-[#170133] to-[#0A001F] rounded-[28px] p-6 border border-white/5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h2 className="text-3xl font-black uppercase italic tracking-tighter">
                  🏟️ LES 16 CATHÉDRALES DU BALLON ROND
                </h2>
                <p className="text-sm text-white/70 mt-1">
                  Explorez les 16 stades officiellement sélectionnés au Canada, au Mexique et aux États-Unis pour accueillir les 104 affrontements mythiques de la Coupe du Monde 2026 !
                </p>
              </div>
              <div className="relative">
                <input 
                  type="text"
                  placeholder="Rechercher un stade, une ville..."
                  value={stadiumSearch}
                  onChange={(e) => setStadiumSearch(e.target.value)}
                  className="bg-black/50 border border-white/10 rounded-full px-4 py-2.5 pl-10 text-xs w-64 focus:outline-none focus:border-[#00F5FF] text-white"
                />
                <Search size={14} className="absolute left-3.5 top-3.5 text-white/40" />
              </div>
            </div>

            {/* Country category selectors */}
            <div className="flex gap-2.5 border-b border-white/5 pb-4">
              <button 
                onClick={() => setStadiumCountryFilter("all")}
                className={`px-4 py-2 rounded-full text-xs font-bold uppercase transition-all ${stadiumCountryFilter === "all" ? "bg-[#00F5FF] text-black font-black" : "bg-white/5 text-white/75 hover:bg-white/10"}`}
              >
                🌍 Tous ({STADIUMS.length})
              </button>
              <button 
                onClick={() => setStadiumCountryFilter("USA")}
                className={`px-4 py-2 rounded-full text-xs font-bold uppercase transition-all ${stadiumCountryFilter === "USA" ? "bg-[#00F5FF] text-black font-black" : "bg-white/5 text-white/75 hover:bg-white/10"}`}
              >
                🇺🇸 États-Unis ({STADIUMS.filter(s => s.country === "USA").length})
              </button>
              <button 
                onClick={() => setStadiumCountryFilter("Mexique")}
                className={`px-4 py-2 rounded-full text-xs font-bold uppercase transition-all ${stadiumCountryFilter === "Mexique" ? "bg-[#00F5FF] text-black font-black" : "bg-white/5 text-white/75 hover:bg-white/10"}`}
              >
                🇲🇽 Mexique ({STADIUMS.filter(s => s.country === "Mexique").length})
              </button>
              <button 
                onClick={() => setStadiumCountryFilter("Canada")}
                className={`px-4 py-2 rounded-full text-xs font-bold uppercase transition-all ${stadiumCountryFilter === "Canada" ? "bg-[#00F5FF] text-black font-black" : "bg-white/5 text-white/75 hover:bg-white/10"}`}
              >
                🇨🇦 Canada ({STADIUMS.filter(s => s.country === "Canada").length})
              </button>
            </div>

            {/* Stadium Grid list */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredStadiums.map((stadium) => (
                <div 
                  key={stadium.id} 
                  className="bg-black/30 border border-white/10 rounded-[24px] overflow-hidden hover:border-[#FF0080]/40 transition-all flex flex-col justify-between"
                >
                  <div className="relative h-44 w-full bg-neutral-900">
                    <img 
                      src={stadium.imageUrl} 
                      alt={stadium.name} 
                      className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                      onError={(e) => {
                        // Fallback placeholder
                        (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&w=800&q=80";
                      }}
                    />
                    <div className="absolute top-3 left-3 px-2.5 py-1 bg-black/60 backdrop-blur-md rounded-full text-[10px] font-black uppercase tracking-wider border border-white/15">
                      {stadium.country === "USA" ? "🇺🇸 USA" : stadium.country === "Canada" ? "🇨🇦 Canada" : "🇲🇽 Mexique"}
                    </div>
                  </div>

                  <div className="p-4 flex-grow flex flex-col justify-between">
                    <div>
                      <h3 className="text-base font-extrabold truncate text-white">{stadium.name}</h3>
                      <p className="text-xs text-white/50 flex items-center gap-1 mt-0.5">
                        <MapPin size={11} className="text-[#00F5FF]" /> {stadium.city}
                      </p>

                      <div className="mt-3 flex items-center justify-between text-xs font-mono font-bold bg-white/5 px-2.5 py-1.5 rounded-lg border border-white/5">
                        <span className="opacity-60 text-[10px] uppercase">Capacité :</span>
                        <span className="text-[#00F5FF]">{stadium.capacity.toLocaleString('fr-FR')} fans</span>
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-white/5">
                      <span className="text-[10px] font-black uppercase tracking-wider text-[#FF0080] block mb-1">Affiche clé :</span>
                      <ul className="text-[11px] text-white/80 space-y-1">
                        {stadium.matchesScheduled.slice(0, 3).map((match, i) => (
                          <li key={i} className="flex items-center gap-1.5">
                            <span className="text-[#00F5FF]">•</span> {match}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {filteredStadiums.length === 0 && (
              <div className="text-center py-16 bg-white/[0.01] rounded-2xl border border-white/5">
                <p className="text-base text-white/50">Aucun stade ne correspond à vos critères de recherche.</p>
                <button 
                  onClick={() => { setStadiumCountryFilter("all"); setStadiumSearch(""); }} 
                  className="mt-4 px-4 py-2 bg-[#FF0080] rounded-full text-xs font-bold uppercase tracking-wider"
                >
                  Réinitialiser les filtres
                </button>
              </div>
            )}
          </div>
        )}

        {/* TAB 5: CHAT EXPERT (DIDIER THE AI ANALYST) */}
        {activeTab === "chat" && (
          <div className="grid grid-cols-12 gap-6" id="chat-tab">
            
            {/* INSTRUCTIONS PANEL */}
            <div className="col-span-12 lg:col-span-4 space-y-6">
              
              <div className="bg-gradient-to-br from-[#120030] to-[#1f0340] rounded-[32px] p-6 border border-[#FF0080]/20 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-white/10 rounded-full flex items-center justify-center text-3xl shadow-md">
                    ⚽
                  </div>
                  <div>
                    <h3 className="text-lg font-black uppercase tracking-tight italic">Didier L'Analyste</h3>
                    <p className="text-xs text-[#00F5FF] font-black uppercase tracking-widest">TACTICIEN ULTRA PRO 👑</p>
                  </div>
                </div>

                <p className="text-xs text-white/80 leading-relaxed">
                  Interrogez Didier sur n'importe quel aspect de la Coupe du Monde 2026. Son expertise couvre d'immenses dimensions : les forces en présence, les secrets du gegenpressing, les anecdotes historiques & les pépites cachées d'Amérique du Nord !
                </p>

                <div className="space-y-2 pt-2">
                  <span className="text-[10px] font-black uppercase tracking-wider text-[#FF0080] block">Exigences requises par Didier :</span>
                  <div className="text-[11px] text-white/70 space-y-1">
                    <p className="flex items-center gap-1.5"><span className="text-[#00F5FF]">✓</span> Style ferveur populaire marseillaise</p>
                    <p className="flex items-center gap-1.5"><span className="text-[#00F5FF]">✓</span> Analyses chiffrées & tactiques strictes</p>
                    <p className="flex items-center gap-1.5"><span className="text-[#00F5FF]">✓</span> Pronostic argumenté à pourcentage</p>
                  </div>
                </div>
              </div>

              {/* QUICK PROMPTS GENERATORS */}
              <div className="bg-black/30 rounded-[28px] p-5 border border-white/5 space-y-3">
                <span className="text-[10px] font-black uppercase tracking-widest text-white/50 block">Questions rapides pour Didier :</span>
                {QUICK_QUESTIONS.map((q, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      setCustomAiPrompt(q.prompt);
                      askDidier(q.prompt);
                    }}
                    className="w-full text-left p-3 bg-white/5 hover:bg-[#FF0080]/15 hover:border-[#FF0080]/40 rounded-xl text-xs text-white/90 border border-white/5 transition-all flex justify-between items-center"
                  >
                    <span>{q.label}</span>
                    <ChevronRight size={14} className="text-[#00F5FF]" />
                  </button>
                ))}
              </div>
            </div>

            {/* THE CHAT CONSOLE */}
            <div className="col-span-12 lg:col-span-8 bg-black/40 border border-white/10 rounded-[32px] p-4 md:p-6 flex flex-col justify-between h-[520px]">
              
              {/* Messages area */}
              <div className="flex-grow overflow-y-auto space-y-4 pr-2 mb-4 scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
                {chatMessages.map((msg) => (
                  <div 
                    key={msg.id}
                    className={`flex gap-3 max-w-[85%] ${msg.sender === "user" ? "ml-auto flex-row-reverse" : ""}`}
                  >
                    {/* Tiny visual avatar representation */}
                    <div className={`w-8 h-8 rounded-full shrink-0 flex items-center justify-center font-black text-xs ${msg.sender === "user" ? "bg-white/15 text-white" : "bg-gradient-to-tr from-[#FF0080] to-[#7928CA] text-white shadow-md shadow-[#FF0080]/30"}`}>
                      {msg.sender === "user" ? "U" : "D"}
                    </div>

                    <div className="space-y-1">
                      <div className={`p-3.5 rounded-2xl text-xs md:text-sm leading-relaxed ${msg.sender === "user" ? "bg-gradient-to-r from-[#FF0080] to-[#C850C0] text-white rounded-tr-none" : "bg-[#180130] text-white border border-white/5 rounded-tl-none"}`}>
                        <div className="prose prose-invert max-w-none text-xs md:text-sm whitespace-pre-line leading-relaxed">
                          {msg.text}
                        </div>
                      </div>
                      <span className="text-[10px] text-white/30 block text-right font-mono px-1">{msg.timestamp}</span>
                    </div>
                  </div>
                ))}
                
                {/* Simulated AI typing skeleton loader */}
                {isAiLoading && (
                  <div className="flex gap-3 max-w-[80%]">
                    <div className="w-8 h-8 rounded-full bg-[#FF0080] flex items-center justify-center font-black text-xs text-white animate-pulse">
                      D
                    </div>
                    <div className="bg-[#180130] p-4 rounded-2xl rounded-tl-none border border-white/5 flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-[#00F5FF] animate-bounce [animation-delay:-0.3s]"></span>
                      <span className="w-2 h-2 rounded-full bg-[#00F5FF] animate-bounce [animation-delay:-0.15s]"></span>
                      <span className="w-2 h-2 rounded-full bg-[#00F5FF] animate-bounce"></span>
                      <span className="text-[11px] text-white/50 font-bold ml-1">Didier réfléchit à la tactique...</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Sender bottom bar inputs */}
              <div className="pt-2 border-t border-white/5">
                
                {/* Advanced match-specific context bindings */}
                <div className="flex flex-wrap items-center gap-2 mb-3">
                  <span className="text-[10px] uppercase font-black text-white/40 tracking-wider">Lier un choc spécifique :</span>
                  <select
                    value={selectedMatchForAi}
                    onChange={(e) => setSelectedMatchForAi(e.target.value)}
                    className="bg-neutral-900 border border-white/10 text-[10px] rounded-md px-2 py-1 outline-none text-white/80"
                  >
                    <option value="">-- Aucun choc lié (Analyse libre) --</option>
                    <option value="France vs Mexique">🇫🇷 France vs 🇲🇽 Mexique</option>
                    <option value="Argentine vs Allemagne">🇦🇷 Argentine vs 🇩🇪 Allemagne</option>
                    <option value="Brésil vs Espagne">🇧🇷 Brésil vs 🇪🇸 Espagne</option>
                    <option value="États-Unis vs Angleterre">🇺🇸 États-Unis vs 🏴󠁧󠁢󠁥󠁮󠁧󠁿 Angleterre</option>
                    <option value="Canada vs Nigeria">🇨🇦 Canada vs 🇳🇬 Nigeria</option>
                  </select>
                  
                  {selectedMatchForAi && (
                    <span className="text-[9px] font-black bg-[#FF0080]/20 text-[#FF0080] px-1.5 py-0.5 rounded">
                      Choc sélectionné lié !
                    </span>
                  )}
                </div>

                <form 
                  onSubmit={(e) => {
                    e.preventDefault();
                    askDidier(userInput, selectedMatchForAi);
                  }}
                  className="flex gap-2"
                >
                  <input 
                    type="text"
                    value={userInput}
                    onChange={(e) => setUserInput(e.target.value)}
                    placeholder={selectedMatchForAi ? `Posez votre question à propos de ${selectedMatchForAi}...` : "Discutez de tactique ou de football avec Didier..."}
                    className="flex-grow bg-black/70 border border-white/10 rounded-xl px-4 py-3 text-xs md:text-sm focus:outline-none focus:border-[#FF0080] text-white"
                  />
                  <button 
                    type="submit"
                    className="px-5 bg-[#00F5FF] text-black hover:bg-[#FF0080] hover:text-white rounded-xl font-black text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Send size={14} /> <span className="hidden sm:inline">Envoyer</span>
                  </button>
                </form>
              </div>
            </div>

          </div>
        )}

      </main>

      {/* FOOTER */}
      <footer className="mt-auto border-t border-white/15 bg-black/60 py-6 text-center text-xs text-white/50 space-y-2">
        <p className="font-extrabold uppercase tracking-widest text-[#00F5FF]">Coupe du Monde de Football interactive 2026</p>
        <p className="max-w-2xl mx-auto px-4">
          Visualisation et simulation tactique propulsées par l'intelligence artificielle de pointe Gemini-3.5-Flash. Didier est un expert fictif érigé pour pimenter vos qualifications favorites !
        </p>
        <div className="flex justify-center gap-4 text-[10px] font-bold text-white/30 uppercase mt-2">
          <span>🇺🇸 USA</span>
          <span>•</span>
          <span>🇲🇽 Mexique</span>
          <span>•</span>
          <span>🇨🇦 Canada</span>
        </div>
      </footer>

      {/* SETTINGS / PARAMETERS MODAL */}
      {showSettingsModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 backdrop-blur-md p-4" id="settings-keys-overlay">
          <div className="bg-[#0e031b] border-2 border-[#00F5FF]/40 rounded-3xl w-full max-w-lg p-6 md:p-8 space-y-6 shadow-[0_0_50px_rgba(0,245,255,0.2)] animate-in fade-in-50 zoom-in-95 duration-200">
            
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center gap-2">
                <span className="text-xl">⚙️</span>
                <h2 className="text-lg md:text-xl font-black uppercase text-white tracking-tight">
                  Paramètres de l'Application
                </h2>
              </div>
              <button 
                onClick={() => setShowSettingsModal(false)}
                className="text-white/50 hover:text-white bg-white/5 hover:bg-white/10 w-8 h-8 rounded-full flex items-center justify-center transition-all cursor-pointer text-sm font-bold"
                title="Fermer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-[11px] font-black uppercase tracking-wider text-[#00F5FF] mb-1.5">
                  Clé API Google Gemini
                </label>
                <input 
                  type="password"
                  value={tempGeminiKey}
                  onChange={(e) => setTempGeminiKey(e.target.value)}
                  placeholder="AI_..."
                  className="w-full bg-black/50 border border-white/15 focus:border-[#00F5FF] rounded-xl px-4 py-2.5 text-sm font-mono text-white placeholder-white/20 outline-none transition-all shadow-inner"
                />
                <p className="text-[10px] text-white/40 mt-1">
                  Permet d'alimenter Didier l'Analyste IA. Si configurée, elle bypassera la clé par défaut de la plateforme.
                </p>
              </div>

              <div>
                <label className="block text-[11px] font-black uppercase tracking-wider text-[#FF0080] mb-1.5">
                  Clé API Football-data.org (Mondial)
                </label>
                <input 
                  type="password"
                  value={tempFootballKey}
                  onChange={(e) => setTempFootballKey(e.target.value)}
                  placeholder="Ex: d47ba9f..."
                  className="w-full bg-black/50 border border-white/15 focus:border-[#FF0080] rounded-xl px-4 py-2.5 text-sm font-mono text-white placeholder-white/20 outline-none transition-all shadow-inner"
                />
                <p className="text-[10px] text-white/40 mt-1">
                  Requis pour activer la source de données "API Live" et synchroniser avec les matchs v4 de l'API officielle.
                </p>
              </div>
            </div>

            <div className="bg-white/[0.02] border border-white/5 rounded-xl p-3 text-xs text-white/60 space-y-1">
              <p className="font-extrabold flex items-center gap-1.5 text-white">
                💡 <span className="text-[10px] text-[#00F5FF] uppercase font-black">Stockage Sécurisé</span>
              </p>
              <p className="text-[11px] leading-relaxed">
                Les clés sont sauvegardées localement dans votre navigateur (<span className="font-mono text-[10px] text-white/80">localStorage</span>) et transitent via requêtes chiffrées HTTPS sans être conservées sur le serveur.
              </p>
            </div>

            <div className="flex flex-wrap gap-3 pt-2 justify-end">
              <button
                onClick={() => {
                  setTempGeminiKey("");
                  setTempFootballKey("");
                }}
                className="px-4 py-2.5 bg-red-600/20 hover:bg-red-600/30 text-red-400 border border-red-500/30 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer"
                title="Effacer les clés enregistrées"
              >
                Tout Effacer
              </button>
              <button
                onClick={() => setShowSettingsModal(false)}
                className="px-4 py-2.5 bg-white/5 hover:bg-white/10 text-white/80 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer"
              >
                Annuler
              </button>
              <button
                onClick={() => handleSaveKeys(tempGeminiKey, tempFootballKey)}
                className="px-5 py-2.5 bg-gradient-to-r from-[#00F5FF] to-[#FF0080] text-white font-black rounded-xl text-xs uppercase tracking-widest hover:brightness-110 transition-all cursor-pointer shadow-lg shadow-[#00F5FF]/10"
              >
                Enregistrer & Appliquer
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
