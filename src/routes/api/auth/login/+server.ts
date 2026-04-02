import { json } from '@sveltejs/kit';
import { findUserByEmail, toPublicUser } from '$lib/server/db';
import { setSessionCookie, verifyPassword } from '$lib/server/auth';

export const POST = async ({ request, cookies }) => {
    const body = (await request.json()) as { email?: string; password?: string };
    const email = body.email?.trim().toLowerCase();
    const password = body.password?.trim();

    if (!email || !password) {
        return json({ error: 'Missing credentials' }, { status: 400 });
    }

    const user = await findUserByEmail(email);
    if (!user || !verifyPassword(password, user.passwordHash)) {
        return json({ error: 'Invalid email or password' }, { status: 401 });
    }

    setSessionCookie(cookies, user.id);
    return json({ user: toPublicUser(user) });
};
