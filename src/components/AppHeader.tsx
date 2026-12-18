import { useRef, useState } from "react";
import { Link } from "react-router";
import { getAuthErrorMessage } from "../features/auth/authErrors";
import { useAuth } from "../features/auth/useAuth";
import Brand from "./Brand";
import ThemeToggle from "./ThemeToggle";
import Button from "./ui/Button";
import { buttonStyles } from "./ui/buttonStyles";
import Icon from "./ui/Icon";
import { useToast } from "./ui/useToast";

function getInitial(name: string): string {
  return name.trim().charAt(0).toUpperCase() || "H";
}

function AppHeader() {
  const { user, loading, signOut } = useAuth();
  const [isSigningOut, setIsSigningOut] = useState(false);
  const signOutDialog = useRef<HTMLDialogElement>(null);
  const notify = useToast();

  const submitSignOut = async (): Promise<void> => {
    signOutDialog.current?.close();
    setIsSigningOut(true);

    try {
      await signOut();
      notify({ tone: "success", message: "You’re signed out." });
    } catch (error: unknown) {
      notify({ tone: "error", message: `Sign-out failed. ${getAuthErrorMessage(error)}` });
    } finally {
      setIsSigningOut(false);
    }
  };

  const identity = user?.displayName ?? user?.email ?? "Account";

  return (
    <header className="site-header">
      <nav
        aria-label="Primary navigation"
        className="page-width header-inner"
      >
        <Link
          aria-label="HiSumz home"
          className="brand-link"
          to="/"
        >
          <Brand />
        </Link>

        <div className="header-actions">
          {!loading && !user ? <a className="header-how" href="#how-it-works">How it works</a> : null}
          <ThemeToggle />
          {loading ? (
            <div
              aria-label="Checking session"
              className="skeleton session-skeleton"
              role="status"
            />
          ) : null}

          {!loading && !user ? (
            <>
              <Link
                className={buttonStyles({ variant: "ghost" })}
                to="/sign-in"
              >
                Sign in
              </Link>
              <Link
                className={buttonStyles({ variant: "primary" })}
                to="/sign-up"
              >
                <span className="sm:hidden">Sign up</span>
                <span className="hidden sm:inline">Create account</span>
              </Link>
            </>
          ) : null}

          {!loading && user ? (
            <div className="account-controls">
              <div className="account-identity">
                <p className="account-name">
                  {identity}
                </p>
                {user.displayName && user.email ? (
                  <p className="account-email">
                    {user.email}
                  </p>
                ) : null}
              </div>
              <span
                aria-hidden="true"
                className="account-avatar"
              >
                {getInitial(identity)}
              </span>
              <Button
                aria-haspopup="dialog"
                aria-label="Sign out of HiSumz"
                isLoading={isSigningOut}
                loadingLabel="Signing out"
                onClick={() => { signOutDialog.current?.showModal(); }}
                size="sm"
                variant="secondary"
              >
                Sign out
              </Button>
            </div>
          ) : null}
        </div>
      </nav>
      {!loading && user ? (
        <dialog
          aria-labelledby="sign-out-title"
          aria-describedby="sign-out-warning"
          className="sign-out-dialog"
          ref={signOutDialog}
        >
          <h2 id="sign-out-title"><Icon name="warning" /> Sign out of HiSumz?</h2>
          <p id="sign-out-warning">
            Signing out clears your source text and summary. Copy anything you want to keep first.
          </p>
          <div className="sign-out-actions">
            <Button variant="secondary" onClick={() => { signOutDialog.current?.close(); }}>
              Cancel
            </Button>
            <Button onClick={() => void submitSignOut()} disabled={isSigningOut}>
              Sign out
            </Button>
          </div>
        </dialog>
      ) : null}
    </header>
  );
}

export default AppHeader;
