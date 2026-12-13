import React, { useEffect, useRef } from 'react';
import { StaticImage } from 'gatsby-plugin-image';
import styled from 'styled-components';
import { srConfig } from '@config';
import sr from '@utils/sr';
import { usePrefersReducedMotion } from '@hooks';
import { useLanguage } from '../../context/LanguageContext';
import { getCopy } from '../../i18n/getCopy';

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
  max-width: 280px;
  align-self: start;

  @media (max-width: 768px) {
    margin: 50px auto 0;
    width: 70%;
  }

  .wrapper {
    ${({ theme }) => theme.mixins.boxShadow};
    display: block;
    position: relative;
    width: 100%;
    max-height: 220px;
    overflow: hidden;
    border-radius: var(--border-radius);
    background-color: var(--green);

    &:hover,
    &:focus {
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
      height: 220px;
      object-fit: cover;
      object-position: center 18%;
      border-radius: var(--border-radius);
      mix-blend-mode: multiply;
      filter: grayscale(100%) contrast(1);
      transition: var(--transition);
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
`;

const About = () => {
  const revealContainer = useRef(null);
  const prefersReducedMotion = usePrefersReducedMotion();
  const { t } = useLanguage();

  useEffect(() => {
    if (prefersReducedMotion) {
      return;
    }

    sr.reveal(revealContainer.current, srConfig());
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

        <StyledPic>
          <div className="wrapper">
            <StaticImage
              className="img"
              src="../../images/me.jpg"
              width={700}
              height={500}
              quality={95}
              formats={['AUTO', 'WEBP', 'AVIF']}
              alt={getCopy(t, 'about.photoAlt', 'Headshot of Nauman Ilyas')}
            />
          </div>
        </StyledPic>
      </div>
    </StyledAboutSection>
  );
};

export default About;
