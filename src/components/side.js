import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { CSSTransition, TransitionGroup } from 'react-transition-group';
import styled from 'styled-components';
import { loaderDelay } from '@utils';
import { usePrefersReducedMotion } from '@hooks';

const StyledSideElement = styled.div`
  width: ${props => (props.$expand ? 'auto' : '40px')};
  position: fixed;
  bottom: 0;
  left: ${props => (props.orientation === 'left' ? '40px' : 'auto')};
  right: ${props => (props.orientation === 'left' ? 'auto' : '40px')};
  z-index: 10;
  color: var(--light-slate);

  @media (max-width: 1080px) {
    left: ${props => (props.orientation === 'left' ? '20px' : 'auto')};
    right: ${props => (props.orientation === 'left' ? 'auto' : '20px')};
  }

  @media (max-width: 768px) {
    display: none;
  }
`;

const Side = ({ children, isHome, orientation, expand }) => {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [isMounted, setIsMounted] = useState(() => !isHome || prefersReducedMotion);
  const [playIntro, setPlayIntro] = useState(() => Boolean(isHome) && !prefersReducedMotion);

  useEffect(() => {
    if (!isHome || prefersReducedMotion) {
      setIsMounted(true);
      setPlayIntro(false);
      return undefined;
    }
    if (isMounted) {
      return undefined;
    }
    const timeout = setTimeout(() => setIsMounted(true), loaderDelay);
    return () => clearTimeout(timeout);
  }, [isHome, prefersReducedMotion, isMounted]);

  return (
    <StyledSideElement orientation={orientation} $expand={expand}>
      {prefersReducedMotion ? (
        <div>{children}</div>
      ) : (
        <TransitionGroup component={null}>
          {isMounted && (
            <CSSTransition
              classNames={playIntro ? 'fade' : ''}
              timeout={playIntro ? loaderDelay : 0}
              appear={false}
              onEntered={() => setPlayIntro(false)}>
              <div>{children}</div>
            </CSSTransition>
          )}
        </TransitionGroup>
      )}
    </StyledSideElement>
  );
};

Side.propTypes = {
  children: PropTypes.node.isRequired,
  isHome: PropTypes.bool,
  orientation: PropTypes.string,
  expand: PropTypes.bool,
};

export default Side;
