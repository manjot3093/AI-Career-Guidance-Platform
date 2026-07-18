import Link from 'next/link';

export default function Home() {
  return (
    <div>
      {/* Hero */}
      <section className="mx-auto max-w-6xl px-6 pb-16 pt-16 sm:pt-24">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <p className="mb-4 text-sm uppercase tracking-[0.2em] text-moss">
              For students choosing what's next
            </p>
            <h1 className="font-display text-5xl leading-[1.05] text-ink sm:text-6xl">
              Every skill you have
              <br />
              is a path somewhere.
            </h1>
            <p className="mt-6 max-w-md text-lg leading-relaxed text-ink/70">
              Wayfind reads your academic background, skills, and interests, then maps
              them onto real career paths — with an AI counselor on call whenever you
              want to talk it through.
            </p>
            <div className="mt-8 flex gap-4">
              <Link
                href="/register"
                className="focus-ring rounded-full bg-ink px-6 py-3 text-sm font-medium text-paper hover:bg-ink/90 transition-colors"
              >
                Map your path
              </Link>
              <Link
                href="/login"
                className="focus-ring rounded-full border border-ink/20 px-6 py-3 text-sm font-medium text-ink hover:border-ink/40 transition-colors"
              >
                I already have an account
              </Link>
            </div>
          </div>

          {/* Signature element: a branching trail diagram, representing many
              possible careers forking from one shared starting point (the student). */}
          <div className="relative">
            <svg viewBox="0 0 480 380" className="w-full" role="img" aria-label="Branching career paths diagram">
              <circle cx="40" cy="190" r="7" fill="#25493F" />
              <g stroke="#25493F" strokeWidth="1.6" fill="none" opacity="0.55">
                <path d="M40,190 C120,190 120,60 240,60" />
                <path d="M40,190 C120,190 130,130 260,130" />
                <path d="M40,190 C110,190 140,190 300,190" />
                <path d="M40,190 C120,190 130,250 260,250" />
                <path d="M40,190 C120,190 120,320 240,320" />
              </g>
              {[
                { x: 240, y: 60, label: 'Data & Analytics' },
                { x: 260, y: 130, label: 'Software' },
                { x: 300, y: 190, label: 'Design' },
                { x: 260, y: 250, label: 'Finance' },
                { x: 240, y: 320, label: 'Engineering' },
              ].map((n, i) => (
                <g key={i}>
                  <circle cx={n.x} cy={n.y} r="6" fill="#C79A3D" />
                  <text
                    x={n.x + 14}
                    y={n.y + 4}
                    fontSize="13"
                    fill="#12191A"
                    fontFamily="Inter, ui-sans-serif"
                  >
                    {n.label}
                  </text>
                </g>
              ))}
              <text x="10" y="215" fontSize="12" fill="#7C8B87" fontFamily="Inter, ui-sans-serif">
                you
              </text>
            </svg>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="border-t border-ink/10 bg-ink/[0.03]">
        <div className="mx-auto max-w-6xl px-6 py-16">
          <h2 className="font-display text-3xl text-ink">How it works</h2>
          <div className="mt-10 grid gap-10 sm:grid-cols-3">
            <div>
              <p className="font-display text-3xl text-gold">01</p>
              <h3 className="mt-2 font-medium text-ink">Tell us where you stand</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink/65">
                Skills, academic background, interests — a short profile, not a form marathon.
              </p>
            </div>
            <div>
              <p className="font-display text-3xl text-gold">02</p>
              <h3 className="mt-2 font-medium text-ink">Get ranked, explained matches</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink/65">
                A scoring engine matches you to real career paths; an AI counselor
                explains why each one fits, in plain language.
              </p>
            </div>
            <div>
              <p className="font-display text-3xl text-gold">03</p>
              <h3 className="mt-2 font-medium text-ink">Talk it through</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink/65">
                Chat with the counselor any time — your conversations are saved,
                so you can pick a thread back up days later.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
