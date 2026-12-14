import React, { useState, useEffect } from 'react';
import { CSSTransition, TransitionGroup } from 'react-transition-group';
import styled from 'styled-components';
import { navDelay, loaderDelay } from '@utils';
import { usePrefersReducedMotion } from '@hooks';
import { useLanguage } from '../../context/LanguageContext';
import { getCopy } from '../../i18n/getCopy';
import highlights from '../../data/highlights';
import TravelMap from '../travel-map';
import TravelStats from '../travel-stats';

function completedYears(startIso) {
  const start = new Date(`${startIso}T00:00:00`);
  const now = new Date();
  let years = now.getFullYear() - start.getFullYear();
  const monthDelta = now.getMonth() - start.getMonth();
  if (monthDelta < 0 || (monthDelta === 0 && now.getDate() < start.getDate())) {
    years -= 1;
  }
  return Math.max(0, years);
}

const StyledHeroSection = styled.section`
  ${({ theme }) => theme.mixins.flexCenter};
  position: relative;
  flex-direction: column;
  align-items: flex-start;
  min-height: 100vh;
  height: 100vh;
  padding: 0;

  .hero-map {
    position: absolute;
    z-index: 0;
    top: 0;
    bottom: 0;
    left: 50%;
    width: 100vw;
    margin-left: -50vw;
    overflow: hidden;
    pointer-events: none;
    -webkit-mask-image: linear-gradient(
      90deg,
      rgba(0, 0, 0, 0.5) 0%,
      rgba(0, 0, 0, 0.82) 20%,
      #000 46%
    );
    mask-image: linear-gradient(90deg, rgba(0, 0, 0, 0.5) 0%, rgba(0, 0, 0, 0.82) 20%, #000 46%);
  }

  .hero-copy {
    position: relative;
    z-index: 1;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    justify-content: center;
    width: 100%;
    min-height: 100%;
  }

  .hero-travel {
    position: absolute;
    z-index: 2;
    /* Just right of Pakistan, above Indonesia, as in the reference crop */
    top: 26%;
    left: calc(78.5vw - (100vw - 100%) / 2);
    right: auto;
    display: flex;
    align-items: stretch;
    gap: 16px;
    pointer-events: none;

    &::before {
      content: '';
      width: 1px;
      flex-shrink: 0;
      background-color: var(--light-slate);
      opacity: 0.85;
    }

    @media (max-width: 768px) {
      position: static;
      right: auto;
      align-self: flex-end;
      margin-top: 36px;
    }
  }

  @media (max-height: 700px) and (min-width: 700px), (max-width: 360px) {
    height: auto;
    padding-top: var(--nav-height);
  }

  h1 {
    margin: 0 0 30px 4px;
    color: var(--green);
    font-family: var(--font-mono);
    font-size: clamp(var(--fz-sm), 5vw, var(--fz-md));
    font-weight: 400;

    @media (max-width: 480px) {
      margin: 0 0 20px 2px;
    }
  }

  h3 {
    margin-top: 5px;
    color: var(--slate);
    line-height: 0.9;
  }

  p {
    margin: 20px 0 0;
    max-width: 540px;
  }

  .intro-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 36px;
    width: 100%;
    max-width: 860px;
    margin-top: 20px;

    p {
      margin: 0;
      flex: 1;
    }

    @media (max-width: 768px) {
      flex-direction: column;
      align-items: flex-start;
      gap: 24px;
    }
  }

  .hero-stats {
    display: flex;
    align-items: center;
    gap: 22px;
    flex-shrink: 0;
  }

  .hero-stat {
    display: flex;
    flex-direction: column;
    min-width: 96px;

    strong {
      color: var(--lightest-slate);
      font-size: clamp(52px, 6vw, 68px);
      font-weight: 700;
      line-height: 1;
      letter-spacing: -0.02em;
      white-space: nowrap;
    }

    span {
      margin-top: 6px;
      color: var(--slate);
      font-family: var(--font-sans);
      font-size: var(--fz-sm);
      line-height: 1.2;
    }
  }

  .hero-stats__rule {
    width: 1px;
    align-self: stretch;
    min-height: 48px;
    background-color: var(--light-slate);
    opacity: 0.35;
  }

  .email-link {
    ${({ theme }) => theme.mixins.bigButton};
    margin-top: 50px;
  }
`;

const Hero = () => {
  const [isMounted, setIsMounted] = useState(false);
  const [playIntro, setPlayIntro] = useState(true);
  const prefersReducedMotion = usePrefersReducedMotion();
  const { t } = useLanguage();

  useEffect(() => {
    if (prefersReducedMotion) {
      setIsMounted(true);
      setPlayIntro(false);
      return;
    }

    const timeout = setTimeout(() => setIsMounted(true), navDelay);
    return () => clearTimeout(timeout);
  }, [prefersReducedMotion]);

  const one = <h1>{getCopy(t, 'hero.greeting')}</h1>;
  const two = <h2 className="big-heading">Nauman Ilyas.</h2>;
  const three = <h3 className="big-heading">{getCopy(t, 'hero.headline')}</h3>;
  const withPlus = value => `${String(value).replace(/\s*\+$/, '')}+`;
  const yearsExp = withPlus(completedYears(highlights.careerStart));
  const projectsStat = withPlus(highlights.freelanceProjects);
  const four = (
    <div className="intro-row">
      <p>
        {getCopy(t, 'hero.introBefore')}{' '}
        <a href="https://www.convert.com/" target="_blank" rel="noreferrer">
          Convert
        </a>
        {getCopy(t, 'hero.introAfter')}
      </p>
      <div className="hero-stats">
        <div className="hero-stat">
          <strong>{yearsExp}</strong>
          <span>{getCopy(t, 'hero.yearsExp', 'Years Exp.')}</span>
        </div>
        <div className="hero-stats__rule" aria-hidden="true" />
        <div className="hero-stat">
          <strong>{projectsStat}</strong>
          <span>{getCopy(t, 'hero.projectsLabel', 'Projects')}</span>
        </div>
      </div>
    </div>
  );
  const five = (
    <a className="email-link" href="/resume.pdf" target="_blank" rel="noreferrer">
      {getCopy(t, 'hero.resumeCta')}
    </a>
  );

  const items = [one, two, three, four, five];

  return (
    <StyledHeroSection>
      <div className="hero-map" aria-hidden="true">
        <TravelMap variant="backdrop" />
      </div>
      <div className="hero-copy">
        {prefersReducedMotion ? (
          <>
            {items.map((item, i) => (
              <div key={i}>{item}</div>
            ))}
          </>
        ) : (
          <TransitionGroup component={null}>
            {isMounted &&
              items.map((item, i) => (
                <CSSTransition
                  key={i}
                  classNames={playIntro ? 'fadeup' : ''}
                  timeout={playIntro ? loaderDelay : 0}
                  appear={false}
                  onEntered={i === items.length - 1 ? () => setPlayIntro(false) : undefined}>
                  <div style={{ transitionDelay: playIntro ? `${i + 1}00ms` : '0ms' }}>{item}</div>
                </CSSTransition>
              ))}
          </TransitionGroup>
        )}
        <div className="hero-travel">
          <TravelStats />
        </div>
      </div>
    </StyledHeroSection>
  );
};

export default Hero;
