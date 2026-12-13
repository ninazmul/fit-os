import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";

const isProtectedRoute = createRouteMatcher([
  // Protect everything except the public landing page, auth pages, SEO files, about page, ads.txt, and uploadthing.
  // `.+` (not `.*`) keeps the bare `/` route unprotected so its layout can redirect guests to /welcome.
  "/((?!welcome|sign-in|sign-up|about|ads.txt|robots.txt|sitemap.xml|manifest.webmanifest|api/uploadthing|api/barcode).+)",
]);

export default clerkMiddleware(async (auth, req) => {
  if (isProtectedRoute(req)) {
    await auth.protect();
  }
});

export const config = {
  matcher: [
    "/",
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|avif|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest|mp4|webm|mov|m4v|mp3|ogg|wav|m4a)).*)",
    "/(api|trpc)(.*)",
  ],
};
