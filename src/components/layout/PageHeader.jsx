import { Link, NavLink, useNavigate } from "react-router";
import { useEffect, useRef, useState } from "react";
import { supabase } from "../../lib/supabase";

// PageHeader is mounted separately by each route. Keep the resolved name in
// this module so route changes don't briefly replace it with the fallback.
let cachedProfile = { userId: null, name: "" };

export default function PageHeader({ dark = false }) {
  const navigate = useNavigate();
  const profileMenuRef = useRef(null);
  const [profileName, setProfileName] = useState(() => cachedProfile.name || "Your account");
  const [menuOpen, setMenuOpen] = useState(false);
  const [signOutError, setSignOutError] = useState("");

  useEffect(() => {
    let isMounted = true;
    async function loadProfile() {
      const { data, error } = await supabase.auth.getUser();
      if (error || !data.user) {
        if (error) console.error("Could not load signed-in user:", error);
        return;
      }
      const user = data.user;
      if (cachedProfile.userId === user.id && cachedProfile.name && isMounted) {
        setProfileName(cachedProfile.name);
      }

      const authName = user.user_metadata?.username
        || user.user_metadata?.name
        || user.user_metadata?.full_name
        || user.email?.split("@")[0];
      const { data: profile, error: profileError } = await supabase
        .from('user')
        .select('user_name')
        .eq('user_email', user.email)
        .maybeSingle();
      if (profileError) console.error('Could not load profile username:', profileError);
      const resolvedName = user.user_metadata?.username?.trim()
        || profile?.user_name?.trim()
        || authName
        || 'Your account';
      cachedProfile = { userId: user.id, name: resolvedName };
      if (isMounted) setProfileName(resolvedName);
    }
    loadProfile();
    return () => { isMounted = false; };
  }, []);
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event !== 'USER_UPDATED' || !session?.user) return;
      const updatedName = session.user.user_metadata?.username?.trim();
      if (!updatedName) return;
      cachedProfile = { userId: session.user.id, name: updatedName };
      setProfileName(updatedName);
    });
    return () => subscription.unsubscribe();
  }, []);
  useEffect(() => {
    if (!menuOpen) return undefined;
    function closeOnOutsideClick(event) {
      if (!profileMenuRef.current?.contains(event.target)) setMenuOpen(false);
    }
    function closeOnEscape(event) {
      if (event.key === "Escape") setMenuOpen(false);
    }
    document.addEventListener("pointerdown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [menuOpen]);
  async function handleSignOut() {
    setSignOutError("");
    const { error } = await supabase.auth.signOut();
    if (error) {
      setSignOutError("Could not sign out. Please try again.");
      return;
    }
    setMenuOpen(false);
    navigate("/login", { replace: true });
  }

  const profileInitial = profileName.charAt(0).toUpperCase() || "A";

  return (
    <header
      className={`app-header sticky top-0 z-20 border-b backdrop-blur${dark ? " app-header-dark" : " border-line bg-paper/95"}`}
    >
      <div className="app-header-inner mx-auto flex h-18 max-w-7xl items-center justify-between px-6 lg:px-12">
        <Link
          className="wordmark text-xl font-semibold tracking-tight"
          to="/"
          aria-label="RupeeFlow home"
        >
          rupeeflow<span>.</span>
        </Link>
        <nav
          className="flex items-center gap-8 text-sm"
          aria-label="Main navigation"
        >
          <NavLink
            className={({ isActive }) =>
              `nav-link${isActive ? " nav-link-active" : ""}`
            }
            to="/journal"
          >
            Journal
          </NavLink>
          <NavLink
            className={({ isActive }) =>
              `nav-link${isActive ? " nav-link-active" : ""}`
            }
            to="/explore"
          >
            Explore
          </NavLink>
          <NavLink
            className={({ isActive }) =>
              `nav-link${isActive ? " nav-link-active" : ""}`
            }
            to="/import"
          >
            Import
          </NavLink>
        </nav>
        <div className="profile-menu-wrap" ref={profileMenuRef}>
          <button
            className="profile-link flex items-center gap-3 text-sm"
            type="button"
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            aria-label={`Open account menu for ${profileName}`}
            onClick={() => {
              setSignOutError("");
              setMenuOpen((open) => !open);
            }}
          >
            <span className="profile-avatar grid size-9 place-items-center rounded-full" aria-hidden="true">
              {profileInitial}
            </span>
            <span className="hidden sm:inline">{profileName}</span>
            <span className={`profile-chevron${menuOpen ? " is-open" : ""}`} aria-hidden="true">⌄</span>
          </button>
          {menuOpen && (
            <div className="profile-menu" role="menu" aria-label="Account">
              <div className="profile-menu-heading">
                <span className="profile-menu-initial" aria-hidden="true">{profileInitial}</span>
                <span className="profile-menu-name">{profileName}</span>
              </div>
              <Link className="profile-menu-item" role="menuitem" to="/profile" onClick={() => setMenuOpen(false)}>
                <span>Profile</span><span aria-hidden="true">↗</span>
              </Link>
              <Link className="profile-menu-item" role="menuitem" to="/settings" onClick={() => setMenuOpen(false)}>
                <span>Settings</span><span aria-hidden="true">↗</span>
              </Link>
              {signOutError && <p className="profile-menu-error" role="alert">{signOutError}</p>}
              <button className="profile-menu-item profile-menu-signout" role="menuitem" type="button" onClick={handleSignOut}>
                <span>Sign out</span><span aria-hidden="true">↗</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
