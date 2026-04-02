import { json } from '@sveltejs/kit';
import { getFeedVideoById } from '$lib/server/videos';

export const GET = async ({ params }) => {
    const video = await getFeedVideoById(params.id);
    if (!video) {
        return json({ error: 'Not found' }, { status: 404 });
    }
    return json({ video });
};
