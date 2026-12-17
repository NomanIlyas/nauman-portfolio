import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import { useStaticQuery, graphql } from 'gatsby';
import { GatsbyImage, getImage } from 'gatsby-plugin-image';
import styled from 'styled-components';
import sr from '@utils/sr';
import { srConfig } from '@config';
import { Icon } from '@components/icons';
import { usePrefersReducedMotion } from '@hooks';
import { useLanguage } from '../../context/LanguageContext';
import { getCopy } from '../../i18n/getCopy';

const PROJECTS_PER_SLIDE = 2;
const SLIDE_COUNT = 4;
const SLIDE_MS = 10000;

const StyledFeaturedSection = styled.section`
  position: relative;
  z-index: 1;

  /* Keep focused project content above the fixed right email rail */
  .focus-group > .focus-item:hover,
  .focus-group > .focus-item:focus-within {
    z-index: 12;
    transform: scale(1.015);
  }

  .slider-shell {
    position: relative;
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    gap: 22px;
    align-items: stretch;
    isolation: isolate;

    @media (max-width: 768px) {
      grid-template-columns: 1fr;
      gap: 24px;
    }
  }

  .slider-viewport {
    position: relative;
    z-index: 2;
    min-width: 0;
    overflow: visible;
    padding-right: 8px;
  }

  .slider-track {
    position: relative;
    width: 100%;
  }

  .slider-slide {
    ${({ theme }) => theme.mixins.resetList};
    width: 100%;
    margin: 0;
    padding: 0;
    transition: opacity 0.7s var(--easing), transform 0.7s var(--easing);

    &[data-active='false'] {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      opacity: 0;
      transform: translateY(-36px);
      pointer-events: none;
      visibility: hidden;
    }

    &[data-active='true'] {
      position: relative;
      opacity: 1;
      transform: translateY(0);
      visibility: visible;
      z-index: 1;
    }

    &[data-active='false'][data-exit='true'] {
      visibility: visible;
      opacity: 0;
      transform: translateY(36px);
    }

    @media (prefers-reduced-motion: reduce) {
      transition: opacity 0.2s ease;
      transform: none !important;
    }
  }

  .slider-dots {
    position: relative;
    z-index: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    /* Sit one step below the top project content, not beside its title/copy */
    justify-content: flex-start;
    align-self: start;
    gap: 16px;
    margin: 0;
    padding: clamp(220px, 32vh, 340px) 4px 8px;
    list-style: none;

    @media (max-width: 1080px) {
      padding-top: clamp(180px, 28vh, 280px);
    }

    @media (max-width: 768px) {
      flex-direction: row;
      justify-content: center;
      align-self: stretch;
      order: 2;
      padding: 8px 0 0;
    }
  }

  .slider-dot {
    display: block;
    width: 12px;
    height: 12px;
    padding: 0;
    border: 2px solid var(--green);
    border-radius: 50%;
    background: transparent;
    cursor: pointer;
    transition: var(--transition);

    &:hover,
    &:focus-visible {
      outline: none;
      transform: scale(1.2);
      box-shadow: 0 0 0 3px var(--green-tint);
      z-index: 2;
    }

    &[aria-current='true'] {
      background: var(--green);
    }
  }
`;

const StyledProjectsGrid = styled.ul`
  ${({ theme }) => theme.mixins.resetList};

  a {
    position: relative;
    z-index: 1;
  }
`;

