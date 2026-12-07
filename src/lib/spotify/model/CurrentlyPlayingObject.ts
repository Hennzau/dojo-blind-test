

export type CurrentlyPlayingObject = {
    context?: unknown;
    timestamp?: number;
    progress_ms?: number;
    is_playing?: boolean;
    item?: unknown;
    currently_playing_type?: string;
    actions?: unknown;
};