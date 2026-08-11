'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { getUser, getToken, logout } from '@/lib/auth';
import {
  getUserSkills,
  getUserProjects,
  deleteProject,
  updateProject,
  deleteUserSkill,
} from '@/lib/api';
import AddSkillForm from './AddSkillForm';
import AddProjectForm from './AddProjectForm';
import SkillChart from './SkillChart';
import SkillGapAnalyzer from './SkillGapAnalyzer';

interface Skill {
  skillId: number;
  proficiency: string | null;
  category: string | null;
  skill: { id: number; name: string };
}

interface Project {
  id: number;
  title: string;
  description: string | null;
  techStack: string[];
  link: string | null;
}

function Waypoint({ index }: { index: string }) {
  return (
    <div className="flex flex-col items-center mr-5">
      <div className="w-8 h-8 rounded-full bg-[#2A3B52] text-[#F7F4EC] flex items-center justify-center text-xs font-[family-name:var(--font-mono)] shrink-0">
        {index}
      </div>
      <div className="w-px flex-1 border-l-2 border-dashed border-[#DCD5C4] mt-1" />
    </div>
  );
}

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<{ id: number; name: string; email: string } | null>(null);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingProjectId, setEditingProjectId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState({ title: '', description: '', techStack: '', link: '' });

  const loadData = async (currentUser: { id: number; name: string; email: string }) => {
    try {
      const [skillsData, projectsData] = await Promise.all([
        getUserSkills(currentUser.id),
        getUserProjects(currentUser.id),
      ]);
      setSkills(skillsData);
      setProjects(projectsData);
    } catch (err) {
      console.error('Failed to load dashboard data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const token = getToken();
    const currentUser = getUser();

    if (!token || !currentUser) {
      router.push('/login');
      return;
    }

    (async () => {
      setUser(currentUser);
      await loadData(currentUser);
    })();
  }, [router]);

  const handleRefresh = () => {
    if (user) loadData(user);
  };

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  const handleDeleteSkill = async (skillId: number) => {
    const token = getToken();
    if (!token) return;
    if (!confirm('Remove this skill from your profile?')) return;
    try {
      await deleteUserSkill(skillId, token);
      handleRefresh();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteProject = async (id: number) => {
    const token = getToken();
    if (!token) return;
    if (!confirm('Delete this project? This cannot be undone.')) return;
    try {
      await deleteProject(id, token);
      handleRefresh();
    } catch (err) {
      console.error(err);
    }
  };

  const startEditingProject = (p: Project) => {
    setEditingProjectId(p.id);
    setEditForm({
      title: p.title,
      description: p.description || '',
      techStack: p.techStack.join(', '),
      link: p.link || '',
    });
  };

  const cancelEditingProject = () => setEditingProjectId(null);

  const saveEditingProject = async (id: number) => {
    const token = getToken();
    if (!token) return;
    try {
      const techArray = editForm.techStack.split(',').map((t) => t.trim()).filter(Boolean);
      await updateProject(id, editForm.title, editForm.description, techArray, editForm.link, token);
      setEditingProjectId(null);
      handleRefresh();
    } catch (err) {
      console.error(err);
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-[#F7F4EC]">
      <div className="max-w-3xl mx-auto px-6 py-10">
        {/* Header */}
        <div className="flex justify-between items-start mb-2">
          <div>
            <p className="font-[family-name:var(--font-mono)] text-xs tracking-widest text-[#C97B3B] uppercase mb-1">
              Your trail
            </p>
            <h1 className="font-[family-name:var(--font-display)] italic text-4xl text-[#1B2430]">
              {user.name}
            </h1>
          </div>
          <div className="flex items-center gap-4 pt-1">
            <Link href="/directory" className="text-sm font-medium text-[#2A3B52] hover:underline">
              Directory
            </Link>
            <Link href="/settings" className="text-sm font-medium text-[#2A3B52] hover:underline">
              Settings
            </Link>
            <button
              onClick={handleLogout}
              className="text-sm font-medium text-[#6B6659] hover:text-red-700 transition-colors"
            >
              Log out
            </button>
          </div>
        </div>

        {loading ? (
          <p className="text-[#9C9587] mt-10">Loading your trail...</p>
        ) : (
          <div className="mt-10">
            {/* Waypoint 01 — Skills */}
            <div className="flex">
              <Waypoint index="01" />
              <div className="flex-1 pb-10">
                <h2 className="font-[family-name:var(--font-display)] text-xl text-[#1B2430] mb-1">
                  Skills
                </h2>
                <p className="text-sm text-[#6B6659] mb-4">What you bring to the trail</p>

                <div className="bg-white p-5 rounded-lg border border-[#DCD5C4]">
                  {skills.length === 0 ? (
                    <p className="text-[#9C9587] text-sm italic">
                      No skills logged yet — add your first below.
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {skills.map((s) => (
                        <span
                          key={s.skillId}
                          className="group flex items-center gap-1.5 px-3 py-1 bg-[#E7EAEF] text-[#2A3B52] font-[family-name:var(--font-mono)] text-xs rounded border border-[#D6DCE3]"
                        >
                          {s.skill.name}
                          {s.proficiency && ` · ${s.proficiency}`}
                          <button
                            onClick={() => handleDeleteSkill(s.skillId)}
                            className="opacity-50 hover:opacity-100 hover:text-red-700 transition-opacity"
                            title="Remove skill"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                  <AddSkillForm onSkillAdded={handleRefresh} />
                </div>
              </div>
            </div>

            {/* Waypoint 02 — Projects */}
            <div className="flex">
              <Waypoint index="02" />
              <div className="flex-1 pb-10">
                <h2 className="font-[family-name:var(--font-display)] text-xl text-[#1B2430] mb-1">
                  Projects
                </h2>
                <p className="text-sm text-[#6B6659] mb-4">What you have built along the way</p>

                <div className="bg-white p-5 rounded-lg border border-[#DCD5C4]">
                  {projects.length === 0 ? (
                    <p className="text-[#9C9587] text-sm italic">
                      No projects logged yet — add your first below.
                    </p>
                  ) : (
                    <div className="space-y-4">
                      {projects.map((p) =>
                        editingProjectId === p.id ? (
                          <div key={p.id} className="border border-[#D6DCE3] bg-[#E7EAEF] rounded-lg p-3 space-y-2">
                            <input
                              value={editForm.title}
                              onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                              className="w-full px-2 py-1 border border-[#DCD5C4] rounded text-sm"
                              placeholder="Title"
                            />
                            <textarea
                              value={editForm.description}
                              onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                              className="w-full px-2 py-1 border border-[#DCD5C4] rounded text-sm"
                              placeholder="Description"
                              rows={2}
                            />
                            <input
                              value={editForm.techStack}
                              onChange={(e) => setEditForm({ ...editForm, techStack: e.target.value })}
                              className="w-full px-2 py-1 border border-[#DCD5C4] rounded text-sm"
                              placeholder="Tech stack, comma separated"
                            />
                            <input
                              value={editForm.link}
                              onChange={(e) => setEditForm({ ...editForm, link: e.target.value })}
                              className="w-full px-2 py-1 border border-[#DCD5C4] rounded text-sm"
                              placeholder="Link"
                            />
                            <div className="flex gap-2">
                              <button
                                onClick={() => saveEditingProject(p.id)}
                                className="text-sm bg-[#2A3B52] text-white px-3 py-1 rounded hover:bg-[#1F2C3E]"
                              >
                                Save
                              </button>
                              <button
                                onClick={cancelEditingProject}
                                className="text-sm text-[#6B6659] hover:text-[#1B2430]"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div key={p.id} className="border-b border-[#EFEAE0] pb-4 last:border-0 last:pb-0">
                            <div className="flex justify-between items-start">
                              <h3 className="font-medium text-[#1B2430]">{p.title}</h3>
                              <div className="flex gap-2 text-xs">
                                <button onClick={() => startEditingProject(p)} className="text-[#2A3B52] hover:underline">
                                  Edit
                                </button>
                                <button onClick={() => handleDeleteProject(p.id)} className="text-red-700 hover:underline">
                                  Delete
                                </button>
                              </div>
                            </div>
                            {p.description && <p className="text-sm text-[#6B6659] mt-0.5">{p.description}</p>}
                            <div className="flex flex-wrap gap-1 mt-2">
                              {p.techStack.map((tech) => (
                                <span
                                  key={tech}
                                  className="text-xs font-[family-name:var(--font-mono)] bg-[#F7F4EC] text-[#6B6659] px-1.5 py-0.5 rounded border border-[#DCD5C4]"
                                >
                                  {tech}
                                </span>
                              ))}
                            </div>
                            {p.link && (
                              <a
                                href={p.link}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-xs text-[#2A3B52] hover:underline mt-2 inline-block"
                              >
                                View project →
                              </a>
                            )}
                          </div>
                        )
                      )}
                    </div>
                  )}
                  <AddProjectForm onProjectAdded={handleRefresh} />
                </div>
              </div>
            </div>

            {/* Waypoint 03 — Overview */}
            <div className="flex">
              <Waypoint index="03" />
              <div className="flex-1 pb-10">
                <h2 className="font-[family-name:var(--font-display)] text-xl text-[#1B2430] mb-1">
                  Overview
                </h2>
                <p className="text-sm text-[#6B6659] mb-4">Your skill profile at a glance</p>
                <SkillChart skills={skills} />
              </div>
            </div>

            {/* Waypoint 04 — Analysis */}
            <div className="flex">
              <div className="flex flex-col items-center mr-5">
                <div className="w-8 h-8 rounded-full bg-[#C97B3B] text-white flex items-center justify-center text-xs font-[family-name:var(--font-mono)] shrink-0">
                  04
                </div>
              </div>
              <div className="flex-1">
                <h2 className="font-[family-name:var(--font-display)] text-xl text-[#1B2430] mb-1">
                  Readiness
                </h2>
                <p className="text-sm text-[#6B6659] mb-4">Where the trail leads next</p>
                <SkillGapAnalyzer />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}