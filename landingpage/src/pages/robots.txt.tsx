import { GetServerSideProps } from 'next';

const RobotsTxt = () => {
  // This component doesn't render anything
  return null;
};

export const getServerSideProps: GetServerSideProps = async ({ res }) => {
  const robots = `# robots.txt for auraspay.com

User-agent: *
Allow: /

# Sitemap location
Sitemap: https://auraspay.com/sitemap.xml

# Disallow admin and dashboard areas (if applicable)
Disallow: /api/
Disallow: /admin/
Disallow: /_next/

# Allow search engines to crawl all public pages
Allow: /pricing
Allow: /login
Allow: /register
Allow: /wallet
Allow: /privacy-policy
Allow: /terms-of-use
Allow: /risk-disclosure
Allow: /api-terms
Allow: /service-description
`;

  res.setHeader('Content-Type', 'text/plain');
  res.write(robots);
  res.end();

  return {
    props: {},
  };
};

export default RobotsTxt;
