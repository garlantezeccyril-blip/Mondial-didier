import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API routes FIRST
  app.post("/api/gemini/analyze", async (req, res) => {
    try {
      const { match, prompt } = req.body;
      const apiKey = req.headers["x-custom-gemini-key"] as string || process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(500).json({
          error: "La clé API GEMINI_API_KEY n'est pas configurée. Veuillez l'ajouter via le bouton Paramètres ⚙️ de l'application ou dans le panneau Settings > Secrets."
        });
      }

      const ai = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });

      const systemInstruction = `Tu es "Didier", le meilleur analyste tactique et journaliste de football au monde, expert de la Coupe du Monde de la FIFA 2026.
Tu parles couramment français avec ferveur, précision, et un style vivant de passionné (métaphores du football, jargon tactique réaliste comme le "bloc bas", "le gegenpressing", "les transitions rapides", "les circuits préférentiels").
Ta mission est d'aider les supporters à décortiquer les matchs.
Analyse en profondeur :
1. Les forces et faiblesses clés des deux nations.
2. Les choix tactiques à prévoir et les duels clés sur le terrain.
3. Les joueurs clés à suivre absolus (ex: Kylian Mbappé pour la France, Christian Pulisic pour les USA, Lionel Messi pour l'Argentine, Erling Haaland ou Martin Ødegaard si présents, etc.).
4. Ton pronostic chiffré argumenté et avec un pourcentage de confiance !

Présente l'analyse de manière très structurée avec du Markdown propre (titres thématiques élégants, listes à puces claires, texte en gras). Termine par une phrase culte de Didier sur l'amour du football !`;

      const fullPrompt = match 
        ? `Analyse tactique et pronostic détaillé pour le choc de la Coupe du Monde 2026 : ${match}. Précisions tactiques exigées par l'utilisateur : ${prompt || "Analyse standard complète."}`
        : `Réponds avec l'expertise de Didier à la question/demande suivante liée au mondial 2026 : ${prompt}`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: fullPrompt,
        config: {
          systemInstruction: systemInstruction,
          temperature: 0.8,
        }
      });

      res.json({ text: response.text });
    } catch (error: any) {
      console.error("Gemini API Error:", error);
      res.status(500).json({ error: error.message || "Une erreur est survenue lors de l'analyse avec l'intelligence artificielle." });
    }
  });

  // Proxy routes for football-data.org WC (World Cup) 2026 Live Data
  app.get("/api/football-data/matches", async (req, res) => {
    try {
      const apiKey = req.headers["x-custom-football-data-key"] as string || process.env.FOOTBALL_DATA_API_KEY;
      if (!apiKey) {
        return res.status(200).json({
          status: "api_key_missing",
          message: "Clé FOOTBALL_DATA_API_KEY absente. Configurez-la via le bouton Paramètres ⚙️ ou les secrets de l'application.",
          data: []
        });
      }

      const response = await fetch("https://api.football-data.org/v4/competitions/WC/matches", {
        headers: {
          "X-Auth-Token": apiKey,
          "Accept": "application/json"
        }
      });

      if (!response.ok) {
        const errText = await response.text();
        return res.status(200).json({
          status: "api_error",
          message: `football-data.org API a retourné ${response.status}: ${errText}`,
          data: []
        });
      }

      const rawData = await response.json();
      return res.json({
        status: "success",
        data: rawData.matches || []
      });
    } catch (error: any) {
      console.error("Error fetching matches from football-data:", error);
      return res.status(500).json({
        status: "server_error",
        message: error.message || "Impossible de contacter l'API de football-data.org"
      });
    }
  });

  app.get("/api/football-data/standings", async (req, res) => {
    try {
      const apiKey = req.headers["x-custom-football-data-key"] as string || process.env.FOOTBALL_DATA_API_KEY;
      if (!apiKey) {
        return res.status(200).json({
          status: "api_key_missing",
          message: "Clé FOOTBALL_DATA_API_KEY absente. Saisissez-la dans les Paramètres ⚙️.",
          data: []
        });
      }

      const response = await fetch("https://api.football-data.org/v4/competitions/WC/standings", {
        headers: {
          "X-Auth-Token": apiKey,
          "Accept": "application/json"
        }
      });

      if (!response.ok) {
        const errText = await response.text();
        return res.status(200).json({
          status: "api_error",
          message: `football-data.org API a retourné ${response.status}`,
          data: []
        });
      }

      const rawData = await response.json();
      return res.json({
        status: "success",
        data: rawData.standings || []
      });
    } catch (error: any) {
      console.error("Error fetching standings from football-data:", error);
      return res.status(500).json({
        status: "server_error",
        message: error.message || "Impossible de contacter l'API"
      });
    }
  });

  app.get("/api/football-data/teams", async (req, res) => {
    try {
      const apiKey = req.headers["x-custom-football-data-key"] as string || process.env.FOOTBALL_DATA_API_KEY;
      if (!apiKey) {
        return res.status(200).json({
          status: "api_key_missing",
          message: "Clé FOOTBALL_DATA_API_KEY absente dans les Paramètres.",
          data: []
        });
      }

      const response = await fetch("https://api.football-data.org/v4/competitions/WC/teams", {
        headers: {
          "X-Auth-Token": apiKey,
          "Accept": "application/json"
        }
      });

      if (!response.ok) {
        return res.status(200).json({
          status: "api_error",
          message: `football-data.org API a retourné ${response.status}`,
          data: []
        });
      }

      const rawData = await response.json();
      return res.json({
        status: "success",
        data: rawData.teams || []
      });
    } catch (error: any) {
      console.error("Error fetching teams from football-data:", error);
      return res.status(500).json({
        status: "server_error",
        message: error.message
      });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
