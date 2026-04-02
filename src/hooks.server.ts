import type { Handle } from '@sveltejs/kit';
import { getSessionCookieName, resolveUserFromToken } from '$lib/server/auth';

export const handle: Handle = async ({ event, resolve }) => {
    const token = event.cookies.get(getSessionCookieName());
    event.locals.user = await resolveUserFromToken(token);
    return resolve(event);
};
