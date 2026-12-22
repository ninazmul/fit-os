import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

// Only the signed-in app surface requires authentication. Everything else —
// marketing pages, legal pages and machine-readable files — stays public, so an
// unknown URL falls through to a real 404 instead of a sign-in redirect.
//
// Markdown content negotiation for agents is handled declaratively in
// next.config.mjs (`rewrites().beforeFiles`), so this middleware stays auth-only.
const isProtectedRoute = createRouteMatcher([
  "/diet(.*)",
  "/workout(.*)",
  "/profile(.*)",
  "/settings(.*)",
]);

export default clerkMiddleware(async (auth, req) => {
  if (isProtectedRoute(req)) {
    await auth.protect();
  }

  // Signed-out visitors hitting the root are served the prerendered landing
  // page via an internal rewrite instead of a 307 to /welcome. This removes a
  // redirect round-trip plus a dynamic server render from the critical path
  // (Largest Contentful Paint / document latency). Signed-in users still get the
  // dashboard at "/".
  //
  // We key off the Clerk session cookie rather than calling auth() so the
  // middleware never triggers a Clerk handshake. If the cookie is stale, the
  // request falls through to the (root) layout, which redirects to /welcome —
  // i.e. the previous behaviour is the safe fallback.
  if (req.nextUrl.pathname === "/") {
    const hasSession = req.cookies
      .getAll()
      .some((cookie) => cookie.name.startsWith("__session"));
    if (!hasSession) {
      return NextResponse.rewrite(new URL("/welcome", req.url));
    }
  }
});

export const config = {
  matcher: [
    "/",
    "/((?!_next|welcome|about|md|api/youtube-playlist|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|avif|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest|mp4|webm|mov|m4v|mp3|ogg|wav|m4a|txt|json|xml)).*)",
  ],
};
