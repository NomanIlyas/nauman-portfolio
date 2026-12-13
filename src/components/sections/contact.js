import React, { useEffect, useRef } from 'react';
import styled from 'styled-components';
import { srConfig, email, phone, phoneHref, whatsapp, calendar } from '@config';
import sr from '@utils/sr';
import { usePrefersReducedMotion } from '@hooks';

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

  useEffect(() => {
    if (prefersReducedMotion) {
      return;
    }

    sr.reveal(revealContainer.current, srConfig());
  }, []);

  return (
    <StyledContactSection id="contact" ref={revealContainer}>
      <h2 className="numbered-heading overline">What’s Next?</h2>

      <h2 className="title">Get In Touch</h2>

      <p>
        Open to freelance, contractor, part-time, or full-time gigs — or just a hello. Drop me a
        line and I’ll do my best to get back to you!
      </p>

      <div className="contact-actions">
        <a className="email-link" href={`mailto:${email}`}>
          Say Hello
        </a>
        <a className="alt-link" href={whatsapp} target="_blank" rel="noreferrer">
          WhatsApp
        </a>
        <a className="alt-link" href={calendar} target="_blank" rel="noreferrer">
          Schedule a meeting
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
