import React, { useEffect, useMemo, useRef, useState } from 'react';
import styled from 'styled-components';
import { srConfig } from '@config';
import sr from '@utils/sr';
import { usePrefersReducedMotion } from '@hooks';
import { useLanguage } from '../../context/LanguageContext';
import { getCopy } from '../../i18n/getCopy';
import highlights from '../../data/highlights';
import CountUp from '../count-up';

function diffYmd(from, to) {
  let years = to.getFullYear() - from.getFullYear();
  let months = to.getMonth() - from.getMonth();
  let days = to.getDate() - from.getDate();

  if (days < 0) {
    const daysInPrevMonth = new Date(to.getFullYear(), to.getMonth(), 0).getDate();
    days += daysInPrevMonth;
    months -= 1;
  }

  if (months < 0) {
    years -= 1;
    months += 12;
  }

  return { years, months, days };
}

function msUntilNextLocalMidnight() {
  const now = new Date();
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 1);
  return Math.max(1000, next.getTime() - now.getTime());
}

const StyledHighlightsSection = styled.section`
  max-width: 700px;

  .stats {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 16px;
    margin: 0 0 36px;

    @media (max-width: 480px) {
      grid-template-columns: 1fr;
    }
  }

  .stat-card {
    ${({ theme }) => theme.mixins.boxShadow};
    min-height: 140px;
    background-color: var(--light-navy);
    border: 1px solid rgba(100, 255, 218, 0.12);
    border-radius: var(--border-radius);
    padding: 22px 20px;

    &:hover,
    &:focus-within {
      border-color: rgba(100, 255, 218, 0.55);
      box-shadow: 0 20px 30px -15px var(--navy-shadow);
    }
  }

  .stat-card--hero {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
  }

  .stat-value {
    margin: 0 0 8px;
    color: var(--green);
    font-family: var(--font-mono);
    font-size: clamp(22px, 4vw, 30px);
    font-weight: 600;
    line-height: 1.3;
  }

  .stat-card--hero .stat-value {
    font-size: clamp(40px, 7vw, 56px);
    font-weight: 700;
    letter-spacing: -0.03em;
    line-height: 1;
    margin-bottom: 10px;
  }

  .stat-tenure {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 8px 10px;
    margin: 0 0 12px;
    width: 100%;
  }

  .stat-tenure__part {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    min-width: 0;
  }

  .stat-tenure__number {
    margin: 0;
    color: var(--green);
    font-family: var(--font-mono);
    /* Match the 50+ hero digit size */
    font-size: clamp(40px, 7vw, 56px);
    font-weight: 700;
    letter-spacing: -0.03em;
    line-height: 1;
  }

  .stat-tenure__unit {
    margin: 4px 0 0;
    color: var(--slate);
    font-family: var(--font-mono);
    font-size: clamp(10px, 2.2vw, var(--fz-xs));
    line-height: 1.2;
    text-transform: lowercase;
  }

  .stat-label {
    margin: 0;
    color: var(--slate);
    font-family: var(--font-mono);
    font-size: var(--fz-xs);
  }

  .stat-card--experience {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
  }

  .stat-card--hero .stat-label,
  .stat-card--experience .stat-label {
    text-align: center;
  }

  .panels {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 28px 40px;

    @media (max-width: 600px) {
      grid-template-columns: 1fr;
    }
  }

  .panel-title {
    margin: 0 0 14px;
    color: var(--lightest-slate);
    font-size: var(--fz-lg);
    font-weight: 600;
  }

  .panel-list {
    ${({ theme }) => theme.mixins.fancyList};
    font-size: var(--fz-sm);

    li {
      color: var(--slate);
      line-height: 1.45;

      a {
        ${({ theme }) => theme.mixins.inlineLink};
      }
    }
  }
`;

