'use client';

import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';

interface Skill {
  skillId: number;
  proficiency: string | null;
  category: string | null;
  skill: { id: number; name: string };
}

const proficiencyToValue = (p: string | null): number => {
  if (p === 'Advanced') return 3;
  if (p === 'Intermediate') return 2;
  if (p === 'Beginner') return 1;
  return 1;
};

export default function SkillChart({ skills }: { skills: Skill[] }) {
  if (skills.length === 0) return null;

  const categoryMap = new Map<string, { total: number; count: number }>();

  skills.forEach((s) => {
    const category = s.category || 'Other';
    const value = proficiencyToValue(s.proficiency);
    const existing = categoryMap.get(category);
    if (existing) {
      existing.total += value;
      existing.count += 1;
    } else {
      categoryMap.set(category, { total: value, count: 1 });
    }
  });

  const chartData = Array.from(categoryMap.entries()).map(([category, { total, count }]) => ({
    category,
    level: Math.round((total / count) * 10) / 10,
  }));

  const skillBarData = skills.map((s) => ({
    name: s.skill.name,
    level: proficiencyToValue(s.proficiency),
  }));

  return (
    <div className="bg-white p-6 rounded-xl border border-[#E5E1D8] shadow-sm">
      <h2 className="text-lg font-semibold mb-1 text-[#1A1A1A]">Skill Overview</h2>
      <p className="text-sm text-[#8A877D] mb-4">
        {chartData.length >= 3 ? 'Average proficiency by category' : 'Proficiency by skill'}
      </p>

      {chartData.length >= 3 ? (
        <ResponsiveContainer width="100%" height={280}>
          <RadarChart data={chartData}>
            <PolarGrid stroke="#E5E1D8" />
            <PolarAngleAxis dataKey="category" tick={{ fill: '#5B5952', fontSize: 12 }} />
            <PolarRadiusAxis domain={[0, 3]} tickCount={4} tick={{ fill: '#8A877D', fontSize: 10 }} />
            <Radar dataKey="level" stroke="#4F46E5" fill="#4F46E5" fillOpacity={0.25} />
          </RadarChart>
        </ResponsiveContainer>
      ) : (
        <ResponsiveContainer width="100%" height={Math.max(180, skillBarData.length * 40)}>
          <BarChart data={skillBarData} layout="vertical" margin={{ left: 10 }}>
            <CartesianGrid stroke="#E5E1D8" horizontal={false} />
            <XAxis type="number" domain={[0, 3]} ticks={[1, 2, 3]} tick={{ fill: '#8A877D', fontSize: 11 }} />
            <YAxis type="category" dataKey="name" tick={{ fill: '#5B5952', fontSize: 12 }} width={90} />
            <Bar dataKey="level" fill="#4F46E5" radius={[0, 4, 4, 0]} barSize={16} />
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}