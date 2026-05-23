export type JsonPrimitive = string | number | boolean | null;
export type JsonValue = JsonPrimitive | JsonObject | JsonArray;
export type JsonObject = { [key: string]: JsonValue };
export type JsonArray = JsonValue[];

export type TrackKind = 'video' | 'audio';

export interface MediaTrack {
    id: string;
    kind: TrackKind;
    url: string;
    label: string;
    language?: string;
    codec?: string;
    container?: string;
    isDefault?: boolean;
}

export interface BaseVideoEntity {
    id: string;
    title: string;
    description: string;
    uploaderId: string;
    metadataType: string;
    metadata: JsonObject;
    videoTracks: MediaTrack[];
    audioTracks: MediaTrack[];
    thumbnailUrl?: string;
    durationSeconds?: number;
    createdAt: string;
    updatedAt: string;
}

export interface UserEntity {
    id: string;
    email: string;
    name: string;
    passwordHash: string;
    createdAt: string;
}

export interface PublicUser {
    id: string;
    email: string;
    name: string;
    createdAt: string;
}

export interface DbShape {
    users: UserEntity[];
    videos: BaseVideoEntity[];
}

export interface FeedVideo {
    id: string;
    title: string;
    description: string;
    metadataType: string;
    metadata: JsonObject;
    createdAt: string;
    uploader: PublicUser;
    videoTracks: MediaTrack[];
    audioTracks: MediaTrack[];
    thumbnailUrl?: string;
    durationSeconds?: number;
}

export interface MetadataFieldConfig {
    path: string;
    label: string;
    prominent?: boolean;
    format?: 'text' | 'number' | 'date' | 'duration' | 'list';
}

export interface MetadataSectionConfig {
    id: string;
    title: string;
    fields: MetadataFieldConfig[];
}

export interface MetadataTypeConfig {
    type: string;
    displayName: string;
    hero: {
        titlePath?: string;
        subtitlePath?: string;
        artworkPath?: string;
    };
    sections: MetadataSectionConfig[];
    tags?: string[];
    defaultMetadataTemplate: JsonObject;
}
