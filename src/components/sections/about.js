import React, { useEffect, useRef, useState, Suspense } from 'react';
import { StaticImage } from 'gatsby-plugin-image';
import styled from 'styled-components';
import { srConfig } from '@config';
import sr from '@utils/sr';
import { usePrefersReducedMotion } from '@hooks';
import { useLanguage } from '../../context/LanguageContext';
import { getCopy } from '../../i18n/getCopy';

const TravelMap = React.lazy(() => import('../travel-map'));

const DESKTOP_PHOTO_MQ = '(min-width: 769px)';

const StyledAboutSection = styled.section`
  /* Fill the main content column (between side rails), not the 900px text column */
  max-width: none;
  width: 100%;

  .about-core {
    max-width: 1200px;
    margin: 0 auto;
  }

  .inner {
    display: grid;
    grid-template-columns: 3fr 2fr;
    grid-gap: 50px;

    @media (max-width: 768px) {
      display: block;
    }
  }
`;

const StyledText = styled.div`
  ul.skills-list {
    display: grid;
    grid-template-columns: repeat(2, minmax(140px, 200px));
    grid-gap: 0 10px;
    padding: 0;
    margin: 20px 0 0 0;
    overflow: hidden;
    list-style: none;

    li {
      position: relative;
      margin-bottom: 10px;
      padding-left: 20px;
      font-family: var(--font-mono);
      font-size: var(--fz-xs);

      &:before {
        content: '▹';
        position: absolute;
        left: 0;
        color: var(--green);
        font-size: var(--fz-sm);
        line-height: 12px;
      }
    }
  }
`;

const StyledPic = styled.div`
  position: relative;
  max-width: 404px;
  width: 100%;
  justify-self: start;
  align-self: start;
  display: flex;
  flex-direction: column;
  gap: 28px;

  @media (max-width: 1080px) {
    max-width: 356px;
  }

  @media (max-width: 768px) {
    display: none;
  }

  .wrapper {
    ${({ theme }) => theme.mixins.boxShadow};
    display: block;
    position: relative;
    width: 100%;
    height: 404px;
    border-radius: var(--border-radius);
    background-color: var(--green);

    @media (max-width: 1080px) {
      height: 356px;
    }

    &:hover,
    &:focus {
      outline: 0;

      &:after {
        top: 15px;
        left: 15px;
      }

      .img {
        filter: none;
        mix-blend-mode: normal;
      }
    }

    .img {
      position: relative;
      border-radius: var(--border-radius);
      mix-blend-mode: multiply;
      filter: grayscale(100%) contrast(1.05) brightness(100%);
      transition: var(--transition);
      height: 100% !important;

      img,
      [data-main-image] {
        object-fit: cover !important;
        object-position: 40% 18% !important;
      }
    }

    &:before,
    &:after {
      content: '';
      display: block;
      position: absolute;
      width: 100%;
      height: 100%;
      border-radius: var(--border-radius);
      transition: var(--transition);
    }

    &:before {
      top: 0;
      left: 0;
      background-color: var(--navy);
      mix-blend-mode: screen;
    }

    &:after {
      border: 2px solid var(--green);
      top: 20px;
      left: 20px;
      z-index: -1;
    }
  }

  /* EU Blue Card — same frame language as the profile photo */
  .eu-blue-card {
    ${({ theme }) => theme.mixins.boxShadow};
    position: relative;
    display: grid;
    grid-template-columns: 96px 1fr;
    gap: 16px;
    align-items: center;
    width: 100%;
    padding: 14px 16px;
    border-radius: var(--border-radius);
    background-color: var(--light-navy);

    &:after {
      content: '';
      position: absolute;
      top: 12px;
      left: 12px;
      width: 100%;
      height: 100%;
      border: 2px solid var(--green);
      border-radius: var(--border-radius);
      z-index: -1;
      transition: var(--transition);
      pointer-events: none;
    }

    &:hover:after {
      top: 8px;
      left: 8px;
    }
  }

  .eu-blue-card__photo {
    width: 96px;
    height: 120px;
    border-radius: var(--border-radius);
    overflow: hidden;
    background-color: var(--green);
    flex-shrink: 0;

    .img {
      height: 100% !important;
      mix-blend-mode: multiply;
      filter: grayscale(100%) contrast(1.05);

      img,
      [data-main-image] {
        object-fit: cover !important;
        object-position: 40% 18% !important;
      }
    }
  }

  .eu-blue-card__meta {
    min-width: 0;
    padding-right: 4px;
  }

  .eu-blue-card__label {
    margin: 0 0 8px;
    color: var(--green);
    font-family: var(--font-mono);
    font-size: var(--fz-xs);
    letter-spacing: 0.04em;
    text-transform: uppercase;
  }

  .eu-blue-card__name {
    margin: 0 0 6px;
    color: var(--lightest-slate);
    font-size: var(--fz-xl);
    font-weight: 600;
    line-height: 1.15;
  }

  .eu-blue-card__place {
    margin: 0;
    color: var(--slate);
    font-family: var(--font-mono);
    font-size: var(--fz-xs);
  }
`;

const StyledTravelMap = styled.div`
  margin-top: 50px;
  width: 100%;
  max-width: 100%;
  overflow-x: hidden;

  .map-caption {
    margin: 0 0 20px;
    color: var(--light-slate);
    font-family: var(--font-mono);
    font-size: var(--fz-sm);
    font-weight: 400;
    text-align: center;
  }

  .map-fallback {
    min-height: 220px;
    border-radius: var(--border-radius);
    background: var(--navy);
  }
`;