const Highlights = () => {
  const revealContainer = useRef(null);
  const prefersReducedMotion = usePrefersReducedMotion();
  const { t } = useLanguage();
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    if (prefersReducedMotion) {
      return;
    }
    sr.reveal(revealContainer.current, srConfig());
  }, []);

  // Refresh experience at local midnight so days keep counting up.
  useEffect(() => {
    let timeoutId;
    const schedule = () => {
      timeoutId = window.setTimeout(() => {
        setNow(new Date());
        schedule();
      }, msUntilNextLocalMidnight());
    };
    schedule();
    return () => window.clearTimeout(timeoutId);
  }, []);

  const tenureLabels = useMemo(
    () => ({
      year: getCopy(t, 'highlights.year', 'year'),
      years: getCopy(t, 'highlights.years', 'years'),
      month: getCopy(t, 'highlights.month', 'month'),
      months: getCopy(t, 'highlights.months', 'months'),
      day: getCopy(t, 'highlights.day', 'day'),
      days: getCopy(t, 'highlights.days', 'days'),
    }),
    [t],
  );

  const tenureParts = useMemo(() => {
    const start = new Date(`${highlights.careerStart}T00:00:00`);
    return diffYmd(start, now);
  }, [now]);

  return (
    <StyledHighlightsSection id="highlights" ref={revealContainer}>
      <h2 className="numbered-heading">{getCopy(t, 'highlights.title', 'Track Record')}</h2>

      <div className="stats focus-group">
        <div className="stat-card stat-card--hero focus-item">
          <p className="stat-value">
            <CountUp value={highlights.freelanceProjects} />
          </p>
          <p className="stat-label">
            {getCopy(t, 'highlights.freelanceLabel', 'Freelancing projects')}
          </p>
        </div>
        <div className="stat-card stat-card--experience focus-item">
          <div
            className="stat-tenure"
            aria-label={getCopy(t, 'highlights.experienceLabel', 'Professional experience')}>
            <div className="stat-tenure__part">
              <p className="stat-tenure__number">
                <CountUp value={tenureParts.years} />
              </p>
              <p className="stat-tenure__unit">
                {tenureParts.years === 1 ? tenureLabels.year : tenureLabels.years}
              </p>
            </div>
            <div className="stat-tenure__part">
              <p className="stat-tenure__number">
                <CountUp value={tenureParts.months} />
              </p>
              <p className="stat-tenure__unit">
                {tenureParts.months === 1 ? tenureLabels.month : tenureLabels.months}
              </p>
            </div>
            <div className="stat-tenure__part">
              <p className="stat-tenure__number">
                <CountUp value={tenureParts.days} />
              </p>
              <p className="stat-tenure__unit">
                {tenureParts.days === 1 ? tenureLabels.day : tenureLabels.days}
              </p>
            </div>
          </div>
          <p className="stat-label">
            {getCopy(t, 'highlights.experienceLabel', 'Professional experience')}
          </p>
        </div>
      </div>

      <div className="panels focus-group">
        <div className="focus-item">
          <h3 className="panel-title">{getCopy(t, 'highlights.certsTitle', 'Certifications')}</h3>
          <ul className="panel-list">
            {highlights.certifications.map(cert => {
              const label = cert.labelKey
                ? getCopy(t, cert.labelKey, cert.label)
                : getCopy(t, `highlights.certLabels.${cert.id}`, cert.label);
              return (
                <li key={cert.id}>
                  {cert.href ? (
                    <a href={cert.href} target="_blank" rel="noreferrer">
                      {label}
                    </a>
                  ) : (
                    label
                  )}
                </li>
              );
            })}
          </ul>
        </div>

        <div className="focus-item">
          <h3 className="panel-title">
            {getCopy(t, 'highlights.recognitionTitle', 'Recognition & feedback')}
          </h3>
          <ul className="panel-list">
            {highlights.recognitions.map(item => (
              <li key={item.id}>{getCopy(t, item.textKey, item.text)}</li>
            ))}
          </ul>
        </div>
      </div>
    </StyledHighlightsSection>
  );
};

export default Highlights;
