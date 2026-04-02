import type { JsonObject, JsonValue, MetadataTypeConfig } from '$lib/types';

const metadataRegistry: Record<string, MetadataTypeConfig> = {
    generic: {
        type: 'generic',
        displayName: 'Generic Video',
        hero: {
            titlePath: 'headline',
            subtitlePath: 'subheadline'
        },
        sections: [
            {
                id: 'details',
                title: 'Details',
                fields: [
                    { path: 'headline', label: 'Headline', prominent: true },
                    { path: 'category', label: 'Category' },
                    { path: 'tags', label: 'Tags', format: 'list' }
                ]
            }
        ],
        defaultMetadataTemplate: {
            headline: 'Flexible content piece',
            category: 'video',
            tags: ['featured']
        }
    },
    music: {
        type: 'music',
        displayName: 'Music',
        hero: {
            titlePath: 'trackTitle',
            subtitlePath: 'artist',
            artworkPath: 'albumArt'
        },
        sections: [
            {
                id: 'music-core',
                title: 'Now Playing',
                fields: [
                    { path: 'artist', label: 'Artist', prominent: true },
                    { path: 'album', label: 'Album' },
                    { path: 'genre', label: 'Genre' },
                    { path: 'bpm', label: 'BPM', format: 'number' }
                ]
            },
            {
                id: 'credits',
                title: 'Credits',
                fields: [
                    { path: 'composer', label: 'Composer' },
                    { path: 'producers', label: 'Producers', format: 'list' }
                ]
            }
        ],
        tags: ['music', 'audio-forward'],
        defaultMetadataTemplate: {
            trackTitle: 'Untitled Track',
            artist: 'Unknown Artist',
            album: 'Unknown Album',
            genre: 'experimental',
            albumArt: '',
            bpm: 120,
            composer: 'Unknown',
            producers: ['Producer Name']
        }
    },
    movie: {
        type: 'movie',
        displayName: 'Movie',
        hero: {
            titlePath: 'titleCard',
            subtitlePath: 'tagline',
            artworkPath: 'poster'
        },
        sections: [
            {
                id: 'movie-meta',
                title: 'Movie Info',
                fields: [
                    { path: 'runtimeMinutes', label: 'Runtime (min)', format: 'number' },
                    { path: 'releaseYear', label: 'Release Year', format: 'number' },
                    { path: 'rating', label: 'Rating' },
                    { path: 'cast', label: 'Cast', format: 'list' }
                ]
            },
            {
                id: 'production',
                title: 'Production',
                fields: [
                    { path: 'director', label: 'Director', prominent: true },
                    { path: 'studio', label: 'Studio' }
                ]
            }
        ],
        tags: ['cinematic', 'feature'],
        defaultMetadataTemplate: {
            titleCard: 'Untitled Movie',
            tagline: 'A film description',
            poster: '',
            runtimeMinutes: 95,
            releaseYear: 2026,
            rating: 'PG-13',
            cast: ['Actor A', 'Actor B'],
            director: 'Director Name',
            studio: 'Studio Name'
        }
    },
    show: {
        type: 'show',
        displayName: 'Show Episode',
        hero: {
            titlePath: 'episodeTitle',
            subtitlePath: 'seriesName',
            artworkPath: 'banner'
        },
        sections: [
            {
                id: 'series',
                title: 'Series Context',
                fields: [
                    { path: 'seriesName', label: 'Series', prominent: true },
                    { path: 'season', label: 'Season', format: 'number' },
                    { path: 'episode', label: 'Episode', format: 'number' },
                    { path: 'airDate', label: 'Air Date', format: 'date' }
                ]
            }
        ],
        tags: ['episodic'],
        defaultMetadataTemplate: {
            episodeTitle: 'Pilot',
            seriesName: 'Series Name',
            season: 1,
            episode: 1,
            airDate: '2026-01-01',
            banner: ''
        }
    }
};

export const getMetadataTypes = (): MetadataTypeConfig[] => Object.values(metadataRegistry);

export const getMetadataTypeById = (type: string): MetadataTypeConfig => {
    return metadataRegistry[type] ?? metadataRegistry.generic;
};

export const getValueByPath = (obj: JsonObject, path: string): JsonValue | undefined => {
    const segments = path.split('.').filter(Boolean);
    let current: JsonValue = obj;

    for (const segment of segments) {
        if (!current || typeof current !== 'object' || Array.isArray(current)) {
            return undefined;
        }
        current = (current as JsonObject)[segment];
    }

    return current;
};

export const formatMetadataValue = (value: JsonValue | undefined): string => {
    if (value === undefined || value === null) return '—';
    if (Array.isArray(value)) return value.map((item) => String(item)).join(', ');
    if (typeof value === 'object') return JSON.stringify(value);
    return String(value);
};
