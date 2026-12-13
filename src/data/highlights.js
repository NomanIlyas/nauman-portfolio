/**
 * Track-record highlights shown after the jobs section.
 * `careerStart` drives the live professional-experience counter.
 */
module.exports = {
  careerStart: '2019-08-01',
  freelanceProjects: '50+',
  certifications: [
    {
      id: 'hackerrank',
      label: 'HackerRank',
      href: 'https://www.hackerrank.com/',
    },
    {
      id: 'coursera',
      label: 'Coursera',
      href: 'https://www.coursera.org/',
    },
    {
      id: 'gdpr',
      labelKey: 'highlights.certGdpr',
      label: 'GDPR & data processing',
      href: '/certificates/gdpr-data-processing-and-privacy.pdf',
    },
    {
      id: 'pci',
      labelKey: 'highlights.certPci',
      label: 'PCI data security',
      href: '/certificates/pci-data-security-awareness.pdf',
    },
    {
      id: 'privacy',
      labelKey: 'highlights.certPrivacy',
      label: 'Privacy essentials',
      href: '/certificates/privacy-essentials.pdf',
    },
  ],
  recognitions: [
    {
      id: 'upwork',
      textKey: 'highlights.recognitionUpwork',
      text: 'Strong Upwork client feedback across long-running freelance deliveries.',
    },
    {
      id: 'product',
      textKey: 'highlights.recognitionProduct',
      text: 'Trusted by product teams for reliable APIs, auth, and production systems.',
    },
    {
      id: 'agency',
      textKey: 'highlights.recognitionAgency',
      text: 'Repeated agency and contractor engagements built on clear communication.',
    },
  ],
};
