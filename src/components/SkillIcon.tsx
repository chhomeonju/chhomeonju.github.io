import { Cpu, Database, Layers, Network, BarChart2, Brain, Activity, type LucideIcon } from 'lucide-react';

const brands: Record<string, string> = {
  Python: 'python', C: 'c', PyTorch: 'pytorch', TensorFlow: 'tensorflow',
  'Scikit-learn': 'scikitlearn', 'Hugging Face': 'huggingface',
  CUDA: 'nvidia', MySQL: 'mysql', 'Weights & Biases': 'weightsandbiases',
  Git: 'git', Linux: 'linux', Docker: 'docker', Conda: 'anaconda', LaTeX: 'latex',
  MATLAB: 'matlab', Bash: 'gnubash',
  JavaScript: 'javascript', TypeScript: 'typescript', 'React & React Native': 'react', Expo: 'expo', Supabase: 'supabase',
  HTML: 'html5', CSS: 'css3',
};
const symbols: Record<string, LucideIcon> = {
  SQL: Database, PEFT: Layers,
  'Multi-GPU Training': Cpu, 'Distributed Training': Network, LMDB: Database,
  TensorBoard: BarChart2,
  NeuroAI: Brain, EEGDash: Activity,
};

const flags: Record<string, { code: string; file: string }> = {
  Korean: { code: 'KR', file: 'kr.svg' },
  English: { code: 'US', file: 'us.svg' },
};

export function SkillIcon({ skill }: { skill: string }) {
  if (flags[skill]) {
    const { code, file } = flags[skill];
    return (
      <span className="skill-flag-wrap" aria-hidden="true">
        <img src={`/assets/icons/${file}`} alt="" className="skill-flag-img" />
        <span className="skill-flag-code">{code}</span>
      </span>
    );
  }
  if (skill === 'EEGLAB') return <span className="skill-icon eeglab-icon" aria-hidden="true"><img src="/assets/icons/eeglab.jpg" alt="" /></span>;
  const neuroLogos: Record<string, string> = { 'MNE-Python': 'mne-python.svg', SPM: 'spm.png', fMRIPrep: 'fmriprep.svg', Nilearn: 'nilearn.png', Braindecode: 'braindecode.svg', MOABB: 'moabb.svg' };
  const noWordmark = new Set(['fMRIPrep', 'Nilearn']);
  if (neuroLogos[skill]) return <img className={`skill-icon neuro-logo${noWordmark.has(skill) ? '' : ' neuro-wordmark'}`} src={`/assets/icons/${neuroLogos[skill]}`} alt="" aria-hidden="true" width={44} height={26} />;
  if (brands[skill]) return <img className="skill-icon" src={`/assets/icons/${brands[skill]}.svg`} alt="" aria-hidden="true" width={22} height={22} />;
  const Icon = symbols[skill] ?? Layers;
  return <Icon className="skill-icon skill-symbol" size={22} strokeWidth={1.7} aria-hidden="true" />;
}
