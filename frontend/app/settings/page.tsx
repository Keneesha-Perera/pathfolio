'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { getUser, getToken, saveAuth } from '@/lib/auth';
import { updateProfile } from '@/lib/api';

export default function SettingsPage() {
  const router = useRouter();
  const [name, setName] = useState(() => getUser()?.name ?? '');
  const [email, setEmail] = useState(() => getUser()?.email ?? '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
  const token = getToken();
  const user = getUser();
  if (!token || !user) {
    router.push('/login');
  }
}, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const token = getToken();
      if (!token) throw new Error('Not logged in');

      const payload: {
        name?: string;
        email?: string;
        currentPassword?: string;
        newPassword?: string;
      } = { name, email };

      if (newPassword) {
        if (!currentPassword) {
          throw new Error('Enter your current password to set a new one');
        }
        payload.currentPassword = currentPassword;
        payload.newPassword = newPassword;
      }

      const updated = await updateProfile(payload, token);

      // Keep localStorage in sync with the new name/email
      saveAuth(token, updated);

      setSuccess('Profile updated.');
      setCurrentPassword('');
      setNewPassword('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F4EC] px-6 py-10">
      <div className="max-w-sm mx-auto">
        <Link
          href="/dashboard"
          className="text-sm font-medium text-[#2A3B52] hover:underline"
        >
          ← Back to dashboard
        </Link>

        <p className="font-[family-name:var(--font-mono)] text-xs tracking-widest text-[#C97B3B] uppercase mt-6 mb-2">
          Settings
        </p>
        <h1 className="font-[family-name:var(--font-display)] italic text-3xl text-[#1B2430] mb-8">
          Your account
        </h1>

        <div className="bg-white p-7 rounded-lg border border-[#DCD5C4]">
          {error && (
            <div className="mb-4 p-3 bg-red-50 text-red-700 rounded text-sm border border-red-100">
              {error}
            </div>
          )}
          {success && (
            <div className="mb-4 p-3 bg-[#E7EAEF] text-[#2A3B52] rounded text-sm border border-[#D6DCE3]">
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1 text-[#1B2430]">Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full px-3 py-2 border border-[#DCD5C4] rounded-md text-[#1B2430] focus:outline-none focus:ring-2 focus:ring-[#2A3B52] focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1 text-[#1B2430]">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-3 py-2 border border-[#DCD5C4] rounded-md text-[#1B2430] focus:outline-none focus:ring-2 focus:ring-[#2A3B52] focus:border-transparent"
              />
            </div>

            <div className="pt-4 border-t border-[#EFEAE0]">
              <p className="text-sm font-medium text-[#1B2430] mb-3">Change password</p>
              <p className="text-xs text-[#9C9587] mb-3">Leave blank to keep your current password</p>

              <div className="space-y-3">
                <input
                  type="password"
                  placeholder="Current password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full px-3 py-2 border border-[#DCD5C4] rounded-md text-[#1B2430] placeholder:text-[#9C9587] focus:outline-none focus:ring-2 focus:ring-[#2A3B52] focus:border-transparent"
                />
                <input
                  type="password"
                  placeholder="New password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  minLength={6}
                  className="w-full px-3 py-2 border border-[#DCD5C4] rounded-md text-[#1B2430] placeholder:text-[#9C9587] focus:outline-none focus:ring-2 focus:ring-[#2A3B52] focus:border-transparent"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#2A3B52] text-white font-medium py-2 rounded-md hover:bg-[#1F2C3E] transition-colors disabled:opacity-50"
            >
              {loading ? 'Saving...' : 'Save changes'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}