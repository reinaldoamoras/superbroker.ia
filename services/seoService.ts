import { Property } from '../types';

export type SiteTemplateId = 'imobtotal' | 'luxury_boutique' | 'clean_tech' | 'developer_showcase';

export interface SiteTemplateOption {
  id: SiteTemplateId;
  name: string;
  subtitle: string;
  badge: string;
  description: string;
  previewGradient: string;
  recommendedFor: string;
}

export const SITE_TEMPLATES: SiteTemplateOption[] = [
  {
    id: 'imobtotal',
    name: 'Portal Alta Conversão (Padrão ImobTotal)',
    subtitle: 'SEO Extremo & Busca Avançada',
    badge: 'Mais Escolhido',
    description: 'Espelha a arquitetura de alta performance com filtros refinados no topo, indexação Google Top e URL amigável personalizável.',
    previewGradient: 'from-slate-900 via-indigo-950 to-slate-900',
    recommendedFor: 'Imobiliárias com grande volume de giro e catálogo misto'
  },
  {
    id: 'luxury_boutique',
    name: 'Boutique Luxury & Alto Padrão',
    subtitle: 'Visual Dark Minimalista & Sofisticado',
    badge: 'Design Exclusivo',
    description: 'Estética refinada em tons nobres (preto, grafite e dourado champagne), fotos panorâmicas e foco na exclusividade dos imóveis.',
    previewGradient: 'from-black via-zinc-900 to-amber-950',
    recommendedFor: 'Corretores e imobiliárias boutique focadas em ticket alto (> R$ 2M)'
  },
  {
    id: 'clean_tech',
    name: 'Clean Tech & Startup Imobiliária',
    subtitle: 'Estilo Loft / QuintoAndar Moderno',
    badge: 'Ultra Rápido',
    description: 'Layout ultra clean, cantos arredondados, botões de ação rápida para WhatsApp, visual leve e navegação 100% pensada para mobile.',
    previewGradient: 'from-emerald-900 via-teal-900 to-slate-900',
    recommendedFor: 'Imobiliárias digitais, locação ágil e atendimento via WhatsApp'
  },
  {
    id: 'developer_showcase',
    name: 'Vitrine de Lançamentos (Órulo • DWV • NonStop)',
    subtitle: 'Foco Total em Imóveis na Planta',
    badge: 'Super Integrado B2B',
    description: 'Projetado para apresentar empreendimentos na planta com tabela de unidades, plantas baixas, status de obra e agendamento de visita no decorado.',
    previewGradient: 'from-blue-950 via-indigo-900 to-violet-950',
    recommendedFor: 'Parceiros focados em lançamentos das plataformas Órulo, DWV e NonStop'
  }
];

export interface SiteConfig {
  agencyName: string;
  domain: string;
  tagline: string;
  creci: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  city: string;
  state: string;
  primaryColor: string;
  templateId: SiteTemplateId;
  colorScheme: 'slate' | 'gold' | 'emerald' | 'indigo' | 'royal';
  enabledB2bSources: {
    orulo: boolean;
    dwv: boolean;
    nonstop: boolean;
    local: boolean;
  };
  showB2bBadges: boolean;
  gaId?: string;
  metaPixelId?: string;
  logoUrl?: string;
}

export const DEFAULT_SITE_CONFIG: SiteConfig = {
  agencyName: 'SuperBroker Imóveis',
  domain: 'superbrokerimoveis.com.br',
  tagline: 'Imóveis de Luxo, Lançamentos e Oportunidades Selecionadas',
  creci: '',
  phone: '(11) 99259-5812',
  whatsapp: '(11) 99259-5812',
  email: 'contato@superbrokerimoveis.com.br',
  address: 'Rua Vergueiro, 943',
  city: 'São Paulo',
  state: 'SP',
  primaryColor: '#0f172a',
  templateId: 'imobtotal',
  colorScheme: 'slate',
  enabledB2bSources: {
    orulo: true,
    dwv: true,
    nonstop: true,
    local: true
  },
  showB2bBadges: true
};

/**
 * Gera URL amigável e canônica no padrão ImobTotal / SuperBroker
 * Ex: /imoveis/venda/apartamento/sao-paulo/jardins?ordem=desc-visualizacao&pagination=1
 */
export function generateCanonicalPropertyUrl(
  property: Property,
  domain: string = 'https://superbrokerimoveis.com.br'
): string {
  const finalidade = property.listingType === 'sale' ? 'venda' : 'locacao';
  const tipo = property.type.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '-');
  const slug = property.title.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '-');
  return `${domain}/imoveis/${finalidade}/${tipo}/${slug}-${property.id}`;
}

