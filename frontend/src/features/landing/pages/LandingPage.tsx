
import {
  Activity,
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Clock3,
  Droplet,
  HeartHandshake,
  ShieldCheck,
  Users,
  Zap,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { stockApi } from "../../inventory/api/stockApi";
import { BLOOD_GROUPS } from "../../inventory/types/inventory";
import "./LandingPage.css";

const benefits = [
  {
    icon: HeartHandshake,
    number: "01",
    title: "People helping people",
    description:
      "Bring donors and recipients closer through a connected blood donation experience.",
  },
  {
    icon: ShieldCheck,
    number: "02",
    title: "Built around trust",
    description:
      "Role-based access helps protect important donor, recipient and blood bank information.",
  },
  {
    icon: Activity,
    number: "03",
    title: "Live stock visibility",
    description:
      "Explore listed blood availability and make informed enquiries with the blood bank.",
  },
];

const steps = [
  {
    number: "01",
    title: "Create your account",
    description: "Join as a donor or recipient and complete your profile.",
  },
  {
    number: "02",
    title: "Connect with support",
    description: "Find the right pathway for your blood donation or request.",
  },
  {
    number: "03",
    title: "Make an impact",
    description: "Help your community move closer to timely blood support.",
  },
];

export function LandingPage() {
  const {
    data: stockData,
    isPending: stockLoading,
    isError: stockError,
  } = useQuery({
    queryKey: ["public-blood-stock"],
    queryFn: stockApi.getPublicStock,
    refetchInterval: 60_000,
  });

  const totalUnits = stockData
    ? BLOOD_GROUPS.reduce(
        (total, group) => total + (stockData.stock[group] ?? 0),
        0,
      )
    : null;

  return (
    <main className="ll-page">
      <header className="ll-header">
        <nav className="ll-nav" aria-label="Main navigation">
          <Link to="/" className="ll-brand">
            <span className="ll-brand-icon">
              <Droplet size={25} fill="currentColor" />
            </span>
            <span className="ll-brand-copy">
              <strong>LifeLink<span>.</span></strong>
              <small>EVERY DROP CONNECTS</small>
            </span>
          </Link>

          <div className="ll-nav-links">
            <a href="#how-it-works">How it works</a>
            <a href="#blood-stock">Blood availability</a>
          </div>

          <div className="ll-nav-actions">
            <Link to="/login" className="ll-login-link">
              Log in
            </Link>
            <Link to="/register" className="ll-nav-cta">
              Join LifeLink <ArrowUpRight size={16} />
            </Link>
          </div>
        </nav>
      </header>

      <section className="ll-hero">
        <div className="ll-hero-glow ll-glow-one" />
        <div className="ll-hero-glow ll-glow-two" />
        <div className="ll-hero-grid">
          <div className="ll-hero-content ll-reveal">
            <div className="ll-eyebrow">
              <span className="ll-live-dot" />
              A LITTLE HELP CAN MEAN EVERYTHING
            </div>

            <h1>
              One connection.
              <span className="ll-gradient-text">A lifetime of</span>
              possibilities.
            </h1>

            <p className="ll-hero-description">
              Behind every blood request is a person, a family and a story.
              LifeLink brings donors, recipients and blood bank teams together
              through one connected platform.
            </p>

            <div className="ll-hero-actions">
              <Link to="/register" className="ll-primary-btn">
                Become part of LifeLink <ArrowRight size={19} />
              </Link>
              <a href="#how-it-works" className="ll-secondary-btn">
                Discover how it works <ArrowDown size={17} />
              </a>
            </div>

            <div className="ll-trust-row">
              <div>
                <span className="ll-trust-icon">
                  <Users size={19} />
                </span>
                <span>Community first</span>
              </div>
              <div>
                <span className="ll-trust-icon ll-trust-icon-gold">
                  <ShieldCheck size={19} />
                </span>
                <span>Privacy conscious</span>
              </div>
            </div>
          </div>

          <div className="ll-visual-wrap ll-reveal ll-delay-one">
            <div className="ll-visual-card">
              <div className="ll-visual-orbit ll-orbit-one" />
              <div className="ll-visual-orbit ll-orbit-two" />
              <div className="ll-visual-orbit ll-orbit-three" />

              <div className="ll-visual-topline">
                <span>THE LIFELINK MISSION</span>
                <span className="ll-together-pill">
                  <span /> Together
                </span>
              </div>

              <div className="ll-drop-stage">
                <div className="ll-drop-halo" />
                <div className="ll-drop-core">
                  <Droplet size={82} fill="currentColor" />
                </div>

                <div className="ll-float-card ll-float-donors">
                  <span><HeartHandshake size={18} /></span>
                  <strong>Donors</strong>
                </div>

                <div className="ll-float-card ll-float-recipients">
                  <span><Users size={18} /></span>
                  <strong>Recipients</strong>
                </div>

                <div className="ll-float-symbol">
                  <Activity size={20} />
                </div>
              </div>

              <div className="ll-visual-caption">
                <span className="ll-caption-icon">
                  <Zap size={19} />
                </span>
                <div>
                  <strong>Every connection matters.</strong>
                  <p>
                    One shared space for people who give, people who need
                    support, and teams who make it happen.
                  </p>
                </div>
              </div>
            </div>

            <div className="ll-floating-note">
              <span><Droplet size={21} fill="currentColor" /></span>
              <div>
                <strong>Give with purpose</strong>
                <small>Be someone's reason to hope</small>
              </div>
            </div>
          </div>
        </div>

        <a href="#blood-stock" className="ll-scroll-hint">
          <span /> SCROLL TO EXPLORE
        </a>
      </section>

      <section id="blood-stock" className="ll-stock-section">
        <div className="ll-section-container">
          <div className="ll-section-heading ll-stock-heading">
            <div>
              <span className="ll-section-kicker">
                <Activity size={15} /> LIVE BLOOD STOCK
              </span>
              <h2>Availability at a glance.</h2>
              <p>
                Explore the currently listed blood units across the LifeLink
                inventory.
              </p>
            </div>

            <div className="ll-total-card">
              <span className="ll-total-icon">
                <Droplet size={21} fill="currentColor" />
              </span>
              <div>
                <strong>
                  {stockLoading || stockError ? "—" : totalUnits}
                </strong>
                <small>TOTAL AVAILABLE UNITS</small>
              </div>
            </div>
          </div>

          {stockLoading ? (
            <div className="ll-stock-grid">
              {BLOOD_GROUPS.map((group) => (
                <div className="ll-stock-card ll-skeleton" key={group}>
                  <span />
                  <strong />
                  <small />
                </div>
              ))}
            </div>
          ) : stockError ? (
            <div className="ll-stock-error" role="alert">
              <strong>Blood stock is temporarily unavailable.</strong>
              <p>
                Please try again later or contact the responsible blood bank
                for current availability.
              </p>
            </div>
          ) : (
            <div className="ll-stock-grid">
              {BLOOD_GROUPS.map((group, index) => (
                <article
                  className="ll-stock-card"
                  key={group}
                  style={{ animationDelay: `${index * 65}ms` }}
                >
                  <div className="ll-stock-card-top">
                    <span>{group}</span>
                    <span className="ll-stock-drop">
                      <Droplet size={17} fill="currentColor" />
                    </span>
                  </div>
                  <strong>{stockData?.stock[group] ?? 0}</strong>
                  <small>
                    <span /> Available units
                  </small>
                </article>
              ))}
            </div>
          )}

          <div className="ll-stock-footnote">
            <span>
              <Clock3 size={14} />
              {stockData?.updated_at
                ? `Last updated ${new Intl.DateTimeFormat("en-IN", {
                    dateStyle: "medium",
                    timeStyle: "short",
                  }).format(new Date(stockData.updated_at))}`
                : "Availability refreshes every 60 seconds"}
            </span>
            <span>
              Confirm availability with the responsible blood bank before
              clinical decisions.
            </span>
          </div>
        </div>
      </section>

      <section className="ll-benefits-section">
        <div className="ll-section-container">
          <div className="ll-section-heading">
            <div>
              <span className="ll-section-kicker">WHY LIFELINK</span>
              <h2>
                More than a platform.
                <span className="ll-heading-accent"> A bridge between lives.</span>
              </h2>
              <p>
                We bring the important parts of the blood donation journey
                into one organised place, so people and teams can stay
                connected.
              </p>
            </div>
          </div>

          <div className="ll-benefit-grid">
            {benefits.map(({ icon: Icon, number, title, description }) => (
              <article className="ll-benefit-card" key={number}>
                <div className="ll-benefit-top">
                  <span className="ll-benefit-icon"><Icon size={24} /></span>
                  <span className="ll-benefit-number">{number}</span>
                </div>
                <h3>{title}</h3>
                <p>{description}</p>
                <span className="ll-benefit-line" />
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="how-it-works" className="ll-steps-section">
        <div className="ll-section-container">
          <div className="ll-centered-heading">
            <span className="ll-section-kicker">GETTING STARTED</span>
            <h2>A simple path to make a difference.</h2>
            <p>
              Start with a few steps. Be part of a community built around
              giving and support.
            </p>
          </div>

          <div className="ll-steps-grid">
            {steps.map((step, index) => (
              <article className="ll-step-card" key={step.number}>
                <div className="ll-step-number">{step.number}</div>
                {index !== steps.length - 1 && (
                  <span className="ll-step-connector" />
                )}
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="ll-cta-section">
        <div className="ll-cta-card">
          <div className="ll-cta-glow" />
          <div className="ll-cta-content">
            <span className="ll-cta-icon">
              <HeartHandshake size={28} />
            </span>
            <span className="ll-section-kicker">BE PART OF SOMETHING MEANINGFUL</span>
            <h2>
              Someone out there needs
              <span>a connection like yours.</span>
            </h2>
            <p>
              Whether you want to donate, need support, or help manage the
              process, there's a place for you in LifeLink.
            </p>
            <div className="ll-cta-actions">
              <Link to="/register" className="ll-primary-btn">
                Join the community <ArrowRight size={18} />
              </Link>
              <Link to="/login" className="ll-cta-login">
                Sign in to your account
              </Link>
            </div>
          </div>
        </div>
      </section>

      <footer className="ll-footer">
        <div className="ll-footer-inner">
          <Link to="/" className="ll-brand">
            <span className="ll-brand-icon">
              <Droplet size={22} fill="currentColor" />
            </span>
            <span className="ll-brand-copy">
              <strong>LifeLink<span>.</span></strong>
              <small>EVERY DROP CONNECTS</small>
            </span>
          </Link>

          <div className="ll-footer-links">
            <a href="#how-it-works">How it works</a>
            <a href="#blood-stock">Blood availability</a>
            <Link to="/login">Log in</Link>
            <Link to="/register">Register</Link>
          </div>

          <p>© {new Date().getFullYear()} LifeLink. Made for a caring community.</p>
        </div>
      </footer>
    </main>
  );
}
