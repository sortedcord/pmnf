import { mkdir, writeFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { randomUUID } from 'node:crypto';
import type { TrackKind } from '$lib/types';

const STATIC_UPLOAD_ROOT = join(process.cwd(), 'static', 'uploads');

export const saveUploadFile = async (file: File, kind: TrackKind): Promise<{ url: string; filename: string }> => {
    const extension = extname(file.name) || (kind === 'video' ? '.mp4' : '.aac');
    const filename = `${randomUUID()}${extension}`;
    const targetDir = join(STATIC_UPLOAD_ROOT, kind);
    await mkdir(targetDir, { recursive: true });
    const targetPath = join(targetDir, filename);
    const bytes = Buffer.from(await file.arrayBuffer());
    await writeFile(targetPath, bytes);
    return {
        url: `/uploads/${kind}/${filename}`,
        filename
    };
};

export const saveThumbnailFile = async (file: File): Promise<{ url: string; filename: string }> => {
    const extension = extname(file.name) || '.jpg';
    const filename = `${randomUUID()}${extension}`;
    const targetDir = join(STATIC_UPLOAD_ROOT, 'thumbnails');
    await mkdir(targetDir, { recursive: true });
    const targetPath = join(targetDir, filename);
    const bytes = Buffer.from(await file.arrayBuffer());
    await writeFile(targetPath, bytes);
    return {
        url: `/uploads/thumbnails/${filename}`,
        filename
    };
};
