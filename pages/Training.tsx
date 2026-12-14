import React, { useState, useMemo } from 'react';
import { User, UserRole, TrainingModule } from '../types';
import { 
  GraduationCap, PlayCircle, Clock, BookOpen, Search, CheckCircle2, 
  Circle, Copy, Check, ChevronDown, ChevronRight, Rocket, Zap, 
  Binoculars, FileText, Workflow, Wallet, MessageSquare, Download, 
  Video, ShieldCheck, HelpCircle, ExternalLink, Sparkles, AlertTriangle, 
  ArrowRight, UserCheck, Layers, Terminal, Sparkle, Award, BookMarked,
  Tv, Cpu, Share2, Compass, CheckSquare, FileDown, Loader2, Building2
} from 'lucide-react';
import { generatePlatformDocumentationPDF } from '../services/pdfService';

interface TrainingProps {
  user: User;
}

interface DocSection {
  id: string;
  category: string;
  title: string;
  icon: any;
  badge?: string;
  summary: string;
  content: {
    overview: string;
    objectives: string[];
    stepByStep: { step: string; title: string; description: string; tip?: string }[];
    bestPractices: string[];
    commonMistakes: string[];
  };
}

interface QuickScript {
  id: string;
  title: string;
  category: 'whatsapp' | 'followup' | 'reactivation' | 'owner_authorization' | 'negotiation';
  scenario: string;
  text: string;
}

const MOCK_BROKER_TRAINING: TrainingModule[] = [
  { 
    id: 't1', 
    title: 'Mestre da Negociação e Fechamento com IA', 
    description: 'Aprenda técnicas de persuasão, quebra de objeções de juros/preço e fechamento acelerado usando o SuperBroker.', 
    targetRole: UserRole.BROKER, 
    lessonsCount: 12, 
    duration: '4h 30m', 
    thumbnailUrl: 'https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&w=600&q=80', 
    progress: 45 
  },
  { 
    id: 't2', 
    title: 'Vídeos com Atores Arcads AI & SuperAds', 
    description: 'Como gerar anúncios com atores virtuais da Arcads AI, roteiros persuasivos e criar tráfego no Meta e Google.', 
    targetRole: UserRole.BROKER, 
    lessonsCount: 8, 
    duration: '2h 15m', 
    thumbnailUrl: 'https://images.unsplash.com/photo-1533750516457-a7f992034fec?auto=format&fit=crop&w=600&q=80', 
    progress: 25 
  },
  { 
    id: 't3', 
    title: 'Automação de Atendimento & Reativação de Leads', 
    description: 'Configure fluxos automáticos, reengaje contatos parados e crie kits de marketing social em segundos.', 
    targetRole: UserRole.BROKER, 
    lessonsCount: 6, 
    duration: '1h 45m', 
    thumbnailUrl: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=600&q=80', 
    progress: 0 
  },
  { 
    id: 't4', 
    title: 'Inteligência Competitiva & Espião de Mercado', 
    description: 'Mapeie as fraquezas de imóveis concorrentes e converta clientes insatisfeitos com contra-campanhas da IA.', 
    targetRole: UserRole.BROKER, 
    lessonsCount: 5, 
    duration: '1h 20m', 
    thumbnailUrl: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=600&q=80', 
    progress: 0 
  },
  { 
    id: 't5', 
    title: 'Contratos Digitais & DocuSign sem Burocracia', 
    description: 'Emissão de minutas, segurança jurídica com validade MP 2.200-2/2001 e assinatura com 1 clique no celular.', 
    targetRole: UserRole.BROKER, 
    lessonsCount: 4, 
    duration: '1h 00m', 
    thumbnailUrl: 'https://images.unsplash.com/photo-1450133064473-71024230f91b?auto=format&fit=crop&w=600&q=80', 
    progress: 0 
  }
];

