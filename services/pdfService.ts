import { jsPDF } from 'jspdf';

export function generatePlatformDocumentationPDF(): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 18;
  const contentWidth = pageWidth - (margin * 2);
  let y = margin;

  const checkPageBreak = (neededHeight: number) => {
    if (y + neededHeight > pageHeight - 20) {
      doc.addPage();
      drawPageHeaderFooter();
      y = 25;
    }
  };

  const drawPageHeaderFooter = () => {
    const totalPages = doc.getNumberOfPages();
    // Header
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(140, 150, 165);
    doc.text('SuperBroker IA • Manual Oficial de Treinamento e Operação', margin, 12);
    doc.setDrawColor(226, 232, 240);
    doc.line(margin, 14, pageWidth - margin, 14);

    // Footer
    doc.line(margin, pageHeight - 12, pageWidth - margin, pageHeight - 12);
    doc.text(`Documentação Confidencial • Página ${totalPages}`, margin, pageHeight - 7);
    doc.text('https://superbroker.ia', pageWidth - margin - 35, pageHeight - 7);
  };

  // ==========================================
  // CAPA
  // ==========================================
  doc.setFillColor(15, 23, 42); // slate-900
  doc.rect(0, 0, pageWidth, pageHeight, 'F');

  // Decorative Accent Bar
  doc.setFillColor(6, 182, 212); // cyan-500
  doc.rect(margin, 40, 8, 55, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(32);
  doc.text('SuperBroker IA', margin + 14, 52);

  doc.setFontSize(16);
  doc.setTextColor(34, 211, 238); // cyan-400
  doc.text('Manual Completo da Plataforma & Guia de Treinamento', margin + 14, 64);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.setTextColor(203, 213, 225); // slate-300
  doc.text('Acelerador Turbo • Arcads AI com Atores • SuperAds • Espião IA • Contratos Digitais', margin + 14, 76);
  doc.text('Central de Integrações • Webhooks • Gestão Financeira • Scripts de Vendas', margin + 14, 83);

  // Box institucional no meio da capa
  doc.setFillColor(30, 41, 59); // slate-800
  doc.roundedRect(margin, 110, contentWidth, 75, 4, 4, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(255, 255, 255);
  doc.text('Sobre este Documento', margin + 10, 124);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(226, 232, 240);
  const introText = [
    'Este manual consolida todas as diretrizes operacionais, estratégicas e técnicas da plataforma',
    'SuperBroker IA. Ele foi elaborado para capacitar corretores autônomos, gestores de equipe,',
    'imobiliárias parceiras e compradores na utilização eficiente de inteligência artificial aplicada',
    'ao mercado imobiliário.',
    '',
    'Inclui instruções de geração e download de vídeos da Arcads AI, campanhas no Meta e Google Ads,',
    'propostas digitais com DocuSign e conexão de CRMs via Webhooks.'
  ];
  let introY = 132;
  introText.forEach(line => {
    doc.text(line, margin + 10, introY);
    introY += 5.5;
  });

  // Rodapé da capa
  doc.setFontSize(9);
  doc.setTextColor(148, 163, 184);
  doc.text('Versão Oficial 2.4 • Atualizado em Outubro de 2026', margin, pageHeight - 30);
  doc.text('Desenvolvido para máxima conversão imobiliária • Todos os direitos reservados.', margin, pageHeight - 24);

  // ==========================================
  // PÁGINA 2: SUMÁRIO E INTRODUÇÃO
  // ==========================================
  doc.addPage();
  drawPageHeaderFooter();
  y = 25;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.setTextColor(15, 23, 42);
  doc.text('1. Sumário Executivo', margin, y);
  y += 10;

  const indexItems = [
    { num: '01', title: 'Visão Geral & Arquitetura do SuperBroker IA', page: '02' },
    { num: '02', title: 'Acelerador Turbo & Arcads AI (Atores de Vídeo e Download)', page: '03' },
    { num: '03', title: 'SuperAds IA: Estúdio Criativo, Meta Ads, Google Ads e Verbas', page: '04' },
    { num: '04', title: 'Espião de Mercado IA: Engenharia Reversa e Contra-Campanhas', page: '05' },
    { num: '05', title: 'Central de Contratos Inteligentes & Assinatura DocuSign', page: '06' },
    { num: '06', title: 'Central de Integrações: Portais, Webhook (</>) e Chatbots', page: '07' },
    { num: '07', title: 'Gestão Financeira, Carteiras do Corretor e Recargas PIX', page: '08' },
    { num: '08', title: 'Assistente IA 24/7 & Copiloto Comercial', page: '09' },
    { num: '09', title: 'Checklist de Ativação do Corretor em 24 Horas', page: '10' },
    { num: '10', title: 'Biblioteca de Scripts de Alta Conversão para WhatsApp', page: '11' },
    { num: '11', title: 'Perguntas Frequentes (FAQ) & Resolução de Dúvidas', page: '12' }
  ];

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  indexItems.forEach(item => {
    doc.setFillColor(248, 250, 252);
    doc.rect(margin, y - 4, contentWidth, 8, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(79, 70, 229); // indigo-600
    doc.text(item.num, margin + 4, y + 1.5);
    doc.setTextColor(30, 41, 59);
    doc.text(item.title, margin + 16, y + 1.5);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100, 116, 139);
    doc.text(`Pág. ${item.page}`, pageWidth - margin - 18, y + 1.5);
    y += 10;
  });

  y += 6;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(15, 23, 42);
  doc.text('Introdução à Tecnologia SuperBroker IA', margin, y);
  y += 7;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(51, 65, 85);
  const p1 = 'O SuperBroker IA nasceu para resolver os três maiores gargalos do mercado imobiliário: o alto custo de produção de anúncios profissionais em vídeo, a demora na elaboração de contratos com validade jurídica e a perda constante de leads por falta de automação imediata.';
  const linesP1 = doc.splitTextToSize(p1, contentWidth);
  doc.text(linesP1, margin, y);
  y += (linesP1.length * 5) + 4;

  const p2 = 'Com a integração nativa dos atores virtuais da Arcads AI, o corretor não precisa mais gravar vídeos desconfortáveis nem pagar agências caras. Basta selecionar o imóvel e o ator, que a inteligência artificial gera o roteiro perfeito, renderiza o vídeo e entrega pronto para download ou veiculação.';
  const linesP2 = doc.splitTextToSize(p2, contentWidth);
  doc.text(linesP2, margin, y);
  y += (linesP2.length * 5) + 6;

  // ==========================================
  // PÁGINA 3: ACELERADOR TURBO & ARCADS AI
  // ==========================================
  doc.addPage();
  drawPageHeaderFooter();
  y = 25;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(15, 23, 42);
  doc.text('2. Acelerador Turbo & Arcads AI (Atores de Vídeo)', margin, y);
  y += 8;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(51, 65, 85);
  const pArcads = 'O Acelerador Turbo é o motor de alta velocidade de vendas do SuperBroker. Nele, você encontra a geração de vídeos hiper-realistas com apresentadores de inteligência artificial da Arcads AI, ferramentas de reativação de leads antigos e kits completos para redes sociais.';
  const linesArcads = doc.splitTextToSize(pArcads, contentWidth);
  doc.text(linesArcads, margin, y);
  y += (linesArcads.length * 5) + 6;

  // Box Passo a Passo Arcads
  doc.setFillColor(243, 232, 255); // purple-100
  doc.setDrawColor(216, 180, 254);
  doc.roundedRect(margin, y, contentWidth, 76, 3, 3, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(107, 33, 168);
  doc.text('Passo a Passo: Como Gerar e Baixar seu Vídeo Arcads AI', margin + 6, y + 8);

  const arcadsSteps = [
    '1. Seleção do Ator: Na aba "Arcads (Atores IA)", escolha o ator que melhor representa o público do imóvel (ex: André para alto padrão, Camila para jovens casais, Lucas para imóveis modernos).',
    '2. Geração de Roteiro com IA: Clique em "Gerar Roteiro com IA". A IA redige a copy estruturada: Gancho nos primeiros 3s + Apresentação dos diferenciais + Chamada para Ação (CTA).',
    '3. Edição do Texto: Personalize o roteiro se desejar adicionar dados de condomínio ou condições de entrada.',
    '4. Processamento do Vídeo: Clique em "Gerar Vídeo com Ator Arcads". O sistema sincroniza voz e labial.',
    '5. Botão de Download: O vídeo é exibido com uma barra escura inferior com o botão "Baixar Vídeo". Clique para salvar o arquivo MP4 diretamente no seu dispositivo e publicar onde quiser!'
  ];

  let stepY = y + 16;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(59, 7, 100);
  arcadsSteps.forEach(st => {
    const splitSt = doc.splitTextToSize(st, contentWidth - 12);
    doc.text(splitSt, margin + 6, stepY);
    stepY += (splitSt.length * 4.2) + 1.5;
  });

  y += 84;

  // Reativação e Marketing Kit
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(15, 23, 42);
  doc.text('Reativação de Leads Frios e Marketing Kit', margin, y);
  y += 6;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(51, 65, 85);
  const pExtra = '• Reativação Turbo: Permite resgatar contatos que visitaram o imóvel e esfriaram. A IA cria uma mensagem personalizada citando que o proprietário abriu margem para negociação imediata.\n• Kit Social Selling: Gera legendas para Instagram, roteiros de Stories rápidos de 15 segundos e carrosséis com dados de valorização do bairro prontos para copiar e postar.';
  const linesExtra = doc.splitTextToSize(pExtra, contentWidth);
  doc.text(linesExtra, margin, y);
  y += (linesExtra.length * 5) + 6;

  // ==========================================
  // PÁGINA: INTEGRAÇÃO B2B (ÓRULO, NONSTOP, DWV)
  // ==========================================
  doc.addPage();
  drawPageHeaderFooter();
  y = 25;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(15, 23, 42);
  doc.text('3. Integração B2B: Órulo, NonStop, DWV & Best-Sellers', margin, y);
  y += 8;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(51, 65, 85);
  const pB2B = 'O SuperBroker conecta diretamente com as 3 maiores plataformas de lançamentos e construtoras do Brasil (Órulo, NonStop e DWV App). A inteligência artificial realiza varreduras contínuas nos portfólios para identificar os empreendimentos com maior velocidade de vendas (VSO), taxa de absorção e liquidez imediata.';
  const linesB2B = doc.splitTextToSize(pB2B, contentWidth);
  doc.text(linesB2B, margin, y);
  y += (linesB2B.length * 5) + 6;

  // Box Pilares B2B
  doc.setFillColor(254, 243, 199);
  doc.setDrawColor(252, 211, 77);
  doc.roundedRect(margin, y, contentWidth, 75, 3, 3, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(146, 64, 14);
  doc.text('Como a IA Varre e Prioriza os Empreendimentos Parceiros', margin + 6, y + 8);

  const b2bPoints = [
    '• Órulo (Lançamentos Brasil): A IA extrai tabelas de construtoras (Cyrela, Even, Moura Dubeux), identificando VGV vendido e prumadas com maior demanda no eixo SP/Rio.',
    '• NonStop (Investimento & Studios): Mapeamento de studios e compactos de luxo com alta rentabilidade em locação temporária (short-stay / Airbnb) com yield acima de 1.1% a.m.',
    '• DWV App (Alto Padrão & Litoral SC): Integração com construtoras de Balneário Camboriú, Itapema e litoral sul (Pasqualotto&GT, FG), monitorando espelhos de vendas em tempo real.',
    '• Inclusão Automática na Lista de Prioridades: Os produtos com score de absorção superior a 85/100 entram com prioridade máxima na carteira da imobiliária.',
    '• Ações Imediatas: Com 1 clique no SuperBroker, o corretor pode impulsionar no SuperAds, gerar vídeo com ator da Arcads AI ou disparar script de WhatsApp para investidores.'
  ];

  let b2bY = y + 16;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(120, 53, 15);
  b2bPoints.forEach(p => {
    const sLines = doc.splitTextToSize(p, contentWidth - 12);
    doc.text(sLines, margin + 6, b2bY);
    b2bY += (sLines.length * 4.2) + 1.5;
  });
  y += 84;

  // ==========================================
  // PÁGINA 4: SUPERADS IA
  // ==========================================
  doc.addPage();
  drawPageHeaderFooter();
  y = 25;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(15, 23, 42);
  doc.text('4. SuperAds IA: Estúdio Criativo & Gestão de Campanhas', margin, y);
  y += 8;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(51, 65, 85);
  const pAds = 'O SuperAds IA centraliza a compra de mídia imobiliária. Em vez de depender de configurações complexas no Gerenciador de Anúncios do Facebook ou Google Ads, a IA constrói públicos ideais, orçamentos e criativos com pré-visualização em tempo real.';
  const linesAds = doc.splitTextToSize(pAds, contentWidth);
  doc.text(linesAds, margin, y);
  y += (linesAds.length * 5) + 6;

  // Tabela de Canais
  doc.setFillColor(241, 245, 249);
  doc.rect(margin, y, contentWidth, 7, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(30, 41, 59);
  doc.text('Canal', margin + 4, y + 5);
  doc.text('Objetivo Principal', margin + 35, y + 5);
  doc.text('Melhor Aplicação', margin + 95, y + 5);
  y += 8;

  const channelsData = [
    { name: 'Arcads AI', obj: 'Vídeos com Atores IA (Download e Mídia)', app: 'Reels, TikTok, Feed de Instagram e Stories' },
    { name: 'Meta Ads', obj: 'Tráfego no Facebook e Instagram', app: 'Captação direta de leads via formulário WhatsApp' },
    { name: 'Google Ads', obj: 'Busca e Intenção de Compra Direta', app: 'Leads quentes que buscam "comprar apartamento em [bairro]"' },
    { name: 'WhatsApp', obj: 'Disparo de Mensagens Segmentadas', app: 'Bases de clientes e investidores cadastrados' }
  ];

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  channelsData.forEach(cd => {
    doc.text(cd.name, margin + 4, y + 4);
    doc.text(cd.obj, margin + 35, y + 4);
    doc.text(cd.app, margin + 95, y + 4);
    doc.setDrawColor(226, 232, 240);
    doc.line(margin, y + 6, pageWidth - margin, y + 6);
    y += 8;
  });

  y += 4;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text('Autorização do Proprietário (Segurança Jurídica)', margin, y);
  y += 6;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(51, 65, 85);
  const pAuth = 'Antes de veicular qualquer anúncio público de imóvel de terceiros, a plataforma conta com um gerador automático de mensagem de consentimento. Ao clicar em "Gerar Autorização do Proprietário", você obtém um texto polido e seguro para enviar via WhatsApp ao dono do imóvel.';
  const linesAuth = doc.splitTextToSize(pAuth, contentWidth);
  doc.text(linesAuth, margin, y);
  y += (linesAuth.length * 5) + 6;

  // ==========================================
  // PÁGINA 5: ESPIÃO DE MERCADO IA
  // ==========================================
  doc.addPage();
  drawPageHeaderFooter();
  y = 25;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(15, 23, 42);
  doc.text('4. Espião de Mercado IA: Engenharia Reversa', margin, y);
  y += 8;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(51, 65, 85);
  const pSpy = 'O Espião de Mercado atua como seu radar de inteligência competitiva. A IA mapeia anúncios concorrentes que estão ativos na mesma região do seu imóvel e identifica vulnerabilidades estruturais de oferta.';
  const linesSpy = doc.splitTextToSize(pSpy, contentWidth);
  doc.text(linesSpy, margin, y);
  y += (linesSpy.length * 5) + 6;

  // Box Como funciona a contra-campanha
  doc.setFillColor(254, 243, 199); // amber-100
  doc.setDrawColor(252, 211, 77);
  doc.roundedRect(margin, y, contentWidth, 55, 3, 3, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(146, 64, 14);
  doc.text('Como Funciona o Contra-Ataque com 1 Clique', margin + 6, y + 8);

  const spySteps = [
    '1. Detecção de Fraquezas: A IA aponta que um concorrente possui condomínio abusivo, não tem vaga de garagem ou acabamento antigo.',
    '2. Lançamento da Contra-Campanha: Ao clicar em "Lançar Contra-Ataque com SuperAds", o sistema transfere o diagnóstico para o estúdio criativo.',
    '3. Copy de Oportunidade: A IA formula um anúncio direcionado a quem pesquisa naquela rua: "Cansado de ver apartamentos com condomínios abusivos? Conheça esta opção com custo 40% menor e lazer completo."',
    '4. Conversão de Demanda Insatisfeita: Você atrai clientes que já querem comprar na região sem gastar tempo educando o lead.'
  ];

  let spyY = y + 15;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(120, 53, 15);
  spySteps.forEach(st => {
    const sLines = doc.splitTextToSize(st, contentWidth - 12);
    doc.text(sLines, margin + 6, spyY);
    spyY += (sLines.length * 4.2) + 1.5;
  });

  y += 65;

  // ==========================================
  // PÁGINA 6: CONTRATOS & DOCUSIGN
  // ==========================================
  doc.addPage();
  drawPageHeaderFooter();
  y = 25;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(15, 23, 42);
  doc.text('5. Central de Contratos Inteligentes & DocuSign', margin, y);
  y += 8;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(51, 65, 85);
  const pCont = 'A burocracia documental é a principal responsável pelo cancelamento de propostas no mercado imobiliário. Com a Central de Contratos do SuperBroker IA, minutas juridicamente blindadas são geradas e enviadas para assinatura eletrônica em segundos.';
  const linesCont = doc.splitTextToSize(pCont, contentWidth);
  doc.text(linesCont, margin, y);
  y += (linesCont.length * 5) + 6;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text('Validade Jurídica no Brasil (MP 2.200-2/2001)', margin, y);
  y += 6;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(51, 65, 85);
  const pVal = 'Os contratos assinados digitalmente possuem plena eficácia jurídica em todo o território nacional, aceitos em cartórios de notas e de registro de imóveis para fins de promessa de compra e venda e locação. Cada assinatura colhe data, hora, IP, e-mail autenticado e hash criptográfico de segurança.';
  const linesVal = doc.splitTextToSize(pVal, contentWidth);
  doc.text(linesVal, margin, y);
  y += (linesVal.length * 5) + 8;

  // ==========================================
  // PÁGINA 7: INTEGRAÇÕES & WEBHOOK
  // ==========================================
  doc.addPage();
  drawPageHeaderFooter();
  y = 25;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(15, 23, 42);
  doc.text('6. Central de Integrações: Portais, Webhook (</>) & Ads', margin, y);
  y += 8;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(51, 65, 85);
  const pInt = 'A Central de Integrações permite que o SuperBroker converse com seus softwares legados, portais de anúncio e canais de comunicação com clientes.';
  const linesInt = doc.splitTextToSize(pInt, contentWidth);
  doc.text(linesInt, margin, y);
  y += (linesInt.length * 5) + 6;

  // Box Webhook
  doc.setFillColor(238, 242, 255); // indigo-50
  doc.setDrawColor(199, 210, 254);
  doc.roundedRect(margin, y, contentWidth, 50, 3, 3, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(67, 56, 202);
  doc.text('O Integrador Webhook (Ícone de Código </>)', margin + 6, y + 8);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(49, 46, 129);
  const whPoints = [
    '• Para conectar com qualquer CRM: Se você usa RD Station, Pipedrive, HubSpot, Exact Sales ou servidores próprios, o Webhook é a ponte oficial.',
    '• Como Configurar: Acesse "Integrações", localize o cartão "Webhook Personalizado" com ícone de código (</>) e clique em "Configurar". Insira a URL do seu endpoint HTTPS.',
    '• Disparo em Tempo Real: Sempre que um lead converte em um anúncio ou preenche um formulário, o SuperBroker dispara um payload JSON completo instantaneamente.'
  ];
  let whY = y + 15;
  whPoints.forEach(p => {
    const pLines = doc.splitTextToSize(p, contentWidth - 12);
    doc.text(pLines, margin + 6, whY);
    whY += (pLines.length * 4.2) + 1.5;
  });

  y += 60;

  // ==========================================
  // PÁGINA 8: FINANCEIRO & CRÉDITOS
  // ==========================================
  doc.addPage();
  drawPageHeaderFooter();
  y = 25;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(15, 23, 42);
  doc.text('7. Gestão Financeira, Carteira & Recargas PIX', margin, y);
  y += 8;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(51, 65, 85);
  const pFin = 'A plataforma opera com modelo pré-pago ou corporativo. Os créditos adquiridos são utilizados exclusivamente para veiculação de anúncios de tráfego pago e geração de recursos avançados.';
  const linesFin = doc.splitTextToSize(pFin, contentWidth);
  doc.text(linesFin, margin, y);
  y += (linesFin.length * 5) + 6;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text('Como Recarregar via PIX:', margin, y);
  y += 6;

  const pixSteps = [
    '1. Acesse o menu "Financeiro" e clique no botão "Adicionar Créditos".',
    '2. Escolha o valor da recarga (R$ 100, R$ 500, R$ 1.000 ou valor personalizado).',
    '3. Escaneie o QR Code PIX com o app do seu banco ou use a chave "Copia e Cola".',
    '4. O saldo é disponibilizado na sua conta em menos de 10 segundos para investimento imediato.'
  ];

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  pixSteps.forEach(st => {
    doc.text(st, margin, y);
    y += 5.5;
  });

  y += 8;

  // ==========================================
  // PÁGINA 9: CHECKLIST 24 HORAS
  // ==========================================
  doc.addPage();
  drawPageHeaderFooter();
  y = 25;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(15, 23, 42);
  doc.text('8. Checklist de Ativação do Corretor em 24h', margin, y);
  y += 8;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(51, 65, 85);
  doc.text('Siga este roteiro comprovado para colocar a máquina de vendas para operar hoje:', margin, y);
  y += 8;

  const chkItems = [
    { step: '01', title: 'Explorar Catálogo', desc: 'Conheça o imóvel modelo e as características que a IA usará nos criativos.' },
    { step: '02', title: 'Conectar Portais e Webhooks', desc: 'Verifique se seus canais e o Webhook (</>) estão ativos em Integrações.' },
    { step: '03', title: 'Gerar e Baixar Vídeo Arcads', desc: 'No Acelerador Turbo, crie um vídeo com ator IA e baixe o arquivo MP4 para seus Stories.' },
    { step: '04', title: 'Criar Anúncio no SuperAds', desc: 'Configure um anúncio no Meta Ads ou Google Ads e gere a autorização do proprietário.' },
    { step: '05', title: 'Reativar 10 Leads Antigos', desc: 'Copie o script da aba Reativação e envie para 10 contatos frios no WhatsApp.' },
    { step: '06', title: 'Simular Contrato com DocuSign', desc: 'Crie uma minuta teste para se familiarizar com o processo de assinatura digital.' },
    { step: '07', title: 'Fazer Primeira Recarga PIX', desc: 'Abasteça a carteira para manter suas campanhas ativas nos fins de semana.' }
  ];

  doc.setFont('helvetica', 'normal');
  chkItems.forEach(item => {
    doc.setFillColor(248, 250, 252);
    doc.rect(margin, y, contentWidth, 11, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(79, 70, 229);
    doc.text(`[ ] Etapa ${item.step}:`, margin + 3, y + 7);
    doc.setTextColor(15, 23, 42);
    doc.text(item.title, margin + 28, y + 7);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100, 116, 139);
    doc.text(`- ${item.desc}`, margin + 70, y + 7);
    y += 14;
  });

  // ==========================================
  // PÁGINA 10: SCRIPTS DE ALTA CONVERSÃO
  // ==========================================
  doc.addPage();
  drawPageHeaderFooter();
  y = 25;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(15, 23, 42);
  doc.text('9. Biblioteca de Scripts de Alta Conversão', margin, y);
  y += 8;

  const scriptsPdf = [
    {
      title: 'Script 1: Primeiro Contato com Lead de Anúncio (WhatsApp)',
      text: 'Olá, [Nome]! Tudo bem? Aqui é o [Seu Nome], especialista do SuperBroker.\nVi que você demonstrou interesse no imóvel [Nome/Tipo] em [Localização]. Excelente escolha, esse é um dos empreendimentos com melhor custo-benefício do bairro!\nPreparei uma apresentação exclusiva com fotos em alta resolução, planta baixa e simulação de entrada. Você prefere que eu te envie o PDF por aqui ou tem 3 minutinhos para falarmos sobre o que é prioridade para você hoje?'
    },
    {
      title: 'Script 2: Reativação de Lead Frio / Dormente (+30 dias)',
      text: 'Olá, [Nome], tudo bem? Lembrei de você hoje cedo! Acabou de surgir uma oportunidade inédita no [Bairro] que se encaixa exatamente no que você havia me pedido: [cite 1 ou 2 características]. O proprietário ajustou as condições de pagamento e abriu margem para negociar a entrada nessa semana. Você ainda tem interesse em encontrar o imóvel ideal ou já realizou a compra?'
    },
    {
      title: 'Script 3: Quebra de Objeção "Vou esperar os juros baixarem"',
      text: 'Entendo perfeitamente sua cautela, [Nome]. Porém, existe um fator financeiro decisivo: quando a Selic cai, a demanda por imóveis explode e os preços sobem de 10% a 20% muito rápido. Comprando hoje, você trava o preço no valor atual. No futuro, quando a taxa cair, você faz a portabilidade do financiamento para o novo banco com a taxa menor, mas embolsando a valorização do imóvel!'
    }
  ];

  scriptsPdf.forEach(sc => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(15, 23, 42);
    doc.text(sc.title, margin, y);
    y += 5;

    doc.setFillColor(241, 245, 249);
    doc.rect(margin, y, contentWidth, 24, 'F');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(51, 65, 85);
    const scLines = doc.splitTextToSize(sc.text, contentWidth - 8);
    doc.text(scLines, margin + 4, y + 4.5);
    y += 30;
  });

  // Salvar / Baixar o arquivo
  doc.save('SuperBroker_IA_Manual_Treinamento_Oficial.pdf');
}