const StyledProject = styled.li.attrs({ className: 'focus-item' })`
  position: relative;
  display: grid;
  grid-gap: 10px;
  grid-template-columns: repeat(12, 1fr);
  align-items: center;
  /* Keep scaled focus content from sliding under the right rail */
  transform-origin: center left;

  @media (max-width: 768px) {
    ${({ theme }) => theme.mixins.boxShadow};
    transform-origin: center center;
  }

  &:not(:last-of-type) {
    margin-bottom: 100px;

    @media (max-width: 768px) {
      margin-bottom: 70px;
    }

    @media (max-width: 480px) {
      margin-bottom: 30px;
    }
  }

  &:nth-of-type(odd) {
    .project-content {
      grid-column: 7 / -1;
      text-align: right;

      @media (max-width: 1080px) {
        grid-column: 5 / -1;
      }
      @media (max-width: 768px) {
        grid-column: 1 / -1;
        padding: 40px 40px 30px;
        text-align: left;
      }
      @media (max-width: 480px) {
        padding: 25px 25px 20px;
      }
    }
    .project-tech-list {
      justify-content: flex-end;

      @media (max-width: 768px) {
        justify-content: flex-start;
      }

      li {
        margin: 0 0 5px 20px;

        @media (max-width: 768px) {
          margin: 0 10px 5px 0;
        }
      }
    }
    .project-links {
      justify-content: flex-end;
      margin-left: 0;
      margin-right: -10px;

      @media (max-width: 768px) {
        justify-content: flex-start;
        margin-left: -10px;
        margin-right: 0;
      }
    }
    .project-image {
      grid-column: 1 / 8;

      @media (max-width: 768px) {
        grid-column: 1 / -1;
      }
    }
  }

  .project-content {
    position: relative;
    grid-column: 1 / 7;
    grid-row: 1 / -1;

    @media (max-width: 1080px) {
      grid-column: 1 / 9;
    }

    @media (max-width: 768px) {
      display: flex;
      flex-direction: column;
      justify-content: center;
      height: 100%;
      grid-column: 1 / -1;
      padding: 40px 40px 30px;
      z-index: 5;
    }

    @media (max-width: 480px) {
      padding: 30px 25px 20px;
    }
  }

  .project-overline {
    margin: 10px 0;
    color: var(--green);
    font-family: var(--font-mono);
    font-size: var(--fz-xs);
    font-weight: 400;
  }

  .project-title {
    color: var(--lightest-slate);
    font-size: clamp(24px, 5vw, 28px);

    @media (min-width: 768px) {
      margin: 0 0 20px;
    }

    @media (max-width: 768px) {
      color: var(--white);

      a {
        position: static;

        &:before {
          content: '';
          display: block;
          position: absolute;
          z-index: 0;
          width: 100%;
          height: 100%;
          top: 0;
          left: 0;
        }
      }
    }
  }

  .project-description {
    ${({ theme }) => theme.mixins.boxShadow};
    position: relative;
    z-index: 2;
    padding: 25px;
    border-radius: var(--border-radius);
    background-color: var(--light-navy);
    color: var(--light-slate);
    font-size: var(--fz-lg);

    p {
      margin: 0;
      display: -webkit-box;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 3;
      overflow: hidden;
    }

    @media (max-width: 768px) {
      padding: 20px 0;
      background-color: transparent;
      box-shadow: none;

      &:hover {
        box-shadow: none;
      }
    }

    a {
      ${({ theme }) => theme.mixins.inlineLink};
    }

    strong {
      color: var(--white);
      font-weight: normal;
    }
  }

  .project-tech-list {
    display: flex;
    flex-wrap: wrap;
    position: relative;
    z-index: 2;
    margin: 25px 0 10px;
    padding: 0;
    list-style: none;

    li {
      margin: 0 20px 5px 0;
      color: var(--light-slate);
      font-family: var(--font-mono);
      font-size: var(--fz-xs);
      white-space: nowrap;
    }

    @media (max-width: 768px) {
      margin: 10px 0;

      li {
        margin: 0 10px 5px 0;
        color: var(--lightest-slate);
      }
    }
  }

  .project-links {
    display: flex;
    align-items: center;
    position: relative;
    margin-top: 10px;
    margin-left: -10px;
    color: var(--lightest-slate);

    a {
      ${({ theme }) => theme.mixins.flexCenter};
      padding: 10px;

      &.external {
        svg {
          width: 22px;
          height: 22px;
          margin-top: -4px;
        }
      }

      svg {
        width: 20px;
        height: 20px;
      }
    }

    .cta {
      ${({ theme }) => theme.mixins.smallButton};
      margin: 10px;
    }
  }

  .project-image {
    ${({ theme }) => theme.mixins.boxShadow};
    grid-column: 6 / -1;
    grid-row: 1 / -1;
    position: relative;
    z-index: 1;

    @media (max-width: 768px) {
      grid-column: 1 / -1;
      height: 100%;
      /* Brighter than the old 0.25 so cover photos read clearly under the copy */
      opacity: 0.55;
    }

    a {
      width: 100%;
      height: 100%;
      border-radius: var(--border-radius);
      vertical-align: middle;
      background-color: transparent;

      &:hover,
      &:focus {
        outline: 0;
      }
    }

    .img {
      border-radius: var(--border-radius);
      mix-blend-mode: normal;
      filter: none;

      @media (max-width: 768px) {
        object-fit: cover;
        width: auto;
        height: 100%;
      }
    }
  }
`;