const PLATFORM_DOCS: DocSection[] = [
  {
    id: 'overview',
    category: 'Introdução',
    title: 'Visão Geral & Arquitetura da Plataforma',
    icon: Compass,
    badge: 'Conceito Central',
    summary: 'Entenda como o ecossistema SuperBroker IA integra captação, tráfego pago, IA generativa de atores, automação de funil e fechamento contratual.',
    content: {
      overview: 'O SuperBroker IA é o primeiro sistema operacional inteligente para o mercado imobiliário brasileiro que unifica todo o ciclo de vendas: desde a captação e geração de criativos ultrarrealistas até a assinatura de contratos com validade jurídica.',
      objectives: [
        'Centralizar inteligência de marketing imobiliário com custos até 80% menores que agências convencionais',
        'Multiplicar a produtividade do corretor eliminando tarefas manuais de criação de anúncios e redação de contratos',
        'Permitir que corretores autônomos e imobiliárias operem com o mesmo poder de fogo das maiores construtoras'
      ],
      stepByStep: [
        {
          step: '1',
          title: 'Navegação Unificada',
          description: 'Acesse o menu lateral para alternar entre as ferramentas centrais: Explorar (Home), Acelerador Turbo, Painel de Leads, Financeiro, Integrações, Contratos, SuperAds IA, Espião IA e Assistente.'
        },
        {
          step: '2',
          title: 'Sistema de Créditos e Carteiras',
          description: 'A plataforma opera com um saldo de créditos compartilhado ou individual. O corretor pode usar sua própria carteira ou a carteira da imobiliária vinculada para impulsionar anúncios.'
        },
        {
          step: '3',
          title: 'Inteligência Artificial Integrada',
          description: 'Todos os módulos se comunicam: dados do imóvel em "Explorar" alimentam o "SuperAds", o "Acelerador Turbo" e o gerador de "Contratos".'
        }
      ],
      bestPractices: [
        'Mantenha os dados dos imóveis (preço, fotos, diferenciais) sempre atualizados para que a IA gere copys hiperprecisas.',
        'Conecte suas contas de portais e WhatsApp na Central de Integrações antes de criar as primeiras campanhas.',
        'Acompanhe o Painel de Desempenho semanalmente para identificar qual canal (Arcads, Meta ou Google) traz leads com menor custo por aquisição (CPA).'
      ],
      commonMistakes: [
        'Não preencher as características e diferenciais do imóvel no cadastro, gerando anúncios genéricos.',
        'Esquecer de recarregar a carteira antes de ativar campanhas programadas de alta prioridade.'
      ]
    }
  },
  {
    id: 'b2b_platforms',
    category: 'Parcerias & B2B',
    title: 'Integração Órulo, NonStop & DWV: Radar de Best-Sellers',
    icon: Building2,
    badge: 'Varredura Contínua',
    summary: 'Aprenda como a IA sincroniza os portfólios das 3 maiores plataformas do Brasil (Órulo, NonStop e DWV), identifica os lançamentos mais vendidos e alimenta a Lista de Prioridades.',
    content: {
      overview: 'O SuperBroker IA integra nativamente com as três principais plataformas de estoque e lançamentos imobiliários do Brasil: Órulo (maior banco de lançamentos do país), NonStop (parcerias com incorporadoras e studios) e DWV App (líder em alto padrão e litoral catarinense). Um algoritmo de varredura contínua monitora o ritmo de vendas (VSO), absorção de mercado e diferenciais de cada produto, selecionando automaticamente os imóveis mais quentes para a lista prioritária da imobiliária.',
      objectives: [
        'Acessar os espelhos de venda e estoques de construtoras parceiras em tempo real sem intermediários',
        'Focar o esforço de marketing e equipe apenas nos produtos com comprovada alta velocidade de absorção (Best-Sellers)',
        'Lançar anúncios e vídeos de atores da Arcads com 1 clique diretamente a partir dos lançamentos prioritários'
      ],
      stepByStep: [
        {
          step: '1',
          title: 'Acessar a aba Prioridades (Órulo/DWV)',
          description: 'No menu lateral, clique em "Prioridades (Órulo/DWV)". O painel exibe todos os lançamentos prioritários rankeados por score de absorção.'
        },
        {
          step: '2',
          title: 'Executar Varredura IA ou Monitoramento Contínuo',
          description: 'A IA faz varreduras automáticas periódicas. Você também pode clicar no botão "Executar Varredura IA Agora" para atualizar preços e estoques imediatamente.'
        },
        {
          step: '3',
          title: 'Análise de Diferenciais e Potencial',
          description: 'Em cada card, consulte os diferenciais extraídos pela IA, o valor do m², comissão garantida da construtora e projeção de lucro para investidores.'
        },
        {
          step: '4',
          title: 'Espelho de Vendas e Ações Imediatas',
          description: 'Clique em "Ver Espelho" para verificar as unidades disponíveis em tempo real. Com 1 clique, impulsione no SuperAds ou gere vídeo com ator da Arcads AI.'
        }
      ],
      bestPractices: [
        'Dê preferência para os empreendimentos marcados com o selo "Best-Seller" (mais de 85% vendido), pois a sensação de escassez acelera o fechamento do cliente final.',
        'Utilize o script pronto de WhatsApp da IA para enviar aos investidores da sua base logo no início da manhã.'
      ],
      commonMistakes: [
        'Oferecer unidades sem consultar o espelho de vendas atualizado, arriscando vender prumadas já bloqueadas na construtora.'
      ]
    }
  },
  {
    id: 'accelerator',
    category: 'Vendas & IA',
    title: 'Acelerador Turbo & Arcads AI (Atores Virtuais)',
    icon: Rocket,
    badge: 'Alta Conversão',
    summary: 'Aprenda a usar atores virtuais com voz natural em português, criar roteiros automáticos, baixar vídeos em MP4 e reativar leads parados.',
    content: {
      overview: 'O Acelerador Turbo reúne os motores de aceleração de vendas mais avançados do mercado: Arcads AI (geração de vídeos com atores de marketing por inteligência artificial), Reativação de Leads dormentes, Kit de Social Selling e CineProp IA.',
      objectives: [
        'Produzir vídeos com atores humanos gerados por IA sem gastar com estúdio, câmeras ou contratação de modelos',
        'Reativar listas de leads antigos da imobiliária transformando contatos frios em visitas agendadas',
        'Obter kits completos de stories, carrosséis e posts com copies prontas para postagem'
      ],
      stepByStep: [
        {
          step: '1',
          title: 'Acessar a aba Arcads (Atores IA)',
          description: 'No menu lateral, clique em "Acelerador Turbo" e selecione a aba "Arcads (Atores IA)".'
        },
        {
          step: '2',
          title: 'Escolher o Ator Ideal',
          description: 'Selecione entre atores profissionais masculinos e femininos de estilos variados (Casual, Executivo, Sofisticado, Moderno, etc.).',
          tip: 'Para imóveis de alto padrão, prefira atores de estilo "Sofisticado" ou "Profissional". Para estúdios e primeiro imóvel, use estilo "Moderno" ou "Descontraído".'
        },
        {
          step: '3',
          title: 'Gerar o Roteiro com IA',
          description: 'Clique no botão "Gerar Roteiro com IA". O sistema analisa as fotos, preço e localização do imóvel selecionado e escreve uma copy magnética com gancho inicial, benefícios e chamada para ação (CTA).'
        },
        {
          step: '4',
          title: 'Processar e Renderizar o Vídeo',
          description: 'Com o roteiro revisado no editor, clique em "Gerar Vídeo com Ator Arcads". A IA sincroniza a fala com a movimentação labial e expressão facial do ator.'
        },
        {
          step: '5',
          title: 'Visualizar e Baixar (Download)',
          description: 'Após o processamento, o player exibirá o vídeo pronto com uma barra de controle inferior. Clique no botão "Baixar Vídeo" com ícone de download para salvar o arquivo de vídeo no seu computador ou celular.',
          tip: 'O arquivo baixado está pronto para publicação direta no Instagram Reels, TikTok, YouTube Shorts ou Meta Ads!'
        },
        {
          step: '6',
          title: 'Reativação & Marketing Kit',
          description: 'Nas abas "Reativação" e "Kit Social", clique nos botões para gerar mensagens instantâneas de reengajamento de leads antigos e kits promocionais para redes sociais.'
        }
      ],
      bestPractices: [
        'Sempre faça um gancho nos primeiros 3 segundos do roteiro Arcads mencionando a localização ("Se você busca morar nos Jardins...") para prender a atenção.',
        'Use a aba de Reativação na quinta e sexta-feira para resgatar leads e agendar visitas para o fim de semana.',
        'Copie os roteiros do Kit Social e agende postagens diárias em canais orgânicos paralelamente ao tráfego pago.'
      ],
      commonMistakes: [
        'Escrever roteiros com mais de 1 minuto de fala; o formato ideal para anúncios de alta conversão é de 30 a 50 segundos.',
        'Não clicar em "Baixar Vídeo" antes de sair da tela se quiser manter uma cópia local imediata no dispositivo.'
      ]
    }
  },
  {
    id: 'superads',
    category: 'Tráfego & Anúncios',
    title: 'SuperAds IA: Estúdio Criativo & Campanhas',
    icon: Zap,
    badge: 'Marketing Pago',
    summary: 'Crie campanhas completas para Meta Ads, Google Ads e Arcads AI com orçamentos inteligentes, autorização do proprietário e preview em tempo real.',
    content: {
      overview: 'O SuperAds IA é a central de tráfego pago inteligente do SuperBroker. Permite configurar anúncios multicanal em menos de 2 minutos, aplicando técnicas consagradas de copywriting imobiliário, conformidade jurídica e otimização de verba.',
      objectives: [
        'Lançar anúncios altamente segmentados no Facebook, Instagram, Google Ads e formatos com Arcads AI',
        'Garantir conformidade jurídica solicitando autorização expressa do proprietário do imóvel',
        'Gerenciar campanhas ativas, pausar, monitorar cliques, impressões e Custo por Lead (CPL)'
      ],
      stepByStep: [
        {
          step: '1',
          title: 'Seleção do Imóvel ou Importação por Texto',
          description: 'Escolha um imóvel do seu catálogo ou utilize a "Importação Inteligente", colando a descrição de um anúncio antigo para a IA extrair todos os detalhes automaticamente.'
        },
        {
          step: '2',
          title: 'Configurar Canal e Persona',
          description: 'Selecione o canal desejado: Meta Ads (Facebook/Instagram), Google Ads ou Arcads AI. Defina o perfil do público-alvo e o tom de voz (Ex: Sofisticado & Exclusivo, Urgente & Oportunidade).'
        },
        {
          step: '3',
          title: 'Definir Orçamento Diário e Duração',
          description: 'Escolha a verba diária (R$ 20 a R$ 500+) e o período da campanha. O sistema calcula a estimativa de alcance e a taxa de plataforma de 5% sobre a mídia gerenciada.'
        },
        {
          step: '4',
          title: 'Gerar Autorização do Proprietário',
          description: 'Clique em "Gerar Autorização do Proprietário". A IA redige uma mensagem formal e educada pronta para enviar no WhatsApp do dono do imóvel, solicitando o aval para veiculação de anúncios.'
        },
        {
          step: '5',
          title: 'Publicar e Acompanhar no Gerenciador',
          description: 'Após aprovar o criativo, clique em "Publicar Campanha". Alterne para a aba "Gerenciador de Campanhas" para visualizar métricas em tempo real (Gasto, Impressões, Cliques e Leads gerados).'
        }
      ],
      bestPractices: [
        'Ao anunciar no Google Ads, utilize termos de busca com alta intenção de compra ("apartamento 3 quartos comprar nos Jardins").',
        'No Meta Ads e Arcads, priorize formatos verticais (9:16) pensados para consumo mobile em tela cheia.',
        'Defina testes com pelo menos 5 a 7 dias de duração para que o algoritmo das plataformas saia da fase de aprendizado.'
      ],
      commonMistakes: [
        'Pausar campanhas nas primeiras 24 horas antes do algoritmo conseguir entregar impressões consistentes.',
        'Anunciar imóveis sem autorização prévia por escrito do proprietário.'
      ]
    }
  },
  {
    id: 'spy',
    category: 'Inteligência Competitiva',
    title: 'Espião de Mercado IA: Engenharia Reversa',
    icon: Binoculars,
    badge: 'Diferencial Único',
    summary: 'Monitore concorrentes, descubra fraquezas em seus imóveis e crie contra-campanhas automáticas para capturar clientes prontos para comprar.',
    content: {
      overview: 'O Espião de Mercado IA atua como um radar de inteligência competitiva. A ferramenta analisa ofertas de concorrentes em sua região, identifica falhas de posicionamento, preço fora do padrão ou falta de comodidades, e gera contra-ataques cirúrgicos.',
      objectives: [
        'Descobrir quais imóveis concorrentes estão encalhados ou recebendo reclamações do público',
        'Montar contra-campanhas que destacam as vantagens do seu imóvel exatamente onde o concorrente falha',
        'Aumentar o índice de conversão de clientes que já estão pesquisando na mesma região'
      ],
      stepByStep: [
        {
          step: '1',
          title: 'Acessar o Espião IA',
          description: 'No menu principal, clique em "Espião IA". Você verá os radares ativos e a lista de concorrentes monitorados na sua região.'
        },
        {
          step: '2',
          title: 'Análise de Pontos Fracos (Weaknesses)',
          description: 'Examine o diagnóstico detalhado da IA sobre o concorrente (ex: "Sem varanda gourmet", "Condomínio excessivamente alto", "Fotos de baixa qualidade").'
        },
        {
          step: '3',
          title: 'Disparar Contra-Campanha',
          description: 'Clique em "Lançar Contra-Ataque com SuperAds". O sistema transfere os dados competitivos para o Estúdio Criativo, ajustando o tom para "Urgente e Oportunidade" e focando nos diferenciais que anulam o concorrente.'
        }
      ],
      bestPractices: [
        'Nunca cite o nome do concorrente diretamente na copy; cite apenas a dor ou frustração do comprador (ex: "Cansado de ver apartamentos com condomínios abusivos? Conheça esta opção com taxa 40% menor").',
        'Use as informações do espião também durante as visitas presenciais com os clientes para reforçar as qualidades exclusivas da sua captação.'
      ],
      commonMistakes: [
        'Ignorar os dados de precificação regional fornecidos pelo radar.',
        'Tentar combater concorrentes sem ter um imóvel substituto com proposta de valor superior no portfólio.'
      ]
    }
  },
  {
    id: 'contracts',
    category: 'Jurídico & Fechamento',
    title: 'Contratos Inteligentes & Assinatura DocuSign',
    icon: FileText,
    badge: '100% Jurídico',
    summary: 'Gere minutas de compra e venda, locação e exclusividade com preenchimento por IA e assinatura eletrônica com validade jurídica nacional.',
    content: {
      overview: 'Elimine a lentidão cartorária e feche negócios na hora. A Central de Contratos gera documentos imobiliários completos, integrando automaticamente dados do comprador, vendedor, imóvel e corretor, com envio direto para o DocuSign.',
      objectives: [
        'Gerar contratos juridicamente blindados de acordo com a legislação brasileira (Código Civil e Lei do Inquilinato)',
        'Colher assinaturas digitais via DocuSign com carimbo de tempo, IP e conformidade com a MP 2.200-2/2001',
        'Reduzir o ciclo médio de fechamento de 15 dias para menos de 48 horas'
      ],
      stepByStep: [
        {
          step: '1',
          title: 'Criar Novo Contrato',
          description: 'Acesse "Contratos" e clique em "Novo Contrato". Selecione a modalidade: Compra e Venda, Locação Residencial, Exclusividade de Corretagem ou Parceria Imobiliária.'
        },
        {
          step: '2',
          title: 'Vincular Imóvel e Partes',
          description: 'Selecione o imóvel negociado. O sistema preenche automaticamente dados cadastrais, metragem, valor de fechamento e identificação das partes.'
        },
        {
          step: '3',
          title: 'Revisão e Envio via DocuSign',
          description: 'Revise as cláusulas especiais no editor. Em seguida, clique em "Enviar para Assinatura Eletrônica (DocuSign)". Os signatários recebem o link seguro por e-mail e WhatsApp.'
        },
        {
          step: '4',
          title: 'Acompanhamento do Envelope',
          description: 'Acompanhe o status do documento (Rascunho, Aguardando Assinatura ou Assinado). Ao ser assinado por todos, o documento final com certificado digital fica disponível para download.'
        }
      ],
      bestPractices: [
        'Confira sempre o e-mail e CPF das partes antes de disparar o envelope no DocuSign para evitar reenvios.',
        'Utilize o termo de "Exclusividade de Corretagem" com todo novo proprietário para garantir sua comissão integral de 6%.'
      ],
      commonMistakes: [
        'Deixar de anexar a matrícula atualizada do imóvel quando solicitada nas cláusulas de segurança contratual.',
        'Preencher dados cadastrais incorretos das partes.'
      ]
    }
  },
  {
    id: 'integrations',
    category: 'Conectividade & APIs',
    title: 'Central de Integrações: Portais, Webhooks & Ads',
    icon: Workflow,
    badge: 'Ecossistema Aberto',
    summary: 'Conecte seus portais (ZAP, VivaReal, QuintoAndar), CRMs via Webhook personalizável, ferramentas de automação e canais de anúncio.',
    content: {
      overview: 'A Central de Integrações conecta o SuperBroker a todos os sistemas externos que você já utiliza, garantindo sincronização contínua de leads, imóveis e métricas de campanhas.',
      objectives: [
        'Integrar portais imobiliários líderes para sincronização automática de inventário',
        'Conectar WhatsApp Business e chatbots (BotConversa e Typebot) para atendimento instantâneo',
        'Usar Webhooks customizados para disparar eventos para qualquer CRM de mercado (HubSpot, RD Station, Pipedrive)'
      ],
      stepByStep: [
        {
          step: '1',
          title: 'Acessar Central de Integrações',
          description: 'Clique em "Integrações" no menu lateral. As integrações estão organizadas por categorias: Portais, Automação, Marketing e Ferramentas.'
        },
        {
          step: '2',
          title: 'Portais Imobiliários (ZAP, VivaReal, QuintoAndar)',
          description: 'Clique em conectar no portal desejado e forneça a chave de API ou credenciais de parceiro imobiliário.'
        },
        {
          step: '3',
          title: 'Webhook Personalizado (Ícone de Código </>)',
          description: 'O Webhook permite enviar dados de leads gerados em tempo real para qualquer URL externa ou endpoint HTTP POST. Clique em configurar, cole a URL do seu webhook e teste o payload JSON.',
          tip: 'O Webhook personalizado é compatível com Make.com, n8n, Zapier e CRMs imobiliários proprietários!'
        },
        {
          step: '4',
          title: 'Arcads AI & Meta Ads',
          description: 'A integração da Arcads AI vem pré-configurada e pronta para uso no SuperAds e Acelerador. As contas de anúncio Meta e Google podem ser autenticadas para faturamento direto.'
        }
      ],
      bestPractices: [
        'Ative o Webhook para receber uma notificação instantânea no Telegram ou WhatsApp da sua equipe comercial assim que um lead for captado.',
        'Mantenha a sincronização com portais com frequência diária para evitar anúncios de imóveis já comercializados.'
      ],
      commonMistakes: [
        'Inserir URLs de Webhook sem certificado HTTPS ou com rotas que exigem autenticação não compatível.',
        'Pensar que o Webhook foi removido (ele está identificado pelo ícone de código na categoria de automação).'
      ]
    }
  },
  {
    id: 'financial',
    category: 'Finanças & Créditos',
    title: 'Gestão Financeira, Carteira & Recargas PIX',
    icon: Wallet,
    badge: 'Transparência Total',
    summary: 'Aprenda como adicionar créditos via PIX instantâneo, alternar entre carteira do corretor e da imobiliária e calcular ROI por imóvel.',
    content: {
      overview: 'O módulo Financeiro oferece clareza contábil absoluta sobre o capital investido em geração de demanda, comissões recebidas, extrato detalhado de movimentações e recargas imediatas.',
      objectives: [
        'Recarregar saldo de créditos para anúncios via PIX com ativação em segundos',
        'Separar despesas pessoais do corretor do orçamento institucional da imobiliária',
        'Acompanhar o retorno sobre investimento (ROI) de cada anúncio e campanha'
      ],
      stepByStep: [
        {
          step: '1',
          title: 'Verificar Saldo Atual',
          description: 'Acesse "Financeiro" para conferir o saldo disponível em créditos na sua carteira e o histórico de transações.'
        },
        {
          step: '2',
          title: 'Adicionar Saldo via PIX',
          description: 'Clique em "Adicionar Créditos", escolha o pacote de recarga desejado (R$ 100, R$ 500, R$ 1.000 ou personalizado) e escaneie o QR Code PIX gerado na tela.'
        },
        {
          step: '3',
          title: 'Definir Fonte de Pagamento no Anúncio',
          description: 'Ao criar um anúncio no SuperAds IA, selecione se os créditos devem ser debitados da sua carteira pessoal de corretor ou da conta da imobiliária.'
        },
        {
          step: '4',
          title: 'Extrato e Comissões',
          description: 'Monitore na tabela de transações todos os débitos por veiculação de campanha, taxa de plataforma de 5% e eventuais créditos de bônus por indicação de parceiros.'
        }
      ],
      bestPractices: [
        'Mantenha uma reserva mínima de R$ 150 em créditos para garantir que suas campanhas ativas não sejam pausadas nos fins de semana.',
        'Use o extrato para comprovar gastos com marketing na prestação de contas com proprietários que subsidiam anúncios exclusivos.'
      ],
      commonMistakes: [
        'Deixar as campanhas esgotarem o saldo sem aviso prévio, perdendo o histórico de aprendizado do algoritmo de tráfego.'
      ]
    }
  },
  {
    id: 'assistant',
    category: 'Copiloto Comercial',
    title: 'Assistente Imobiliário IA: Copiloto de Negócios',
    icon: MessageSquare,
    badge: 'Disponível 24/7',
    summary: 'Utilize o chat com IA especializada para quebrar objeções de clientes, simular cálculos de financiamento e redigir propostas comerciais.',
    content: {
      overview: 'O Assistente IA é um consultor sênior de negócios imobiliários disponível 24 horas por dia. Treinado com as melhores práticas de corretagem do Brasil, ele auxilia no planejamento de reuniões, criação de argumentos e cálculos financeiros complexos.',
      objectives: [
        'Obter respostas imediatas para dúvidas jurídicas, técnicas ou operacionais do dia a dia',
        'Simular propostas de compra com entrada, parcelas intermediárias e saldo de financiamento SAC ou Price',
        'Treinar discursos de venda e respostas para objeções difíceis de compradores e proprietários'
      ],
      stepByStep: [
        {
          step: '1',
          title: 'Abrir a aba Assistente',
          description: 'Clique em "Assistente" no menu lateral para iniciar uma sessão de diálogo com a IA.'
        },
        {
          step: '2',
          title: 'Enviar seu Cenário Real',
          description: 'Descreva a situação que você está enfrentando. Exemplo: "O cliente achou o metro quadrado caro comparado ao bairro vizinho. Me dê 3 argumentos irrefutáveis."'
        },
        {
          step: '3',
          title: 'Personalizar e Aplicar',
          description: 'A IA responderá com argumentos práticos, dados de mercado e scripts prontos para você copiar e enviar via WhatsApp ou usar na ligação.'
        }
      ],
      bestPractices: [
        'Forneça o máximo de contexto sobre o cliente (perfil familiar, renda aproximada, imóvel de interesse) para respostas altamente personalizadas.',
        'Peça ao assistente para simular o papel do cliente difícil antes de uma reunião decisiva de fechamento.'
      ],
      commonMistakes: [
        'Fazer perguntas genéricas demais sem citar a localização e a faixa de preço do imóvel em negociação.'
      ]
    }
  }
];

