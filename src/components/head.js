import React from 'react';
import PropTypes from 'prop-types';
import { Helmet } from 'react-helmet';
import { useLocation } from '@reach/router';
import { useStaticQuery, graphql } from 'gatsby';
import { useLanguage } from '../context/LanguageContext';
import { getCopy } from '../i18n/getCopy';

// https://www.gatsbyjs.com/docs/add-seo-component/

const ICON_V = 'ni-slate-20261213';

const Head = ({ title, description, image }) => {
  const { pathname } = useLocation();
  const { lang, t } = useLanguage();

  const { site } = useStaticQuery(
    graphql`
      query {
        site {
          siteMetadata {
            defaultTitle: title
            defaultDescription: description
            siteUrl
            defaultImage: image
            twitterUsername
          }
        }
      }
    `,
  );

  const {
    defaultTitle,
    defaultDescription,
    siteUrl,
    defaultImage,
    twitterUsername,
  } = site.siteMetadata;

  const portfolioWebsite = getCopy(t, 'seo.portfolioWebsite', 'Portfolio Website');
  const homeTitle = `${defaultTitle} | ${portfolioWebsite}`;
  const pageTitle = title ? `${title} | ${defaultTitle}` : homeTitle;

  const seo = {
    title: pageTitle,
    description: description || getCopy(t, 'seo.description', defaultDescription),
    image: `${siteUrl}${image || defaultImage}`,
    url: `${siteUrl}${pathname}`,
  };

  return (
    <Helmet
      defaultTitle={homeTitle}
      titleTemplate={`%s | ${defaultTitle}`}
      {...(title ? { title } : {})}>
      <html lang={lang || 'en'} />

      {/* Unique paths + query so Safari does not keep the old template "B" favicon */}
      <link rel="icon" href={`/brand/ni-favicon.ico?v=${ICON_V}`} sizes="any" />
      <link rel="icon" type="image/png" sizes="32x32" href={`/brand/ni-32.png?v=${ICON_V}`} />
      <link rel="icon" type="image/png" sizes="48x48" href={`/brand/ni-48.png?v=${ICON_V}`} />
      <link rel="shortcut icon" href={`/brand/ni-favicon.ico?v=${ICON_V}`} />
      <link rel="apple-touch-icon" sizes="180x180" href={`/brand/ni-180.png?v=${ICON_V}`} />

      <meta name="description" content={seo.description} />
      <meta name="image" content={seo.image} />

      <meta property="og:title" content={seo.title} />
      <meta property="og:description" content={seo.description} />
      <meta property="og:image" content={seo.image} />
      <meta property="og:url" content={seo.url} />
      <meta property="og:type" content="website" />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:creator" content={twitterUsername} />
      <meta name="twitter:title" content={seo.title} />
      <meta name="twitter:description" content={seo.description} />
      <meta name="twitter:image" content={seo.image} />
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
