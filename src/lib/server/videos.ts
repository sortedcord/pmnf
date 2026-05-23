import { randomUUID } from 'node:crypto';
import { getMetadataTypeById } from '$lib/metadata/registry';
import { insertVideo, readDb, toPublicUser } from '$lib/server/db';
import type { BaseVideoEntity, FeedVideo, JsonObject, MediaTrack, UserEntity } from '$lib/types';

const mapFeedVideo = (video: BaseVideoEntity, users: UserEntity[]): FeedVideo => {
    const uploader = users.find((user) => user.id === video.uploaderId);
    if (!uploader) {
        throw new Error('UPLOADER_NOT_FOUND');
    }

    return {
        id: video.id,
        title: video.title,
        description: video.description,
        metadataType: video.metadataType,
        metadata: video.metadata,
        createdAt: video.createdAt,
        uploader: toPublicUser(uploader),
        videoTracks: video.videoTracks,
        audioTracks: video.audioTracks,
        thumbnailUrl: video.thumbnailUrl,
        durationSeconds: video.durationSeconds
    };
};

export const listFeedVideos = async (): Promise<FeedVideo[]> => {
    const db = await readDb();
    return db.videos.map((video) => mapFeedVideo(video, db.users));
};

export const getFeedVideoById = async (id: string): Promise<FeedVideo | undefined> => {
    const db = await readDb();
    const video = db.videos.find((item) => item.id === id);
    if (!video) return undefined;
    return mapFeedVideo(video, db.users);
};

export const buildTrack = (input: {
    kind: 'video' | 'audio';
    url: string;
    label: string;
    language?: string;
    codec?: string;
    container?: string;
    isDefault?: boolean;
}): MediaTrack => ({
    id: randomUUID(),
    kind: input.kind,
    url: input.url,
    label: input.label,
    language: input.language,
    codec: input.codec,
    container: input.container,
    isDefault: input.isDefault
});

export const createVideo = async (input: {
    title: string;
    description: string;
    uploaderId: string;
    metadataType: string;
    metadata: JsonObject;
    videoTracks: MediaTrack[];
    audioTracks: MediaTrack[];
    thumbnailUrl?: string;
    durationSeconds?: number;
}): Promise<BaseVideoEntity> => {
    const normalizedType = getMetadataTypeById(input.metadataType).type;
    const now = new Date().toISOString();
    const entity: BaseVideoEntity = {
        id: randomUUID(),
        title: input.title,
        description: input.description,
        uploaderId: input.uploaderId,
        metadataType: normalizedType,
        metadata: input.metadata,
        videoTracks: input.videoTracks,
        audioTracks: input.audioTracks,
        thumbnailUrl: input.thumbnailUrl,
        durationSeconds: input.durationSeconds,
        createdAt: now,
        updatedAt: now
    };
    return insertVideo(entity);
};
