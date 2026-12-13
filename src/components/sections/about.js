import React, { useEffect, useRef, useState } from 'react';
import { StaticImage } from 'gatsby-plugin-image';
import styled from 'styled-components';
import { srConfig } from '@config';
import sr from '@utils/sr';
import { usePrefersReducedMotion } from '@hooks';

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
  max-width: 300px;

  @media (max-width: 768px) {
    margin: 50px auto 0;
    width: 70%;
  }

  .wrapper {
    ${({ theme }) => theme.mixins.boxShadow};
    display: block;
    position: relative;
    width: 100%;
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
const StyledGallery = styled.div`
  position: relative;
  margin-top: 70px;
  max-width: 760px;

  .frame {
    position: relative;
    border-radius: var(--border-radius);

    &:after {
      content: '';
      display: block;
      position: absolute;
      width: 100%;
      height: 100%;
      border: 2px solid var(--green);
      border-radius: var(--border-radius);
      top: 14px;
      left: 14px;
      z-index: -1;
    }
  }

  .shot {
    border-radius: var(--border-radius);
    overflow: hidden;

    &:first-child {
      position: relative;
    }

    &:last-child {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      opacity: 0;
      transition: opacity 1.2s ease-in-out;

      &.is-active {
        opacity: 1;
      }
    }

    .img {
      display: block;
      width: 100%;
      border-radius: var(--border-radius);
    }
  }

  .dots {
    display: flex;
    align-items: center;
    gap: 4px;
    margin-top: 28px;

    button {
      width: 28px;
      height: 28px;
      padding: 0;
      border: 0;
      background: transparent;
      cursor: pointer;

      &:before {
        content: '';
        display: block;
        width: 9px;
        height: 9px;
        margin: 0 auto;
        border-radius: 50%;
        background-color: var(--lightest-navy);
        transition: var(--transition);
      }

      &.is-active:before,
      &:hover:before,
      &:focus-visible:before {
        background-color: var(--green);
      }

      &:focus-visible {
        outline: none;
      }
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .shot:last-child {
      transition: none;
    }
  }
`;

const GALLERY_SLIDES = [
  {
    id: 'cafe',
    label: 'Nauman working on a laptop in a cafe',
  },
  {
    id: 'hills',
    label: 'Nauman sitting on a rocky hillside',
  },
];

const About = () => {
  const revealContainer = useRef(null);
  const prefersReducedMotion = usePrefersReducedMotion();
  const [activeSlide, setActiveSlide] = useState(0);
  const [galleryPaused, setGalleryPaused] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion) {
      return;
    }

    sr.reveal(revealContainer.current, srConfig());
  }, []);

  useEffect(() => {
    if (prefersReducedMotion || galleryPaused) {
      return undefined;
    }

    const id = setInterval(() => {
      setActiveSlide(current => (current + 1) % GALLERY_SLIDES.length);
    }, 6000);

    return () => clearInterval(id);
  }, [activeSlide, galleryPaused, prefersReducedMotion]);

  const skills = [
    'PHP (Laravel / Symfony)',
    'Node.js / TypeScript',
    'Python (FastAPI)',
    'React',
    'LLMs & prompt engineering',
    'Agentic workflows & MCP',
    'Retrieval algorithms',
    'TensorFlow / Keras',
    'MySQL / PostgreSQL',
    'AWS / Docker',
  ];

  return (
    <StyledAboutSection id="about" ref={revealContainer}>
      <h2 className="numbered-heading">About Me</h2>

      <div className="inner">
        <StyledText>
          <div>
            <p>
              Hey — I’m Nauman. I like building backends that stay out of the way until something
              breaks (and then making sure they don’t). I’ve spent the last 7+ years on APIs,
              Laravel/Symfony, and cloud-y product work with teams like{' '}
              <a href="https://www.coeus-solutions.com/">Coeus</a>,{' '}
              <a href="https://www.techloyce.com/">Techloyce</a>,{' '}
              <a href="https://www.soinskarisma.com/">Soins Karismä</a>, and right now{' '}
              <a href="https://www.convert.com/">Convert</a>.
            </p>

            <p>
              I also work with language models: prompt engineering, agentic workflows, retrieval,
              and MCP, plus TensorFlow, Keras, and OpenCV for the machine-learning side.
            </p>

            <p>
              Outside of code, I love exploring different countries and cultures. I’m currently in
              Spain on an EU Blue Card — and I’m open to more opportunities, whether that’s
              freelance/contractor work, part-time, or full-time.
            </p>

            <p>
              Say hi on <a href="https://www.linkedin.com/in/nauman-ilyas/">LinkedIn</a> anytime.
            </p>

            <p>
              Training certificates:{' '}
              <a
                href="/certificates/gdpr-data-processing-and-privacy.pdf"
                target="_blank"
                rel="noreferrer">
                GDPR &amp; data processing
              </a>
              ,{' '}
              <a
                href="/certificates/pci-data-security-awareness.pdf"
                target="_blank"
                rel="noreferrer">
                PCI data security
              </a>
              , and{' '}
              <a href="/certificates/privacy-essentials.pdf" target="_blank" rel="noreferrer">
                privacy essentials
              </a>
              .
            </p>

            <p>Here are a few technologies I’ve been working with recently:</p>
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
              width={500}
              quality={95}
              formats={['AUTO', 'WEBP', 'AVIF']}
              alt="Headshot of Nauman Ilyas"
            />
          </div>
        </StyledPic>
      </div>

      <StyledGallery
        role="region"
        aria-label="Photo gallery"
        onMouseEnter={() => setGalleryPaused(true)}
        onMouseLeave={() => setGalleryPaused(false)}
        onFocus={() => setGalleryPaused(true)}
        onBlur={event => {
          if (!event.currentTarget.contains(event.relatedTarget)) {
            setGalleryPaused(false);
          }
        }}>
        <div className="frame">
          <div
            className={activeSlide === 0 ? 'shot is-active' : 'shot'}
            aria-hidden={activeSlide !== 0}>
            <StaticImage
              className="img"
              src="../../images/gallery/cafe.jpg"
              width={1200}
              height={800}
              quality={90}
              formats={['AUTO', 'WEBP', 'AVIF']}
              alt={GALLERY_SLIDES[0].label}
            />
          </div>
          <div
            className={activeSlide === 1 ? 'shot is-active' : 'shot'}
            aria-hidden={activeSlide !== 1}>
            <StaticImage
              className="img"
              src="../../images/gallery/hills.jpg"
              width={1200}
              height={800}
              quality={90}
              formats={['AUTO', 'WEBP', 'AVIF']}
              alt={GALLERY_SLIDES[1].label}
            />
          </div>
        </div>
        <div className="dots">
          {GALLERY_SLIDES.map((slide, index) => (
            <button
              key={slide.id}
              type="button"
              className={activeSlide === index ? 'is-active' : undefined}
              aria-label={`Show photo: ${slide.label}`}
              aria-pressed={activeSlide === index}
              onClick={() => setActiveSlide(index)}
            />
          ))}
        </div>
      </StyledGallery>
    </StyledAboutSection>
  );
};

export default About;
