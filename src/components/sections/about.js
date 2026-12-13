import React, { useEffect, useRef, useState } from 'react';
import { StaticImage } from 'gatsby-plugin-image';
import styled from 'styled-components';
import { srConfig } from '@config';
import sr from '@utils/sr';
import { usePrefersReducedMotion } from '@hooks';
import { useLanguage } from '../../context/LanguageContext';
import { getCopy } from '../../i18n/getCopy';

const DESKTOP_COLLAGE_MQ = '(min-width: 769px)';

const StyledAboutSection = styled.section`
  max-width: 900px;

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
  /* room for the overlapping small frame */
  padding-bottom: 67px;

  @media (max-width: 1080px) {
    max-width: 356px;
  }

  /* Tablet/phone: About is one column — hide collage entirely */
  @media (max-width: 768px) {
    display: none;
  }

  .frame {
    ${({ theme }) => theme.mixins.boxShadow};
    display: block;
    position: relative;
    width: 100%;
    overflow: hidden;
    border-radius: var(--border-radius);
    background-color: var(--green);
    transition: var(--transition);

    &:hover,
    &:focus-within {
      outline: 0;
      transform: translate(-4px, -4px);

      &:after {
        transform: translate(8px, 8px);
      }

      .img {
        filter: none;
        mix-blend-mode: normal;
      }
    }

    .img {
      position: relative;
      width: 100%;
      height: 100%;
      border-radius: var(--border-radius);
      mix-blend-mode: multiply;
      /* Teal multiply over slate-900 — keep photos crisp, not muddy */
      filter: grayscale(100%) contrast(1.05) brightness(100%);
      transition: var(--transition);
    }

    .img img,
    .img [data-main-image] {
      object-fit: cover !important;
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
      top: 14px;
      left: 14px;
      z-index: -1;
    }
  }

  .frame-large {
    height: 404px;
    z-index: 1;

    /* Full-colour on hover is fine; never cover the overlapping headshot */
    &:hover,
    &:focus-within {
      z-index: 1;
    }

    .gatsby-image-wrapper,
    .img {
      height: 404px !important;
    }

    .img img,
    .img [data-main-image] {
      /* Seaside portrait: keep full face inside the larger frame */
      object-position: 40% 18% !important;
    }

    @media (max-width: 1080px) {
      height: 356px;

      .gatsby-image-wrapper,
      .img {
        height: 356px !important;
      }
    }
  }

  .frame-small {
    position: absolute;
    /* Sit on the lower-right corner so the large face stays clear */
    width: 52%;
    height: 226px;
    right: 0;
    bottom: 0;
    z-index: 2;

    &:hover,
    &:focus-within {
      z-index: 3;
    }

    .gatsby-image-wrapper,
    .img {
      height: 226px !important;
    }

    .img img,
    .img [data-main-image] {
      /* Studio headshot: keep full head, face, and shoulders */
      object-position: center 28% !important;
    }

    @media (max-width: 1080px) {
      height: 202px;

      .gatsby-image-wrapper,
      .img {
        height: 202px !important;
      }
    }
  }
`;

const About = () => {
  const revealContainer = useRef(null);
  const prefersReducedMotion = usePrefersReducedMotion();
  const { t } = useLanguage();
  const [showCollage, setShowCollage] = useState(() => {
    if (typeof window === 'undefined') {
      return false;
    }
    return window.matchMedia(DESKTOP_COLLAGE_MQ).matches;
  });

  useEffect(() => {
    if (prefersReducedMotion) {
      return;
    }

    sr.reveal(revealContainer.current, srConfig());
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) {
      return undefined;
    }
    const mq = window.matchMedia(DESKTOP_COLLAGE_MQ);
    const apply = () => setShowCollage(mq.matches);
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

  const altStudio = getCopy(t, 'about.photoAlt', 'Studio headshot of Nauman Ilyas');
  const altSeaside = getCopy(t, 'about.photoAltSeaside', 'Nauman Ilyas by the seaside');

  return (
    <StyledAboutSection id="about" ref={revealContainer}>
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

        {showCollage && (
          <StyledPic>
            <div className="frame frame-large">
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
            <div className="frame frame-small">
              <StaticImage
                className="img"
                src="../../images/me.jpg"
                width={400}
                quality={95}
                formats={['AUTO', 'WEBP', 'AVIF']}
                alt={altStudio}
                imgStyle={{ objectFit: 'cover', objectPosition: 'center 28%' }}
              />
            </div>
          </StyledPic>
        )}
      </div>
    </StyledAboutSection>
  );
};

export default About;
