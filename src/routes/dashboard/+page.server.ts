import { listFeedVideos } from '$lib/server/videos';

export const load = async ({ locals }) => {
    if (!locals.user) {
        return {
            user: null,
            videos: []
        };
    }

    const allVideos = await listFeedVideos();
    return {
        user: locals.user,
        videos: allVideos.filter((video) => video.uploader.id === locals.user?.id)
    };
};
