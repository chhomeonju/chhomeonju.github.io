import type { MouseEvent } from 'react';
import { ArrowDown } from 'lucide-react';
import { NeuralScene } from './NeuralScene';

/** Landing screen of version 2: the name on the left, a brain made of points on the right. */
export function HeroPoints({ onExplore }: { onExplore?: (e: MouseEvent<HTMLAnchorElement>) => void }) {
  return (
    <section className="hero-points" aria-label="Introduction">
      <div className="hp-copy">
        <p className="hp-role">M.S. Researcher at Korea University · PRML Lab</p>
        <h1 className="hp-name">Myeongju Cho</h1>
        <p className="hp-vision">Understanding Human Cognition &amp; Behavior Through Neuroimaging and AI</p>
        <p className="hp-subjects">Experienced in neural data processing and analysis, and developing models for neural decoding to understand human cognition.</p>
        <a className="hp-explore" href="#about" onClick={onExplore}>Explore my research <ArrowDown size={17} aria-hidden="true" /></a>
      </div>
      <NeuralScene />
      <div className="hero-bottom">
        <span className="hero-place">© 2026 Myeongju Cho</span>
        <div className="hero-contacts">
          <a href="mailto:mj_cho@korea.ac.kr">Email</a>
          <a href="https://github.com/Myeongjuuu" target="_blank" rel="noopener noreferrer">GitHub</a>
          <a href="https://www.linkedin.com/in/myeongju-cho-a690a0387/" target="_blank" rel="noopener noreferrer">LinkedIn</a>
        </div>
      </div>
    </section>
  );
}
