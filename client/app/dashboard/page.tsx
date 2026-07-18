'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import { isAuthenticated } from '@/lib/auth';
import ProfileForm from '@/components/ProfileForm';
import CareerCard from '@/components/CareerCard';

export default function DashboardPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<any>(null);
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [explanation, setExplanation] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push('/login');
      return;
    }
    (async () => {
      try {
        const { data } = await api.get('/profile');
        setProfile(data.profile);
        if (data.profile.onboardingCompleted) {
          await fetchRecommendations();
        }
      } catch {
        setError('Could not load your profile.');
      } finally {
        setLoading(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchRecommendations = async () => {
    try {
      const { data } = await api.get('/careers/recommendations');
      setRecommendations(data.recommendations);
      setExplanation(data.explanation);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Could not load recommendations yet.');
    }
  };

  const handleSave = async (value: any) => {
    setSaving(true);
    setError('');
    try {
      await api.put('/profile', value);
      await fetchRecommendations();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Could not save your profile.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="mx-auto max-w-6xl px-6 py-20 text-ink/60">Loading your dashboard…</div>;
  }

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <h1 className="font-display text-3xl text-ink">Your career map</h1>
      <p className="mt-2 text-ink/65">Update your profile any time — your matches recalculate instantly.</p>

      <div className="mt-10 grid gap-10 lg:grid-cols-[380px_1fr]">
        <ProfileForm
          initial={{
            academicBackground: profile?.academicBackground || {},
            skills: profile?.skills || [],
            interests: profile?.interests || [],
          }}
          onSave={handleSave}
          saving={saving}
        />

        <div>
          {error && (
            <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          )}

          {explanation && (
            <div className="mb-6 rounded-2xl border border-gold/30 bg-gold/10 p-5">
              <p className="text-xs font-medium uppercase tracking-wide text-ink/50">
                Your counselor's take
              </p>
              <p className="mt-2 text-sm leading-relaxed text-ink/80">{explanation}</p>
            </div>
          )}

          {recommendations.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2">
              {recommendations.map((career) => (
                <CareerCard key={career._id} career={career} />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-ink/20 p-10 text-center text-ink/50">
              Add a few skills and interests to see your matches.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