const About = () => {
  const revealContainer = useRef(null);
  const prefersReducedMotion = usePrefersReducedMotion();
  const { t } = useLanguage();
  const [showPhoto, setShowPhoto] = useState(() => {
    if (typeof window === 'undefined') {
      return false;
    }
    return window.matchMedia(DESKTOP_PHOTO_MQ).matches;
  });
  const [canLazyMap, setCanLazyMap] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion) {
      return;
    }

    sr.reveal(revealContainer.current, srConfig());
  }, []);

  useEffect(() => {
    setCanLazyMap(true);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) {
      return undefined;
    }
    const mq = window.matchMedia(DESKTOP_PHOTO_MQ);
    const apply = () => setShowPhoto(mq.matches);
    apply();
    if (mq.addEventListener) {
      mq.addEventListener('change', apply);
      return () => mq.removeEventListener('change', apply);
    }
    mq.addListener(apply);
    return () => mq.removeListener(apply);
  }, []);

  const skills = [
    'Python',
    'FastAPI',
    'Laravel / Symfony',
    'Node.js / TypeScript',
    'React',
    'Secure API design',
    'OAuth / JWT auth',
    'HIPAA / GDPR practices',
    'LLMs & prompt engineering',
    'Agentic workflows & MCP',
    'Retrieval algorithms',
    'TensorFlow / Keras',
    'MySQL / PostgreSQL',
    'AWS / Docker',
  ];

  const altSeaside = getCopy(t, 'about.photoAltSeaside', 'Nauman Ilyas by the seaside');
  const altCard = getCopy(t, 'about.euBlueCardPhotoAlt', 'Portrait of Nauman Ilyas');
  const euBlueCardLabel = getCopy(t, 'about.euBlueCardLabel', 'EU Blue Card');
  const euBlueCardName = getCopy(t, 'about.euBlueCardName', 'Nauman Ilyas');
  const euBlueCardPlace = getCopy(t, 'about.euBlueCardPlace', 'Spain');
  const mapCaption = getCopy(
    t,
    'about.mapCaption',
    'I love exploring different countries and cultures — here’s a rough map of where that’s taken me.',
  );

  return (
    <StyledAboutSection id="about" ref={revealContainer}>
      <div className="about-core">
        <h2 className="numbered-heading">{getCopy(t, 'about.title', 'About Me')}</h2>

        <div className="inner">
          <StyledText>
            <div>
              <p>
                {getCopy(t, 'about.p1Before')} <a href="https://www.coeus-solutions.com/">Coeus</a>,{' '}
                <a href="https://www.techloyce.com/">Techloyce</a>,{' '}
                <a href="https://www.soinskarisma.com/">Soins Karismä</a>,{' '}
                {getCopy(t, 'about.p1Now', 'and right now')}{' '}
                <a href="https://www.convert.com/">Convert</a> {getCopy(t, 'about.p1After')}
              </p>

              <p>{getCopy(t, 'about.p2')}</p>

              <p>{getCopy(t, 'about.p3')}</p>

              <p>{getCopy(t, 'about.p4')}</p>

              <p>
                {getCopy(t, 'about.p5Before')}{' '}
                <a href="https://www.linkedin.com/in/nauman-ilyas/">LinkedIn</a>{' '}
                {getCopy(t, 'about.p5After')}
              </p>

              <p>
                {getCopy(t, 'about.certsBefore')}{' '}
                <a
                  href="/certificates/gdpr-data-processing-and-privacy.pdf"
                  target="_blank"
                  rel="noreferrer">
                  {getCopy(t, 'about.certGdpr')}
                </a>
                ,{' '}
                <a
                  href="/certificates/pci-data-security-awareness.pdf"
                  target="_blank"
                  rel="noreferrer">
                  {getCopy(t, 'about.certPci')}
                </a>
                , {getCopy(t, 'about.certAnd', 'and')}{' '}
                <a href="/certificates/privacy-essentials.pdf" target="_blank" rel="noreferrer">
                  {getCopy(t, 'about.certPrivacy')}
                </a>
                .
              </p>

              <p>{getCopy(t, 'about.skillsIntro')}</p>
            </div>

            <ul className="skills-list">
              {skills && skills.map((skill, i) => <li key={i}>{skill}</li>)}
            </ul>
          </StyledText>

          {showPhoto && (
            <StyledPic>
              <div className="wrapper">
                <StaticImage
                  className="img"
                  src="../../images/me-seaside.jpg"
                  width={500}
                  quality={95}
                  formats={['AUTO', 'WEBP', 'AVIF']}
                  alt={altSeaside}
                  imgStyle={{ objectFit: 'cover', objectPosition: '40% 18%' }}
                />
              </div>

              <div className="eu-blue-card" aria-label={`${euBlueCardLabel} — ${euBlueCardName}`}>
                <div className="eu-blue-card__photo">
                  <StaticImage
                    className="img"
                    src="../../images/me-seaside.jpg"
                    width={192}
                    height={240}
                    quality={90}
                    formats={['AUTO', 'WEBP', 'AVIF']}
                    alt={altCard}
                    imgStyle={{ objectFit: 'cover', objectPosition: '40% 18%' }}
                  />
                </div>
                <div className="eu-blue-card__meta">
                  <p className="eu-blue-card__label">{euBlueCardLabel}</p>
                  <p className="eu-blue-card__name">{euBlueCardName}</p>
                  <p className="eu-blue-card__place">{euBlueCardPlace}</p>
                </div>
              </div>
            </StyledPic>
          )}
        </div>
      </div>

      <StyledTravelMap>
        <h3 className="map-caption">{mapCaption}</h3>
        {canLazyMap ? (
          <Suspense fallback={<div className="map-fallback" aria-hidden="true" />}>
            <TravelMap />
          </Suspense>
        ) : (
          <div className="map-fallback" aria-hidden="true" />
        )}
      </StyledTravelMap>
    </StyledAboutSection>
  );
};

export default About;
