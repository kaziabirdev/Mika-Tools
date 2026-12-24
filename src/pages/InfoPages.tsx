import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Coffee, Github, Mail, MessageCircle, ShieldCheck, Twitter } from 'lucide-react';
import { TOOLS } from '../registry/tools';

export const CONTACT_EMAIL = 'admin@mika-ai.xyz';
export const WHATSAPP_DISPLAY = '+880 1729-728454';
export const WHATSAPP_URL = 'https://wa.me/8801729728454';

function PageShell({ title, intro, children }: { title: string; intro: string; children: ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-3xl">
      <nav aria-label="Breadcrumb" className="mb-4 text-sm text-muted-2">
        <Link className="hover:text-violet-600 dark:hover:text-violet-300" to="/">Home</Link>
        <span aria-hidden="true"> / </span>
        <span aria-current="page">{title}</span>
      </nav>
      <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{title}</h1>
      <p className="mt-3 text-base leading-relaxed text-neutral-700 dark:text-neutral-300">{intro}</p>
      <div className="mt-8 space-y-8">{children}</div>
    </div>
  );
}

function Section({ heading, children }: { heading: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-neutral-200 bg-white/70 p-6 dark:border-neutral-800 dark:bg-neutral-900/50">
      <h2 className="text-lg font-bold tracking-tight">{heading}</h2>
      <div className="mt-3 space-y-3 text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">{children}</div>
    </section>
  );
}

const linkCls = 'font-semibold text-violet-700 underline-offset-2 hover:underline dark:text-violet-300';

export function AboutPage() {
  return (
    <PageShell
      title="About Mika Tools"
      intro={`Mika Tools is a collection of ${TOOLS.length} free online tools that run 100% in your browser — no uploads, no sign-up, no ads. Your files and text never leave your device.`}
    >
      <Section heading="Why Mika Tools exists">
        <p>
          Most free tool websites upload your files to a server, show ads, add watermarks or ask you
          to create an account. Mika Tools does the opposite: every calculator, PDF tool, image
          editor, developer utility and generator here runs locally in your browser tab. Close the
          tab and nothing of yours remains anywhere.
        </p>
        <p>
          The goal is simple — one fast, private, honest toolbox for everyday tasks, usable by anyone
          in the world on any device, completely free.
        </p>
      </Section>
      <Section heading="Who builds it">
        <p>
          Mika Tools is built by <strong>Kazi Abir</strong>, an independent developer creating
          offline, CPU-first AI software for Windows — including{' '}
          <a className={linkCls} href="https://mika-ai.xyz" target="_blank" rel="noopener noreferrer">Mika AI</a>,{' '}
          LipiVoice Pro and Zerixa. The same philosophy runs through all of it: no GPU, no cloud,
          your data stays yours.
        </p>
        <p>
          You can see the projects on{' '}
          <a className={linkCls} href="https://github.com/kaziabirdev" target="_blank" rel="noopener noreferrer">
            GitHub (kaziabirdev)
          </a>{' '}
          and follow updates on{' '}
          <a className={linkCls} href="https://x.com/kazi_abir_labs" target="_blank" rel="noopener noreferrer">
            X (@kazi_abir_labs)
          </a>.
        </p>
      </Section>
      <Section heading="Support the project">
        <p>
          Mika Tools is free and stays free. If it saves you time, you can support development with
          a coffee — it genuinely helps keep new tools coming.
        </p>
        <a
          href="https://buymeacoffee.com/mika_ai"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-full bg-amber-400 px-5 py-2.5 text-sm font-bold text-amber-950 shadow-sm transition hover:bg-amber-300"
        >
          <Coffee className="h-4 w-4" /> Buy me a coffee
        </a>
      </Section>
    </PageShell>
  );
}

