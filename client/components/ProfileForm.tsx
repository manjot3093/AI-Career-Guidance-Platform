'use client';

import { useState } from 'react';
import { X } from 'lucide-react';

type ProfileFormValue = {
  academicBackground: { degree: string; fieldOfStudy: string };
  skills: { name: string; proficiency: string }[];
  interests: string[];
};

export default function ProfileForm({
  initial,
  onSave,
  saving,
}: {
  initial: ProfileFormValue;
  onSave: (value: ProfileFormValue) => void;
  saving: boolean;
}) {
  const [degree, setDegree] = useState(initial.academicBackground?.degree || '');
  const [fieldOfStudy, setFieldOfStudy] = useState(initial.academicBackground?.fieldOfStudy || '');
  const [skills, setSkills] = useState(initial.skills || []);
  const [skillInput, setSkillInput] = useState('');
  const [interests, setInterests] = useState<string[]>(initial.interests || []);
  const [interestInput, setInterestInput] = useState('');

  const addSkill = () => {
    const name = skillInput.trim();
    if (!name) return;
    setSkills([...skills, { name, proficiency: 'intermediate' }]);
    setSkillInput('');
  };

  const addInterest = () => {
    const value = interestInput.trim().toLowerCase();
    if (!value || interests.includes(value)) return;
    setInterests([...interests, value]);
    setInterestInput('');
  };

  return (
    <div className="rounded-2xl border border-ink/10 bg-paper p-6">
      <h2 className="font-display text-xl text-ink">Your profile</h2>
      <p className="mt-1 text-sm text-ink/60">
        The more accurate this is, the sharper your recommendations.
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div>
          <label className="text-sm font-medium text-ink/80">Degree</label>
          <input
            value={degree}
            onChange={(e) => setDegree(e.target.value)}
            placeholder="e.g. B.Tech"
            className="focus-ring mt-1 w-full rounded-lg border border-ink/20 bg-paper px-3 py-2 text-sm text-ink"
          />
        </div>
        <div>
          <label className="text-sm font-medium text-ink/80">Field of study</label>
          <input
            value={fieldOfStudy}
            onChange={(e) => setFieldOfStudy(e.target.value)}
            placeholder="e.g. Computer Science"
            className="focus-ring mt-1 w-full rounded-lg border border-ink/20 bg-paper px-3 py-2 text-sm text-ink"
          />
        </div>
      </div>

      <div className="mt-6">
        <label className="text-sm font-medium text-ink/80">Skills</label>
        <div className="mt-2 flex gap-2">
          <input
            value={skillInput}
            onChange={(e) => setSkillInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
            placeholder="e.g. Python, SQL, Figma"
            className="focus-ring w-full rounded-lg border border-ink/20 bg-paper px-3 py-2 text-sm text-ink"
          />
          <button
            type="button"
            onClick={addSkill}
            className="focus-ring shrink-0 rounded-lg border border-ink/20 px-4 text-sm text-ink hover:border-ink/40"
          >
            Add
          </button>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {skills.map((s, i) => (
            <span
              key={`${s.name}-${i}`}
              className="flex items-center gap-1 rounded-full bg-moss/10 px-3 py-1 text-xs text-moss"
            >
              {s.name}
              <button onClick={() => setSkills(skills.filter((_, idx) => idx !== i))} aria-label={`Remove ${s.name}`}>
                <X size={12} />
              </button>
            </span>
          ))}
        </div>
      </div>

      <div className="mt-6">
        <label className="text-sm font-medium text-ink/80">Interests</label>
        <div className="mt-2 flex gap-2">
          <input
            value={interestInput}
            onChange={(e) => setInterestInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addInterest())}
            placeholder="e.g. software, design, finance"
            className="focus-ring w-full rounded-lg border border-ink/20 bg-paper px-3 py-2 text-sm text-ink"
          />
          <button
            type="button"
            onClick={addInterest}
            className="focus-ring shrink-0 rounded-lg border border-ink/20 px-4 text-sm text-ink hover:border-ink/40"
          >
            Add
          </button>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {interests.map((val, i) => (
            <span
              key={val}
              className="flex items-center gap-1 rounded-full bg-gold/15 px-3 py-1 text-xs text-ink/80"
            >
              {val}
              <button onClick={() => setInterests(interests.filter((_, idx) => idx !== i))} aria-label={`Remove ${val}`}>
                <X size={12} />
              </button>
            </span>
          ))}
        </div>
      </div>

      <button
        onClick={() =>
          onSave({
            academicBackground: { degree, fieldOfStudy },
            skills,
            interests,
          })
        }
        disabled={saving}
        className="focus-ring mt-8 rounded-full bg-ink px-6 py-3 text-sm font-medium text-paper hover:bg-ink/90 disabled:opacity-60 transition-colors"
      >
        {saving ? 'Saving…' : 'Save & get matches'}
      </button>
    </div>
  );
}
