# Moodio

Moodio is an AI-based playlist recommendation web app. Users describe their situation or mood, then Moodio creates a playlist concept and shows Spotify-style track and playlist recommendations.

## Stack

- React
- TypeScript
- Vite
- React Router
- Centralized CSS in `src/style.css`

## Project Requirements Covered

- 5 pages: Home, Playlist Maker, Result, Saved, Track Detail
- More than 5 components
- React Router URL routing
- Hooks: `useState`, `useEffect`, `useMemo`, `useContext`, `useNavigate`, `useParams`
- Global state through React Context
- `localStorage` for saved tracks
- TypeScript component and API data typing
- Railway deployment config

## API Environment

The app requires working Gemini and Spotify credentials. If either API fails, Moodio shows an error instead of fake recommendation data.

Create `.env.local` for local testing. Vite does not load `.env.example` as a real environment file.

```env
VITE_GEMINI_API_KEY=your_gemini_key
VITE_GEMINI_MODEL=gemini-flash-latest
VITE_SPOTIFY_ACCESS_TOKEN=temporary_spotify_access_token
```

For a production Spotify integration, use a Railway backend/proxy so the Spotify Client Secret is not exposed in the browser.

## Commands

```bash
npm install
npm run dev
npm run build
```
