import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import { useLanguage } from '../context/LanguageContext';
import { LOCALE_CODES, LOCALE_NATIVE_NAMES } from '../i18n/loadLocale';

const StyledSelect = styled.select`
  background-color: var(--navy);
  color: var(--green);
  border: 1px solid var(--green);
  border-radius: var(--border-radius);
  font-family: var(--font-mono);
  font-size: var(--fz-xxs);
  padding: 0.5rem 0.65rem;
  cursor: pointer;
  max-width: 11.5rem;

  &:hover,
  &:focus {
    background-color: var(--green-tint);
    outline: none;
  }

  option {
    background-color: var(--navy);
    color: var(--lightest-slate);
  }
`;

const LanguageSelect = ({ id }) => {
  const { lang, setLang } = useLanguage();

  return (
    <StyledSelect
      id={id}
      aria-label="Language"
      value={lang}
      onChange={event => setLang(event.target.value)}>
      {LOCALE_CODES.map(code => (
        <option key={code} value={code}>
          {LOCALE_NATIVE_NAMES[code]}
        </option>
      ))}
    </StyledSelect>
  );
};

LanguageSelect.propTypes = {
  id: PropTypes.string,
};

LanguageSelect.defaultProps = {
  id: undefined,
};

export default LanguageSelect;