const QUICK_SCRIPTS: QuickScript[] = [
  {
    id: 's1',
    title: 'Primeiro Contato com Lead de Anúncio (WhatsApp)',
    category: 'whatsapp',
    scenario: 'Quando um novo lead preenche formulário no Meta ou Google querendo mais informações.',
    text: `Olá, [NOME DO CLIENTE]! Tudo bem? Aqui é o [SEU NOME], especialista do SuperBroker.

Vi que você demonstrou interesse no imóvel [NOME/TIPO DO IMÓVEL] na região de [LOCALIZAÇÃO]. Excelente escolha, esse é um dos empreendimentos com melhor custo-benefício e valorização do bairro!

Preparei uma apresentação exclusiva com fotos em alta resolução, planta baixa e condições especiais de entrada. 

Você prefere que eu te envie o PDF por aqui ou tem 3 minutinhos para falarmos sobre o que você mais valoriza em um imóvel hoje?`
  },
  {
    id: 's2',
    title: 'Reativação de Lead Frio / Dormente',
    category: 'reactivation',
    scenario: 'Para clientes que visitaram ou conversaram há mais de 30 dias e pararam de responder.',
    text: `Olá, [NOME DO CLIENTE], tudo bem?

Lembrei de você hoje cedo! Acabou de surgir uma oportunidade inédita no [LOCALIZAÇÃO/BAIRRO] que se encaixa exatamente no que você havia me pedido: [CITE 1 OU 2 CARACTERÍSTICAS QUE ELE QUERIA].

O proprietário ajustou as condições de pagamento e abriu margem para negociar a entrada nessa semana. 

Você ainda tem interesse em encontrar o imóvel ideal ou já realizou a compra? Se ainda estiver no mercado, posso te enviar os detalhes em primeira mão!`
  },
  {
    id: 's3',
    title: 'Pedido de Autorização de Anúncio ao Proprietário',
    category: 'owner_authorization',
    scenario: 'Para enviar ao proprietário garantindo conformidade e compromisso profissional de divulgação.',
    text: `Prezado(a) [NOME DO PROPRIETÁRIO], bom dia! Aqui é o [SEU NOME], corretor responsável pelo seu imóvel em [ENDEREÇO/LOCAL].

Para acelerar a venda com o melhor valor de mercado, nossa equipe preparou uma campanha de marketing avançada com inteligência artificial, incluindo anúncios em vídeo no Instagram, Facebook e Google Ads, subsidiada por nós.

Gostaria de confirmar sua autorização para veicularmos esses criativos de alto padrão com fotos selecionadas. Nosso foco é atrair compradores qualificados e agendar apenas visitas com perfil aprovado.

Posso dar andamento na veiculação dessa campanha hoje?`
  },
  {
    id: 's4',
    title: 'Quebra de Objeção: "Vou esperar os juros baixarem"',
    category: 'negotiation',
    scenario: 'Quando o comprador hesita por receio das taxas de juros de financiamento.',
    text: `Entendo perfeitamente sua cautela, [NOME DO CLIENTE]. É prudente analisar as taxas. 

Porém, existe um fator financeiro que muitos compradores esquecem: quando a taxa Selic cai, a demanda por imóveis explode e os preços dos imóveis sobem de 10% a 20% muito rápido devido à escassez.

Comprando hoje, você garante o imóvel pelo valor atual e negocia com o proprietário com mais poder. No futuro, assim que a taxa cair, você simplesmente faz a portabilidade do seu financiamento para o novo banco com a taxa menor, mas mantendo o lucro da valorização do imóvel!

Faz sentido aproveitarmos essa janela antes do próximo aumento geral da tabela?`
  },
  {
    id: 's5',
    title: 'Follow-Up Pós-Visita (Até 24 Horas)',
    category: 'followup',
    scenario: 'Para enviar na manhã seguinte após uma visita ao imóvel.',
    text: `Bom dia, [NOME DO CLIENTE]! Foi um prazer apresentar o imóvel em [LOCALIZAÇÃO] ontem para você [e sua família].

Fiquei pensando no que conversamos sobre [CITE UM DETALHE QUE ELE GOSTOU, ex: a vista da varanda ou a luminosidade da sala]. 

Como o imóvel repercutiu na sua avaliação hoje com calma? Ficou alguma dúvida sobre condomínio, documentação ou opções de proposta que eu possa esclarecer para vocês?`
  }
];

