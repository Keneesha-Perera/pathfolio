'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getDirectory } from '@/lib/api';

interface DirectoryUser {
  id: number;
  name: string;
  email: string;
  createdAt: string;
  skills: {
    proficiency: string | null;
    category: string | null;
    skill: { name: string };
  }[];
  projects: {
    id: number;
    title: string;
    techStack: string[];
    link: string | null;
  }[];
}

export default function DirectoryPage() {
  const [users, setUsers] = useState<DirectoryUser[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const loadUsers = async (skillFilter?: string) => {
    setLoading(true);
    try {
      const data = await getDirectory(skillFilter);
      setUsers(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    (async () => {
      await loadUsers();
    })();
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    loadUsers(search.trim() || undefined);
  };

  const clearSearch = () => {
    setSearch('');
    loadUsers();
  };

  return (
    <div className="min-h-screen bg-[#F7F4EC]">
      <div className="max-w-3xl mx-auto px-6 py-10">
        <div className="flex justify-between items-start mb-2">
          <div>
            <p className="font-[family-name:var(--font-mono)] text-xs tracking-widest text-[#C97B3B] uppercase mb-1">
              Pathfolio
            </p>
            <h1 className="font-[family-name:var(--font-display)] italic text-4xl text-[#1B2430]">
              Directory
            </h1>
          </div>
          <Link
            href="/dashboard"
            className="text-sm font-medium text-[#2A3B52] hover:underline pt-1"
          >
            ← Back to dashboard
          </Link>
        </div>
        <p className="text-sm text-[#6B6659] mb-8">
          Browse everyone on Pathfolio, or search by skill
        </p>

        <form onSubmit={handleSearch} className="flex gap-2 mb-8">
          <input
            type="text"
            placeholder="Search by skill (e.g. React)"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 px-3 py-2 border border-[#DCD5C4] rounded-md text-sm text-[#1B2430] placeholder:text-[#9C9587] focus:outline-none focus:ring-2 focus:ring-[#2A3B52] focus:border-transparent bg-white"
          />
          <button
            type="submit"
            className="bg-[#2A3B52] text-white font-medium px-4 py-2 rounded-md text-sm hover:bg-[#1F2C3E] transition-colors"
          >
            Search
          </button>
          {search && (
            <button
              type="button"
              onClick={clearSearch}
              className="text-sm text-[#6B6659] hover:text-[#1B2430] px-2"
            >
              Clear
            </button>
          )}
        </form>

        {loading ? (
          <p className="text-[#9C9587]">Loading...</p>
        ) : users.length === 0 ? (
          <p className="text-[#9C9587] text-sm italic">No one found with that skill yet.</p>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {users.map((u) => (
              <div
                key={u.id}
                className="bg-white p-5 rounded-lg border border-[#DCD5C4]"
              >
                <div className="flex justify-between items-start mb-1">
                  <h2 className="font-[family-name:var(--font-display)] text-lg text-[#1B2430]">
                    {u.name}
                  </h2>
                  <span className="text-xs font-[family-name:var(--font-mono)] text-[#9C9587]">
                    {u.projects.length} project{u.projects.length !== 1 ? 's' : ''}
                  </span>
                </div>

                <a
                  href={`mailto:${u.email}`}
                  className="text-xs text-[#2A3B52] hover:underline block mb-3"
                >
                  {u.email}
                </a>

                {u.skills.length === 0 ? (
                  <p className="text-sm text-[#9C9587] italic">No skills listed yet.</p>
                ) : (
                  <div className="flex flex-wrap gap-1.5 mb-3">
                    {u.skills.map((s, i) => (
                      <span
                        key={i}
                        className="text-xs bg-[#E7EAEF] text-[#2A3B52] font-[family-name:var(--font-mono)] px-2 py-0.5 rounded border border-[#D6DCE3]"
                      >
                        {s.skill.name}
                      </span>
                    ))}
                  </div>
                )}

                {u.projects.length > 0 && (
                  <div className="pt-3 border-t border-[#EFEAE0] space-y-2">
                    {u.projects.map((p) => (
                      <div key={p.id}>
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium text-[#1B2430]">{p.title}</span>
                          {p.link && (
                            <a
                              href={p.link}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-xs text-[#2A3B52] hover:underline"
                            >
                              View →
                            </a>
                          )}
                        </div>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {p.techStack.map((tech) => (
                            <span
                              key={tech}
                              className="text-xs font-[family-name:var(--font-mono)] bg-[#F7F4EC] text-[#6B6659] px-1.5 py-0.5 rounded border border-[#DCD5C4]"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}