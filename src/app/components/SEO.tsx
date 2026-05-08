import { useEffect } from 'react';

interface SEOProps {
  title?: string;
  description?: string;
  keywords?: string;
  ogImage?: string;
}

export function SEO({
  title = "Yusuf's3D - Custom 3D Printing & Design Marketplace",
  description = "Buy unique 3D printed creations or draw your own custom designs. From custom figurines to functional tools. Every inch you draw = $2. Order now!",
  keywords = "3D printing, custom 3D prints, 3D marketplace, draw and print, custom designs, 3D printed products, online 3D printing",
  ogImage = "/og-image.jpg"
}: SEOProps) {
  useEffect(() => {
    // Update document title
    document.title = title;

    // Update or create meta tags
    const updateMetaTag = (name: string, content: string, isProperty = false) => {
      const attribute = isProperty ? 'property' : 'name';
      let meta = document.querySelector(`meta[${attribute}="${name}"]`);

      if (!meta) {
        meta = document.createElement('meta');
        meta.setAttribute(attribute, name);
        document.head.appendChild(meta);
      }

      meta.setAttribute('content', content);
    };

    // Primary meta tags
    updateMetaTag('description', description);
    updateMetaTag('keywords', keywords);
    updateMetaTag('robots', 'index, follow');
    updateMetaTag('author', "Yusuf's3D");

    // Open Graph tags
    updateMetaTag('og:type', 'website', true);
    updateMetaTag('og:title', title, true);
    updateMetaTag('og:description', description, true);
    updateMetaTag('og:image', ogImage, true);

    // Twitter tags
    updateMetaTag('twitter:card', 'summary_large_image', true);
    updateMetaTag('twitter:title', title, true);
    updateMetaTag('twitter:description', description, true);
    updateMetaTag('twitter:image', ogImage, true);

    // Add structured data (Schema.org)
    let structuredData = document.querySelector('script[type="application/ld+json"]');
    if (!structuredData) {
      structuredData = document.createElement('script');
      structuredData.setAttribute('type', 'application/ld+json');
      document.head.appendChild(structuredData);
    }

    const schemaData = {
      "@context": "https://schema.org",
      "@type": "Store",
      "name": "Yusuf's3D",
      "description": "Custom 3D Printing Marketplace - Buy 3D printed creations or draw your own",
      "url": window.location.origin,
      "logo": `${window.location.origin}/logo.png`,
      "image": `${window.location.origin}${ogImage}`,
      "priceRange": "$2-$100",
      "currenciesAccepted": "USD",
      "paymentAccepted": "Credit Card, PayPal"
    };

    structuredData.textContent = JSON.stringify(schemaData);
  }, [title, description, keywords, ogImage]);

  return null;
}
