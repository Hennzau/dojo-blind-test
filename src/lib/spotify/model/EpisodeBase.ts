

export type EpisodeBase = {
    audio_preview_url: string;
    description: string;
    html_description: string;
    duration_ms: number;
    explicit: boolean;
    external_urls: unknown;
    href: string;
    id: string;
    images: unknown;
    is_externally_hosted: boolean;
    is_playable: boolean;
    language?: string;
    languages: unknown;
    name: string;
    release_date: string;
    release_date_precision: string;
    resume_point: unknown;
    type: string;
    uri: string;
    restrictions?: unknown;
};