const ONBOARDING_STEPS = [
  {
    id: 'step-1',
    title: 'Explorar Catálogo e Cadastro de Imóveis',
    description: 'Navegue pelos imóveis na aba "Explorar", confira detalhes técnicos, fotos, diferenciais e valores de venda e locação.'
  },
  {
    id: 'step-2',
    title: 'Configurar a Central de Integrações',
    description: 'Acesse "Integrações" e verifique suas conexões com portais imobiliários (ZAP, VivaReal), WhatsApp e Webhooks de CRM.'
  },
  {
    id: 'step-3',
    title: 'Gerar o Primeiro Vídeo com Ator Arcads AI',
    description: 'No Acelerador Turbo, entre na aba "Arcads (Atores IA)", escolha um ator, gere o roteiro magnético e faça o download do vídeo gerado.'
  },
  {
    id: 'step-4',
    title: 'Criar um Anúncio no SuperAds IA',
    description: 'Abra o Estúdio Criativo, selecione um imóvel, defina seu público e orçamento, gere a autorização do proprietário e publique a campanha.'
  },
  {
    id: 'step-5',
    title: 'Executar Reativação de Leads Frios',
    description: 'Use a aba "Reativação" no Acelerador Turbo e envie o script de reengajamento para 10 contatos parados da sua base.'
  },
  {
    id: 'step-6',
    title: 'Simular uma Minuta de Contrato com DocuSign',
    description: 'Acesse a aba "Contratos", crie uma proposta digital com preenchimento automático por IA e veja como funciona o envio para assinatura.'
  },
  {
    id: 'step-7',
    title: 'Fazer uma Recarga de Créditos via PIX',
    description: 'Entre em "Financeiro", gere uma recarga com QR Code PIX para abastecer sua carteira de anúncios e garantir escala contínua.'
  }
];

