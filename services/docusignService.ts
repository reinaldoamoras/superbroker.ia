// Mock service for DocuSign Integration
// In a real application, this would call your backend, which would use the docusign-esign node SDK.

export interface Signer {
  email: string;
  name: string;
  recipientId: string;
  roleName: string; // 'Buyer', 'Seller', 'Witness'
}

export const createEnvelope = async (
  documentTitle: string,
  documentBody: string, // In real app, this would be base64 PDF
  signers: Signer[]
): Promise<{ envelopeId: string; status: string; message: string }> => {
  
  console.log("--- DOCUSIGN API MOCK ---");
  console.log(`Creating envelope for: ${documentTitle}`);
  console.log(`Recipients:`, signers);
  
  // Simulate API Network Delay
  await new Promise(resolve => setTimeout(resolve, 2500));

  // Simulate Logic
  if (signers.some(s => !s.email.includes('@'))) {
    throw new Error("E-mail inválido detectado em um dos signatários.");
  }

  const mockEnvelopeId = `DS-${Math.random().toString(36).substr(2, 9).toUpperCase()}-${new Date().getFullYear()}`;

  return {
    envelopeId: mockEnvelopeId,
    status: 'sent',
    message: `Envelope enviado com sucesso para ${signers.length} signatários via e-mail.`
  };
};

export const checkEnvelopeStatus = async (envelopeId: string): Promise<string> => {
  // Mock status check
  await new Promise(resolve => setTimeout(resolve, 1000));
  return 'sent'; // could be 'completed', 'declined', etc.
};