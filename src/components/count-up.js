import React, { useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import useCountUp from '../hooks/useCountUp';

/**
 * Counts up to a numeric value when scrolled into view.
 * Pass `value` as a number, or a string like "50+" / "10+".
 */
const CountUp = ({ value, duration = 1400, className }) => {
  const ref = useRef(null);
  const [active, setActive] = useState(false);

  const parsed = (() => {
    if (typeof value === 'number') {
      return { end: value, prefix: '', suffix: '' };
    }
    const raw = String(value ?? '');
    const match = raw.match(/^([^0-9.-]*)(-?\d+(?:\.\d+)?)(.*)$/);
    if (!match) {
      return { end: 0, prefix: '', suffix: raw };
    }
    return {
      prefix: match[1] || '',
      end: Number(match[2]),
      suffix: match[3] || '',
    };
  })();

  useEffect(() => {
    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setActive(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      entries => {
        if (entries.some(entry => entry.isIntersecting)) {
          setActive(true);
          observer.disconnect();
        }
      },
      { threshold: 0.35 },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const counted = useCountUp(parsed.end, { active, duration });

  return (
    <span ref={ref} className={className}>
      {parsed.prefix}
      {counted}
      {parsed.suffix}
    </span>
  );
};

CountUp.propTypes = {
  value: PropTypes.oneOfType([PropTypes.number, PropTypes.string]).isRequired,
  duration: PropTypes.number,
  className: PropTypes.string,
};

export default CountUp;
