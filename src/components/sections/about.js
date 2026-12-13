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
  .skills-categories {
    display: flex;
    flex-direction: column;
    gap: 22px;
    margin-top: 20px;
  }

  .skills-category__title {
    margin: 0 0 12px;
    color: var(--green);
    font-family: var(--font-mono);
    font-size: var(--fz-xs);
    font-weight: 400;
  }

  ul.skills-list {
    display: grid;
    grid-template-columns: repeat(2, minmax(140px, 200px));
    grid-gap: 0 10px;
    padding: 0;
    margin: 0;
    overflow: hidden;
    list-style: none;

    @media (min-width: 900px) {
      grid-template-columns: repeat(4, minmax(140px, 200px));
      grid-gap: 0 18px;
    }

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

  const skillCategories = [
    {
      id: 'ai',
      title: getCopy(t, 'about.skillsAi', 'AI'),
      items: [
        'LLMs & prompt engineering',
        'Agentic workflows & MCP',
        'Retrieval algorithms',
        'TensorFlow / Keras',
        'OpenCV',
        'Embeddings & RAG',
        'Model evaluation',
        'Computer vision',
      ],
    },
    {
      id: 'languages',
      title: getCopy(t, 'about.skillsLanguages', 'Languages'),
      items: [
        'Python',
        'JavaScript',
        'TypeScript',
        'PHP',
        'SQL',
        'HTML / CSS',
        'Bash / Shell',
        'C / C++',
        'GraphQL',
        'JSON / YAML',
        'Markdown',
        'Dockerfile',
      ],
    },
    {
      id: 'backend',
      title: getCopy(t, 'about.skillsBackend', 'Backend & frontend'),
      items: [
        'FastAPI',
        'Laravel / Symfony',
        'Node.js',
        'React',
        'Django',
        'MySQL / PostgreSQL',
        'REST APIs',
        'Webhooks',
      ],
    },
    {
      id: 'security',
      title: getCopy(t, 'about.skillsSecurity', 'Security & privacy'),
      items: [
        'Secure API design',
        'OAuth / JWT auth',
        'HIPAA / GDPR practices',
        'Privacy controls',
        'Auth hardening',
        'PCI awareness',
        'Input validation',
        'Secrets management',
      ],
    },
    {
      id: 'infra',
      title: getCopy(t, 'about.skillsInfra', 'Infrastructure & hardware'),
      items: [
        'AWS / Docker',
        'Networking',
        'Arduino programming',
        'Linux servers',
        'CI / CD',
        'CDN / Cloudflare',
        'Redis',
        'Monitoring',
      ],
    },
  ];

  const altSeaside = getCopy(t, 'about.photoAltSeaside', 'Nauman Ilyas by the seaside');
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

            <div className="skills-categories">
              {skillCategories.map(category => (
                <div className="skills-category" key={category.id}>
                  <h3 className="skills-category__title">{category.title}</h3>
                  <ul className="skills-list" aria-label={category.title}>
                    {category.items.map(item => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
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
