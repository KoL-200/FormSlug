import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  Download,
  LockKeyhole,
  Pause,
  Play,
  RotateCcw,
  Shapes,
  ShieldCheck,
} from 'lucide-react';

const SCENE_DURATION_MS = 4600;

const SCENES = [
  {
    id: 'schema',
    num: '01',
    label: 'Schema',
    caption: 'Define fields once. Publish a validated form in seconds.',
  },
  {
    id: 'routes',
    num: '02',
    label: 'Dual Routes',
    caption: 'Every schema serves a hosted /s/:slug page and a JSON /f/:slug API.',
  },
  {
    id: 'ledger',
    num: '03',
    label: 'Inbox & CSV',
    caption: 'Submissions land indexed, searchable, recoverable, and CSV-ready.',
  },
  {
    id: 'webhook',
    num: '04',
    label: 'Signed Webhook',
    caption: 'Outgoing payloads carry an HMAC-SHA256 digest to your HTTPS server.',
  },
];

const SCHEMA_FIELDS = [
  { key: 'full_name', type: 'TEXT', label: 'Full name', req: 'Required' },
  { key: 'work_email', type: 'EMAIL', label: 'Work email', req: 'Required' },
  { key: 'topic', type: 'SELECT', label: 'Topic', req: '3 options' },
  { key: 'details', type: 'TEXTAREA', label: 'Project notes', req: 'Optional' },
];

const LEDGER_ROWS = [
  { time: '13:42:08', name: 'Ada Lovelace', topic: 'Engineering', status: 'Received' },
  { time: '13:42:19', name: 'Grace Hopper', topic: 'Webhooks', status: 'Received' },
  { time: '13:42:31', name: 'bot-submit.xyz', topic: '_gotcha trap', status: 'Filtered' },
  { time: '13:42:44', name: 'Linus Torvalds', topic: 'API Access', status: 'Received' },
];