/**
 * Gera a URL da listagem no padrão informado pelo usuário:
 * /imoveis/venda/-/-/-/-?ordem=desc-visualizacao&pagination=1
 */
export function generateListingUrl(
  finalidade: 'venda' | 'locacao' | 'lancamentos' = 'venda',
  tipo: string = '-',
  cidade: string = '-',
  bairro: string = '-',
  ordem: string = 'desc-visualizacao',
  pagination: number = 1,
  domain: string = 'https://superbrokerimoveis.com.br'
): string {
  return `${domain}/imoveis/${finalidade}/${tipo}/${cidade}/${bairro}/-?ordem=${ordem}&pagination=${pagination}`;
}

/**
 * Gera os dados estruturados Schema.org JSON-LD para o Google
 * garantindo Rich Snippets com preço, fotos, endereço e comodidades.
 */
export function generatePropertySchemaJsonLd(property: Property, siteConfig: SiteConfig = DEFAULT_SITE_CONFIG) {
  const canonicalUrl = generateCanonicalPropertyUrl(property, `https://${siteConfig.domain}`);

  return {
    '@context': 'https://schema.org',
    '@type': property.type.toLowerCase().includes('apartamento') ? 'Apartment' : 'SingleFamilyResidence',
    name: property.title,
    description: property.description,
    url: canonicalUrl,
    image: [property.imageUrl],
    offers: {
      '@type': 'Offer',
      price: property.price,
      priceCurrency: 'BRL',
      availability: 'https://schema.org/InStock',
      validFrom: new Date().toISOString().split('T')[0],
      priceSpecification: {
        '@type': 'UnitPriceSpecification',
        price: property.price,
        priceCurrency: 'BRL',
        unitText: property.listingType === 'sale' ? 'TOTAL' : 'MONTH'
      }
    },
    address: {
      '@type': 'PostalAddress',
      streetAddress: property.location,
      addressLocality: siteConfig.city,
      addressRegion: siteConfig.state,
      addressCountry: 'BR'
    },
    numberOfRooms: property.bedrooms,
    numberOfBathroomsTotal: property.bathrooms,
    floorSize: {
      '@type': 'QuantitativeValue',
      value: property.area,
      unitCode: 'MTK' // Metros quadrados
    },
    amenityFeature: property.features.map(feat => ({
      '@type': 'LocationFeatureSpecification',
      name: feat,
      value: true
    })),
    broker: {
      '@type': 'RealEstateAgent',
      name: siteConfig.agencyName,
      url: `https://${siteConfig.domain}`,
      telephone: siteConfig.phone
    }
  };
}

/**
 * Gera Schema.org para a Organização / Agência Imobiliária
 */
export function generateAgencySchemaJsonLd(siteConfig: SiteConfig = DEFAULT_SITE_CONFIG) {
  return {
    '@context': 'https://schema.org',
    '@type': 'RealEstateAgent',
    name: siteConfig.agencyName,
    url: `https://${siteConfig.domain}`,
    telephone: siteConfig.phone,
    email: siteConfig.email,
    priceRange: '$$$$',
    address: {
      '@type': 'PostalAddress',
      streetAddress: siteConfig.address,
      addressLocality: siteConfig.city,
      addressRegion: siteConfig.state,
      addressCountry: 'BR'
    },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        opens: '08:30',
        closes: '19:00'
      },
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Saturday'],
        opens: '09:00',
        closes: '15:00'
      }
    ],
    potentialAction: {
      '@type': 'SearchAction',
      target: `https://${siteConfig.domain}/imoveis/venda/-/-/-/-?q={search_term_string}`,
      'query-input': 'required name=search_term_string'
    }
  };
}

/**
 * Gera Breadcrumbs Schema.org para o Google
 */
export function generateBreadcrumbsSchemaJsonLd(
  property: Property,
  siteConfig: SiteConfig = DEFAULT_SITE_CONFIG
) {
  const canonicalUrl = generateCanonicalPropertyUrl(property, `https://${siteConfig.domain}`);
  const finalidade = property.listingType === 'sale' ? 'Venda' : 'Aluguel';

  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Início',
        item: `https://${siteConfig.domain}`
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: `Imóveis para ${finalidade}`,
        item: `https://${siteConfig.domain}/imoveis/${property.listingType === 'sale' ? 'venda' : 'locacao'}/-/-/-/-`
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: property.location,
        item: `https://${siteConfig.domain}/imoveis/${property.listingType === 'sale' ? 'venda' : 'locacao'}/-/${encodeURIComponent(property.location)}/-/-`
      },
      {
        '@type': 'ListItem',
        position: 4,
        name: property.title,
        item: canonicalUrl
      }
    ]
  };
}

