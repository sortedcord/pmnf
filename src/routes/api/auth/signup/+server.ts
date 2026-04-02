import { json } from '@sveltejs/kit';
import { createUser } from '$lib/server/db';
import { hashPassword, setSessionCookie } from '$lib/server/auth';

export const POST = async ({ request, cookies }) => {
    const body = (await request.json()) as { email?: string; password?: string; name?: string };
    const email = body.email?.trim().toLowerCase();
    const password = body.password?.trim();
    const name = body.name?.trim();

    if (!email || !password || !name) {
        return json({ error: 'Missing required fields' }, { status: 400 });
    }

    if (password.length < 8) {
        return json({ error: 'Password must be at least 8 characters' }, { status: 400 });
    }

    try {
        const user = await createUser({
            email,
            name,
            passwordHash: hashPassword(password)
        });
        setSessionCookie(cookies, user.id);
        return json({ user }, { status: 201 });
    } catch (error) {
        if (error instanceof Error && error.message === 'EMAIL_EXISTS') {
            return json({ error: 'Email already in use' }, { status: 409 });
        }
        return json({ error: 'Unable to create account' }, { status: 500 });
    }
};
