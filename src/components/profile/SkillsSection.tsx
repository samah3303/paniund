"use client";

interface SkillsSectionProps {
  skills: string[];
  newSkill: string;
  setNewSkill: (val: string) => void;
  addSkill: () => void;
  removeSkill: (skill: string) => void;
}

export default function SkillsSection({
  skills,
  newSkill,
  setNewSkill,
  addSkill,
  removeSkill,
}: SkillsSectionProps) {
  return (
    <div>
      <h2 className="text-lg font-bold text-nordic-text border-b border-slate-200 dark:border-slate-800 pb-2 mb-4">
        Skills
      </h2>

      <div className="flex gap-2 mb-3">
        <input
          type="text"
          value={newSkill}
          onChange={(e) => setNewSkill(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addSkill();
            }
          }}
          placeholder="Add a skill (e.g. React, TypeScript, Python)"
          className="flex-1 h-[var(--input-height)] px-3.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[4px] text-sm text-nordic-text focus:outline-none focus:border-nordic-primary"
        />
        <button
          type="button"
          onClick={addSkill}
          className="nordic-btn-yellow h-[var(--btn-height)] px-[var(--btn-px)] text-xs font-bold uppercase tracking-wide cursor-pointer rounded-[4px]"
        >
          + Add
        </button>
      </div>

      <div className="flex flex-wrap gap-2 min-h-16 border border-slate-200 dark:border-slate-800 p-[var(--card-padding)] bg-nordic-bg rounded-[4px]">
        {skills.map((skill) => (
          <span
            key={skill}
            className="inline-flex items-center gap-1.5 px-3 py-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold rounded-[4px] text-nordic-text shadow-2xs transition-all duration-150 ease-out hover:border-cyan-500/50"
          >
            {skill}
            <button
              type="button"
              onClick={() => removeSkill(skill)}
              className="text-nordic-neutral hover:text-nordic-error font-bold cursor-pointer ml-1"
            >
              ×
            </button>
          </span>
        ))}
        {skills.length === 0 && (
          <p className="text-xs text-nordic-neutral py-2">
            No skills added yet. Type a skill and click &ldquo;+ Add&rdquo; or scan a resume.
          </p>
        )}
      </div>
    </div>
  );
}
