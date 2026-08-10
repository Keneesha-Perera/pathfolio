'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { signup } from '@/lib/api';
import { saveAuth } from '@/lib/auth';

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await signup(name, email, password);
      saveAuth(data.token, data.user);
      router.push('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F7F4EC] px-6">
      <div className="w-full max-w-sm">
        <p className="font-[family-name:var(--font-mono)] text-xs tracking-widest text-[#C97B3B] uppercase mb-2 text-center">
          Pathfolio
        </p>
        <h1 className="font-[family-name:var(--font-display)] italic text-3xl text-[#1B2430] text-center mb-1">
          Start your trail
        </h1>
        <p className="text-sm text-[#6B6659] text-center mb-8">
          Track your skills, projects, and growth
        </p>

        <div className="bg-white p-7 rounded-lg border border-[#DCD5C4]">
          {error && (
            <div className="mb-4 p-3 bg-red-50 text-red-700 rounded text-sm border border-red-100">
              {error}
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
                className="w-full px-3 py-2 border border-[#DCD5C4] rounded-md text-[#1B2430] placeholder:text-[#9C9587] focus:outline-none focus:ring-2 focus:ring-[#2A3B52] focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1 text-[#1B2430]">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-3 py-2 border border-[#DCD5C4] rounded-md text-[#1B2430] placeholder:text-[#9C9587] focus:outline-none focus:ring-2 focus:ring-[#2A3B52] focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1 text-[#1B2430]">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                className="w-full px-3 py-2 border border-[#DCD5C4] rounded-md text-[#1B2430] placeholder:text-[#9C9587] focus:outline-none focus:ring-2 focus:ring-[#2A3B52] focus:border-transparent"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#2A3B52] text-white font-medium py-2 rounded-md hover:bg-[#1F2C3E] transition-colors disabled:opacity-50"
            >
              {loading ? 'Creating account...' : 'Sign up'}
            </button>
          </form>
        </div>

        <p className="mt-6 text-center text-sm text-[#6B6659]">
          Already have an account?{' '}
          <a href="/login" className="text-[#2A3B52] font-medium hover:underline">
            Log in
          </a>
        </p>
      </div>
    </div>
  );
}