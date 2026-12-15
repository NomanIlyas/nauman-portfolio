import React from 'react';
import styled from 'styled-components';
import { Icon } from '@components/icons';
import { socialMedia } from '@config';
import { useLanguage } from '../context/LanguageContext';
import { getCopy } from '../i18n/getCopy';

const StyledFooter = styled.footer`
  ${({ theme }) => theme.mixins.flexCenter};
  flex-direction: column;
  height: auto;
  min-height: 70px;
  padding: 15px;
  text-align: center;
`;

const StyledSocialLinks = styled.div`
  display: none;

  @media (max-width: 768px) {
    display: block;
    width: 100%;
    max-width: 270px;
    margin: 0 auto 10px;
    color: var(--light-slate);
  }

  ul {
    ${({ theme }) => theme.mixins.flexBetween};
    padding: 0;
    margin: 0;
    list-style: none;

    a {
      padding: 10px;
      svg {
        width: 20px;
        height: 20px;
      }
    }
  }
`;

const StyledCredit = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 22px;
  width: 100%;
  max-width: 100%;
  color: var(--light-slate);
  font-family: var(--font-mono);
  font-size: var(--fz-xxs);
  line-height: 1.4;

  .credits {
    display: flex;
    align-items: center;
    justify-content: center;
    flex-wrap: wrap;
    gap: 4px 28px;
    min-width: 0;
  }

  a,
  .credit-line {
    padding: 10px 4px;
  }

  .rail {
    display: block;
    flex: 1 1 24px;
    width: auto;
    min-width: 16px;
    max-width: 90px;
    height: 1px;
    background-color: var(--light-slate);
  }

  @media (max-width: 480px) {
    gap: 12px;

    .credits {
      gap: 2px 14px;
    }
  }
`;

const Footer = () => {
  const { t } = useLanguage();

  return (
    <StyledFooter>
      <StyledSocialLinks>
        <ul>
          {socialMedia &&
            socialMedia.map(({ name, url }, i) => (
              <li key={i}>
                <a href={url} aria-label={name}>
                  <Icon name={name} />
                </a>
              </li>
            ))}
        </ul>
      </StyledSocialLinks>

      <StyledCredit tabIndex="-1">
        <span className="rail" aria-hidden="true" />
        <span className="credits">
          <a href="https://github.com/hassaantahir0">{getCopy(t, 'footer.builtBy')}</a>
          <span className="credit-line">{getCopy(t, 'footer.designBy')}</span>
        </span>
        <span className="rail" aria-hidden="true" />
      </StyledCredit>
    </StyledFooter>
  );
};

export default Footer;
