import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = fileURLToPath(new URL(".", import.meta.url));

async function loadLocalEnv() {
  try {
    const envText = await readFile(resolve(__dirname, ".env.local"), "utf8");

    for (const line of envText.split(/\r?\n/)) {
      const trimmedLine = line.trim();

      if (!trimmedLine || trimmedLine.startsWith("#")) {
        continue;
      }

      const separatorIndex = trimmedLine.indexOf("=");

      if (separatorIndex < 0) {
        continue;
      }

      const key = trimmedLine.slice(0, separatorIndex).trim();
      const value = trimmedLine
        .slice(separatorIndex + 1)
        .trim()
        .replace(/^["']|["']$/g, "");

      if (key && process.env[key] === undefined) {
        process.env[key] = value;
      }
    }
  } catch {
    // Railway injects variables through process.env; local .env.local is optional.
  }
}

await loadLocalEnv();

const distDir = resolve(__dirname, "dist");
const port = Number(process.env.PORT ?? 4173);
const spotifyClientId = process.env.SPOTIFY_CLIENT_ID;
const spotifyClientSecret = process.env.SPOTIFY_CLIENT_SECRET;

let spotifyTokenCache = null;

const mimeTypes = {
  ".css": "text/css",
  ".html": "text/html",
  ".ico": "image/x-icon",
  ".js": "text/javascript",
  ".json": "application/json",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
};

function sendJson(response, statusCode, body) {
  response.writeHead(statusCode, { "Content-Type": "application/json" });
  response.end(JSON.stringify(body));
}

function sendText(response, statusCode, text) {
  response.writeHead(statusCode, { "Content-Type": "text/plain; charset=utf-8" });
  response.end(text);
}

async function requestSpotifyToken() {
  if (!spotifyClientId || !spotifyClientSecret) {
    throw new Error("SPOTIFY_CLIENT_ID 또는 SPOTIFY_CLIENT_SECRET이 설정되지 않았습니다.");
  }

  if (spotifyTokenCache && Date.now() < spotifyTokenCache.expiresAt) {
    return spotifyTokenCache;
  }

  const credentials = Buffer.from(`${spotifyClientId}:${spotifyClientSecret}`).toString("base64");
  const response = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      Authorization: `Basic ${credentials}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({ grant_type: "client_credentials" }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Spotify 토큰 발급 실패: ${response.status} ${errorText}`);
  }

  const data = await response.json();

  spotifyTokenCache = {
    accessToken: data.access_token,
    expiresIn: data.expires_in,
    expiresAt: Date.now() + Math.max(data.expires_in - 60, 60) * 1000,
  };

  return spotifyTokenCache;
}

async function serveStaticFile(request, response) {
  const url = new URL(request.url ?? "/", `http://${request.headers.host}`);
  const decodedPath = decodeURIComponent(url.pathname);
  const requestedPath = decodedPath === "/" ? "/index.html" : decodedPath;
  const filePath = normalize(join(distDir, requestedPath));
  const safeFilePath = filePath.startsWith(distDir) ? filePath : join(distDir, "index.html");

  try {
    const file = await readFile(safeFilePath);
    const ext = extname(safeFilePath);
    response.writeHead(200, { "Content-Type": mimeTypes[ext] ?? "application/octet-stream" });
    response.end(file);
  } catch {
    const indexFile = await readFile(join(distDir, "index.html"));
    response.writeHead(200, { "Content-Type": "text/html" });
    response.end(indexFile);
  }
}

const server = createServer(async (request, response) => {
  try {
    if (request.url?.startsWith("/api/spotify-token")) {
      if (request.method !== "GET") {
        sendText(response, 405, "Method Not Allowed");
        return;
      }

      const token = await requestSpotifyToken();
      sendJson(response, 200, {
        accessToken: token.accessToken,
        expiresIn: Math.max(Math.floor((token.expiresAt - Date.now()) / 1000), 0),
      });
      return;
    }

    await serveStaticFile(request, response);
  } catch (error) {
    sendJson(response, 500, {
      message: error instanceof Error ? error.message : "알 수 없는 서버 오류가 발생했습니다.",
    });
  }
});

server.listen(port, "0.0.0.0", () => {
  console.log(`Moodio server listening on ${port}`);
});
