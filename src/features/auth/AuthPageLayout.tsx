import type { ReactNode } from "react";
import { Link } from "react-router";
import Brand from "../../components/Brand";
import FilmRail from "../../components/FilmRail";
import ThemeToggle from "../../components/ThemeToggle";
import Icon from "../../components/ui/Icon";

interface AuthPageLayoutProps { title: string; description: string; children: ReactNode }

export default function AuthPageLayout({ title, description, children }: AuthPageLayoutProps) {
  return (
    <div className="auth-page">
      <header className="auth-header">
        <Link aria-label="HiSumz home" to="/" className="brand-link"><Brand /></Link>
        <div className="auth-header-actions"><ThemeToggle /><Link className="back-link" to="/"><Icon name="back" /><span>Back to home</span></Link></div>
      </header>
      <main className="auth-main" id="main-content">
        <aside className="auth-story">
          <div className="auth-story-copy"><h2>Keep the point.<br />Cut the length.</h2><p>A little less text.<br />A little more perspective.</p></div>
          <div className="auth-process"><span>Paste source text.</span><span>Generate a summary.</span><span>Review and copy.</span></div>
          <FilmRail />
        </aside>
        <section className="auth-form-section" aria-labelledby="auth-title">
          <div className="auth-form-container"><h1 id="auth-title">{title}</h1><p className="auth-description">{description}</p>{children}</div>
        </section>
      </main>
      <footer className="auth-footer">HiSumz / Text summarizer <span>One task. No clutter.</span></footer>
    </div>
  );
}
