import React, { useState, useEffect } from 'react';
import { Link } from 'gatsby';
import PropTypes from 'prop-types';
import { CSSTransition, TransitionGroup } from 'react-transition-group';
import styled, { css, keyframes } from 'styled-components';
import { navLinks } from '@config';
import { loaderDelay } from '@utils';
import { useActiveSection, usePrefersReducedMotion } from '@hooks';
import { Menu } from '@components';
import { IconLogo, IconHex } from '@components/icons';
import { useLanguage } from '../context/LanguageContext';
import { getCopy } from '../i18n/getCopy';
import { sectionIdFromHref } from '../hooks/useActiveSection';
import LanguageSelect from './language-select';

const turnToRail = keyframes`
  from {
    top: 0;
    right: 0;
    left: 0;
    width: 100%;
    height: var(--nav-height);
    padding: 0 40px;
    background-color: var(--navy);
    border-left-color: transparent;
  }
  to {
    top: 0;
    right: 0;
    left: auto;
    width: 148px;
    height: 100vh;
    padding: 28px 14px 20px;
    background-color: var(--light-navy);
    border-left-color: rgba(100, 255, 218, 0.28);
  }
`;

const linkTurn = keyframes`
  from {
    opacity: 0;
    transform: rotate(-90deg);
  }
  to {
    opacity: 1;
    transform: rotate(0deg);
  }
`;

const navItemFocus = css`
  ol:hover > li:not(:hover):not(:focus-within),
  .header-actions:hover > *:not(:hover):not(:focus-within) {
    opacity: 0.38;
  }

  ol > li,
  .header-actions > * {
    transition: transform 0.22s var(--easing), opacity 0.22s var(--easing);
  }

  ol > li:hover,
  ol > li:focus-within,
  .header-actions > *:hover,
  .header-actions > *:focus-within {
    opacity: 1;
    transform: scale(1.16);
    z-index: 3;
  }

  ol > li:hover a,
  ol > li:focus-within a,
  .resume-button:hover,
  .resume-button:focus-visible {
    color: var(--green);
    font-weight: 700;
  }
`;

const StyledHeader = styled.header`
  ${({ theme }) => theme.mixins.flexBetween};
  position: fixed;
  top: 0;
  z-index: 11;
  padding: 0px 40px;
  width: 100%;
  height: var(--nav-height);
  /* Home: same colour as the page so the cursor glow reads as one surface */
  background-color: var(--navy);
  filter: none !important;
  pointer-events: auto !important;
  user-select: auto !important;
  backdrop-filter: none;
  overflow: visible;
  transition: var(--transition);

  @media (max-width: 1080px) {
    padding: 0 30px;
  }
  @media (max-width: 768px) {
    padding: 0 25px;
  }

  ${props =>
    !props.scrolledToTop &&
    !props.$rail &&
    css`
      height: var(--nav-scroll-height);
      transform: translateY(0px);
      background-color: var(--navy);
      box-shadow: none;
    `};

  ${props =>
    props.$rail &&
    css`
      top: 0;
      right: 0;
      left: auto;
      z-index: 13;
      flex-direction: column;
      justify-content: flex-start;
      align-items: stretch;
      width: 148px;
      height: 100vh;
      padding: 28px 14px 20px;
      background-color: var(--light-navy);
      border-left: 1px solid rgba(100, 255, 218, 0.28);
      box-shadow: -16px 0 40px -24px var(--navy-shadow);
      animation: ${turnToRail} 0.7s var(--easing);

      @media (prefers-reduced-motion: reduce) {
        animation: none;
      }

      @media (max-width: 768px) {
        left: 0;
        flex-direction: row;
        width: 100%;
        height: var(--nav-height);
        padding: 0 25px;
        border-left: 0;
        box-shadow: none;
        animation: none;
        background-color: var(--light-navy);
      }
    `};
`;

const StyledNav = styled.nav`
  ${({ theme }) => theme.mixins.flexBetween};
  position: relative;
  width: 100%;
  color: var(--lightest-slate);
  font-family: var(--font-mono);
  counter-reset: item 0;
  z-index: 12;

  ${props =>
    props.$rail &&
    css`
      flex-direction: column;
      align-items: center;
      justify-content: flex-start;
      height: 100%;
      gap: 28px;

      @media (max-width: 768px) {
        flex-direction: row;
        align-items: center;
        height: auto;
        gap: 0;
      }
    `};

  .logo {
    ${({ theme }) => theme.mixins.flexCenter};

    a {
      color: var(--green);
      width: 42px;
      height: 42px;
      position: relative;
      z-index: 1;

      .hex-container {
        position: absolute;
        top: 0;
        left: 0;
        z-index: -1;
        @media (prefers-reduced-motion: no-preference) {
          transition: var(--transition);
        }
      }

      .logo-container {
        position: relative;
        z-index: 1;
        svg {
          fill: none;
          user-select: none;
          @media (prefers-reduced-motion: no-preference) {
            transition: var(--transition);
          }
          polygon {
            fill: var(--navy);
          }
        }
      }

      &:hover,
      &:focus {
        outline: 0;
        transform: translate(-4px, -4px);
        .hex-container {
          transform: translate(4px, 3px);
        }
      }
    }
  }
`;

