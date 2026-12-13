import React, { useEffect, useRef } from 'react';
import styled from 'styled-components';
import { srConfig, email, phone, phoneHref, whatsapp, calendar } from '@config';
import sr from '@utils/sr';
import { Icon } from '@components/icons';
import { usePrefersReducedMotion } from '@hooks';
import { useLanguage } from '../../context/LanguageContext';
import { getCopy } from '../../i18n/getCopy';

const StyledContactSection = styled.section`
  max-width: 600px;
  margin: 0 auto 100px;
  text-align: center;

  @media (max-width: 768px) {
    margin: 0 auto 50px;
  }

  .overline {
    display: block;
    margin-bottom: 20px;
    color: var(--green);
    font-family: var(--font-mono);
    font-size: var(--fz-md);
    font-weight: 400;

    &:before {
      bottom: 0;
      font-size: var(--fz-sm);
    }

    &:after {
      display: none;
    }
  }

  .title {
    font-size: clamp(40px, 5vw, 60px);
  }

  .contact-actions {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 15px;
    margin-top: 50px;
  }

  .email-link {
    ${({ theme }) => theme.mixins.bigButton};
  }

  .alt-link {
    ${({ theme }) => theme.mixins.bigButton};
  }

  .upwork-link {
    display: inline-flex;
    align-items: center;
    gap: 8px;

    svg {
      width: 20px;
      height: 20px;
    }
  }

  .contact-meta {
    margin-top: 30px;
    color: var(--slate);
    font-family: var(--font-mono);
    font-size: var(--fz-sm);

    a {
      color: var(--green);
    }
  }
`;

const Contact = () => {
  const revealContainer = useRef(null);
  const prefersReducedMotion = usePrefersReducedMotion();
  const { t } = useLanguage();

  useEffect(() => {
    if (prefersReducedMotion) {
      return;
    }

    sr.reveal(revealContainer.current, srConfig());
  }, []);

  return (
    <StyledContactSection id="contact" ref={revealContainer}>
      <h2 className="numbered-heading overline">{getCopy(t, 'contact.overline')}</h2>

      <h2 className="title">{getCopy(t, 'contact.title')}</h2>

      <p>{getCopy(t, 'contact.body')}</p>

      <div className="contact-actions">
        <a className="email-link" href={`mailto:${email}`}>
          {getCopy(t, 'contact.sayHello')}
        </a>
        <a className="alt-link" href={whatsapp} target="_blank" rel="noreferrer">
          {getCopy(t, 'contact.whatsapp')}
        </a>
        <a className="alt-link" href={calendar} target="_blank" rel="noreferrer">
          {getCopy(t, 'contact.meeting')}
        </a>
        <a
          className="alt-link upwork-link"
          href="https://www.upwork.com/freelancers/~0159a56a118273d26c"
          target="_blank"
          rel="noreferrer">
          <Icon name="Upwork" />
          {getCopy(t, 'contact.upwork')}
        </a>
      </div>

      <p className="contact-meta">
        <a href={phoneHref}>{phone}</a>
        {' · '}
        <a href={`mailto:${email}`}>{email}</a>
      </p>
    </StyledContactSection>
  );
};

export default Contact;
