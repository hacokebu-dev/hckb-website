import { Helmet } from 'react-helmet-async';

export const SITE_URL = 'https://hacokebu.com';
const DEFAULT_IMAGE = `${SITE_URL}/og-image.jpg`;

const toAbsolute = (url: string) => (/^https?:\/\//.test(url) ? url : `${SITE_URL}${url.startsWith('/') ? '' : '/'}${url}`);

interface SeoProps {
  title: string;
  description: string;
  /** Site-relative canonical path with trailing slash, e.g. /ko/blog/foo/ */
  path: string;
  image?: string;
  type?: 'website' | 'article';
  noindex?: boolean;
}

/**
 * Emits the full set of SEO tags for a page. index.html / prerendered pages ship the same tags
 * marked with data-rh="true", so Helmet replaces them instead of adding duplicates.
 */
const Seo = ({ title, description, path, image, type = 'website', noindex = false }: SeoProps) => {
  const url = `${SITE_URL}${path}`;
  const imageUrl = image ? toAbsolute(image) : DEFAULT_IMAGE;

  return (
    <Helmet>
      <title>{title}</title>
      <meta name="description" content={description} />
      {noindex && <meta name="robots" content="noindex" />}
      {!noindex && <link rel="canonical" href={url} />}
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:type" content={type} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={imageUrl} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={imageUrl} />
    </Helmet>
  );
};

export default Seo;
