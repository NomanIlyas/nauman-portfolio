import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { Helmet } from 'react-helmet';
import { useLocation } from '@reach/router';
import { useStaticQuery, graphql } from 'gatsby';
import { socialMedia, email } from '@config';
import { useLanguage } from '../context/LanguageContext';
import { getCopy } from '../i18n/getCopy';

// https://www.gatsbyjs.com/docs/add-seo-component/

const ICON_V = 'ni-slate-20261213';

const Head = ({ title, description, image }) => {
  const { pathname } = useLocation();
  const { lang, t } = useLanguage();
  const [origin, setOrigin] = useState('');

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  const { site } = useStaticQuery(
    graphql`
      query {
        site {
          siteMetadata {
            defaultTitle: title
            defaultDescription: description
            defaultImage: image
            twitterUsername
          }
        }
      }
    `,
  );

  const { defaultTitle, defaultDescription, defaultImage, twitterUsername } = site.siteMetadata;

  const portfolioWebsite = getCopy(t, 'seo.portfolioWebsite', 'Portfolio Website');
  const homeTitle = `${defaultTitle} | ${portfolioWebsite}`;
  const pageTitle = title ? `${title} | ${defaultTitle}` : homeTitle;

  const seo = {
    title: pageTitle,
    description: description || getCopy(t, 'seo.description', defaultDescription),
    image: origin ? `${origin}${image || defaultImage}` : '',
    url: origin ? `${origin}${pathname}` : '',
  };

  const sameAs = (socialMedia || []).map(item => item.url).filter(Boolean);
  const person = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: defaultTitle,
    jobTitle: 'Software Engineer',
    email: `mailto:${email}`,
    description: seo.description,
    sameAs,
  };

  return (
    <Helmet
      defaultTitle={homeTitle}
      titleTemplate={`%s | ${defaultTitle}`}
      {...(title ? { title } : {})}>
      <html lang={lang || 'en'} />
      <meta name="robots" content="index,follow" />
      {origin ? <link rel="canonical" href={seo.url} /> : null}

      {/* Unique paths + query so Safari does not keep the old template "B" favicon */}
      <link rel="icon" href={`/brand/ni-favicon.ico?v=${ICON_V}`} sizes="any" />
      <link rel="icon" type="image/png" sizes="32x32" href={`/brand/ni-32.png?v=${ICON_V}`} />
      <link rel="icon" type="image/png" sizes="48x48" href={`/brand/ni-48.png?v=${ICON_V}`} />
      <link rel="shortcut icon" href={`/brand/ni-favicon.ico?v=${ICON_V}`} />
      <link rel="apple-touch-icon" sizes="180x180" href={`/brand/ni-180.png?v=${ICON_V}`} />

      <meta name="description" content={seo.description} />
      {seo.image ? <meta name="image" content={seo.image} /> : null}

      <meta property="og:title" content={seo.title} />
      <meta property="og:description" content={seo.description} />
      {seo.image ? <meta property="og:image" content={seo.image} /> : null}
      {seo.url ? <meta property="og:url" content={seo.url} /> : null}
      <meta property="og:type" content="website" />
      <meta property="og:locale" content={(lang || 'en').replace('-', '_')} />

      <script type="application/ld+json">{JSON.stringify(person)}</script>

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:creator" content={twitterUsername} />
      <meta name="twitter:title" content={seo.title} />
      <meta name="twitter:description" content={seo.description} />
      {seo.image ? <meta name="twitter:image" content={seo.image} /> : null}
    </Helmet>
  );
};

export default Head;

Head.propTypes = {
  title: PropTypes.string,
  description: PropTypes.string,
  image: PropTypes.string,
};

Head.defaultProps = {
  title: null,
  description: null,
  image: null,
};
