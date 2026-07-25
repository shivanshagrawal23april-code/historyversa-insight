import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";
import { Toaster } from "sonner";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { AuthProvider } from "../lib/auth";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-obsidian-2 px-4">
      <div className="max-w-md text-center">
        <p className="eyebrow">Not found</p>
        <h1 className="mt-3 serif-display text-6xl text-ivory">404</h1>
        <p className="mt-4 text-ivory-soft">The archive has no record of that page.</p>
        <Link to="/" className="mt-6 inline-block border-b border-gold pb-0.5 text-gold hover:text-ivory">
          Return to the entrance hall
        </Link>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-obsidian-2 px-4">
      <div className="max-w-md text-center">
        <p className="eyebrow">An error occurred</p>
        <h1 className="mt-3 serif-display text-3xl text-ivory">This page did not load</h1>
        <p className="mt-3 text-ivory-soft/80 text-sm">{error.message}</p>
        <div className="mt-6 flex justify-center gap-3">
          <button onClick={() => { router.invalidate(); reset(); }} className="rounded-sm bg-gold px-4 py-2 text-sm text-obsidian hover:bg-ivory">
            Try again
          </button>
          <a href="/" className="rounded-sm border border-slate-panel/60 px-4 py-2 text-sm text-ivory hover:bg-graphite">Go home</a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "HistoryVerse AI — Historical Intelligence & Alternate-History Simulation" },
      { name: "description", content: "Explore, analyze, and simulate history with an AI trained to reason from evidence. Run alternate-history scenarios, converse with historical figures, and trace cause and effect across centuries." },
      { property: "og:title", content: "HistoryVerse AI — Historical Intelligence Platform" },
      { property: "og:description", content: "The alternate-history laboratory for researchers, educators, and serious enthusiasts. Evidence-grounded simulation with sources and confidence bands." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/favicon.ico", type: "image/x-icon" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head><HeadContent /></head>
      <body>{children}<Scripts /></body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Outlet />
        <Toaster position="top-center" toastOptions={{ style: { background: "#14181F", color: "#F4EEE1", border: "1px solid #D4B26A" } }} />
      </AuthProvider>
    </QueryClientProvider>
  );
}
