import { json } from '@sveltejs/kit';
import { getMetadataTypes } from '$lib/metadata/registry';

export const GET = async () => {
    return json({ types: getMetadataTypes() });
};
