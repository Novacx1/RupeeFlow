import { createBrowserRouter, redirect } from "react-router";
import ImportPage from "../pages/ImportPage.jsx";
import JournalPage from "../pages/JournalPage.jsx";
import LandingPage from "../pages/LandingPage.jsx";
import ExplorePage from "../pages/ExplorePage.jsx";
import SettingsPage from "../pages/SettingsPage.jsx";
import ProfilePage from "../pages/ProfilePage.jsx";
import PrivacyPolicyPage from "../pages/PrivacyPolicyPage.jsx";
import TermsOfServicePage from "../pages/TermsOfServicePage.jsx";
import Login from "../auth/Login.jsx";
import Signup from "../auth/Signup.jsx";
import VerifyEmail from "../auth/VerifyEmail.jsx";
import ForgotPassword from "../auth/ForgotPassword.jsx";
import ResetPassword from "../auth/ResetPassword.jsx";
import { supabase } from "../lib/supabase.js";

const PROTECTED_PATHS = new Set([
  "/journal",
  "/explore",
  "/settings",
  "/profile",
  "/import",
]);
const GUEST_REDIRECT_PATHS = new Set(["/", "/login"]);

let cachedSession = null;
let sessionInitialized = false;
let initSessionPromise = null;
let authSubscription = null;

function getSafeNextDestination(next, fallback = "/journal") {
  if (!next || typeof next !== "string") return fallback;
  if (!next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\"))
    return fallback;
  try {
    const origin =
      typeof window !== "undefined"
        ? window.location.origin
        : "http://localhost";
    const parsed = new URL(next, origin);
    if (parsed.origin !== origin) return fallback;
    if (parsed.pathname === "/login" || parsed.pathname === "/")
      return fallback;
    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return fallback;
  }
}

function ensureAuthInitialized() {
  if (initSessionPromise) return initSessionPromise;
  let resolveInit;
  initSessionPromise = new Promise((resolve) => {
    resolveInit = resolve;
  });
  const completeInit = (session) => {
    cachedSession = session ?? null;
    if (!sessionInitialized) {
      sessionInitialized = true;
      resolveInit(cachedSession);
    }
  };
  if (!authSubscription) {
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "INITIAL_SESSION") {
        completeInit(session);
        return;
      }
      cachedSession = session ?? null;
      if (!sessionInitialized) {
        sessionInitialized = true;
        resolveInit(cachedSession);
      }
      const { pathname, search } = router.state.location;
      if (event === "SIGNED_OUT") {
        if (PROTECTED_PATHS.has(pathname)) {
          router.navigate("/login", { replace: true });
        }
        return;
      }
      if (
        event === "SIGNED_IN" &&
        cachedSession &&
        GUEST_REDIRECT_PATHS.has(pathname)
      ) {
        const next = new URLSearchParams(search).get("next");
        router.navigate(getSafeNextDestination(next), { replace: true });
      }
    });
    authSubscription = data.subscription;
  }

  supabase.auth.getSession().then(
    ({ data, error }) => completeInit(error ? null : data.session),
    () => completeInit(null),
  );
  return initSessionPromise;
}

async function getSession() {
  await ensureAuthInitialized();
  if (
    cachedSession?.expires_at &&
    cachedSession.expires_at * 1000 <= Date.now()
  ) {
    const { data, error } = await supabase.auth.getSession();
    cachedSession = error ? null : (data.session ?? null);
  }
  return cachedSession;
}

async function requireSession({ request }) {
  const session = await getSession();
  if (!session) {
    const url = new URL(request.url);
    const requestedPath = `${url.pathname}${url.search}`;
    const loginUrl =
      requestedPath && requestedPath !== "/"
        ? `/login?next=${encodeURIComponent(requestedPath)}`
        : "/login";
    throw redirect(loginUrl);
  }
  return null;
}

async function redirectSignedInUser({ request }) {
  const session = await getSession();
  if (!session) return null;

  const url = new URL(request.url);
  const next = url.searchParams.get("next");
  throw redirect(getSafeNextDestination(next));
}

const router = createBrowserRouter([
  { path: "/", loader: redirectSignedInUser, element: <LandingPage /> },
  { path: "/login", loader: redirectSignedInUser, element: <Login /> },
  { path: "/signup", element: <Signup /> },
  { path: "/privacy", element: <PrivacyPolicyPage /> },
  { path: "/terms", element: <TermsOfServicePage /> },
  { path: "/verify-email", element: <VerifyEmail /> },
  { path: "/forgot-password", element: <ForgotPassword /> },
  { path: "/reset-password", element: <ResetPassword /> },
  { path: "/journal", loader: requireSession, element: <JournalPage /> },
  { path: "/explore", loader: requireSession, element: <ExplorePage /> },
  { path: "/settings", loader: requireSession, element: <SettingsPage /> },
  { path: "/profile", loader: requireSession, element: <ProfilePage /> },
  { path: "/import", loader: requireSession, element: <ImportPage /> },
  {
    path: "*",
    loader: async () => {
      throw redirect("/login");
    },
  },
]);

ensureAuthInitialized();

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    authSubscription?.unsubscribe();
    authSubscription = null;
  });
}

export default router;
