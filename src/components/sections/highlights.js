import React, { useEffect, useMemo, useRef, useState } from 'react';
import styled from 'styled-components';
import { srConfig } from '@config';
import sr from '@utils/sr';
import { usePrefersReducedMotion } from '@hooks';
import { useLanguage } from '../../context/LanguageContext';
import { getCopy } from '../../i18n/getCopy';
import highlights from '../../data/highlights';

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

function formatTenureParts(parts, labels) {
  const chunks = [];
  if (parts.years > 0) {
    chunks.push(`${parts.years} ${parts.years === 1 ? labels.year : labels.years}`);
  }
  if (parts.months > 0) {
    chunks.push(`${parts.months} ${parts.months === 1 ? labels.month : labels.months}`);
  }
  chunks.push(`${parts.days} ${parts.days === 1 ? labels.day : labels.days}`);
  return chunks.join(', ');
}

const StyledHighlightsSection = styled.section`
  max-width: 700px;

  .stats {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 28px 40px;
    margin: 0 0 36px;

    @media (max-width: 480px) {
      grid-template-columns: 1fr;
      gap: 22px;
    }
  }

  .stat-value {
    margin: 0 0 6px;
    color: var(--green);
    font-family: var(--font-mono);
    font-size: clamp(22px, 4vw, 32px);
    font-weight: 600;
    line-height: 1.25;
  }

  .stat-label {
    margin: 0;
    color: var(--slate);
    font-family: var(--font-mono);
    font-size: var(--fz-xs);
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

  useEffect(() => {
    const tick = () => setNow(new Date());
    const id = window.setInterval(tick, 60 * 60 * 1000);
    return () => window.clearInterval(id);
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

  const tenure = useMemo(() => {
    const start = new Date(`${highlights.careerStart}T00:00:00`);
    return formatTenureParts(diffYmd(start, now), tenureLabels);
  }, [now, tenureLabels]);

  return (
    <StyledHighlightsSection id="highlights" ref={revealContainer}>
      <h2 className="numbered-heading">{getCopy(t, 'highlights.title', 'Track Record')}</h2>

      <div className="stats">
        <div>
          <p className="stat-value">{highlights.freelanceProjects}</p>
          <p className="stat-label">
            {getCopy(t, 'highlights.freelanceLabel', 'Freelancing projects')}
          </p>
        </div>
        <div>
          <p className="stat-value">{tenure}</p>
          <p className="stat-label">
            {getCopy(t, 'highlights.experienceLabel', 'Professional experience')}
          </p>
        </div>
      </div>

      <div className="panels">
        <div>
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

        <div>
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