const FAQ_ITEMS = [
  {
    question: 'Onde encontro a opção do canal Arcads no Estúdio Criativo (SuperAds)?',
    answer: 'No menu principal, clique em "SuperAds IA". No Passo 2 da criação do anúncio ("Canal & Estratégia"), entre as opções de Tráfego Pago, você verá o botão "Arcads AI" com o ícone de vídeo e distintivo roxo. Ao selecioná-lo, o painel exibirá o carrossel de atores com foto, estilo e o gerador de roteiro específico.'
  },
  {
    question: 'Como faço para baixar o vídeo gerado com ator da Arcads AI?',
    answer: 'Assim que a IA concluir o processamento do vídeo no Acelerador Turbo ou no SuperAds, o player exibirá uma barra inferior escura com as informações do ator e o botão "Baixar Vídeo" (ou "Baixar") com ícone de download. Basta clicar nele para salvar o arquivo de vídeo MP4 diretamente no seu dispositivo.'
  },
  {
    question: 'O integrador do Git foi removido?',
    answer: 'Não! O que existe na plataforma é o "Webhook Personalizado" com ícone de código (</>), localizado na seção "Automação" da Central de Integrações. Ele permite conectar o SuperBroker a qualquer repositório, servidor, pipeline ou CRM via requisições HTTP RESTful.'
  },
  {
    question: 'Como funcionam os recursos de Reativação e Marketing Kit no Acelerador Turbo?',
    answer: 'No Acelerador Turbo, selecione o imóvel desejado no topo da página. Em seguida, clique na aba "Reativação" e depois no botão "Gerar Script de Reativação". A IA analisa as características do imóvel e gera mensagens altamente persuasivas prontas para envio. O mesmo vale para a aba "Marketing Kit", que gera um pacote com roteiros para reels, posts e stories.'
  },
  {
    question: 'Os contratos gerados na plataforma possuem validade jurídica legal no Brasil?',
    answer: 'Sim, 100%. Os contratos utilizam assinatura eletrônica avançada com carimbo de tempo, IP, geolocalização e certificado digital emitido via DocuSign, com plena validade jurídica reconhecida pela Medida Provisória nº 2.200-2/2001 e Código Civil Brasileiro.'
  },
  {
    question: 'Qual é a diferença entre a Carteira do Corretor e a Carteira da Imobiliária?',
    answer: 'A Carteira do Corretor é abastecida pelo próprio profissional para impulsionar seus anúncios autônomos. A Carteira da Imobiliária é uma conta corporativa compartilhada gerida pela imobiliária para financiar campanhas prioritárias da equipe.'
  },
  {
    question: 'Como funciona o gerador de site para imobiliária no padrão ImobTotal com SEO para o topo do Google?',
    answer: 'Na aba "Site Imobiliária & SEO", o SuperBroker gera automaticamente o portal público da sua imobiliária com o mesmo padrão do ImobTotal (URLs amigáveis /imoveis/venda/-/-/-/-?ordem=desc-visualizacao, Schema.org RealEstateAgent e Apartment, sitemap.xml dinâmico, robots.txt e Core Web Vitals com Score 100/100). Você pode conectar seu domínio próprio (ex: superbrokerimoveis.com.br), personalizar contatos e o WhatsApp de plantão.'
  }
];

