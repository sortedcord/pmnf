import { error } from '@sveltejs/kit';
import { getFeedVideoById } from '$lib/server/videos';

export const load = async ({ params }) => {
    const video = await getFeedVideoById(params.id);
    if (!video) {
        throw error(404, 'Video not found');
    }
    return { video };
};
