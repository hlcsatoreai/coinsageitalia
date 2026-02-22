import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  // In-memory cache
  const cache: Record<string, { data: any; timestamp: number }> = {};
  const CACHE_TTL = 60000; // 1 minute cache

  // Helper for retrying fetch with exponential backoff
  const fetchWithRetry = async (url: string, options: any, retries = 3, backoff = 2000): Promise<Response> => {
    try {
      const response = await fetch(url, options);
      if (response.status === 429 && retries > 0) {
        console.warn(`Rate limit hit for ${url}, retrying in ${backoff}ms... (${retries} left)`);
        await new Promise(resolve => setTimeout(resolve, backoff));
        return fetchWithRetry(url, options, retries - 1, backoff * 2);
      }
      return response;
    } catch (error) {
      if (retries > 0) {
        await new Promise(resolve => setTimeout(resolve, backoff));
        return fetchWithRetry(url, options, retries - 1, backoff * 2);
      }
      throw error;
    }
  };

  // Proxy for CoinGecko to support EUR and more coins
  app.get("/api/proxy/coins", async (req, res) => {
    const { per_page = 10, vs_currency = 'eur' } = req.query;
    const url = `https://api.coingecko.com/api/v3/coins/markets?vs_currency=${vs_currency}&order=market_cap_desc&per_page=${per_page}&page=1&sparkline=false`;
    
    // Check cache
    if (cache[url] && Date.now() - cache[url].timestamp < CACHE_TTL) {
      return res.json(cache[url].data);
    }

    try {
      const response = await fetchWithRetry(url, {
        headers: {
          'Accept': 'application/json',
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        }
      });
      
      if (!response.ok) {
        const status = response.status;
        const text = await response.text();
        console.error(`CoinGecko API Error: ${status} - ${text}`);
        
        // If we have cached data, return it even if expired as fallback
        if (cache[url]) {
          console.warn("Returning expired cache as fallback due to API error");
          return res.json(cache[url].data);
        }
        
        return res.status(status).send(text);
      }
      
      const data = await response.json();
      cache[url] = { data, timestamp: Date.now() };
      res.json(data);
    } catch (error: any) {
      console.error("Proxy error (coins):", error.message);
      if (cache[url]) return res.json(cache[url].data);
      res.status(500).json({ error: "Internal Server Error", details: error.message });
    }
  });

  app.get("/api/proxy/global", async (req, res) => {
    const url = "https://api.coingecko.com/api/v3/global";
    
    if (cache[url] && Date.now() - cache[url].timestamp < CACHE_TTL) {
      return res.json(cache[url].data);
    }

    try {
      const response = await fetchWithRetry(url, {
        headers: {
          'Accept': 'application/json',
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        }
      });
      
      if (!response.ok) {
        if (cache[url]) return res.json(cache[url].data);
        return res.status(response.status).json({ error: "Global API error" });
      }

      const data = await response.json();
      cache[url] = { data, timestamp: Date.now() };
      res.json(data);
    } catch (error: any) {
      console.error("Proxy error (global):", error.message);
      if (cache[url]) return res.json(cache[url].data);
      res.status(500).json({ error: "Failed to fetch global data" });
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
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
