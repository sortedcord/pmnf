import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { randomUUID } from 'node:crypto';
import type { BaseVideoEntity, DbShape, PublicUser, UserEntity } from '$lib/types';

const DB_PATH = join(process.cwd(), 'data', 'db.json');

const INITIAL_DB: DbShape = {
    users: [],
    videos: []
};

let writeQueue: Promise<void> = Promise.resolve();

const ensureDbFile = async () => {
    await mkdir(dirname(DB_PATH), { recursive: true });
    try {
        await readFile(DB_PATH, 'utf8');
    } catch {
        await writeFile(DB_PATH, JSON.stringify(INITIAL_DB, null, 2), 'utf8');
    }
};

export const readDb = async (): Promise<DbShape> => {
    await ensureDbFile();
    const content = await readFile(DB_PATH, 'utf8');
    const parsed = JSON.parse(content) as Partial<DbShape>;
    return {
        users: parsed.users ?? [],
        videos: parsed.videos ?? []
    };
};

const writeDb = async (db: DbShape) => {
    await ensureDbFile();
    await writeFile(DB_PATH, JSON.stringify(db, null, 2), 'utf8');
};

export const updateDb = async <T>(updater: (db: DbShape) => T | Promise<T>): Promise<T> => {
    let result!: T;
    const run = async () => {
        const db = await readDb();
        result = await updater(db);
        await writeDb(db);
    };

    writeQueue = writeQueue.then(run, run);
    await writeQueue;
    return result;
};

export const toPublicUser = (user: UserEntity): PublicUser => ({
    id: user.id,
    email: user.email,
    name: user.name,
    createdAt: user.createdAt
});

export const createUser = async (input: {
    email: string;
    name: string;
    passwordHash: string;
}): Promise<PublicUser> => {
    return updateDb((db) => {
        if (db.users.some((user) => user.email.toLowerCase() === input.email.toLowerCase())) {
            throw new Error('EMAIL_EXISTS');
        }

        const user: UserEntity = {
            id: randomUUID(),
            email: input.email,
            name: input.name,
            passwordHash: input.passwordHash,
            createdAt: new Date().toISOString()
        };

        db.users.push(user);
        return toPublicUser(user);
    });
};

export const findUserByEmail = async (email: string): Promise<UserEntity | undefined> => {
    const db = await readDb();
    return db.users.find((user) => user.email.toLowerCase() === email.toLowerCase());
};

export const findUserById = async (id: string): Promise<UserEntity | undefined> => {
    const db = await readDb();
    return db.users.find((user) => user.id === id);
};

export const insertVideo = async (video: BaseVideoEntity): Promise<BaseVideoEntity> => {
    return updateDb((db) => {
        db.videos.unshift(video);
        return video;
    });
};
