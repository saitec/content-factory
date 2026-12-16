'use client';

import { useEffect, useRef, useState } from 'react';

import { content } from '../content';

const a = content.after;

/** Fades each block in as it comes up the screen, as the reference does with its `show` class. */
function useShow() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) e.target.classList.add('show');
      },
      { rootMargin: '0px 0px -12% 0px' },
    );
    el.querySelectorAll('[data-show]').forEach((n) => io.observe(n));
    return () => io.disconnect();
  }, []);
  return root;
}

function FaqItem({ q, answer }: { q: string; answer: string }) {
  const [open, setOpen] = useState(false);
  const body = useRef<HTMLDivElement>(null);
  const [h, setH] = useState(0);
  useEffect(() => {
    setH(open && body.current ? body.current.scrollHeight : 0);
  }, [open]);
  return (
    <div className="xpf-q" data-open={open}>
      <h3 className="xpf-q-title">{q}</h3>
      <button type="button" className="xpf-trigger" onClick={() => setOpen((v) => !v)} aria-expanded={open}>
        <span className="xpf-close">Close</span>
        <span className="xpf-view">View</span>
      </button>
      <div className="xpf-content" style={{ height: h }}>
        <div ref={body} className="xpf-answer">
          <p>{answer}</p>
        </div>
      </div>
      <div className="xpf-sep" />
    </div>
  );
}

export function Advantages() {
  const root = useShow();
  const shareUrl = encodeURIComponent(a.share.url);
  return (
    <section ref={root} className="xpa" id="warehouse">
      <div className="xpa-wrapper">
        <div className="xpa-header" data-show>
          <h2 className="xpa-title">{a.title}</h2>
          <p className="xpa-description">{a.description}</p>
        </div>
        <div className="xpa-content">
          <h2 className="xpa-title xpa-content-title" data-show>
            {a.benefitsTitle}
          </h2>
          {a.benefits.map((b) => (
            <div key={b.title} className="xpa-step" data-show>
              <h3 className="xpa-step-title">{b.title}</h3>
              <p className="xpa-step-info">{b.info}</p>
            </div>
          ))}
          {a.ctas.map((c) => (
            <div key={c.label} className="xpa-cta" data-show>
              <span className="xpa-cta-note">{c.note}</span>
              <a className="xpa-cta-button" href={c.href} target={c.href.startsWith('http') ? '_blank' : undefined} rel="noreferrer">
                {c.label}
              </a>
            </div>
          ))}
        </div>

        <div className="xpf">
          <h2 className="xpf-title">{a.faqTitle}</h2>
          <div className="xpf-sep xpf-sep-top" />
          <div className="xpf-list">
            {a.faq.map((f) => (
              <FaqItem key={f.q} q={f.q} answer={f.a} />
            ))}
          </div>
        </div>

        <div className="xpa-footer">
          <div className="xpa-share">
            <p>{a.share.label}</p>
            <div>
              <a href={`https://www.linkedin.com/sharing/share-offsite/?url=${shareUrl}`} target="_blank" rel="noreferrer" aria-label="Share on LinkedIn">
                <svg viewBox="0 0 24 24" aria-hidden>
                  <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9h4v12H3zM9 9h3.8v1.7h.05c.53-1 1.83-2.05 3.77-2.05C20.6 8.65 21 11.2 21 14.5V21h-4v-5.8c0-1.4-.03-3.2-1.95-3.2-1.95 0-2.25 1.5-2.25 3.1V21H9z" />
                </svg>
              </a>
              <a href={`https://x.com/intent/tweet?url=${shareUrl}`} target="_blank" rel="noreferrer" aria-label="Share on X">
                <svg viewBox="0 0 24 24" aria-hidden>
                  <path d="M17.75 3h3.07l-6.7 7.66L22 21h-6.17l-4.83-6.32L5.47 21H2.4l7.17-8.2L2 3h6.33l4.37 5.77zm-1.08 16.2h1.7L7.4 4.73H5.58z" />
                </svg>
              </a>
            </div>
          </div>
          <div className="xpa-footer-subtitle">{a.footerSubtitle}</div>
          <div className="xpa-footer-title">{a.footerTitle}</div>
          <button type="button" className="xpa-restart" onClick={() => window.dispatchEvent(new Event('xp:restart'))}>
            <span>{a.restart}</span>
          </button>
          <p className="xpa-credit">{a.credit}</p>
        </div>
      </div>
    </section>
  );
}
