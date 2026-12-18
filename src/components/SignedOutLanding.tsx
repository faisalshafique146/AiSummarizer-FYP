import { useState } from "react";
import { Link } from "react-router";
import FilmRail from "./FilmRail";
import Icon from "./ui/Icon";
import { buttonStyles } from "./ui/buttonStyles";

const workflowSteps = [
  { title: "Paste", detail: "Add the text you want to shorten." },
  { title: "Generate", detail: "Create one focused summary." },
  { title: "Review", detail: "Read the result alongside the source." },
  { title: "Copy", detail: "Take the summary where you need it." },
] as const;

export default function SignedOutLanding() {
  const [highlighted, setHighlighted] = useState(true);
  return (
    <div className="landing">
      <section className="landing-hero" aria-labelledby="landing-heading">
        <div className="hero-content">
          <h1 id="landing-heading"><span>Keep the point.</span>{" "}<span>Cut the length.</span></h1>
          <div className="hero-bottom">
            <p>HiSumz turns articles, reports, and notes into a concise summary.
              It does one job, with no chat window or unnecessary controls.</p>
            <Link className={buttonStyles({ size: "lg", className: "button-ink hero-action" })} to="/sign-up">
              Start summarizing <Icon name="arrow" />
            </Link>
          </div>
          <FilmRail />
        </div>
      </section>
      <section className="example-section page-width" aria-labelledby="example-heading">
        <div className="example-heading"><h2 id="example-heading">A clearer cut.</h2><span className="example-label">Illustrative example</span></div>
        <div className={`example-spread ${highlighted ? "is-highlighted" : ""}`}>
          <article className="example-source">
            <div className="example-panel-heading">
              <h3><Icon name="document" /> The source</h3>
              <button className="example-toggle" type="button" aria-pressed={highlighted} onClick={() => { setHighlighted((value) => !value); }}>
                <Icon name="focus" /><span>Highlight key ideas</span>
              </button>
            </div>
            <p>A neighborhood library is turning its unused courtyard into a reading garden. <mark>The plan combines quiet seating with native plants</mark> and shaded paths. Volunteers will help care for the space, while staff will organize outdoor reading sessions. <mark>The garden will open during regular library hours.</mark></p>
          </article>
          <article className="example-summary">
            <h3><Icon name="summary" /> The summary</h3>
            <p>A library plans a reading garden with quiet seating, native plants, and outdoor sessions, open during library hours.</p>
            <span className="example-note">The essential idea, in fewer words.</span>
          </article>
        </div>
        <p className="example-caption">A sample to show the workflow. Always review generated summaries against the original.</p>
      </section>
      <section className="workflow page-width" id="how-it-works" aria-labelledby="workflow-heading">
        <div className="workflow-intro">
          <h2 id="workflow-heading">From source to summary,<br />without detours.</h2>
          <p>One focused workflow. You bring the text, review the result, and take it where you need it.</p>
        </div>
        <ol className="workflow-steps">
          {workflowSteps.map((step, index) => (
            <li key={step.title}>
              <span className="step-index" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
              <div><h3>{step.title}</h3><p>{step.detail}</p></div>
              {index < workflowSteps.length - 1 ? <Icon name="arrow" className="step-arrow" /> : null}
            </li>
          ))}
        </ol>
      </section>
      <section className="landing-close page-width" aria-labelledby="closing-heading">
        <div><h2 id="closing-heading">Your next read.<br /><span>A little shorter.</span></h2></div>
        <div className="closing-action">
          <Link className={buttonStyles({ size: "lg" })} to="/sign-up">Create your account <Icon name="arrow" /></Link>
          <p>Already have an account? <Link to="/sign-in">Sign in</Link></p>
        </div>
      </section>
    </div>
  );
}