export function MotionShowcase({ onGetStarted }) {
  const [sceneIndex, setSceneIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return true;
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [replayKey, setReplayKey] = useState(0);
  const [progress, setProgress] = useState(0);
  const startRef = useRef(performance.now());
  const pausedOffsetRef = useRef(0);

  useEffect(() => {
    if (!isPlaying) return undefined;

    startRef.current = performance.now() - pausedOffsetRef.current;
    let rafId;

    const tick = (now) => {
      const elapsed = now - startRef.current;
      const ratio = Math.min(1, elapsed / SCENE_DURATION_MS);
      setProgress(ratio);

      if (elapsed >= SCENE_DURATION_MS) {
        pausedOffsetRef.current = 0;
        startRef.current = now;
        setProgress(0);
        setSceneIndex((current) => (current + 1) % SCENES.length);
        setReplayKey((k) => k + 1);
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [isPlaying, sceneIndex, replayKey]);

  function selectScene(index) {
    pausedOffsetRef.current = 0;
    setProgress(0);
    setSceneIndex(index);
    setReplayKey((k) => k + 1);
  }

  function togglePlay() {
    if (isPlaying) {
      pausedOffsetRef.current = progress * SCENE_DURATION_MS;
      setIsPlaying(false);
    } else {
      setIsPlaying(true);
    }
  }

  function handleReplay() {
    pausedOffsetRef.current = 0;
    setProgress(0);
    setSceneIndex(0);
    setReplayKey((k) => k + 1);
    setIsPlaying(true);
  }

  const activeScene = SCENES[sceneIndex];

  return (
    <section id="motion-reel" className="land-section land-reel-section" aria-label="FormSlug motion reel">
      <div className="land-reel-head">
        <div>
          <p className="land-kicker">Product film</p>
          <h2>Watch one form move through the entire system.</h2>
        </div>

        <div className="reel-controls">
          <button
            type="button"
            className="reel-ctrl-btn"
            onClick={togglePlay}
            aria-label={isPlaying ? 'Pause motion reel' : 'Play motion reel'}
          >
            {isPlaying ? <Pause size={14} /> : <Play size={14} />}
            <span>{isPlaying ? 'Pause' : 'Play'}</span>
          </button>
          <button
            type="button"
            className="reel-ctrl-btn"
            onClick={handleReplay}
            aria-label="Replay motion reel from beginning"
          >
            <RotateCcw size={14} />
            <span>Replay</span>
          </button>
        </div>
      </div>

      <div className={`reel-stage${!isPlaying ? ' reel-paused' : ''}`}>
        <div className="reel-backdrop-grid" aria-hidden="true" />
        <div className="reel-backdrop-glow" aria-hidden="true" />
        <div className="reel-corner-top">
          <span className="reel-wordmark-mini">
            <span className="reel-logo-tile" aria-hidden="true">
              <Shapes size={12} strokeWidth={2.4} />
            </span>
            formslug
          </span>
          <span className="reel-scene-counter tabular-nums">
            {activeScene.num} / 0{SCENES.length} · {activeScene.label}
          </span>
        </div>

        <div className="reel-viewport" key={`${activeScene.id}-${replayKey}`}>
          {activeScene.id === 'schema' && (
            <div className="reel-scene reel-scene-schema">
              <div className="mg-schema-card">
                <div className="mg-card-header">
                  <div>
                    <span className="mg-eyebrow">Form Builder</span>
                    <h3>Beta Waitlist</h3>
                  </div>
                  <span className="mg-action-chip">
                    <Check size={12} /> Publish form
                  </span>
                </div>

                <div className="mg-field-stack">
                  {SCHEMA_FIELDS.map((field, idx) => (
                    <div
                      className="mg-field-row"
                      key={field.key}
                      style={{ '--stagger': idx }}
                    >
                      <span className="mg-field-index tabular-nums">0{idx + 1}</span>
                      <div className="mg-field-info">
                        <strong>{field.label}</strong>
                        <span className="mg-field-key">
                          <code>{field.key}</code> · {field.type}
                        </span>
                      </div>
                      <span className="mg-field-req">{field.req}</span>
                    </div>
                  ))}
                </div>

                <svg className="mg-cursor" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    d="M4 3l15 9.2-6.5 1.3-3.2 6.5L4 3z"
                    fill="#b5e66a"
                    stroke="#0d1b14"
                    strokeWidth="1.6"
                    strokeLinejoin="round"
                  />
                </svg>
                <span className="mg-click-ring" aria-hidden="true" />
              </div>

              <div className="mg-schema-aside">
                <span className="mg-aside-kicker">Scene 01</span>
                <h4>One schema. Zero duplicate validation.</h4>
                <p>
                  Arrange text, email, select, textarea, and checkbox fields once. Every constraint carries straight into your live page and REST endpoint.
                </p>
              </div>
            </div>
          )}

          {activeScene.id === 'routes' && (
            <div className="reel-scene reel-scene-routes">
              <div className="mg-route-card mg-route-left">
                <span className="mg-route-method">GET /s/beta-waitlist</span>
                <h4>Hosted Web Page</h4>
                <div className="mg-mini-inputs">
                  <span className="mg-mini-bar mg-bar-1" />
                  <span className="mg-mini-bar mg-bar-2" />
                  <span className="mg-mini-submit">Send response</span>
                </div>
              </div>

              <div className="mg-route-bridge" aria-hidden="true">
                <svg viewBox="0 0 260 180" className="mg-bridge-svg">
                  <path
                    id="mg-path-top"
                    className="mg-flow-line"
                    d="M 8 52 C 88 52, 82 90, 130 90 C 178 90, 172 52, 252 52"
                    fill="none"
                  />
                  <path
                    id="mg-path-bot"
                    className="mg-flow-line"
                    d="M 8 128 C 88 128, 82 90, 130 90 C 178 90, 172 128, 252 128"
                    fill="none"
                  />
                  <circle r="4.5" fill="#b5e66a">
                    <animateMotion dur="1.8s" repeatCount="indefinite" path="M 8 52 C 88 52, 82 90, 130 90 C 178 90, 172 52, 252 52" />
                  </circle>
                  <circle r="4.5" fill="#ffffff">
                    <animateMotion dur="2.1s" begin="0.4s" repeatCount="indefinite" path="M 8 128 C 88 128, 82 90, 130 90 C 178 90, 172 128, 252 128" />
                  </circle>
                </svg>

                <div className="mg-gate-node">
                  <ShieldCheck size={20} />
                  <strong>Validation Gate</strong>
                  <span>_gotcha · 422 check</span>
                </div>
              </div>

              <div className="mg-route-card mg-route-right">
                <span className="mg-route-method">POST /f/beta-waitlist</span>
                <h4>JSON Endpoint</h4>
                <pre className="mg-mini-json">
                  <code>{`{\n  "full_name": "Ada",\n  "email": "ada@io"\n}`}</code>
                </pre>
              </div>
            </div>
          )}

          {activeScene.id === 'ledger' && (
            <div className="reel-scene reel-scene-ledger">
              <div className="mg-csv-backsheet" aria-hidden="true">
                <div className="mg-csv-head">
                  <Download size={13} />
                  <span>beta-waitlist-responses.csv</span>
                </div>
                <div className="mg-csv-lines">
                  <span>full_name,work_email,topic</span>
                  <span>Ada Lovelace,ada@io,Engineering</span>
                  <span>Grace Hopper,grace@io,Webhooks</span>
                  <span>Linus Torvalds,linus@io,API</span>
                </div>
              </div>

              <div className="mg-ledger-card">
                <div className="mg-ledger-head">
                  <div>
                    <span className="mg-eyebrow">Responses Console</span>
                    <h3>Incoming Submissions</h3>
                  </div>
                  <span className="mg-ledger-meta tabular-nums">4 rows · CSV ready</span>
                </div>

                <div className="mg-ledger-rows">
                  {LEDGER_ROWS.map((row, idx) => (
                    <div
                      className={`mg-ledger-row${row.status === 'Filtered' ? ' filtered' : ''}`}
                      key={row.time}
                      style={{ '--stagger': idx }}
                    >
                      <span className="mg-ledger-time tabular-nums">{row.time}</span>
                      <strong>{row.name}</strong>
                      <span className="mg-ledger-topic">{row.topic}</span>
                      <span className={`mg-ledger-status${row.status === 'Filtered' ? ' warn' : ''}`}>
                        {row.status}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="mg-ledger-sweep" aria-hidden="true" />
              </div>
            </div>
          )}

          {activeScene.id === 'webhook' && (
            <div className="reel-scene reel-scene-webhook">
              <div className="mg-webhook-pipeline">
                <div className="mg-seal-card">
                  <span className="mg-seal-icon">
                    <LockKeyhole size={18} />
                  </span>
                  <strong>HMAC-SHA256</strong>
                  <code>9a4e1c7f2d8b63...</code>
                </div>

                <svg className="mg-arc-svg" viewBox="0 0 220 90" aria-hidden="true">
                  <path
                    className="mg-arc-path"
                    d="M 8 68 Q 110 6 212 68"
                    fill="none"
                  />
                  <circle r="5" fill="#b5e66a">
                    <animateMotion dur="1.5s" repeatCount="indefinite" path="M 8 68 Q 110 6 212 68" />
                  </circle>
                </svg>

                <div className="mg-dest-card">
                  <span className="mg-dest-status">200 OK · Delivered</span>
                  <strong>api.yoursite.dev/hooks</strong>
                  <code>submission.created</code>
                </div>
              </div>

              <div className="mg-end-lockup">
                <h3>One schema. Every response.</h3>
                <button type="button" className="studio-demo-submit mg-end-cta" onClick={onGetStarted}>
                  Start building with FormSlug <ArrowRight size={15} />
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="reel-bottom-caption">
          <p>{activeScene.caption}</p>
        </div>

        <div className="reel-progress-track" aria-hidden="true">
          <div
            className="reel-progress-fill"
            style={{ transform: `scaleX(${progress})` }}
          />
        </div>
      </div>

      <div className="reel-chapters" role="tablist" aria-label="Motion reel chapters">
        {SCENES.map((scene, index) => {
          const isActive = index === sceneIndex;
          return (
            <button
              key={scene.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`reel-chapter-btn${isActive ? ' active' : ''}`}
              onClick={() => selectScene(index)}
            >
              <span className="tabular-nums">{scene.num}.</span>
              <span>{scene.label}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
