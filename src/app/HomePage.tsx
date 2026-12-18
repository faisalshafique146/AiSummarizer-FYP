import AppHeader from "../components/AppHeader";
import Brand from "../components/Brand";
import SignedOutLanding from "../components/SignedOutLanding";
import { useAuth } from "../features/auth/useAuth";
import SummarizerWorkspace from "../features/summarizer/SummarizerWorkspace";

function WorkspaceLoadingState() {
  return (
    <div className="page-width workspace-loading">
      <div className="skeleton skeleton-title" /><div className="skeleton skeleton-description" />
      <div className="skeleton-workspace"><div className="skeleton" /><div className="skeleton" /></div>
      <span className="sr-only" role="status">Checking your session</span>
    </div>
  );
}

export default function HomePage() {
  const { user, loading } = useAuth();
  const isLanding = !loading && !user;
  return (
    <div className={`app-shell ${isLanding ? "landing-shell" : "workspace-shell"}`}>
      <AppHeader />
      <main id="main-content">
        {loading ? <WorkspaceLoadingState /> : null}
        {isLanding ? <SignedOutLanding /> : null}
        {!loading && user ? (
          <div className="page-width workspace-page">
            <section className="workspace-intro">
              <div><h1>Create a new summary.</h1><p>Paste your source text. Your summary will stay alongside it for an easier review.</p></div>
              <span className="workspace-format"><span />English text</span>
            </section>
            <SummarizerWorkspace />
            <p className="workspace-footnote">Review your summary against the source. Summaries are not saved.</p>
          </div>
        ) : null}
      </main>
      <footer className="site-footer"><div className="page-width footer-inner"><Brand /><p>HiSumz / Text summarizer</p><span className="footer-tagline">One task. No clutter.</span></div></footer>
    </div>
  );
}