const navLinkActiveStyles = css`
  a {
    padding: 10px;
    color: var(--lightest-slate);
    position: relative;
    transition: var(--transition);

    &:before {
      content: '0' counter(item) '.';
      margin-right: 5px;
      color: var(--green);
      font-size: var(--fz-xxs);
      text-align: right;
      transition: var(--transition);
    }

    &:after {
      content: '';
      display: block;
      position: absolute;
      left: 10px;
      right: 10px;
      bottom: 4px;
      height: 1px;
      background-color: var(--green);
      transform: scaleX(0);
      transform-origin: left center;
      transition: none;
    }

    @media (prefers-reduced-motion: no-preference) {
      &:after {
        transition: transform 0.25s var(--easing);
      }
    }

    &:hover,
    &:focus {
      color: var(--green);
    }

    &[aria-current='true'] {
      color: var(--green);

      &:before {
        color: var(--green);
      }

      &:after {
        transform: scaleX(1);
      }
    }
  }
`;

const StyledLinks = styled.div`
  display: flex;
  align-items: center;

  ${navItemFocus};

  @media (max-width: 768px) {
    display: none;
  }

  ol {
    ${({ theme }) => theme.mixins.flexBetween};
    padding: 0;
    margin: 0;
    list-style: none;

    li {
      margin: 0 5px;
      position: relative;
      counter-increment: item 1;
      font-size: var(--fz-xs);

      ${navLinkActiveStyles}

      a {
        font-weight: 400;
      }
    }
  }

  .resume-button {
    ${({ theme }) => theme.mixins.smallButton};
    margin-left: 15px;
    font-size: var(--fz-xs);
    font-weight: 400;
  }

  .header-actions {
    display: flex;
    align-items: center;
  }

  .lang-switch {
    display: inline-flex;
    align-items: center;
    margin-left: 15px;
    position: relative;
    z-index: 13;
  }

  ${props =>
    props.$rail &&
    css`
      flex: 1;
      flex-direction: column;
      align-items: stretch;
      justify-content: space-between;
      width: 100%;
      min-height: 0;

      ol {
        flex-direction: column;
        align-items: stretch;
        gap: 6px;
        width: 100%;

        li {
          margin: 0;
          animation: ${linkTurn} 0.55s var(--easing) both;

          &:nth-child(1) {
            animation-delay: 0.12s;
          }
          &:nth-child(2) {
            animation-delay: 0.2s;
          }
          &:nth-child(3) {
            animation-delay: 0.28s;
          }
          &:nth-child(4) {
            animation-delay: 0.36s;
          }

          a {
            display: block;
            padding: 8px 6px;
            text-align: center;
            white-space: nowrap;

            &:before {
              display: block;
              margin: 0 0 2px;
              text-align: center;
            }
          }
        }
      }

      .header-actions {
        flex-direction: column;
        align-items: stretch;
        gap: 12px;
        width: 100%;
        margin-top: 16px;
        animation: ${linkTurn} 0.55s var(--easing) 0.42s both;
      }

      .resume-button,
      .lang-switch {
        margin-left: 0;
      }

      .resume-button {
        width: 100%;
        padding: 0.7rem 0.4rem;
        text-align: center;
      }

      @media (prefers-reduced-motion: reduce) {
        ol li,
        .header-actions {
          animation: none;
        }
      }
    `};
`;
const Nav = ({ isHome }) => {
  const [isMounted, setIsMounted] = useState(!isHome);
  const [playIntro, setPlayIntro] = useState(Boolean(isHome));
  const [scrolledToTop, setScrolledToTop] = useState(true);
  const prefersReducedMotion = usePrefersReducedMotion();
  const { t } = useLanguage();
  const { activeId, setActiveFromHref } = useActiveSection(Boolean(isHome));

  const handleScroll = () => {
    setScrolledToTop(window.pageYOffset < 50);
  };

  useEffect(() => {
    const timeout = setTimeout(() => {
      setIsMounted(true);
    }, 100);

    window.addEventListener('scroll', handleScroll);

    return () => {
      clearTimeout(timeout);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const timeout = isHome && playIntro ? loaderDelay : 0;
  const fadeClass = isHome && playIntro ? 'fade' : '';
  const fadeDownClass = isHome && playIntro ? 'fadedown' : '';
  const endIntro = () => setPlayIntro(false);

  const Logo = (
    <div className="logo" tabIndex="-1">
      {isHome ? (
        <a href="/" aria-label="home">
          <div className="hex-container">
            <IconHex />
          </div>
          <div className="logo-container">
            <IconLogo />
          </div>
        </a>
      ) : (
        <Link to="/" aria-label="home">
          <div className="hex-container">
            <IconHex />
          </div>
          <div className="logo-container">
            <IconLogo />
          </div>
        </Link>
      )}
    </div>
  );

  const ResumeLink = (
    <a className="resume-button" href="/resume.pdf" target="_blank" rel="noopener noreferrer">
      {getCopy(t, 'resume', 'Resume')}
    </a>
  );

  const LangSwitch = (
    <div className="lang-switch">
      <LanguageSelect id="nav-language" variant="nav" />
    </div>
  );

  const renderNavLink = ({ url, name }, i) => {
    const sectionId = sectionIdFromHref(url);
    const isActive = Boolean(sectionId && activeId === sectionId);

    return (
      <li key={i}>
        <Link
          to={url}
          aria-current={isActive ? 'true' : undefined}
          onClick={() => setActiveFromHref(url)}>
          {getCopy(t, `nav.${name}`, name)}
        </Link>
      </li>
    );
  };

  return (
    <StyledHeader scrolledToTop={scrolledToTop} $rail={!isHome}>
      <StyledNav $rail={!isHome}>
        {prefersReducedMotion ? (
          <>
            {Logo}

            <StyledLinks $rail={!isHome}>
              <ol>{navLinks && navLinks.map(renderNavLink)}</ol>
              <div className="header-actions">
                {ResumeLink}
                {LangSwitch}
              </div>
            </StyledLinks>

            <Menu activeId={activeId} onNavClick={setActiveFromHref} />
          </>
        ) : (
          <>
            <TransitionGroup component={null}>
              {isMounted && (
                <CSSTransition
                  classNames={fadeClass}
                  timeout={timeout}
                  appear={false}
                  onEntered={endIntro}>
                  <div>{Logo}</div>
                </CSSTransition>
              )}
            </TransitionGroup>

            <StyledLinks $rail={!isHome}>
              <ol>
                <TransitionGroup component={null}>
                  {isMounted &&
                    navLinks &&
                    navLinks.map(({ url, name }, i) => {
                      const sectionId = sectionIdFromHref(url);
                      const isActive = Boolean(sectionId && activeId === sectionId);

                      return (
                        <CSSTransition
                          key={i}
                          classNames={fadeDownClass}
                          timeout={timeout}
                          appear={false}>
                          <li style={{ transitionDelay: `${isHome && playIntro ? i * 100 : 0}ms` }}>
                            <Link
                              to={url}
                              aria-current={isActive ? 'true' : undefined}
                              onClick={() => setActiveFromHref(url)}>
                              {getCopy(t, `nav.${name}`, name)}
                            </Link>
                          </li>
                        </CSSTransition>
                      );
                    })}
                </TransitionGroup>
              </ol>

              <TransitionGroup component={null}>
                {isMounted && (
                  <CSSTransition
                    classNames={fadeDownClass}
                    timeout={timeout}
                    appear={false}
                    onEntered={endIntro}>
                    <div
                      className="header-actions"
                      style={{
                        transitionDelay: `${isHome && playIntro ? navLinks.length * 100 : 0}ms`,
                      }}>
                      {ResumeLink}
                      {LangSwitch}
                    </div>
                  </CSSTransition>
                )}
              </TransitionGroup>
            </StyledLinks>

            <TransitionGroup component={null}>
              {isMounted && (
                <CSSTransition
                  classNames={fadeClass}
                  timeout={timeout}
                  appear={false}
                  onEntered={endIntro}>
                  <div>
                    <Menu activeId={activeId} onNavClick={setActiveFromHref} />
                  </div>
                </CSSTransition>
              )}
            </TransitionGroup>
          </>
        )}
      </StyledNav>
    </StyledHeader>
  );
};

Nav.propTypes = {
  isHome: PropTypes.bool,
};

export default Nav;
