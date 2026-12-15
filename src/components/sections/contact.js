import React, { useEffect, useRef, useState } from 'react';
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

  .contact-form {
    ${({ theme }) => theme.mixins.boxShadow};
    margin-top: 50px;
    padding: 28px 24px 24px;
    text-align: left;
    background-color: var(--light-navy);
    border: 1px solid rgba(100, 255, 218, 0.12);
    border-radius: var(--border-radius);
  }

  .form-heading {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    margin: 0 0 8px;
    color: var(--lightest-slate);
    font-size: var(--fz-xl);
    text-align: center;

    svg {
      width: 22px;
      height: 22px;
      color: var(--green);
      flex-shrink: 0;
    }
  }

  .form-hint {
    margin: 0 0 22px;
    color: var(--slate);
    font-size: var(--fz-sm);
    text-align: center;
  }

  .form-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 16px;

    @media (max-width: 480px) {
      grid-template-columns: 1fr;
    }
  }

  .field {
    display: flex;
    flex-direction: column;
    gap: 8px;

    &.field--full {
      grid-column: 1 / -1;
    }

    label {
      color: var(--green);
      font-family: var(--font-mono);
      font-size: var(--fz-xs);
    }

    input,
    textarea {
      width: 100%;
      padding: 12px 14px;
      color: var(--lightest-slate);
      background-color: var(--navy);
      border: 1px solid var(--lightest-navy);
      border-radius: var(--border-radius);
      font-family: var(--font-sans);
      font-size: var(--fz-sm);
      transition: var(--transition);

      &::placeholder {
        color: var(--slate);
        opacity: 0.7;
      }

      &:hover {
        border-color: rgba(100, 255, 218, 0.35);
      }

      &:focus {
        outline: none;
        border-color: var(--green);
      }
    }

    textarea {
      min-height: 120px;
      resize: vertical;
      line-height: 1.5;
    }
  }

  .form-error {
    margin: 14px 0 0;
    color: #ff7b72;
    font-family: var(--font-mono);
    font-size: var(--fz-xs);
    text-align: center;
  }

  .form-actions {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 12px;
    margin-top: 20px;

    .action-button {
      flex: 1 1 240px;
      width: 240px;
      max-width: 100%;
      white-space: nowrap;
    }
  }

  .action-link,
  .action-button {
    ${({ theme }) => theme.mixins.bigButton};
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    cursor: pointer;

    svg {
      width: 18px;
      height: 18px;
      flex-shrink: 0;
    }
  }

  .action-button {
    appearance: none;
    background: transparent;
  }

  .contact-actions {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 15px;
    margin-top: 28px;

    .action-link--pair {
      flex: 0 0 190px;
      width: 190px;
      max-width: 100%;
      justify-content: center;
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
      flex-wrap: nowrap;
      gap: 8px;
      color: var(--green);
      white-space: nowrap;

      &:after {
        position: absolute;
        left: 0;
        bottom: -2px;
      }
    }

    svg {
      width: 15px;
      height: 15px;
      flex-shrink: 0;
    }
  }
