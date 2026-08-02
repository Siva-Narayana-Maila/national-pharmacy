import { Helmet } from 'react-helmet-async'

const SITE_NAME = 'National Pharma'
const SITE_URL = 'https://nationalpharma360.com'

export default function SEO({ title, description, image, path = '' }) {
  const fullTitle = title ? `${title} | ${SITE_NAME}` : `${SITE_NAME} — Online Pharmacy in Electronic City, Bangalore`
  const url = `${SITE_URL}${path}`
  const desc = description || 'Order genuine medicines online from National Pharma, Electronic City, Bangalore. Wide range of drugs & cosmetics, Cash on Delivery, free home delivery.'

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={desc} />
      <link rel="canonical" href={url} />

      <meta property="og:type" content="website" />
        <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={desc} />
      <meta property="og:url" content={url} />
      {image && <meta property="og:image" content={image} />}

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={desc} />
    </Helmet>
  )
}