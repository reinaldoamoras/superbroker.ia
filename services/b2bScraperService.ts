import { Property, B2BPlatform, B2BScanStats } from '../types';

export interface B2BDevelopment extends Property {
  b2bSource: B2BPlatform;
  developerName: string;
  salesVelocityScore: number; // 0-100
  unitsSoldPercentage: number;
  isBestSeller: boolean;
  aiDifferentiators: string[];
  investmentPotential: string;
  commissionRate: number;
  deliveryDate: string;
  constructionStage: 'Lançamento' | 'Em Obras' | 'Pronto para Morar';
  priorityRank: number;
  totalUnits: number;
  availableUnits: number;
  pricePerSquareMeter: number;
  city: string;
  state: string;
  inventoryStatus: 'Últimas Unidades' | 'Alta Procura' | 'Lançamento Exclusivo' | 'Em Negociação Acelerada';
}

export const INITIAL_B2B_DEVELOPMENTS: B2BDevelopment[] = [
  // DWV - Balneário Camboriú / Litoral SC
  {
    id: 'dwv-1',
    title: 'Yachthouse Residence Club by Pininfarina',
    description: 'Maior residencial da América Latina com duas torres de 81 andares, marina privativa e dois helipontos homologados.',
    price: 9800000,
    location: 'Barra Sul, Balneário Camboriú - SC',
    city: 'Balneário Camboriú',
    state: 'SC',
    type: 'Apartamento Alto Padrão',
    listingType: 'sale',
    bedrooms: 4,
    bathrooms: 5,
    area: 265,
    imageUrl: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1000&q=80',
    features: ['Marina Privativa', 'Heliponto Duplo', 'Design Pininfarina', 'Vista Mar 360°', 'Spa Completo', 'Cinema'],
    isPremium: true,
    integrations: ['dwv'],
    b2bSource: 'dwv',
    developerName: 'Pasqualotto&GT',
    salesVelocityScore: 97,
    unitsSoldPercentage: 94,
    isBestSeller: true,
    aiDifferentiators: [
      'Único no Brasil com marina privativa integrada e atracação direta',
      'Design icônico assinado pela italiana Pininfarina (Ferrari)',
      'Valorização média de 24,5% ao ano na orla de Balneário Camboriú'
    ],
    investmentPotential: 'Estimativa de valorização de +28% no próximo ciclo e alta liquidez no mercado internacional.',
    commissionRate: 6.0,
    deliveryDate: 'Pronto para Morar',
    constructionStage: 'Pronto para Morar',
    priorityRank: 1,
    totalUnits: 264,
    availableUnits: 16,
    pricePerSquareMeter: 36980,
    inventoryStatus: 'Últimas Unidades'
  },
  {
    id: 'dwv-2',
    title: 'Titanium Tower Frente Mar',
    description: 'Empreendimento ultra exclusivo com apenas 1 apartamento por andar, pé direito duplo e tecnologia acústica alemã.',
    price: 14500000,
    location: 'Avenida Atlântica, Balneário Camboriú - SC',
    city: 'Balneário Camboriú',
    state: 'SC',
    type: 'Cobertura & Mansão Suspensa',
    listingType: 'sale',
    bedrooms: 5,
    bathrooms: 6,
    area: 380,
    imageUrl: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=80',
    features: ['Frente Mar Definitiva', 'Piscina Privativa com Borda Infinita', '1 por Andar', 'Car Lift', 'Adega Climatizada'],
    isPremium: true,
    integrations: ['dwv'],
    b2bSource: 'dwv',
    developerName: 'FG Empreendimentos',
    salesVelocityScore: 93,
    unitsSoldPercentage: 88,
    isBestSeller: true,
    aiDifferentiators: [
      'Vista definitiva pé na areia na zona mais valorizada da Av. Atlântica',
      'Elevador automotivo exclusivo que leva superesportivos até o apartamento',
      'Bonificação acelerada de comissão para a imobiliária parceira'
    ],
    investmentPotential: 'Ticket de alto patrimônio com histórico comprovado de preservação de capital e proteção contra inflação.',
    commissionRate: 6.0,
    deliveryDate: 'Dezembro 2026',
    constructionStage: 'Em Obras',
    priorityRank: 2,
    totalUnits: 42,
    availableUnits: 5,
    pricePerSquareMeter: 38150,
    inventoryStatus: 'Últimas Unidades'
  },

  // ÓRULO - São Paulo Capital
  {
    id: 'orulo-1',
    title: 'Cyrela Heritage Pininfarina Itaim',
    description: 'Endereço mais cobiçado de São Paulo, vizinho ao Parque do Povo e polo financeiro da Faria Lima.',
    price: 18900000,
    location: 'Itaim Bibi, São Paulo - SP',
    city: 'São Paulo',
    state: 'SP',
    type: 'Apartamento de Luxo',
    listingType: 'sale',
    bedrooms: 4,
    bathrooms: 5,
    area: 570,
    imageUrl: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1000&q=80',
    features: ['Parque do Povo a 200m', 'Living com Pé Direito Triplo', 'Segurança Nível Embaixada', 'Gerador Full', 'Piscina Coberta Aquecida'],
    isPremium: true,
    integrations: ['orulo'],
    b2bSource: 'orulo',
    developerName: 'Cyrela Brazil Realty',
    salesVelocityScore: 95,
    unitsSoldPercentage: 91,
    isBestSeller: true,
    aiDifferentiators: [
      'Absorção de 91% do VGV em menos de 180 dias de lançamento no Órulo',
      'Localização a 200 metros da Av. Brigadeiro Faria Lima (polo tech/financeiro)',
      'Metragem generosa raríssima na região com valorização consolidada'
    ],
    investmentPotential: 'Perfil de comprador C-Level e fundos imobiliários com altíssima demanda de aluguel executivo.',
    commissionRate: 5.5,
    deliveryDate: 'Novembro 2025',
    constructionStage: 'Em Obras',
    priorityRank: 3,
    totalUnits: 32,
    availableUnits: 3,
    pricePerSquareMeter: 33150,
    inventoryStatus: 'Últimas Unidades'
  },
  {
    id: 'orulo-2',
    title: 'BioHaus Jardins Sustentável',
    description: 'Conceito biofílico com fachada verde ativa, reaproveitamento total de recursos e plantas customizáveis.',
    price: 3450000,
    location: 'Jardins, São Paulo - SP',
    city: 'São Paulo',
    state: 'SP',
    type: 'Apartamento Boutique',
    listingType: 'sale',
    bedrooms: 3,
    bathrooms: 3,
    area: 142,
    imageUrl: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1000&q=80',
    features: ['Fachada Verde', 'Varanda Gourmet Integrada', 'Energia Solar', 'Carregador Veicular', 'Piscina com Raia'],
    isPremium: true,
    integrations: ['orulo'],
    b2bSource: 'orulo',
    developerName: 'Even Construtora',
    salesVelocityScore: 89,
    unitsSoldPercentage: 82,
    isBestSeller: true,
    aiDifferentiators: [
      'Preço por m² 12% abaixo da média dos lançamentos vizinhos nos Jardins',
      'Certificação internacional LEED Platinum com economia de 35% no condomínio',
      'Fluxo de pagamento com 15% durante a obra e saldo financiado facilitado'
    ],
    investmentPotential: 'Excelente relação custo-benefício nos Jardins, com alta liquidez para famílias e executivos.',
    commissionRate: 5.0,
    deliveryDate: 'Julho 2026',
    constructionStage: 'Lançamento',
    priorityRank: 4,
    totalUnits: 68,
    availableUnits: 12,
    pricePerSquareMeter: 24290,
    inventoryStatus: 'Alta Procura'
  },

  // NONSTOP - Curitiba & São Paulo (Investimento e Lançamentos)
  {
    id: 'nonstop-1',
    title: 'Faria Lima Sky Studios & Long Stay',
    description: 'Estúdios compactos de luxo desenhados para locação short-stay via plataformas digitais com gestão hoteleira completa.',
    price: 680000,
    location: 'Vila Olímpia / Faria Lima, São Paulo - SP',
    city: 'São Paulo',
    state: 'SP',
    type: 'Studio / Investimento',
    listingType: 'sale',
    bedrooms: 1,
    bathrooms: 1,
    area: 34,
    imageUrl: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1000&q=80',
    features: ['Gestão Profissional de Aluguel', 'Rooftop Lounge 360°', 'Coworking 24h', 'Lavanderia OMO', 'Academia Cia Athletica'],
    isPremium: true,
    integrations: ['nonstop'],
    b2bSource: 'nonstop',
    developerName: 'Vitacon & NonStop Parcerias',
    salesVelocityScore: 98,
    unitsSoldPercentage: 96,
    isBestSeller: true,
    aiDifferentiators: [
      'Taxa de ocupação estimada em 86% com rentabilidade líquida de 1.15% ao mês',
      'Gestão automatizada sem dor de cabeça de mobília ou atendimento a hóspedes',
      'Produto número 1 em vendas para investidores pessoa física na base NonStop'
    ],
    investmentPotential: 'Yield anual superior a 13,8% em locação temporária corporativa com payback acelerado.',
    commissionRate: 5.0,
    deliveryDate: 'Pronto para Morar',
    constructionStage: 'Pronto para Morar',
    priorityRank: 5,
    totalUnits: 140,
    availableUnits: 6,
    pricePerSquareMeter: 20000,
    inventoryStatus: 'Últimas Unidades'
  },
  {
    id: 'nonstop-2',
    title: 'Maison Heritage Ecoville',
    description: 'Luxo contemporâneo em frente ao bosque preservado no bairro mais nobre de Curitiba.',
    price: 5200000,
    location: 'Ecoville, Curitiba - PR',
    city: 'Curitiba',
    state: 'PR',
    type: 'Apartamento de Luxo',
    listingType: 'sale',
    bedrooms: 4,
    bathrooms: 5,
    area: 320,
    imageUrl: 'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1000&q=80',
    features: ['Bosque Nativo Preservado', 'Piso Aquecido', 'Vidros Duplos Térmicos', 'Garagem com Epóxi', 'Quadra de Tênis de Saibro'],
    isPremium: true,
    integrations: ['nonstop'],
    b2bSource: 'nonstop',
    developerName: 'A.Yoshii Engenharia',
    salesVelocityScore: 91,
    unitsSoldPercentage: 85,
    isBestSeller: true,
    aiDifferentiators: [
      'Padrão de acabamento A.Yoshii com entrega sempre antes do prazo contratual',
      'Isolamento acústico e térmico certificado para o inverno do sul',
      'Comissão e premiação diferenciada garantida pela parceria NonStop'
    ],
    investmentPotential: 'Forte valorização orgânica no Ecoville com baixa oferta de novos terrenos para incorporação.',
    commissionRate: 5.5,
    deliveryDate: 'Março 2026',
    constructionStage: 'Em Obras',
    priorityRank: 6,
    totalUnits: 48,
    availableUnits: 7,
    pricePerSquareMeter: 16250,
    inventoryStatus: 'Alta Procura'
  }
];

