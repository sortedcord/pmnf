import { listFeedVideos } from '$lib/server/videos';

export const load = async () => {
    return {
        videos: await listFeedVideos()
    };
};