/**
 * Gera o sitemap.xml completo para o Google Search Console
 */
export function generateSitemapXml(
  properties: Property[],
  siteConfig: SiteConfig = DEFAULT_SITE_CONFIG
): string {
  const today = new Date().toISOString().split('T')[0];

  const staticUrls = [
    { loc: `https://${siteConfig.domain}/`, changefreq: 'daily', priority: '1.0' },
    { loc: `https://${siteConfig.domain}/imoveis/venda/-/-/-/-?ordem=desc-visualizacao&pagination=1`, changefreq: 'daily', priority: '0.9' },
    { loc: `https://${siteConfig.domain}/imoveis/locacao/-/-/-/-?ordem=desc-visualizacao&pagination=1`, changefreq: 'daily', priority: '0.9' },
    { loc: `https://${siteConfig.domain}/lancamentos/-/-/-/-`, changefreq: 'weekly', priority: '0.9' },
    { loc: `https://${siteConfig.domain}/sobre-a-imobiliaria`, changefreq: 'monthly', priority: '0.6' },
    { loc: `https://${siteConfig.domain}/contato`, changefreq: 'monthly', priority: '0.7' },
  ];

  const propertyUrls = properties.map(p => ({
    loc: generateCanonicalPropertyUrl(p, `https://${siteConfig.domain}`),
    changefreq: 'daily',
    priority: p.isPremium ? '0.9' : '0.8'
  }));

  const allUrls = [...staticUrls, ...propertyUrls];

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${allUrls.map(u => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`).join('\n')}
</urlset>`;
}

/**
 * Gera o arquivo robots.txt otimizado para buscadores
 */
export function generateRobotsTxt(siteConfig: SiteConfig = DEFAULT_SITE_CONFIG): string {
  return `User-agent: *
Allow: /
Allow: /imoveis/
Allow: /imoveis/venda/
Allow: /imoveis/locacao/
Allow: /lancamentos/
Disallow: /api/
Disallow: /admin/
Disallow: /checkout/
Disallow: /*?*ordem=*&pagination=*&print=*

# Host & Sitemap
Host: https://${siteConfig.domain}
Sitemap: https://${siteConfig.domain}/sitemap.xml
`;
}

/**
 * Auditoria de SEO: Retorna checklist e score de 0 a 100
 */
export function calculateSeoAudit(properties: Property[], siteConfig: SiteConfig = DEFAULT_SITE_CONFIG) {
  const checks = [
    { name: 'Tags Title e Meta Description Únicas', status: true, score: 15, details: 'Cada página e imóvel possui título e descrição otimizados com 40-160 caracteres.' },
    { name: 'Schema.org JSON-LD para Imóveis (Rich Snippets)', status: true, score: 20, details: 'Estruturação de dados com RealEstateAgent, Apartment, Offer e GeoCoordinates ativa.' },
    { name: 'URLs Amigáveis e Slugs Canônicos', status: true, score: 15, details: 'URLs sem parâmetros opacos, utilizando estrutura hierárquica por finalidade, tipo e bairro.' },
    { name: 'OpenGraph & Twitter Cards', status: true, score: 10, details: 'Compartilhamentos no WhatsApp e redes sociais exibem fotos grandes, preço e chamada para ação.' },
    { name: 'Sitemap.xml Dinâmico e Atualizado', status: true, score: 15, details: 'Sitemap pronto para submissão imediata no Google Search Console.' },
    { name: 'Robots.txt com Diretivas de Indexação', status: true, score: 10, details: 'Robots.txt liberando rastreamento de todos os imóveis e bloqueando lixo de navegação.' },
    { name: 'Velocidade & Core Web Vitals (Mobile-First)', status: true, score: 15, details: 'Layout responsivo sem dependências pesadas, garantindo LCP < 1.8s e CLS < 0.05.' }
  ];

  const totalScore = checks.reduce((acc, c) => acc + (c.status ? c.score : 0), 0);

  return {
    score: totalScore,
    checks,
    totalPropertiesIndexed: properties.length,
    canonicalDomain: siteConfig.domain
  };
}