export const MOCK_SCAN_STATS: B2BScanStats = {
  lastScannedAt: 'Hoje, às 09:42',
  totalDevelopmentsMonitored: 1840,
  totalVGVMonitored: 12450000000, // R$ 12.45 bilhões
  bestSellersIdentified: 6,
  platformsActive: ['orulo', 'nonstop', 'dwv'],
  averageAbsorptionRate: 89.3
};

/**
 * Executa a varredura inteligente de inteligência artificial
 * cruzando dados de liquidez, absorção e ticket médio.
 */
export async function runB2BMarketplaceScan(
  platforms: B2BPlatform[] = ['orulo', 'nonstop', 'dwv']
): Promise<{ developments: B2BDevelopment[]; stats: B2BScanStats; insights: string[] }> {
  // Simula o tempo de varredura real nas APIs e portais parceiros
  await new Promise(resolve => setTimeout(resolve, 2200));

  const now = new Date();
  const timeStr = `Hoje, às ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

  const filtered = INITIAL_B2B_DEVELOPMENTS.filter(d => platforms.includes(d.b2bSource));

  // Ordena por prioridade e velocidade de vendas
  const sorted = [...filtered].sort((a, b) => b.salesVelocityScore - a.salesVelocityScore);

  const stats: B2BScanStats = {
    lastScannedAt: timeStr,
    totalDevelopmentsMonitored: 1840 + Math.floor(Math.random() * 45),
    totalVGVMonitored: 12450000000 + Math.floor(Math.random() * 80000000),
    bestSellersIdentified: sorted.length,
    platformsActive: platforms,
    averageAbsorptionRate: 89.8
  };

  const insights = [
    'Órulo SP: Imóveis de 140m² a 180m² no Itaim e Jardins apresentaram aceleração de 18% no ritmo de fechamento nas últimas 4 semanas.',
    'DWV Litoral SC: Balneário Camboriú mantém o m² mais valorizado do país (médio R$ 37.000/m² em frente mar), com 94% de absorção em lançamentos de grife.',
    'NonStop Investimentos: Studios compactos próximos à Faria Lima registraram yield de locação short-stay superior a 1.1% a.m., superando qualquer aplicação de renda fixa.'
  ];

  return {
    developments: sorted,
    stats,
    insights
  };
}
