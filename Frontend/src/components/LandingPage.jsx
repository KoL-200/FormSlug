import { useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  Copy,
  ExternalLink,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import { API_DOCS_URL } from '../lib/api.js';
import { MotionShowcase } from './MotionShowcase.jsx';

const WORKFLOW_STEPS = [
  {
    id: 'model',
    num: '01',
    title: 'Define your schema once',
    summary:
      'Create a project, name your form, and arrange any mix of text, email, textarea, dropdown select, or checkbox fields. Set required rules, custom placeholders, and optional email notifications.',
    highlights: [
      'Live interactive preview while editing',
      'Reorder, add, or toggle required fields anytime',
      'Draft and Active modes to pause submissions',
    ],
    panelTitle: 'Form Schema Definition',
    panelRoute: 'POST /api/v1/projects/:id/forms',
    panelCode: `{
  "name": "Product Feedback",
  "slug": "product-feedback",
  "is_active": true,
  "notification_email": "team@company.com",
  "fields": [
    { "key": "full_name", "type": "TEXT", "required": true },
    { "key": "email", "type": "EMAIL", "required": true },
    { "key": "area", "type": "SELECT", "options": ["Editor", "API", "Webhooks"] },
    { "key": "details", "type": "TEXTAREA", "required": false }
  ]
}`,
  },
  {
    id: 'collect',
    num: '02',
    title: 'Share a hosted link or post JSON',
    summary:
      'Every saved form gets two ready-to-use entry points right away: a clean hosted page at /s/:slug you can share in minutes, and a validated API endpoint at /f/:slug for React, static HTML, or backend scripts.',
    highlights: [
      'Zero frontend glue needed with /s/:slug',
      'Standard 422 field-level validation errors',
      'Optional Bearer API key protection per form',
    ],
    panelTitle: 'Headless Endpoint Request',
    panelRoute: 'POST /f/product-feedback',
    panelCode: `curl -X POST "https://your-host/f/product-feedback" \\
  -H "Content-Type: application/json" \\
  -d '{
    "full_name": "Ada Lovelace",
    "email": "ada@analytical.io",
    "area": "Webhooks",
    "details": "Signed payloads verified cleanly."
  }'`,
  },
  {
    id: 'review',
    num: '03',
    title: 'Filter, inspect, and export safely',
    summary:
      'Incoming responses land immediately in your workspace table. Narrow results by date range, open full JSON payloads with request metadata, soft-delete spam with one-click restore, or stream everything to CSV.',
    highlights: [
      'Paginated inbox with date-range filters',
      'Soft-delete trash with instant recovery',
      'One-click CSV export for spreadsheets',
    ],
    panelTitle: 'Submission Record',
    panelRoute: 'GET /api/v1/projects/:id/forms/:formId/submissions',
    panelCode: `{
  "id": "sub_01j8f9k2",
  "created_at": "2026-12-23T13:15:40.000Z",
  "ip_address": "203.0.113.42",
  "deleted_at": null,
  "data": {
    "full_name": "Ada Lovelace",
    "email": "ada@analytical.io",
    "area": "Webhooks",
    "details": "Signed payloads verified cleanly."
  }
}`,
  },
  {
    id: 'automate',
    num: '04',
    title: 'Push events downstream with webhooks',
    summary:
      'Attach HTTPS webhook URLs to any project to react the moment a submission arrives. Each request carries an HMAC-SHA256 signature header so your server can verify authenticity before processing.',
    highlights: [
      'One-time signing secret revealed on creation',
      'Pause, resume, edit, and test deliveries inline',
      'Built-in email alerts for new responses',
    ],
    panelTitle: 'Signed Webhook Delivery',
    panelRoute: 'POST https://api.yoursite.dev/hooks/formslug',
    panelCode: `X-Webhook-Signature: 9a4e1c7f2d8b63a0e4f2...
Content-Type: application/json

{
  "event": "submission.created",
  "form": "product-feedback",
  "data": {
    "full_name": "Ada Lovelace",
    "email": "ada@analytical.io",
    "area": "Webhooks"
  }
}`,
  },
];

const VERIFY_SNIPPET = `import crypto from 'node:crypto';

export function isValidSignature(rawBody, signatureHeader, secret) {
  if (!signatureHeader) return false;

  const expected = crypto
    .createHmac('sha256', secret)
    .update(rawBody)
    .digest('hex');

  return crypto.timingSafeEqual(
    Buffer.from(signatureHeader, 'hex'),
    Buffer.from(expected, 'hex')
  );
}`;

const FAQS = [
  {
    q: 'Do I need to build a custom backend to collect form responses?',
    a: 'No. FormSlug gives every form both a hosted web page at /s/:slug and a JSON/HTML submission endpoint at /f/:slug, so static sites, portfolios, React apps, and client projects can collect validated data right away.',
  },
  {
    q: 'How does FormSlug stop spam without annoying real visitors?',
    a: 'Every form supports a hidden _gotcha honeypot field that silently catches automated bots, paired with per-IP and per-slug rate limiting (20 requests per minute) so submissions stay clean without forcing CAPTCHA puzzles.',
  },
  {
    q: 'What happens if I pause a form or delete a response by mistake?',
    a: 'Toggling a form from Active to Draft immediately pauses new submissions while keeping your past data intact. Deleted submissions are soft-deleted first, so you can toggle "Include deleted" in Responses and restore them anytime.',
  },
  {
    q: 'Can I manage multiple websites or client projects separately?',
    a: 'Yes. Everything is organized under Projects. Each project isolates its own forms, API keys, and HTTPS webhook endpoints so staging tests never mix with production traffic.',
  },
  {
    q: 'How can I verify that a webhook actually came from FormSlug?',
    a: 'When you create a webhook endpoint, FormSlug generates a signing secret once and signs every outgoing delivery with HMAC-SHA256 in the X-Webhook-Signature header. You can test delivery straight from the dashboard.',
  },
];

function slugifyName(value) {
  const cleaned = String(value || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  return cleaned || 'beta-waitlist';
}

export function LandingPage({ onGetStarted, onSignIn }) {
  const [simName, setSimName] = useState('Ada Lovelace');
  const [simEmail, setSimEmail] = useState('ada@analytical.io');
  const [simTopic, setSimTopic] = useState('Engineering');
  const [simBotTrap, setSimBotTrap] = useState(false);
  const [simView, setSimView] = useState('form');
  const [simError, setSimError] = useState('');
  const [simResult, setSimResult] = useState(null);

  const [activeStepId, setActiveStepId] = useState(WORKFLOW_STEPS[0].id);
  const [copiedKey, setCopiedKey] = useState('');
  const [openFaqIndex, setOpenFaqIndex] = useState(0);
  const [slugDraft, setSlugDraft] = useState('Beta Waitlist');

  const activeStep = WORKFLOW_STEPS.find((step) => step.id === activeStepId) || WORKFLOW_STEPS[0];
  const liveSlug = slugifyName(slugDraft);

  async function copyText(text, key) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(''), 1700);
    } catch {
      // Clipboard unavailable in restricted browser context
    }
  }

  function runSimulation(event) {
    event.preventDefault();
    setSimError('');

    const trimmedName = simName.trim();
    const trimmedEmail = simEmail.trim();
    if (!trimmedName) {
      setSimError('full_name: Full name is required.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setSimError('work_email: Enter a valid email address.');
      return;
    }

    const timestamp = Math.floor(Date.now() / 1000);
    setSimResult({
      blockedByHoneypot: simBotTrap,
      timestamp,
      isoTime: new Date().toISOString(),
      payload: {
        full_name: trimmedName,
        work_email: trimmedEmail,
        topic: simTopic,
        ...(simBotTrap ? { _gotcha: 'http://spam-bot.example' } : {}),
      },
    });
    setSimView('response');
  }

  const simulatedResponseCode = simResult
    ? simResult.blockedByHoneypot
      ? JSON.stringify(
          {
            status: 200,
            action: 'silently_dropped',
            reason: 'honeypot_field_filled (_gotcha)',
            stored: false,
            webhook_dispatched: false,
          },
          null,
          2,
        )
      : JSON.stringify(
          {
            status: 201,
            id: `sub_${String(simResult.timestamp).slice(-6)}`,
            stored: true,
            csv_ready: true,
            data: simResult.payload,
          },
          null,
          2,
        )
    : JSON.stringify(
        {
          status: 201,
          note: 'Submit the demo form to inspect the live response.',
          expected_fields: ['full_name', 'work_email', 'topic'],
        },
        null,
        2,
      );

  const simulatedWebhookCode = simResult?.blockedByHoneypot
    ? `No webhook dispatched.\n\nBecause _gotcha contained a value, FormSlug treated this request as automated spam and protected your database and downstream webhooks.`
    : `POST https://api.yoursite.dev/hooks/formslug
X-Webhook-Signature: 7f4b2c8e19d3a04b8e21...
Content-Type: application/json

${JSON.stringify(
      {
        event: 'submission.created',
        submitted_at: simResult?.isoTime || '2026-12-23T13:15:40.000Z',
        data: {
          full_name: simName.trim() || 'Ada Lovelace',
          work_email: simEmail.trim() || 'ada@analytical.io',
          topic: simTopic,
        },
      },
      null,
      2,
    )}`;

  return (
    <div className="land-shell">
      <header className="land-topbar">
        <a
          className="land-wordmark"
          href="#top"
          onClick={(event) => {
            event.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        >
          formslug
        </a>

        <nav className="land-nav" aria-label="Primary navigation">
          <a href="#how-it-works">How it works</a>
          <a href="#capabilities">Capabilities</a>
          <a href="#architecture">Under the hood</a>
          <a href={API_DOCS_URL} target="_blank" rel="noreferrer">
            API Docs
          </a>
        </nav>

        <div className="land-top-action">
          <button type="button" className="land-cta-btn" onClick={onGetStarted}>
            Create account
          </button>
        </div>
      </header>

      <main id="top">
        <section className="land-hero">
          <div className="land-hero-grid">
            <div className="land-hero-copy">
              <p className="land-kicker">Form backend & hosted pages</p>
              <h1>One form schema. Every way to collect a response.</h1>
              <p className="land-lead">
                FormSlug removes the repetitive backend code behind contact forms, waitlists, feedback boxes, and client intake flows. Define your fields once, then share a hosted page at <code>/s/:slug</code>, accept validated JSON at <code>/f/:slug</code>, export clean CSVs, and dispatch signed HTTPS webhooks from one calm workspace.
              </p>

              <div className="land-hero-actions">
                <button type="button" className="land-cta-btn land-cta-lg" onClick={onGetStarted}>
                  Start building <ArrowRight size={16} />
                </button>
                <button type="button" className="land-text-link" onClick={onSignIn}>
                  Sign in to workspace
                </button>
              </div>

              <p className="land-meta-line">
                <span>Hosted /s/:slug pages</span>
                <span aria-hidden="true">·</span>
                <span>Validated /f/:slug API</span>
                <span aria-hidden="true">·</span>
                <span>HMAC-SHA256 webhooks</span>
              </p>
            </div>

            <div className="land-sim" aria-label="Interactive submission pipeline simulator">
              <div className="land-sim-grid" aria-hidden="true" />
              <div className="land-sim-inner">
                <div className="land-sim-top">
                  <div className="studio-segmented" role="tablist" aria-label="Simulator view">
                    <button
                      type="button"
                      role="tab"
                      aria-selected={simView === 'form'}
                      className={simView === 'form' ? 'active' : ''}
                      onClick={() => setSimView('form')}
                    >
                      Demo Form
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={simView === 'response'}
                      className={simView === 'response' ? 'active' : ''}
                      onClick={() => setSimView('response')}
                    >
                      API Output
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={simView === 'webhook'}
                      className={simView === 'webhook' ? 'active' : ''}
                      onClick={() => setSimView('webhook')}
                    >
                      Webhook
                    </button>
                  </div>

                  {simView !== 'form' && (
                    <button
                      type="button"
                      className="studio-copy-btn"
                      onClick={() =>
                        copyText(
                          simView === 'response' ? simulatedResponseCode : simulatedWebhookCode,
                          `sim-${simView}`,
                        )
                      }
                    >
                      {copiedKey === `sim-${simView}` ? <Check size={13} /> : <Copy size={13} />}
                      {copiedKey === `sim-${simView}` ? 'Copied' : 'Copy'}
                    </button>
                  )}
                </div>

                {simView === 'form' ? (
                  <form className="land-sim-form" onSubmit={runSimulation} noValidate>
                    <div className="land-sim-head">
                      <span className="land-sim-route">Interactive sandbox · POST /f/demo-intake</span>
                      <h2>Test the pipeline live</h2>
                    </div>

                    {simError && (
                      <div className="land-sim-error" role="alert">
                        422 Validation Error — {simError}
                      </div>
                    )}

                    <div className="studio-demo-row">
                      <label>
                        <span>Full name</span>
                        <input
                          type="text"
                          value={simName}
                          onChange={(e) => setSimName(e.target.value)}
                          placeholder="Your name"
                        />
                      </label>
                      <label>
                        <span>Email address</span>
                        <input
                          type="email"
                          value={simEmail}
                          onChange={(e) => setSimEmail(e.target.value)}
                          placeholder="you@domain.com"
                        />
                      </label>
                    </div>

                    <label>
                      <span>Topic</span>
                      <select value={simTopic} onChange={(e) => setSimTopic(e.target.value)}>
                        <option value="Engineering">Engineering</option>
                        <option value="Product">Product</option>
                        <option value="Partnership">Partnership</option>
                        <option value="Support">Support</option>
                      </select>
                    </label>

                    <label className="land-sim-trap">
                      <input
                        type="checkbox"
                        checked={simBotTrap}
                        onChange={(e) => setSimBotTrap(e.target.checked)}
                      />
                      <span>Simulate a spam bot filling the hidden <code>_gotcha</code> field</span>
                    </label>

                    <button type="submit" className="studio-demo-submit">
                      Run submission simulation <ArrowRight size={15} />
                    </button>
                  </form>
                ) : (
                  <div className="land-sim-output">
                    <div className="land-sim-result-note">
                      {simResult ? (
                        simResult.blockedByHoneypot ? (
                          <span>Spam filtered — honeypot caught this payload before storage.</span>
                        ) : (
                          <span>Accepted & signed — stored as response, ready for CSV export and webhook delivery.</span>
                        )
                      ) : (
                        <span>Previewing expected payload structure. Run the Demo Form to generate a live result.</span>
                      )}
                    </div>
                    <pre className="studio-code-block">
                      <code>{simView === 'response' ? simulatedResponseCode : simulatedWebhookCode}</code>
                    </pre>
                    <button
                      type="button"
                      className="studio-demo-reset"
                      onClick={() => setSimView('form')}
                    >
                      Back to demo form
                    </button>
                  </div>
                )}

                <div className="land-sim-stages">
                  <span className={simResult ? 'done' : ''}>01. Validate</span>
                  <span aria-hidden="true">→</span>
                  <span className={simResult && !simResult.blockedByHoneypot ? 'done' : ''}>02. Store & CSV</span>
                  <span aria-hidden="true">→</span>
                  <span className={simResult && !simResult.blockedByHoneypot ? 'done' : ''}>03. Sign & Notify</span>
                </div>
              </div>
            </div>
          </div>

          <div className="land-proof-strip">
            <div className="land-proof-item">
              <strong className="tabular-nums">5 Field Types</strong>
              <span>Text, Email, Long Text, Select, and Checkbox validation</span>
            </div>
            <div className="land-proof-item">
              <strong className="tabular-nums">20 req / min</strong>
              <span>Built-in per-IP and per-slug rate limiting guard</span>
            </div>
            <div className="land-proof-item">
              <strong className="tabular-nums">30-Day Window</strong>
              <span>Soft-delete recovery for submissions and accounts</span>
            </div>
            <div className="land-proof-item">
              <strong className="tabular-nums">HMAC-SHA256</strong>
              <span>Signed payloads on every outgoing webhook delivery</span>
            </div>
          </div>
        </section>

        <MotionShowcase onGetStarted={onGetStarted} />

        <section id="how-it-works" className="land-section">
          <div className="land-section-head">
            <p className="land-kicker">How it works</p>
            <h2>From blank schema to live endpoint in four clear steps.</h2>
            <p className="land-section-lead">
              Click through each stage below to see the exact payloads, routes, and controls FormSlug gives you behind the scenes.
            </p>
          </div>

          <div className="land-workflow">
            <div className="land-workflow-list" role="tablist" aria-label="FormSlug workflow steps">
              {WORKFLOW_STEPS.map((step) => {
                const isActive = step.id === activeStep.id;
                return (
                  <button
                    key={step.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className={`land-workflow-step${isActive ? ' active' : ''}`}
                    onClick={() => setActiveStepId(step.id)}
                  >
                    <span className="land-step-num tabular-nums">{step.num}.</span>
                    <span className="land-step-body">
                      <strong>{step.title}</strong>
                      <small>{step.summary}</small>
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="land-workflow-panel" role="tabpanel">
              <div className="land-panel-head">
                <div>
                  <span className="land-panel-route">{activeStep.panelRoute}</span>
                  <h3>{activeStep.panelTitle}</h3>
                </div>
                <button
                  type="button"
                  className="land-copy-btn"
                  onClick={() => copyText(activeStep.panelCode, activeStep.id)}
                >
                  {copiedKey === activeStep.id ? <Check size={13} /> : <Copy size={13} />}
                  {copiedKey === activeStep.id ? 'Copied' : 'Copy'}
                </button>
              </div>
              <pre className="land-panel-code"><code>{activeStep.panelCode}</code></pre>
              <ul className="land-panel-points">
                {activeStep.highlights.map((point) => (
                  <li key={point}>
                    <Check size={15} aria-hidden="true" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section id="capabilities" className="land-section">
          <div className="land-section-head">
            <p className="land-kicker">Core capabilities</p>
            <h2>Everything a serious form pipeline needs, without the bloat.</h2>
          </div>

          <div className="land-bento">
            <article className="land-bento-card land-bento-wide">
              <span className="land-bento-index">01. Dual Delivery</span>
              <h3>Hosted pages for people. Structured APIs for code.</h3>
              <p>
                Publish once and choose how people submit. Send a standalone <code>/s/:slug</code> link directly in an email or Slack message, or connect your existing HTML, React, or mobile frontend to <code>POST /f/:slug</code> with zero extra server setup.
              </p>
              <div className="land-bento-meta">
                <span>Live schema preview</span>
                <span aria-hidden="true">·</span>
                <span>Pause or activate anytime</span>
                <span aria-hidden="true">·</span>
                <span>Ready-to-copy cURL, Fetch & HTML snippets</span>
              </div>
            </article>

            <article className="land-bento-card">
              <span className="land-bento-index">02. Multi-Project Structure</span>
              <h3>Keep every product and client isolated.</h3>
              <p>
                Group forms, submission endpoints, API keys, and webhooks under dedicated projects so marketing sites, internal tools, and staging experiments never collide.
              </p>
            </article>

            <article className="land-bento-card">
              <span className="land-bento-index">03. Quiet Spam Protection</span>
              <h3>Filter bots without CAPTCHA friction.</h3>
              <p>
                Built-in honeypot detection (<code>_gotcha</code>) silently drops automated submissions while sliding rate limits shield endpoints from bursts and abuse.
              </p>
            </article>

            <article className="land-bento-card land-bento-wide">
              <span className="land-bento-index">04. Response Control & Recovery</span>
              <h3>Search, inspect, restore, and export in seconds.</h3>
              <p>
                Every accepted response is indexed with timestamp and metadata. Filter by date window, inspect full JSON payloads inline, move spam to trash without losing data irreversibly, and download clean CSV files whenever your team needs a spreadsheet.
              </p>
              <div className="land-bento-meta">
                <span>Paginated inbox</span>
                <span aria-hidden="true">·</span>
                <span>Soft-delete restore</span>
                <span aria-hidden="true">·</span>
                <span>Streamed CSV download</span>
              </div>
            </article>
          </div>
        </section>

        <section id="architecture" className="land-section land-arch-section">
          <div className="land-arch-grid">
            <div className="land-arch-copy">
              <p className="land-kicker">Under the hood</p>
              <h2>Security and predictability built directly into the API.</h2>
              <p className="land-section-lead">
                FormSlug is backed by a structured Express REST API documented in Swagger. You get transparent authentication, strict input validation, and cryptographically signed events instead of opaque magic.
              </p>

              <ul className="land-arch-list">
                <li>
                  <ShieldCheck size={16} aria-hidden="true" />
                  <span>Cookie-backed refresh sessions paired with Bcrypt password hashing</span>
                </li>
                <li>
                  <ShieldCheck size={16} aria-hidden="true" />
                  <span>Zero-downtime form API key rotation for protected endpoints</span>
                </li>
                <li>
                  <ShieldCheck size={16} aria-hidden="true" />
                  <span>One-time webhook signing secrets with instant test-delivery runner</span>
                </li>
                <li>
                  <ShieldCheck size={16} aria-hidden="true" />
                  <span>Optional email notifications delivered on new form submissions</span>
                </li>
              </ul>

              <div className="land-arch-actions">
                <a className="land-secondary-btn" href={API_DOCS_URL} target="_blank" rel="noreferrer">
                  <Terminal size={15} /> Open Swagger API Docs <ExternalLink size={13} />
                </a>
              </div>
            </div>

            <div className="land-code-card">
              <div className="land-code-card-head">
                <span>Verify X-Webhook-Signature in Node.js</span>
                <button
                  type="button"
                  className="studio-copy-btn"
                  onClick={() => copyText(VERIFY_SNIPPET, 'verify')}
                >
                  {copiedKey === 'verify' ? <Check size={13} /> : <Copy size={13} />}
                  {copiedKey === 'verify' ? 'Copied' : 'Copy'}
                </button>
              </div>
              <pre className="studio-code-block"><code>{VERIFY_SNIPPET}</code></pre>
            </div>
          </div>
        </section>

        <section className="land-section land-faq-section" aria-label="Frequently asked questions">
          <div className="land-section-head">
            <p className="land-kicker">Questions</p>
            <h2>Details worth knowing before you start.</h2>
          </div>

          <div className="land-faq-list">
            {FAQS.map((item, index) => {
              const isOpen = openFaqIndex === index;
              return (
                <div className={`land-faq-item${isOpen ? ' open' : ''}`} key={item.q}>
                  <button
                    type="button"
                    className="land-faq-trigger"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIndex(isOpen ? -1 : index)}
                  >
                    <span>{item.q}</span>
                    <ChevronDown size={17} aria-hidden="true" />
                  </button>
                  {isOpen && <p className="land-faq-answer">{item.a}</p>}
                </div>
              );
            })}
          </div>
        </section>

        <section className="land-section">
          <div className="land-cta-band">
            <div className="land-cta-band-copy">
              <p className="land-kicker land-kicker-lime">Ready when you are</p>
              <h2>Claim your first form slug and skip the boilerplate.</h2>
              <p>
                Preview how your form links will look below, then create an account to publish it for real in less than a minute.
              </p>

              <div className="land-slug-preview">
                <label htmlFor="slug-preview-input">Form name preview</label>
                <input
                  id="slug-preview-input"
                  type="text"
                  value={slugDraft}
                  maxLength={48}
                  onChange={(e) => setSlugDraft(e.target.value)}
                  placeholder="e.g. Beta Waitlist"
                />
                <div className="land-slug-routes">
                  <span>Hosted page: <code>/s/{liveSlug}</code></span>
                  <span>API endpoint: <code>/f/{liveSlug}</code></span>
                </div>
              </div>
            </div>

            <div className="land-cta-band-actions">
              <button type="button" className="studio-demo-submit land-band-btn" onClick={onGetStarted}>
                Create your account <ArrowRight size={16} />
              </button>
              <button type="button" className="land-band-signin" onClick={onSignIn}>
                Already have an account? Sign in
              </button>
            </div>
          </div>
        </section>
      </main>

      <footer className="land-footer">
        <div className="land-footer-inner">
          <span className="land-wordmark">formslug</span>
          <div className="land-footer-links">
            <a href="#how-it-works">How it works</a>
            <a href="#capabilities">Capabilities</a>
            <a href="#architecture">Under the hood</a>
            <a href={API_DOCS_URL} target="_blank" rel="noreferrer">API Docs</a>
          </div>
          <span className="land-copyright">© {new Date().getFullYear()} FormSlug</span>
        </div>
      </footer>
    </div>
  );
}