`;

const buildMessageBody = ({ name, replyTo, message }) => {
  const lines = [];
  if (name) {
    lines.push(`Name: ${name}`);
  }
  if (replyTo) {
    lines.push(`Reply to: ${replyTo}`);
  }
  if (name || replyTo) {
    lines.push('');
  }
  lines.push(message);
  return lines.join('\n');
};

const Contact = () => {
  const revealContainer = useRef(null);
  const prefersReducedMotion = usePrefersReducedMotion();
  const { t } = useLanguage();
  const [name, setName] = useState('');
  const [replyTo, setReplyTo] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (prefersReducedMotion) {
      return;
    }

    sr.reveal(revealContainer.current, srConfig());
  }, []);

  const validate = () => {
    const trimmedMessage = message.trim();
    if (!trimmedMessage) {
      setError(getCopy(t, 'contact.formErrorMessage', 'Please write a short message.'));
      return null;
    }
    setError('');
    return {
      name: name.trim(),
      replyTo: replyTo.trim(),
      message: trimmedMessage,
    };
  };

  const openEmail = event => {
    event.preventDefault();
    const values = validate();
    if (!values) {
      return;
    }

    const subject = values.name
      ? getCopy(t, 'contact.emailSubjectNamed', 'Hello from {name}').replace('{name}', values.name)
      : getCopy(t, 'contact.emailSubject', 'Hello from your portfolio');
    const body = buildMessageBody(values);
    const href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(
      body,
    )}`;
    window.location.href = href;
  };

  const openWhatsApp = event => {
    event.preventDefault();
    const values = validate();
    if (!values) {
      return;
    }

    const body = buildMessageBody(values);
    const base = String(whatsapp || '').split('?')[0];
    const href = `${base}?text=${encodeURIComponent(body)}`;
    window.open(href, '_blank', 'noopener,noreferrer');
  };

  return (
    <StyledContactSection id="contact" ref={revealContainer}>
      <h2 className="numbered-heading overline">{getCopy(t, 'contact.overline')}</h2>

      <h2 className="title">{getCopy(t, 'contact.title')}</h2>

      <p>{getCopy(t, 'contact.body')}</p>

      <form className="contact-form" onSubmit={openWhatsApp} noValidate>
        <h3 className="form-heading">
          <Icon name="Message" />
          {getCopy(t, 'contact.sayHello', 'Say Hello')}
        </h3>
        <p className="form-hint">
          {getCopy(
            t,
            'contact.formHint',
            'WhatsApp is fastest for a quick reply. Use email when you prefer a formal note.',
          )}
        </p>

        <div className="form-grid">
          <div className="field">
            <label htmlFor="contact-name">{getCopy(t, 'contact.formName', 'Name')}</label>
            <input
              id="contact-name"
              name="name"
              type="text"
              autoComplete="name"
              value={name}
              onChange={event => setName(event.target.value)}
              placeholder={getCopy(t, 'contact.formNamePlaceholder', 'Your name')}
            />
          </div>

          <div className="field">
            <label htmlFor="contact-reply">
              {getCopy(t, 'contact.formReplyTo', 'Email or phone')}
            </label>
            <input
              id="contact-reply"
              name="replyTo"
              type="text"
              autoComplete="email"
              value={replyTo}
              onChange={event => setReplyTo(event.target.value)}
              placeholder={getCopy(t, 'contact.formReplyToPlaceholder', 'So I can get back to you')}
            />
          </div>

          <div className="field field--full">
            <label htmlFor="contact-message">{getCopy(t, 'contact.formMessage', 'Message')}</label>
            <textarea
              id="contact-message"
              name="message"
              required
              value={message}
              onChange={event => setMessage(event.target.value)}
              placeholder={getCopy(
                t,
                'contact.formMessagePlaceholder',
                'Tell me briefly what you need…',
              )}
            />
          </div>
        </div>

        {error ? <p className="form-error">{error}</p> : null}

        <div className="form-actions focus-group">
          <button className="action-button focus-item" type="submit">
            <Icon name="WhatsApp" />
            {getCopy(t, 'contact.sendWhatsApp', 'Send on WhatsApp')}
          </button>
          <button className="action-button focus-item" type="button" onClick={openEmail}>
            <Icon name="Send" />
            {getCopy(t, 'contact.sendEmail', 'Send by email')}
          </button>
        </div>
      </form>

      <div className="contact-actions focus-group">
        <a className="action-link action-link--pair focus-item" href={phoneHref}>
          <Icon name="Phone" />
          {getCopy(t, 'contact.call', 'Call')}
        </a>
        <a className="action-link focus-item" href={calendar} target="_blank" rel="noreferrer">
          <Icon name="Calendar" />
          {getCopy(t, 'contact.meeting', 'Schedule a meeting')}
        </a>
        <a
          className="action-link action-link--pair focus-item"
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
