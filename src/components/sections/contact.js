import React, { useEffect, useRef } from 'react';
import styled from 'styled-components';
import { srConfig, email, phone, phoneHref, whatsapp, calendar } from '@config';
import sr from '@utils/sr';
import { Icon } from '@components/icons';
import { usePrefersReducedMotion } from '@hooks';
import { useLanguage } from '../../context/LanguageContext';
import { getCopy } from '../../i18n/getCopy';

const StyledContactSection = styled.section`
  max-width: 700px;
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

  .action-link {
    ${({ theme }) => theme.mixins.bigButton};
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 10px;

    svg {
      width: 18px;
      height: 18px;
      flex-shrink: 0;
    }
  }

  .contact-meta {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    align-items: center;
    gap: 10px 18px;
    margin-top: 30px;
    color: var(--slate);
    font-family: var(--font-mono);
    font-size: var(--fz-sm);

    a {
      ${({ theme }) => theme.mixins.inlineLink};
      display: inline-flex;
      align-items: center;
      gap: 8px;
      color: var(--green);

      svg {
        width: 15px;
        height: 15px;
        flex-shrink: 0;
      }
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

      <div className="contact-actions focus-group">
        <a className="action-link focus-item" href={`mailto:${email}`}>
          <Icon name="Email" />
          {getCopy(t, 'contact.sayHello', 'Say Hello')}
        </a>
        <a className="action-link focus-item" href={phoneHref}>
          <Icon name="Phone" />
          {getCopy(t, 'contact.call', 'Call')}
        </a>
        <a className="action-link focus-item" href={whatsapp} target="_blank" rel="noreferrer">
          <Icon name="WhatsApp" />
          {getCopy(t, 'contact.whatsapp', 'WhatsApp')}
        </a>
        <a className="action-link focus-item" href={calendar} target="_blank" rel="noreferrer">
          <Icon name="Calendar" />
          {getCopy(t, 'contact.meeting', 'Schedule a meeting')}
        </a>
        <a
          className="action-link focus-item"
          href="https://www.upwork.com/freelancers/~0159a56a118273d26c"
          target="_blank"
          rel="noreferrer">
          <Icon name="Upwork" />
          {getCopy(t, 'contact.upwork', 'Upwork')}
        </a>
      </div>

      <p className="contact-meta">
        <a href={phoneHref}>
          <Icon name="Phone" />
          {phone}
        </a>
        <a href={`mailto:${email}`}>
          <Icon name="Email" />
          {email}
        </a>
      </p>
    </StyledContactSection>
  );
};

export default Contact;
