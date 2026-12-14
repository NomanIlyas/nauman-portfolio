import React from 'react';
import styled from 'styled-components';
import { useLanguage } from '../context/LanguageContext';
import { getCopy } from '../i18n/getCopy';
import travel from '../data/travel';
import CountUp from './count-up';

const StyledTravelStats = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 16px;
  margin: 0;
  text-align: right;

  .travel-stat strong {
    display: block;
    color: var(--green);
    font-family: var(--font-sans);
    font-size: 26px;
    font-weight: 700;
    line-height: 1;
    letter-spacing: -0.03em;
  }

  .travel-stat span {
    display: block;
    margin-top: 4px;
    max-width: 9.5rem;
    color: var(--light-slate);
    font-family: var(--font-sans);
    font-size: var(--fz-xxs);
    font-weight: 400;
    line-height: 1.35;
    letter-spacing: 0;
    writing-mode: horizontal-tb;
  }
`;

const TravelStats = () => {
  const { t } = useLanguage();

  return (
    <StyledTravelStats>
      <div className="travel-stat">
        <strong>
          <CountUp value={travel.stats.countriesVisited} />
        </strong>
        <span>{getCopy(t, 'about.mapCountriesLabel', 'Countries visited')}</span>
      </div>
      <div className="travel-stat">
        <strong>
          <CountUp value={travel.stats.continentsExplored} />
        </strong>
        <span>{getCopy(t, 'about.mapContinentsLabel', 'Continents explored')}</span>
      </div>
    </StyledTravelStats>
  );
};

export default TravelStats;
