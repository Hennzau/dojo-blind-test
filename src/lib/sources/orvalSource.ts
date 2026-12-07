import {
  createSpotifyApiSource,
} from './spotifyApiCommon';
import type { TrackSource } from './types';
import { getUsersSavedTracks } from '../spotify/api/tracks/tracks';

// Stratégie 2 : même API officielle, mais via le client typé généré par orval
// depuis openapi.json (`npx orval`, voir orval.config.ts). Nécessite aussi un token.
export const orvalSource = (token: string): TrackSource =>
  createSpotifyApiSource('API Spotify (client orval)', async () => {
    checkToken(token);
    const page = await getUsersSavedTracks(
      undefined,
      { headers: { Authorization: `Bearer ${token}` } },
    );
    if (typeof page === 'number') {
      checkStatus(page);
    }
    return toTracks(page.items);
  });