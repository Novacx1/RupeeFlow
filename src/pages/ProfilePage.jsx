import { Link } from "react-router";
import PageHeader from "../components/layout/PageHeader.jsx";
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase.js";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
function ProfileRow({ icon, title, detail, children, danger = false }) {
  return (
    <details
      className={`profile-account-row${danger ? " profile-account-row-danger" : ""}`}
    >
      <summary>
        <span className="profile-row-icon" aria-hidden="true">
          {icon}
        </span>
        <span className="profile-row-copy">
          <strong>{title}</strong>
          <small>{detail}</small>
        </span>
        <span className="profile-row-chevron" aria-hidden="true">
          ›
        </span>
      </summary>
      {children && <div className="profile-row-content">{children}</div>}
    </details>
  );
}

export default function ProfilePage() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [usernameStatus, setUsernameStatus] = useState("");
  const [isSavingUsername, setIsSavingUsername] = useState(false);
  const [showSignOutModal, setShowSignOutModal] = useState(false);
  const [isSigningOutOthers, setIsSigningOutOthers] = useState(false);
  const [signOutOthersError, setSignOutOthersError] = useState("");
  const [signOutOthersStatus, setSignOutOthersStatus] = useState("");
  const passwordSchema = z.object({
    password: z.string()
      .min(8, "Password must be at least 8 characters")
      .max(32, "Password cannot exceed 32 characters")
      .regex(/[A-Z]/, "Add at least one uppercase letter")
      .regex(/[a-z]/, "Add at least one lowercase letter")
      .regex(/[0-9]/, "Add at least one number")
      .regex(/[^A-Za-z0-9]/, "Add at least one special character")
  });
  const [status, setStatus] = useState("");
  useEffect(() => {
    let isMounted = true;

    async function loadUsername() {
      const { data: { user }, error } = await supabase.auth.getUser();
      if (!isMounted) return;
      if (error) {
        setUsernameStatus(error.message);
        return;
      }

      // Older signups stored the display name under `name`.
      setUsername(user?.user_metadata?.username ?? user?.user_metadata?.name ?? "");
      setEmail(user?.email ?? "");
    }

    loadUsername();
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!showSignOutModal) return undefined;
    const handleEscape = (event) => {
      if (event.key === "Escape" && !isSigningOutOthers) {
        setShowSignOutModal(false);
        setSignOutOthersError("");
      }
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [showSignOutModal, isSigningOutOthers]);

  const handleUsernameSubmit = async (event) => {
    event.preventDefault();
    const nextUsername = username.trim();
    if (!nextUsername) {
      setUsernameStatus("Enter a username before saving.");
      return;
    }

    setIsSavingUsername(true);
    setUsernameStatus("");
    try {
      const { data, error } = await supabase.auth.updateUser({
        data: { username: nextUsername },
      });
      if (error) {
        setUsernameStatus(error.message);
        return;
      }

      setUsername(data.user?.user_metadata?.username ?? nextUsername);
      setUsernameStatus("Username updated successfully.");
    } finally {
      setIsSavingUsername(false);
    }
  };
   const {
     register,
     handleSubmit,
     formState: { errors, isSubmitting }
   } = useForm({
     resolver: zodResolver(passwordSchema),
     mode: "onChange"
   });
   const onSubmit = async (as) => {
     setStatus("Updating password...");
     const { error } = await supabase.auth.updateUser({
       password: as.password
     });
     if (error) {
       setStatus(error.message);
       return;
     }
     setStatus("Password updated successfully!");
  };
  const handleaccountdelete = async () => {
    const {data,error} = await supabase.auth.getSession()
    if (error)
    {
      console.log("Error:", error.message);
      return;
    }
    const userId = data.session?.user.id;
    await supabase.auth.admin.deleteUser(userId)
  }
  const signoutfromalldevices = async () => {
    setIsSigningOutOthers(true);
    setSignOutOthersError("");
    setSignOutOthersStatus("");
    try {
      const { error } = await supabase.auth.signOut({ scope: "others" });
      if (error) {
        setSignOutOthersError(error.message);
        return;
      }
      setShowSignOutModal(false);
      setSignOutOthersStatus("Other devices have been signed out.");
    } catch (error) {
      setSignOutOthersError(error.message || "Could not sign out other devices. Try again.");
    } finally {
      setIsSigningOutOthers(false);
    }
  };
  return (
    <div className="app-page min-h-screen bg-paper text-ink antialiased">
      <PageHeader />
      <main className="profile-page profile-page-redesign">
        <header className="profile-page-heading">
          <p className="eyebrow">Your account</p>
          <h1>Profile</h1>
          <p>The person behind your money journal.</p>
        </header>

        <section className="profile-account-card" aria-label="Account identity">
          <div className="profile-account-identity">
            <span className="profile-account-avatar" aria-hidden="true">
              R
            </span>
            <div className="profile-account-name">
              <span className="settings-kicker">RupeeFlow member</span>
              <h2>{username ? `Welcome back ${username}` : "Welcome back"}</h2>
              <p>Account details and security</p>
            </div>
            <button
              className="profile-edit-button"
              type="button"
              aria-label="Edit profile"
            >
              ↗
            </button>
          </div>
          <div className="profile-account-stats">
            <div>
              <span>Entries</span>
              <strong>—</strong>
            </div>
            <div>
              <span>Months tracked</span>
              <strong>—</strong>
            </div>
            <div>
              <span>Statements</span>
              <strong>—</strong>
            </div>
          </div>
        </section>

        <div
          className="profile-account-list"
          aria-label="Profile and security options"
        >
          <ProfileRow
            icon="↗"
            title="All imports"
            detail="Manage your imported statements and accounts."
          >
            <p>View the statements you’ve imported and the accounts linked to them.</p>
            <Link to="/import">Go to Import →</Link>
          </ProfileRow>
          <ProfileRow
            icon="@"
            title="Username"
            detail="Choose how your name appears in RupeeFlow."
          >
            <form onSubmit={handleUsernameSubmit}>
              <label className="profile-detail-field">
                Username
                <input
                  name="username"
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  placeholder="Choose a username"
                  autoComplete="username"
                  maxLength={32}
                />
              </label>
              <button className="profile-action-button" type="submit" disabled={isSavingUsername}>
                {isSavingUsername ? "Saving…" : "Save username"}
              </button>
              {usernameStatus && <p role="status" aria-live="polite">{usernameStatus}</p>}
            </form>
          </ProfileRow>
          {/* <ProfileRow
            icon="✉"
            title="Email address"
            detail="Your sign-in email is kept private."
          >
            <label className="profile-detail-field">
              Email address
              <input
                name="email"
                type="email"
                value={email}
                readOnly
                autoComplete="email"
              />
            </label>
          </ProfileRow> */}
          <ProfileRow
            icon="•••"
            title="Password"
            detail="Change your password to keep your account secure."
          >
            <form onSubmit={handleSubmit(onSubmit)}>
                 <label className="profile-detail-field">
                   New password
                   <input
                     {...register("password")}
                     placeholder="Enter New Password"
                     type="password"
                   />
                 </label>
           
                 {errors.password && (
                   <p className="password-error">
                     {errors.password.message}
                   </p>
                 )}
                 <button
                   className="profile-action-button profile-password-submit"
                   type="submit"
                   disabled={isSubmitting}
                 >
                   {isSubmitting ? "Updating..." : "Update Password"}
                 </button>
           
                 {status && <p>{status}</p>}
               </form>
          </ProfileRow>
          <ProfileRow
            icon="◇"
            title="Recovery options"
            detail="Add a way to get back into your account if you lose access."
          >
            <p>
              Set up a recovery method to help protect access to your financial
              journal.
            </p>
            <button className="profile-action-button" type="button">
              Set up recovery
            </button>
          </ProfileRow>
          <ProfileRow
            icon="▣"
            title="Two-step sign-in"
            detail="Add an extra check when signing in on a new device."
          >
            <label className="profile-two-step">
              <span>Authenticator app</span>
              <input
                className="settings-toggle"
                type="checkbox"
                aria-label="Enable two-step sign-in"
              />
            </label>
          </ProfileRow>
          <ProfileRow
            icon="↗"
            title="Sign out other devices"
            detail="End sessions on other browsers and phones."
          >
            <p>
              You can sign out of other sessions while keeping this device
              signed in.
            </p>
            {signOutOthersStatus && <p role="status" aria-live="polite">{signOutOthersStatus}</p>}
            <button
              onClick={() => {
                setSignOutOthersError("");
                setSignOutOthersStatus("");
                setShowSignOutModal(true);
              }}
              className="profile-action-button"
              type="button"
            >
              Sign out other devices
            </button>
          </ProfileRow>
          {/* <ProfileRow
            icon="−"
            title="Disable account"
            detail="Pause access to your account. Your data will not be deleted."
            danger
          >
            <p>
              Your account will be unavailable until you contact support to
              restore access.
            </p>
            <button
              className="profile-action-button profile-action-danger"
              type="button"
            >
              Disable account
            </button>
          </ProfileRow>
          <ProfileRow
            icon="×"
            title="Delete account"
            detail="Permanently remove your profile, transactions, and imports."
            danger
          >
            <p>
              This action is permanent. Export your entries from{" "}
              <Link to="/settings">Settings</Link> before continuing.
            </p>
            <button
              className="profile-action-button profile-action-danger"
              type="button"
            >
              Delete account
            </button>
          </ProfileRow> */}
        </div>

        <footer className="profile-footer">
          <strong>rupeeflow.</strong>
          <span>Clarity for the everyday.</span>
          <Link to="/journal">Back to Journal →</Link>
        </footer>
      </main>
      {showSignOutModal && (
        <div
          className="profile-confirm-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !isSigningOutOthers) {
              setShowSignOutModal(false);
              setSignOutOthersError("");
            }
          }}
        >
          <section
            className="profile-confirm-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="sign-out-other-devices-title"
            aria-describedby="sign-out-other-devices-description"
          >
            <span className="settings-kicker">Account security</span>
            <h2 id="sign-out-other-devices-title">Are you sure?</h2>
            <p id="sign-out-other-devices-description">
              Sign out of RupeeFlow on all your other devices? This device will stay signed in.
            </p>
            {signOutOthersError && <p className="profile-confirm-error" role="alert">{signOutOthersError}</p>}
            <div className="profile-confirm-actions">
              <button
                className="profile-action-button"
                type="button"
                autoFocus
                disabled={isSigningOutOthers}
                onClick={() => {
                  setShowSignOutModal(false);
                  setSignOutOthersError("");
                }}
              >
                No, cancel
              </button>
              <button
                className="profile-action-button profile-confirm-primary"
                type="button"
                disabled={isSigningOutOthers}
                onClick={signoutfromalldevices}
              >
                {isSigningOutOthers ? "Signing out…" : "Yes, sign out"}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
