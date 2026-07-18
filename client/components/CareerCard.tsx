type Career = {
  _id: string;
  title: string;
  industry: string;
  description: string;
  requiredSkills: string[];
  score: number;
  averageSalaryUSD?: number;
  growthOutlook?: string;
};

const outlookColor: Record<string, string> = {
  high_growth: 'text-moss',
  growing: 'text-moss',
  stable: 'text-mist',
  declining: 'text-red-500',
};

export default function CareerCard({ career }: { career: Career }) {
  return (
    <div className="rounded-2xl border border-ink/10 bg-paper p-6 transition-shadow hover:shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-wide text-mist">{career.industry}</p>
          <h3 className="mt-1 font-display text-xl text-ink">{career.title}</h3>
        </div>
        <div className="shrink-0 rounded-full bg-moss/10 px-3 py-1 text-sm font-medium text-moss">
          {career.score}% match
        </div>
      </div>

      <p className="mt-3 text-sm leading-relaxed text-ink/70">{career.description}</p>

      <div className="mt-4 flex flex-wrap gap-2">
        {career.requiredSkills.map((skill) => (
          <span
            key={skill}
            className="rounded-full border border-ink/15 px-2.5 py-1 text-xs text-ink/70"
          >
            {skill}
          </span>
        ))}
      </div>

      <div className="mt-4 flex items-center gap-4 text-xs text-ink/60">
        {career.averageSalaryUSD && (
          <span>Avg. salary: ${career.averageSalaryUSD.toLocaleString()}</span>
        )}
        {career.growthOutlook && (
          <span className={outlookColor[career.growthOutlook] || 'text-mist'}>
            {career.growthOutlook.replace('_', ' ')} outlook
          </span>
        )}
      </div>
    </div>
  );
}
