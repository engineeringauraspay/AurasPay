import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';

export default createMiddleware(routing);

export const config = {
    // Match all pathnames except for:
    // - /pay/* (public payment pages — no locale needed)
    // - /api, /trpc, /_next, /_vercel
    // - paths containing a dot (static files)
    matcher: '/((?!pay|api|trpc|_next|_vercel|.*\\..*).*)'
};