export const Training: React.FC<TrainingProps> = ({ user }) => {
  const [activeTab, setActiveTab] = useState<'docs' | 'courses' | 'onboarding' | 'scripts' | 'faq'>('docs');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [expandedDocId, setExpandedDocId] = useState<string>('accelerator');
  const [selectedLessonModal, setSelectedLessonModal] = useState<TrainingModule | null>(null);
  
  // Checklist state saved in memory
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({
    'step-1': true,
    'step-2': true,
    'step-3': true,
  });

  // Copied text notification
  const [copiedScriptId, setCopiedScriptId] = useState<string | null>(null);

  // PDF Download State
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);

  const handleDownloadPDF = () => {
    setIsGeneratingPDF(true);
    setTimeout(() => {
      try {
        generatePlatformDocumentationPDF();
      } catch (err) {
        console.error('Erro ao gerar PDF:', err);
      } finally {
        setIsGeneratingPDF(false);
      }
    }, 200);
  };

  const toggleStep = (stepId: string) => {
    setCompletedSteps(prev => ({ ...prev, [stepId]: !prev[stepId] }));
  };

  const handleCopyScript = (script: QuickScript) => {
    navigator.clipboard.writeText(script.text);
    setCopiedScriptId(script.id);
    setTimeout(() => setCopiedScriptId(null), 2500);
  };

  // Filter docs
  const filteredDocs = useMemo(() => {
    return PLATFORM_DOCS.filter(doc => {
      const matchesSearch = 
        doc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        doc.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
        doc.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
        doc.content.overview.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesCategory = selectedCategory === 'all' || doc.category.toLowerCase() === selectedCategory.toLowerCase();

      return matchesSearch && matchesCategory;
    });
  }, [searchQuery, selectedCategory]);

  // Categories list
  const categories = useMemo(() => {
    const list = Array.from(new Set(PLATFORM_DOCS.map(d => d.category)));
    return ['all', ...list];
  }, []);

  const progressPercent = Math.round((Object.values(completedSteps).filter(Boolean).length / ONBOARDING_STEPS.length) * 100);

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fade-in pb-16">
      {/* Top Banner / Hero */}
      <div className="bg-gradient-to-r from-indigo-950 via-indigo-900 to-slate-900 rounded-3xl p-8 md:p-10 text-white shadow-2xl relative overflow-hidden border border-indigo-800/40">
        <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl -mr-20 -mt-20"></div>
        <div className="absolute bottom-0 right-1/4 w-64 h-64 bg-purple-500/10 rounded-full blur-2xl"></div>

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/20 text-cyan-300 text-xs font-bold uppercase tracking-wider border border-cyan-500/30">
              <Sparkles size={14} /> Central Oficial de Treinamento & Documentação
            </div>
            <h1 className="text-3xl md:text-4xl font-black tracking-tight">
              Domine o <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-indigo-300">SuperBroker IA</span> de Ponta a Ponta
            </h1>
            <p className="text-slate-300 text-sm md:text-base leading-relaxed">
              Manuais de operação de cada módulo, guias práticos de Arcads AI com atores virtuais, 
              scripts prontos de WhatsApp, checklist de implantação e suporte para alavancar suas vendas imobiliárias.
            </p>
          </div>

          {/* Quick Onboarding Progress Indicator */}
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-5 border border-white/15 min-w-[260px] flex flex-col items-center justify-center text-center">
            <div className="relative w-16 h-16 mb-2">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="3.5" />
                <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="#22d3ee" strokeWidth="3.5" strokeDasharray={`${progressPercent}, 100`} />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center font-black text-sm text-cyan-300">
                {progressPercent}%
              </div>
            </div>
            <p className="text-xs font-bold uppercase text-slate-300 tracking-wider">Ativação da Conta</p>
            <p className="text-[11px] text-slate-400 mt-0.5">
              {Object.values(completedSteps).filter(Boolean).length} de {ONBOARDING_STEPS.length} etapas concluídas
            </p>
            <button 
              onClick={() => setActiveTab('onboarding')}
              className="mt-3 text-xs text-cyan-300 hover:text-white font-bold flex items-center gap-1 transition-colors"
            >
              Ver Checklist <ArrowRight size={12} />
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="mt-8 pt-6 border-t border-white/10 flex flex-wrap gap-2 relative z-10">
          <button
            onClick={() => setActiveTab('docs')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs transition-all ${
              activeTab === 'docs' 
                ? 'bg-cyan-500 text-slate-950 shadow-lg shadow-cyan-500/20' 
                : 'bg-white/5 hover:bg-white/10 text-slate-200'
            }`}
          >
            <BookOpen size={16} /> Manual Completo & Módulos
          </button>
          <button
            onClick={() => setActiveTab('courses')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs transition-all ${
              activeTab === 'courses' 
                ? 'bg-cyan-500 text-slate-950 shadow-lg shadow-cyan-500/20' 
                : 'bg-white/5 hover:bg-white/10 text-slate-200'
            }`}
          >
            <GraduationCap size={16} /> SuperBroker Academy (Cursos)
          </button>
          <button
            onClick={() => setActiveTab('onboarding')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs transition-all ${
              activeTab === 'onboarding' 
                ? 'bg-cyan-500 text-slate-950 shadow-lg shadow-cyan-500/20' 
                : 'bg-white/5 hover:bg-white/10 text-slate-200'
            }`}
          >
            <CheckSquare size={16} /> Checklist de Ativação 24h
          </button>
          <button
            onClick={() => setActiveTab('scripts')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs transition-all ${
              activeTab === 'scripts' 
                ? 'bg-cyan-500 text-slate-950 shadow-lg shadow-cyan-500/20' 
                : 'bg-white/5 hover:bg-white/10 text-slate-200'
            }`}
          >
            <Copy size={16} /> Scripts & Prompts Prontos
          </button>
          <button
            onClick={() => setActiveTab('faq')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs transition-all ${
              activeTab === 'faq' 
                ? 'bg-cyan-500 text-slate-950 shadow-lg shadow-cyan-500/20' 
                : 'bg-white/5 hover:bg-white/10 text-slate-200'
            }`}
          >
            <HelpCircle size={16} /> Perguntas Frequentes (FAQ)
          </button>

          <button
            onClick={handleDownloadPDF}
            disabled={isGeneratingPDF}
            className="md:ml-auto flex items-center gap-2 px-4 py-2.5 rounded-xl font-black text-xs transition-all bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-lg shadow-emerald-500/25 active:scale-95 cursor-pointer disabled:opacity-70"
            title="Exportar manual completo em formato PDF para salvar ou imprimir"
          >
            {isGeneratingPDF ? (
              <>
                <Loader2 size={16} className="animate-spin" /> Gerando PDF...
              </>
            ) : (
              <>
                <FileDown size={16} /> Baixar Manual Completo em PDF
              </>
            )}
          </button>
        </div>
      </div>

      {/* TAB 1: MANUAL & DOCUMENTAÇÃO COMPLETA */}
      {activeTab === 'docs' && (
        <div className="space-y-6">
          {/* Search and Filters */}
          <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200 flex flex-col md:flex-row gap-4 justify-between items-center">
            <div className="relative w-full md:w-96">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input
                type="text"
                placeholder="Buscar em todos os tópicos (ex: Arcads, download, webhook, contratos)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800"
              />
            </div>

            <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Filtrar:</span>
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize whitespace-nowrap transition-colors ${
                    selectedCategory === cat
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                  }`}
                >
                  {cat === 'all' ? 'Todos os Módulos' : cat}
                </button>
              ))}

              <button
                onClick={handleDownloadPDF}
                disabled={isGeneratingPDF}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 transition-colors whitespace-nowrap shrink-0 ml-auto"
                title="Salvar manual oficial em PDF"
              >
                <FileDown size={14} /> Baixar PDF Oficial
              </button>
            </div>
          </div>

          {/* Quick Notice on Key Features: Arcads, Download, Webhook */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-purple-50 border border-purple-200 rounded-2xl p-4 flex items-start gap-3">
              <div className="p-2.5 bg-purple-600 text-white rounded-xl shrink-0 mt-0.5">
                <Video size={18} />
              </div>
              <div>
                <h4 className="text-xs font-black uppercase text-purple-900 tracking-wider">Arcads AI & Atores</h4>
                <p className="text-xs text-purple-700 mt-1 leading-relaxed">
                  Gere vídeos com atores virtuais em <strong>SuperAds IA</strong> (Canal Arcads) e no <strong>Acelerador Turbo</strong>.
                </p>
              </div>
            </div>

            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-start gap-3">
              <div className="p-2.5 bg-emerald-600 text-white rounded-xl shrink-0 mt-0.5">
                <Download size={18} />
              </div>
              <div>
                <h4 className="text-xs font-black uppercase text-emerald-900 tracking-wider">Download de Vídeos</h4>
                <p className="text-xs text-emerald-700 mt-1 leading-relaxed">
                  Todos os vídeos de atores contam com o botão <strong>"Baixar Vídeo"</strong> na barra inferior para download direto.
                </p>
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 flex items-start gap-3">
              <div className="p-2.5 bg-blue-600 text-white rounded-xl shrink-0 mt-0.5">
                <Workflow size={18} />
              </div>
              <div>
                <h4 className="text-xs font-black uppercase text-blue-900 tracking-wider">Integrador Webhook</h4>
                <p className="text-xs text-blue-700 mt-1 leading-relaxed">
                  O integrador de código (<strong>Webhook &lt;/&gt;</strong>) está ativo em <strong>Integrações</strong> para plugar qualquer CRM.
                </p>
              </div>
            </div>
          </div>

          {/* Docs Accordion / Sections */}
          <div className="space-y-4">
            {filteredDocs.map((doc) => {
              const Icon = doc.icon;
              const isExpanded = expandedDocId === doc.id;

              return (
                <div 
                  key={doc.id}
                  className={`bg-white rounded-2xl border transition-all duration-200 overflow-hidden ${
                    isExpanded ? 'border-indigo-500 shadow-md ring-1 ring-indigo-500/20' : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  {/* Header Button */}
                  <button
                    onClick={() => setExpandedDocId(isExpanded ? '' : doc.id)}
                    className="w-full text-left p-6 flex items-start justify-between gap-4"
                  >
                    <div className="flex items-start gap-4">
                      <div className={`p-3 rounded-xl shrink-0 ${isExpanded ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700'}`}>
                        <Icon size={24} />
                      </div>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-black uppercase text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">
                            {doc.category}
                          </span>
                          {doc.badge && (
                            <span className="text-[10px] font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
                              {doc.badge}
                            </span>
                          )}
                        </div>
                        <h3 className="text-lg font-bold text-slate-900">{doc.title}</h3>
                        <p className="text-sm text-slate-500 line-clamp-2">{doc.summary}</p>
                      </div>
                    </div>
                    <div className="shrink-0 text-slate-400 mt-2">
                      {isExpanded ? <ChevronDown size={20} className="text-indigo-600" /> : <ChevronRight size={20} />}
                    </div>
                  </button>

                  {/* Expanded Content */}
                  {isExpanded && (
                    <div className="px-6 pb-6 pt-2 border-t border-slate-100 space-y-6 animate-fade-in bg-slate-50/50">
                      {/* Overview */}
                      <div className="bg-white p-5 rounded-xl border border-slate-200">
                        <h4 className="text-xs font-black uppercase tracking-wider text-slate-400 mb-2">Visão Geral</h4>
                        <p className="text-sm text-slate-700 leading-relaxed">{doc.content.overview}</p>
                        
                        <div className="mt-4 pt-4 border-t border-slate-100">
                          <h5 className="text-xs font-bold text-slate-800 mb-2">Principais Objetivos deste Módulo:</h5>
                          <ul className="space-y-1.5">
                            {doc.content.objectives.map((obj, i) => (
                              <li key={i} className="text-xs text-slate-600 flex items-start gap-2">
                                <CheckCircle2 size={14} className="text-emerald-500 shrink-0 mt-0.5" />
                                <span>{obj}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      {/* Step by Step */}
                      <div>
                        <h4 className="text-xs font-black uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-2">
                          <Layers size={14} /> Passo a Passo Operacional (Como Usar)
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {doc.content.stepByStep.map((s) => (
                            <div key={s.step} className="bg-white p-4 rounded-xl border border-slate-200 relative flex flex-col justify-between">
                              <div>
                                <div className="flex items-center gap-2 mb-2">
                                  <span className="w-6 h-6 rounded-full bg-indigo-600 text-white font-black text-xs flex items-center justify-center shrink-0">
                                    {s.step}
                                  </span>
                                  <h5 className="text-sm font-bold text-slate-900">{s.title}</h5>
                                </div>
                                <p className="text-xs text-slate-600 leading-relaxed pl-8">{s.description}</p>
                              </div>
                              {s.tip && (
                                <div className="mt-3 ml-8 p-2 bg-amber-50 border border-amber-200/60 rounded-lg text-[11px] text-amber-800 flex items-start gap-1.5">
                                  <Sparkles size={12} className="text-amber-600 shrink-0 mt-0.5" />
                                  <span><strong>Dica Pro:</strong> {s.tip}</span>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Best Practices vs Common Mistakes */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="bg-emerald-50/80 border border-emerald-200 rounded-xl p-4">
                          <h5 className="text-xs font-black uppercase tracking-wider text-emerald-800 mb-2 flex items-center gap-1.5">
                            <ShieldCheck size={14} /> Melhores Práticas & Dicas de Ouro
                          </h5>
                          <ul className="space-y-2">
                            {doc.content.bestPractices.map((bp, i) => (
                              <li key={i} className="text-xs text-emerald-900 flex items-start gap-2">
                                <span className="text-emerald-500 font-bold">•</span>
                                <span>{bp}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="bg-rose-50/80 border border-rose-200 rounded-xl p-4">
                          <h5 className="text-xs font-black uppercase tracking-wider text-rose-800 mb-2 flex items-center gap-1.5">
                            <AlertTriangle size={14} /> Erros Comuns a Evitar
                          </h5>
                          <ul className="space-y-2">
                            {doc.content.commonMistakes.map((cm, i) => (
                              <li key={i} className="text-xs text-rose-900 flex items-start gap-2">
                                <span className="text-rose-500 font-bold">•</span>
                                <span>{cm}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: CURSOS E VÍDEO-AULAS */}
      {activeTab === 'courses' && (
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h2 className="text-2xl font-bold text-slate-800">Cursos & Certificações do SuperBroker</h2>
              <p className="text-slate-500 text-sm">Trilhas de aceleração desenhadas pelos maiores especialistas em fechamento imobiliário.</p>
            </div>
            <div className="px-4 py-2 bg-indigo-50 border border-indigo-200 rounded-xl text-indigo-700 font-bold text-xs flex items-center gap-2">
              <Award size={16} /> Certificado de Conclusão Incluso
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {MOCK_BROKER_TRAINING.map((module) => (
              <div 
                key={module.id} 
                className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-xl transition-all group overflow-hidden flex flex-col h-full"
              >
                <div className="relative h-48 overflow-hidden bg-slate-900">
                  <img 
                    src={module.thumbnailUrl} 
                    alt={module.title} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 opacity-90" 
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent flex items-center justify-center">
                    <button 
                      onClick={() => setSelectedLessonModal(module)}
                      className="w-14 h-14 rounded-full bg-white/90 text-indigo-900 flex items-center justify-center shadow-2xl hover:scale-110 transition-transform cursor-pointer"
                    >
                      <PlayCircle size={32} />
                    </button>
                  </div>
                  {module.progress > 0 && (
                    <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-slate-700">
                      <div className="h-full bg-cyan-400" style={{ width: `${module.progress}%` }}></div>
                    </div>
                  )}
                  <span className="absolute top-3 right-3 bg-black/60 backdrop-blur-md text-white text-[10px] font-bold px-2.5 py-1 rounded-full border border-white/20">
                    {module.duration}
                  </span>
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-400 mb-2 uppercase">
                      <Clock size={12} /> {module.lessonsCount} Aulas • Vídeo HD
                    </div>
                    <h3 className="font-bold text-base text-slate-900 group-hover:text-indigo-600 transition-colors">
                      {module.title}
                    </h3>
                    <p className="text-xs text-slate-500 mt-2 line-clamp-2 leading-relaxed">
                      {module.description}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-500">
                      {module.progress > 0 ? `${module.progress}% concluído` : 'Não iniciado'}
                    </span>
                    <button 
                      onClick={() => setSelectedLessonModal(module)}
                      className="px-4 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-600 text-indigo-700 hover:text-white font-bold text-xs transition-colors"
                    >
                      {module.progress > 0 ? 'Continuar' : 'Acessar Aula'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: CHECKLIST DE IMPLANTAÇÃO 24H */}
      {activeTab === 'onboarding' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <CheckSquare className="text-indigo-600" /> Checklist de Ativação do Corretor em 24h
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                Siga este roteiro comprovado para colocar a plataforma para rodar e começar a colher novos leads qualificados hoje mesmo.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs font-black uppercase text-slate-400">Progresso Geral:</span>
              <span className="text-lg font-black text-indigo-600">{progressPercent}%</span>
            </div>
          </div>

          <div className="space-y-3">
            {ONBOARDING_STEPS.map((step, idx) => {
              const isChecked = !!completedSteps[step.id];

              return (
                <div 
                  key={step.id}
                  onClick={() => toggleStep(step.id)}
                  className={`p-5 rounded-2xl border transition-all cursor-pointer flex items-start gap-4 ${
                    isChecked 
                      ? 'bg-emerald-50/50 border-emerald-200 shadow-sm' 
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <button className="mt-0.5 shrink-0 text-emerald-600">
                    {isChecked ? (
                      <CheckCircle2 size={24} className="text-emerald-500" />
                    ) : (
                      <Circle size={24} className="text-slate-300 hover:text-slate-400" />
                    )}
                  </button>

                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-slate-100 text-slate-500">
                        Etapa 0{idx + 1}
                      </span>
                      <h4 className={`font-bold text-sm ${isChecked ? 'line-through text-slate-400' : 'text-slate-900'}`}>
                        {step.title}
                      </h4>
                    </div>
                    <p className={`text-xs mt-1 leading-relaxed ${isChecked ? 'text-slate-400' : 'text-slate-600'}`}>
                      {step.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 4: SCRIPTS & PROMPTS PRONTOS */}
      {activeTab === 'scripts' && (
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h2 className="text-2xl font-bold text-slate-800">Biblioteca de Scripts de Alta Conversão</h2>
              <p className="text-slate-500 text-sm">Copies prontas testadas em campo para copiar e colar com 1 clique.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {QUICK_SCRIPTS.map((script) => (
              <div key={script.id} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-[10px] font-black uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">
                      {script.category}
                    </span>
                    <button
                      onClick={() => handleCopyScript(script)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                        copiedScriptId === script.id
                          ? 'bg-emerald-500 text-white shadow-sm'
                          : 'bg-slate-100 hover:bg-indigo-50 hover:text-indigo-600 text-slate-700'
                      }`}
                    >
                      {copiedScriptId === script.id ? (
                        <>
                          <Check size={14} /> Copiado!
                        </>
                      ) : (
                        <>
                          <Copy size={14} /> Copiar Script
                        </>
                      )}
                    </button>
                  </div>
                  <h3 className="font-bold text-base text-slate-900 mb-1">{script.title}</h3>
                  <p className="text-xs text-slate-400 mb-4">{script.scenario}</p>

                  <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 text-xs font-mono text-slate-700 whitespace-pre-wrap leading-relaxed select-all">
                    {script.text}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: FAQ & PERGUNTAS FREQUENTES */}
      {activeTab === 'faq' && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm mb-6">
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <HelpCircle className="text-indigo-600" /> Dúvidas Frequentes da Plataforma
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Encontre respostas rápidas para as principais dúvidas sobre Arcads AI, download de vídeos, integrações e contratos.
            </p>
          </div>

          {FAQ_ITEMS.map((faq, i) => (
            <div key={i} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-2">
              <h3 className="font-bold text-slate-900 text-base flex items-start gap-2.5">
                <span className="text-indigo-600 font-black shrink-0">P:</span>
                <span>{faq.question}</span>
              </h3>
              <p className="text-xs md:text-sm text-slate-600 leading-relaxed pl-6">
                {faq.answer}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Interactive Lesson Modal */}
      {selectedLessonModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col shadow-2xl animate-fade-in border border-slate-100">
            {/* Modal Header */}
            <div className="relative h-48 bg-slate-900 shrink-0">
              <img 
                src={selectedLessonModal.thumbnailUrl} 
                alt={selectedLessonModal.title} 
                className="w-full h-full object-cover opacity-60" 
              />
              <button 
                onClick={() => setSelectedLessonModal(null)}
                className="absolute top-4 right-4 bg-black/60 text-white p-2 rounded-full hover:bg-black transition-colors"
              >
                ✕
              </button>
              <div className="absolute bottom-4 left-6 right-6 text-white">
                <span className="text-[10px] font-bold uppercase tracking-wider bg-indigo-600 px-2 py-0.5 rounded">
                  SuperBroker Academy
                </span>
                <h3 className="text-xl font-black mt-1">{selectedLessonModal.title}</h3>
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-4">
              <div className="flex items-center gap-4 text-xs font-bold text-slate-500 border-b pb-3">
                <span>Duração: {selectedLessonModal.duration}</span>
                <span>•</span>
                <span>{selectedLessonModal.lessonsCount} Módulos Práticos</span>
              </div>

              <div className="space-y-2">
                <h4 className="text-sm font-bold text-slate-800">Ementa e Roteiro da Aula:</h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {selectedLessonModal.description}
                </p>
              </div>

              <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 space-y-2">
                <h5 className="text-xs font-bold text-slate-700">Tópicos Abordados:</h5>
                <ul className="text-xs text-slate-600 space-y-1.5 list-disc list-inside">
                  <li>Configuração passo a passo na interface do SuperBroker</li>
                  <li>Uso prático de Inteligência Artificial para gerar copys e vídeos com atores</li>
                  <li>Estratégias de quebra de objeção no WhatsApp com o cliente final</li>
                  <li>Checklist de validação antes de publicar a campanha</li>
                </ul>
              </div>

              <div className="p-4 bg-indigo-50 border border-indigo-200 rounded-xl flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-indigo-900">Treinamento 100% Interativo</p>
                  <p className="text-[11px] text-indigo-700">Acesse qualquer ferramenta mencionada diretamente pelo menu lateral.</p>
                </div>
                <button 
                  onClick={() => setSelectedLessonModal(null)}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-md transition-all"
                >
                  Concluir & Aplicar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};