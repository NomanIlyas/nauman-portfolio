import React, { useEffect, useRef, useState } from 'react';
import { useStaticQuery, graphql } from 'gatsby';
import { GatsbyImage, getImage } from 'gatsby-plugin-image';
import styled from 'styled-components';
import sr from '@utils/sr';
import { srConfig } from '@config';
import { Icon } from '@components/icons';
import { usePrefersReducedMotion } from '@hooks';
import { useLanguage } from '../../context/LanguageContext';
import { getCopy } from '../../i18n/getCopy';

const FEATURED_PAGE_SIZE = 4;

const StyledFeaturedSection = styled.section`
  .more-button {
    ${({ theme }) => theme.mixins.bigButton};
    margin: 80px auto 0;
    display: block;
    min-width: 280px;
    padding: 1.25rem 3.5rem;
    font-size: var(--fz-md);
  }
`;

const StyledProjectsGrid = styled.ul`
  ${({ theme }) => theme.mixins.resetList};
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 22px;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

const StyledProject = styled.li.attrs({ className: 'focus-item' })`
  ${({ theme }) => theme.mixins.boxShadow};
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
  background-color: var(--light-navy);
  border: 1px solid rgba(100, 255, 218, 0.12);
  border-radius: var(--border-radius);

  &:hover,
  &:focus-within {
    border-color: rgba(100, 255, 218, 0.45);
  }

  .project-image {
    display: block;
    position: relative;
    width: 100%;
    aspect-ratio: 16 / 10;
    overflow: hidden;
    background-color: var(--navy);

    .img {
      width: 100%;
      height: 100%;

      img,
      [data-main-image] {
        object-fit: cover !important;
        object-position: top center !important;
      }
    }
  }

  .project-content {
    display: flex;
    flex: 1;
    flex-direction: column;
    padding: 22px 22px 20px;
  }

  .project-overline {
    margin: 0 0 8px;
    color: var(--green);
    font-family: var(--font-mono);
    font-size: var(--fz-xs);
    font-weight: 400;
  }

  .project-title {
    margin: 0 0 12px;
    color: var(--lightest-slate);
    font-size: clamp(22px, 3vw, 26px);

    a {
      ${({ theme }) => theme.mixins.inlineLink};
      color: inherit;

      &:hover,
      &:focus {
        color: var(--green);
      }
    }
  }

  .project-description {
    margin: 0 0 16px;
    color: var(--light-slate);
    font-size: var(--fz-md);
    line-height: 1.5;

    p {
      margin: 0;
    }

    a {
      ${({ theme }) => theme.mixins.inlineLink};
    }
  }

  .project-tech-list {
    display: flex;
    flex-wrap: wrap;
    gap: 8px 14px;
    margin: auto 0 14px;
    padding: 0;
    list-style: none;

    li {
      color: var(--slate);
      font-family: var(--font-mono);
      font-size: var(--fz-xs);
      white-space: nowrap;
    }
  }

  .project-links {
    display: flex;
    align-items: center;
    gap: 4px;
    margin-left: -8px;
    color: var(--lightest-slate);

    a {
      ${({ theme }) => theme.mixins.flexCenter};
      padding: 8px;

      &.external svg {
        width: 20px;
        height: 20px;
      }

      svg {
        width: 18px;
        height: 18px;
      }
    }

    .cta {
      ${({ theme }) => theme.mixins.smallButton};
      margin: 0 8px;
    }
  }
`;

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
                  gatsbyImageData(width: 900, placeholder: BLURRED, formats: [AUTO, WEBP, AVIF])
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
  const [visibleCount, setVisibleCount] = useState(FEATURED_PAGE_SIZE);
  const revealTitle = useRef(null);
  const revealProjects = useRef([]);
  const prefersReducedMotion = usePrefersReducedMotion();
  const { t } = useLanguage();

  const projectsToShow = featuredProjects.slice(0, visibleCount);
  const hasMore = visibleCount < featuredProjects.length;

  useEffect(() => {
    if (prefersReducedMotion) {
      return;
    }

    if (revealTitle.current) {
      sr.reveal(revealTitle.current, srConfig());
    }
    revealProjects.current.forEach((ref, i) => {
      if (ref) {
        sr.reveal(ref, srConfig(i * 100));
      }
    });
  }, [visibleCount]);

  return (
    <StyledFeaturedSection id="projects">
      <h2 className="numbered-heading" ref={revealTitle}>
        {getCopy(t, 'featured.title', 'Some Things I’ve Built')}
      </h2>

      <StyledProjectsGrid className="focus-group">
        {projectsToShow &&
          projectsToShow.map(({ node }, i) => {
            const { frontmatter, html } = node;
            const { external, title, tech, github, cover, cta, projectId } = frontmatter || {};
            const image = cover ? getImage(cover) : null;
            const translated = projectId ? getCopy(t, `featured.projects.${projectId}`, '') : '';
            const descriptionHtml = html || '';
            const projectHref = external || github || '#';

            return (
              <StyledProject key={projectId || title} ref={el => (revealProjects.current[i] = el)}>
                <a className="project-image" href={projectHref}>
                  {image ? <GatsbyImage image={image} alt={title || ''} className="img" /> : null}
                </a>

                <div className="project-content">
                  <p className="project-overline">
                    {getCopy(t, 'featured.overline', 'Featured Project')}
                  </p>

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
                      <a
                        href={github}
                        aria-label={getCopy(t, 'featured.githubLink', 'GitHub Link')}>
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
              </StyledProject>
            );
          })}
      </StyledProjectsGrid>

      {hasMore && (
        <button
          className="more-button"
          onClick={() => setVisibleCount(count => count + FEATURED_PAGE_SIZE)}>
          {getCopy(t, 'featured.loadMore', 'Load more')}
        </button>
      )}
    </StyledFeaturedSection>
  );
};

export default Featured;
