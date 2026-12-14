import React from 'react';
import styled from 'styled-components';
import { useLanguage } from '../context/LanguageContext';
import { getCopy } from '../i18n/getCopy';
import travel from '../data/travel';
import CountUp from './count-up';

const StyledTravelStats = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 18px;
  margin: 0;
  text-align: left;

  .travel-stat strong {
    display: block;
    color: var(--lightest-slate);
    font-family: var(--font-sans);
    font-size: 30px;
    font-weight: 500;
    line-height: 1;
    letter-spacing: -0.02em;
  }

  .travel-stat span {
    display: block;
    margin-top: 6px;
    max-width: 11rem;
    color: var(--light-slate);
    font-family: var(--font-sans);
    font-size: 15px;
    font-weight: 400;
    line-height: 1.25;
    letter-spacing: 0;
    writing-mode: horizontal-tb;
  }

  .travel-stat:last-child span {
    max-width: 6.4rem;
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
