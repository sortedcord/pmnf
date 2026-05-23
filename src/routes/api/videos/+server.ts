import { json } from '@sveltejs/kit';
import { getMetadataTypeById } from '$lib/metadata/registry';
import { saveUploadFile, saveThumbnailFile } from '$lib/server/storage';
import { buildTrack, createVideo, listFeedVideos } from '$lib/server/videos';
import type { JsonObject, MediaTrack } from '$lib/types';

const parseJsonObject = (value: FormDataEntryValue | null): JsonObject => {
    if (typeof value !== 'string' || value.trim() === '') return {};
    const parsed = JSON.parse(value);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        throw new Error('Metadata must be a JSON object');
    }
    return parsed as JsonObject;
};

const normalizeTracks = async (
    files: File[],
    kind: 'video' | 'audio',
    labelPrefix: string
): Promise<MediaTrack[]> => {
    const tracks: MediaTrack[] = [];

    for (let index = 0; index < files.length; index += 1) {
        const file = files[index];
        if (!file || file.size === 0) continue;
        const result = await saveUploadFile(file, kind);
        tracks.push(
            buildTrack({
                kind,
                url: result.url,
                label: `${labelPrefix} ${index + 1}`,
                isDefault: index === 0
            })
        );
    }

    return tracks;
};

export const GET = async () => {
    const videos = await listFeedVideos();
    return json({ videos });
};

export const POST = async ({ request, locals }) => {
    if (!locals.user) {
        return json({ error: 'Unauthorized' }, { status: 401 });
    }

    const formData = await request.formData();
    const title = String(formData.get('title') ?? '').trim();
    const description = String(formData.get('description') ?? '').trim();
    const metadataTypeInput = String(formData.get('metadataType') ?? 'generic').trim();
    const metadataType = getMetadataTypeById(metadataTypeInput).type;

    if (!title) {
        return json({ error: 'Title is required' }, { status: 400 });
    }

    let metadata: JsonObject;
    try {
        metadata = parseJsonObject(formData.get('metadata'));
    } catch (error) {
        return json(
            { error: error instanceof Error ? error.message : 'Invalid metadata payload' },
            { status: 400 }
        );
    }

    const videoFiles = formData
        .getAll('videoTracks')
        .filter((value: FormDataEntryValue): value is File => value instanceof File);
    const audioFiles = formData
        .getAll('audioTracks')
        .filter((value: FormDataEntryValue): value is File => value instanceof File);

    if (videoFiles.length === 0) {
        return json({ error: 'At least one video track is required' }, { status: 400 });
    }

    const videoTracks = await normalizeTracks(videoFiles, 'video', 'Video Track');
    const audioTracks = await normalizeTracks(audioFiles, 'audio', 'Audio Track');

    // handle optional thumbnail upload
    const thumbEntry = formData.get('thumbnail');
    let thumbnailUrl: string | undefined = undefined;
    if (thumbEntry instanceof File && thumbEntry.size > 0) {
        const saved = await saveThumbnailFile(thumbEntry);
        thumbnailUrl = saved.url;
    }

    // optional duration (seconds)
    const rawDuration = formData.get('durationSeconds');
    let durationSeconds: number | undefined = undefined;
    if (typeof rawDuration === 'string' && rawDuration.trim() !== '') {
        const parsed = Number(rawDuration);
        if (!Number.isNaN(parsed) && Number.isFinite(parsed) && parsed >= 0) {
            durationSeconds = Math.floor(parsed);
        }
    }

    const entity = await createVideo({
        title,
        description,
        uploaderId: locals.user.id,
        metadataType,
        metadata,
        videoTracks,
        audioTracks,
        thumbnailUrl,
        durationSeconds
    });

    return json({ id: entity.id }, { status: 201 });
};