export function ContactPage() {
  const cards = [
    {
      icon: Mail,
      title: 'Email',
      value: CONTACT_EMAIL,
      note: 'Best for bug reports, tool requests and questions.',
      href: `mailto:${CONTACT_EMAIL}`,
      external: false,
    },
    {
      icon: MessageCircle,
      title: 'WhatsApp',
      value: WHATSAPP_DISPLAY,
      note: 'Quick messages — tap to start a chat.',
      href: WHATSAPP_URL,
      external: true,
    },
    {
      icon: Github,
      title: 'GitHub',
      value: 'github.com/kaziabirdev',
      note: 'Source code, projects and issue reports.',
      href: 'https://github.com/kaziabirdev',
      external: true,
    },
    {
      icon: Twitter,
      title: 'X (Twitter)',
      value: '@kazi_abir_labs',
      note: 'Updates on Mika AI, Mika Tools and new releases.',
      href: 'https://x.com/kazi_abir_labs',
      external: true,
    },
  ];
  return (
    <PageShell
      title="Contact"
      intro="Found a bug, want a new tool, or just want to say hello? Reach out any of these ways — every message is read by the developer."
    >
      <div className="grid gap-4 sm:grid-cols-2">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <a
              key={c.title}
              href={c.href}
              {...(c.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              className="group rounded-2xl border border-neutral-200 bg-white/70 p-6 transition hover:border-violet-300 hover:shadow-md dark:border-neutral-800 dark:bg-neutral-900/50 dark:hover:border-violet-700"
            >
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-violet-50 text-violet-700 dark:bg-violet-400/10 dark:text-violet-300">
                <Icon className="h-5 w-5" />
              </span>
              <h2 className="mt-4 font-bold tracking-tight">{c.title}</h2>
              <p className="mt-1 break-words text-sm font-semibold text-violet-700 group-hover:underline dark:text-violet-300">{c.value}</p>
              <p className="mt-2 text-sm leading-relaxed text-muted-2">{c.note}</p>
            </a>
          );
        })}
      </div>
      <Section heading="Reporting a bug">
        <p>
          Please include the tool name, what you entered, what you expected and what happened instead.
          A screenshot helps a lot. Never send private files — a description is enough, since every
          tool runs locally on your device.
        </p>
      </Section>
    </PageShell>
  );
}

export function PrivacyPage() {
  return (
    <PageShell
      title="Privacy Policy"
      intro="Short version: your files and text never leave your device. This page explains exactly what does and does not happen when you use Mika Tools."
    >
      <Section heading="Your content stays on your device">
        <p>
          <ShieldCheck className="mr-1.5 inline h-4 w-4 text-emerald-500" />
          Every tool runs 100% locally in your browser. Files you open (images, PDFs, audio,
          documents) and text you type are processed on your device only — they are never uploaded
          to any server, and we cannot see them.
        </p>
      </Section>
      <Section heading="No accounts, no personal data">
        <p>
          Mika Tools has no sign-up, no accounts and no forms that collect personal information.
          We do not ask for your name, email or payment details anywhere on this site.
        </p>
      </Section>
      <Section heading="Anonymous visit counting">
        <p>
          To understand which tools are useful, we count anonymous visits with{' '}
          <a className={linkCls} href="https://www.goatcounter.com" target="_blank" rel="noopener noreferrer">GoatCounter</a>,
          a privacy-friendly analytics service. It uses no cookies, collects no personal data and
          does not track you across websites. We only see aggregate numbers such as page views,
          country, browser and referrer.
        </p>
      </Section>
      <Section heading="Local storage on your device">
        <p>
          Your favorites, recently used tools and theme preference are saved in your browser's
          local storage so the site remembers them for you. This data stays on your device, is
          never sent to us, and you can clear it any time in your browser settings.
        </p>
      </Section>
      <Section heading="External links">
        <p>
          Links to external sites — such as Buy Me a Coffee (donations) and GitHub — take you to
          services with their own privacy policies. Nothing is shared with them by Mika Tools;
          anything you do there is between you and that service.
        </p>
      </Section>
      <Section heading="Questions">
        <p>
          Privacy questions are welcome at{' '}
          <a className={linkCls} href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> or via the{' '}
          <Link className={linkCls} to="/contact">contact page</Link>.
        </p>
      </Section>
    </PageShell>
  );
}

export function TermsPage() {
  return (
    <PageShell
      title="Terms of Use"
      intro="Mika Tools is free to use. These terms keep things fair and clear for everyone."
    >
      <Section heading="Free, as-is">
        <p>
          All {TOOLS.length} tools are provided free of charge, "as is", without warranty of any
          kind. We work hard to keep every tool accurate and working, but we cannot guarantee that
          results are error-free or fit for a particular purpose.
        </p>
      </Section>
      <Section heading="Estimates are not professional advice">
        <p>
          Health, finance, legal and similar calculators provide estimates and general information
          only. They are not medical, financial, legal or other professional advice. Always verify
          important decisions with a qualified professional.
        </p>
      </Section>
      <Section heading="Your responsibility">
        <p>
          You are responsible for how you use the tools and their outputs — including checking
          results before relying on them, and making sure your use complies with the laws that
          apply to you. Keep backups of important files before editing them with any tool.
        </p>
      </Section>
      <Section heading="Acceptable use">
        <p>
          Do not use Mika Tools to break the law, harm others, or abuse the service (for example
          automated scraping that degrades it for everyone). Tools that generate documents, IDs or
          similar outputs must only be used for lawful purposes such as testing and design mockups.
        </p>
      </Section>
      <Section heading="Changes">
        <p>
          Tools and these terms may be updated over time. Continued use of the site means you
          accept the current version.
        </p>
      </Section>
      <Section heading="Contact">
        <p>
          Questions about these terms: <a className={linkCls} href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>{' '}
          or the <Link className={linkCls} to="/contact">contact page</Link>.
        </p>
      </Section>
    </PageShell>
  );
}
