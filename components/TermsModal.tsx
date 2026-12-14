import React from 'react';
import { X, Shield, FileText, Bot, Lock } from 'lucide-react';

interface TermsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const TermsModal: React.FC<TermsModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[85vh] flex flex-col overflow-hidden">
        
        {/* Header */}
        <div className="p-6 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
          <div>
            <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
              <Shield className="text-indigo-600" /> Termos de Uso e Privacidade
            </h2>
            <p className="text-sm text-slate-500">Última atualização: Outubro 2023</p>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-slate-200 rounded-full transition-colors text-slate-500"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="p-8 overflow-y-auto space-y-6 text-slate-600 leading-relaxed text-sm">
          
          <section>
            <h3 className="font-bold text-slate-800 text-base mb-2 flex items-center gap-2">
              <FileText size={18} /> 1. Aceitação dos Termos
            </h3>
            <p>
              Ao acessar e utilizar a plataforma <strong>SuperBroker IA</strong>, você concorda expressamente com estes termos. 
              Esta ferramenta destina-se a auxiliar corretores, imobiliárias e compradores na gestão, análise e transação de imóveis.
            </p>
          </section>

          <section>
            <h3 className="font-bold text-slate-800 text-base mb-2 flex items-center gap-2">
              <Bot size={18} /> 2. Uso de Inteligência Artificial (Gemini API)
            </h3>
            <div className="bg-indigo-50 p-4 rounded-xl border border-indigo-100">
              <p className="font-medium text-indigo-900 mb-2">Isenção de Responsabilidade sobre IA:</p>
              <ul className="list-disc pl-5 space-y-1 text-indigo-800">
                <li>O conteúdo gerado pela IA (descrições, contratos, análises de mercado) é sugestivo e auxiliar.</li>
                <li>A IA pode cometer erros ou alucinações. <strong>É obrigatória a revisão humana</strong> de todos os dados antes da publicação ou assinatura.</li>
                <li>O SuperBroker não se responsabiliza por perdas financeiras decorrentes de decisões tomadas exclusivamente com base nas sugestões da IA.</li>
              </ul>
            </div>
          </section>

          <section>
            <h3 className="font-bold text-slate-800 text-base mb-2 flex items-center gap-2">
              <Lock size={18} /> 3. Assinaturas Digitais e Integrações
            </h3>
            <p>
              A plataforma integra serviços de terceiros, como <strong>DocuSign</strong>, <strong>Portais Imobiliários</strong> e <strong>Gateways de Pagamento</strong>.
            </p>
            <ul className="list-disc pl-5 mt-2 space-y-1">
              <li>A validade jurídica das assinaturas digitais segue a MP 2.200-2/2001, desde que utilizadas as ferramentas certificadas integradas.</li>
              <li>O usuário é responsável pela veracidade dos e-mails e dados das partes cadastradas nos contratos.</li>
              <li>Custos de envelopes do DocuSign ou anúncios pagos (Meta/Google) são de responsabilidade do usuário, debitados conforme saldo em carteira.</li>
            </ul>
          </section>

          <section>
            <h3 className="font-bold text-slate-800 text-base mb-2">4. Proteção de Dados (LGPD)</h3>
            <p>
              Respeitamos a Lei Geral de Proteção de Dados (Lei 13.709/2018). Seus dados pessoais e os de seus clientes (Leads) são armazenados de forma criptografada.
              Não vendemos sua base de leads. A análise de mercado (Espião) utiliza apenas dados públicos disponíveis na web.
            </p>
          </section>

          <section>
            <h3 className="font-bold text-slate-800 text-base mb-2">5. Transações Financeiras</h3>
            <p>
              O saldo na "Carteira Digital" da plataforma é pré-pago e destinado exclusivamente para uso em serviços internos (Anúncios, Envelopes de Contrato, Taxas de Plataforma).
              O SuperBroker atua como intermediador tecnológico e não como instituição bancária.
            </p>
          </section>

        </div>

        {/* Footer */}
        <div className="p-6 border-t border-slate-200 bg-slate-50 flex justify-end">
          <button 
            onClick={onClose}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2.5 rounded-xl font-bold transition-colors shadow-lg shadow-indigo-200"
          >
            Li e Concordo
          </button>
        </div>
      </div>
    </div>
  );
};