const FeaturedProject = ({ node, t }) => {
  const { frontmatter, html } = node;
  const { external, title, tech, github, cover, cta, projectId } = frontmatter || {};
  const image = cover ? getImage(cover) : null;
  const translated = projectId ? getCopy(t, `featured.projects.${projectId}`, '') : '';
  const descriptionHtml = html || '';
  const projectHref = external || github || '#';

  return (
    <StyledProject>
      <div className="project-content">
        <div>
          <p className="project-overline">{getCopy(t, 'featured.overline', 'Featured Project')}</p>

          <h3 className="project-title">
            <a href={projectHref}>{title}</a>
          </h3>

          {translated ? (
            <div className="project-description">
              <p>{translated}</p>
            </div>
          ) : descriptionHtml ? (
            <div
              className="project-description"
              dangerouslySetInnerHTML={{ __html: descriptionHtml }}
            />
          ) : null}

          {tech && tech.length > 0 && (
            <ul className="project-tech-list">
              {tech.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          )}

          <div className="project-links">
            {cta && (
              <a
                href={cta}
                aria-label={getCopy(t, 'a11y.courseLink', 'Course Link')}
                className="cta">
                {getCopy(t, 'featured.learnMore', 'Learn More')}
              </a>
            )}
            {github && (
              <a href={github} aria-label={getCopy(t, 'featured.githubLink', 'GitHub Link')}>
                <Icon name="GitHub" />
              </a>
            )}
            {external && !cta && (
              <a
                href={external}
                aria-label={getCopy(t, 'featured.externalLink', 'External Link')}
                className="external">
                <Icon name="External" />
              </a>
            )}
          </div>
        </div>
      </div>

      <div className="project-image">
        <a href={projectHref}>
          {image ? <GatsbyImage image={image} alt={title || ''} className="img" /> : null}
        </a>
      </div>
    </StyledProject>
  );
};

FeaturedProject.propTypes = {
  node: PropTypes.shape({
    html: PropTypes.string,
    frontmatter: PropTypes.object,
  }).isRequired,
  t: PropTypes.object.isRequired,
};

const Featured = () => {
  const data = useStaticQuery(graphql`
    {
      featured: allMarkdownRemark(
        filter: { fileAbsolutePath: { regex: "/content/featured/" } }
        sort: { fields: [frontmatter___date], order: DESC }
      ) {
        edges {
          node {
            frontmatter {
              projectId
              title
              cover {
                childImageSharp {
                  gatsbyImageData(width: 1200, placeholder: NONE, formats: [AUTO, WEBP, AVIF])
                }
              }
              tech
              github
              external
              cta
            }
            html
          }
        }
      }
    }
  `);

  const featuredProjects = (data?.featured?.edges || []).filter(
    ({ node }) => node && node.frontmatter && node.frontmatter.title,
  );

  const slides = useMemo(() => {
    const chunked = [];
    for (let i = 0; i < featuredProjects.length; i += PROJECTS_PER_SLIDE) {
      chunked.push(featuredProjects.slice(i, i + PROJECTS_PER_SLIDE));
    }
    return chunked.slice(0, SLIDE_COUNT);
  }, [featuredProjects]);

  const slideTotal = slides.length;
  const [active, setActive] = useState(0);
  const [exiting, setExiting] = useState(null);
  const [paused, setPaused] = useState(false);
  const [engaged, setEngaged] = useState(false);
  const revealTitle = useRef(null);
  const revealShell = useRef(null);
  const sectionRef = useRef(null);
  const visibleRef = useRef(false);
  const transitionTimer = useRef(null);
  const prefersReducedMotion = usePrefersReducedMotion();
  const { t } = useLanguage();

  const beginExit = useCallback(fromIndex => {
    if (transitionTimer.current) {
      window.clearTimeout(transitionTimer.current);
    }
    setExiting(fromIndex);
    transitionTimer.current = window.setTimeout(() => {
      setExiting(null);
      transitionTimer.current = null;
    }, 700);
  }, []);

  const changeSlide = useCallback(
    nextIndex => {
      if (slideTotal < 1) {
        return;
      }
      const target = ((nextIndex % slideTotal) + slideTotal) % slideTotal;
      setActive(current => {
        if (current === target) {
          return current;
        }
        beginExit(current);
        return target;
      });
    },
    [beginExit, slideTotal],
  );

  const goNext = useCallback(() => {
    setActive(current => {
      if (slideTotal < 2) {
        return current;
      }
      beginExit(current);
      return (current + 1) % slideTotal;
    });
  }, [beginExit, slideTotal]);

  useEffect(() => {
    if (prefersReducedMotion) {
      return;
    }

    if (revealTitle.current) {
      sr.reveal(revealTitle.current, srConfig());
    }
    if (revealShell.current) {
      sr.reveal(revealShell.current, srConfig(100));
    }
  }, []);

  useEffect(
    () => () => {
      if (transitionTimer.current) {
        window.clearTimeout(transitionTimer.current);
      }
    },
    [],
  );

  useEffect(() => {
    const node = sectionRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setEngaged(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      entries => {
        const visible = entries.some(entry => entry.isIntersecting);
        visibleRef.current = visible;
        const focused = node.contains(document.activeElement);
        setEngaged(visible || focused);
      },
      { threshold: 0.4 },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (prefersReducedMotion || paused || !engaged || slideTotal < 2) {
      return undefined;
    }
    const id = window.setInterval(() => {
      goNext();
    }, SLIDE_MS);
    return () => window.clearInterval(id);
  }, [engaged, goNext, paused, prefersReducedMotion, slideTotal]);

  return (
    <StyledFeaturedSection
      id="projects"
      ref={sectionRef}
      onFocusCapture={() => setEngaged(true)}
      onBlurCapture={event => {
        if (!event.currentTarget.contains(event.relatedTarget) && !visibleRef.current) {
          setEngaged(false);
        }
      }}>
      <h2 className="numbered-heading" ref={revealTitle}>
        {getCopy(t, 'featured.title', 'Some Things I’ve Built')}
      </h2>

      <div
        className="slider-shell"
        ref={revealShell}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocusCapture={() => setPaused(true)}
        onBlurCapture={event => {
          if (!event.currentTarget.contains(event.relatedTarget)) {
            setPaused(false);
          }
        }}>
        <div
          className="slider-viewport"
          aria-roledescription="carousel"
          aria-label={getCopy(t, 'featured.title', 'Some Things I’ve Built')}>
          <div className="slider-track" aria-live="polite">
            {slides.map((slideProjects, slideIndex) => (
              <StyledProjectsGrid
                className="slider-slide focus-group"
                key={`slide-${slideIndex}`}
                data-active={slideIndex === active ? 'true' : 'false'}
                data-exit={slideIndex === exiting ? 'true' : undefined}
                aria-hidden={slideIndex !== active}>
                {slideProjects.map(({ node }) => (
                  <FeaturedProject
                    key={node.frontmatter.projectId || node.frontmatter.title}
                    node={node}
                    t={t}
                  />
                ))}
              </StyledProjectsGrid>
            ))}
          </div>
        </div>

        {slideTotal > 1 && (
          <ul className="slider-dots" aria-label={getCopy(t, 'featured.slides', 'Featured slides')}>
            {slides.map((slideProjects, index) => {
              const label =
                slideProjects
                  .map(({ node }) => node.frontmatter.title)
                  .filter(Boolean)
                  .join(', ') || `Slide ${index + 1}`;
              return (
                <li key={`dot-${index}`}>
                  <button
                    type="button"
                    className="slider-dot"
                    aria-label={label}
                    aria-current={index === active ? 'true' : undefined}
                    onClick={() => changeSlide(index)}
                  />
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </StyledFeaturedSection>
  );
};

export default Featured;
