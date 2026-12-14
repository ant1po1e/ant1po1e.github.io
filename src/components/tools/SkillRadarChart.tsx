import React, { useEffect, useMemo, useRef, useState } from 'react';

export interface SkillValues {
  accuracy: number;
  speed: number;
  jack: number;
  stamina: number;
  tech: number;
  release: number;
  reading: number;
}

export interface ThemeColors {
  name: string;
  primary: string;
  secondary: string;
  accent: string;
}

interface SkillDef {
  key: keyof SkillValues;
  label: string;
}

const SKILLS: SkillDef[] = [
  { key: 'accuracy', label: 'ACC' },
  { key: 'speed', label: 'SPD' },
  { key: 'jack', label: 'JCK' },
  { key: 'stamina', label: 'STA' },
  { key: 'tech', label: 'TEC' },
  { key: 'release', label: 'LN' },
  { key: 'reading', label: 'RDG' },
];

const SIZE = 260;
const CENTER = SIZE / 2;
const MAX_RADIUS = 90;

interface SkillRadarChartProps {
  skills: SkillValues;
  setSkills: React.Dispatch<React.SetStateAction<SkillValues>>;
  themeColors: ThemeColors;
}

interface ActiveSkill {
  key: keyof SkillValues;
  index: number;
}

export const SkillRadarChart: React.FC<SkillRadarChartProps> = ({ skills, setSkills, themeColors }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const [activeSkill, setActiveSkill] = useState<ActiveSkill | null>(null);

  const getAxisPoint = (radius: number, index: number) => {
    const angle = (Math.PI * 2 * index) / SKILLS.length - Math.PI / 2;
    return { x: CENTER + radius * Math.cos(angle), y: CENTER + radius * Math.sin(angle) };
  };

  const getSkillPoint = (value: number, index: number) => getAxisPoint((value / 100) * MAX_RADIUS, index);

  const polygonPoints = useMemo(
    () => SKILLS.map((skill, index) => {
      const point = getSkillPoint(skills[skill.key], index);
      return `${point.x},${point.y}`;
    }).join(' '),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [skills]
  );

  const updateSkillValue = (clientX: number, clientY: number, skillKey: keyof SkillValues, index: number) => {
    if (!svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const scaleX = rect.width > 0 ? SIZE / rect.width : 1;
    const scaleY = rect.height > 0 ? SIZE / rect.height : 1;
    const mouseX = (clientX - rect.left) * scaleX;
    const mouseY = (clientY - rect.top) * scaleY;
    const dx = mouseX - CENTER;
    const dy = mouseY - CENTER;
    const angle = (Math.PI * 2 * index) / SKILLS.length - Math.PI / 2;
    const projected = dx * Math.cos(angle) + dy * Math.sin(angle);
    const value = Math.max(0, Math.min(100, Math.round((projected / MAX_RADIUS) * 100)));

    setSkills(prev => ({ ...prev, [skillKey]: value }));
  };

  useEffect(() => {
    const handleMove = (e: PointerEvent) => {
      if (!activeSkill) return;
      updateSkillValue(e.clientX, e.clientY, activeSkill.key, activeSkill.index);
    };
    const handleUp = () => setActiveSkill(null);

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleUp);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeSkill]);

  return (
    <div className="flex justify-center">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        className="w-full max-w-[260px] h-auto overflow-visible touch-none"
      >
        {/* Grid */}
        {[20, 40, 60, 80, 100].map(level => {
          const radius = (level / 100) * MAX_RADIUS;
          const points = SKILLS.map((_, index) => {
            const p = getAxisPoint(radius, index);
            return `${p.x},${p.y}`;
          }).join(' ');
          return <polygon key={level} points={points} fill="none" stroke="rgba(255,255,255,.08)" />;
        })}

        {/* Axis lines */}
        {SKILLS.map((skill, index) => {
          const point = getAxisPoint(MAX_RADIUS, index);
          return (
            <line
              key={skill.key}
              x1={CENTER}
              y1={CENTER}
              x2={point.x}
              y2={point.y}
              stroke="rgba(255,255,255,.08)"
            />
          );
        })}

        {/* Filled area */}
        <polygon
          points={polygonPoints}
          fill={themeColors.primary}
          fillOpacity="0.25"
          stroke={themeColors.primary}
          strokeWidth="2"
        />

        {/* Handles + labels */}
        {SKILLS.map((skill, index) => {
          const point = getSkillPoint(skills[skill.key], index);
          const labelPoint = getAxisPoint(MAX_RADIUS + 24, index);

          return (
            <g key={skill.key}>
              <text x={labelPoint.x} y={labelPoint.y - 6} textAnchor="middle" fill="#fff" fontSize="10" fontWeight="700">
                {skill.label}
              </text>
              <text x={labelPoint.x} y={labelPoint.y + 9} textAnchor="middle" fill={themeColors.primary} fontSize="9" fontWeight="600">
                {skills[skill.key]}
              </text>

              <circle
                cx={point.x}
                cy={point.y}
                r="7"
                fill={themeColors.primary}
                stroke="#fff"
                strokeWidth="2"
                className="cursor-grab active:cursor-grabbing"
                onPointerDown={(e) => {
                  e.preventDefault();
                  setActiveSkill({ key: skill.key, index });
                }}
              />
            </g>
          );
        })}

        <circle cx={CENTER} cy={CENTER} r="4" fill="#ffffff" />
      </svg>
    </div>
  );
};
