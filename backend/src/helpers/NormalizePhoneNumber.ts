/**
 * Normaliza um número de telefone para usar o mesmo padrão do sistema
 * Remove todos os caracteres não numéricos e adiciona código do país se necessário
 * @param phoneNumber - Número de telefone original
 * @returns Número normalizado apenas com dígitos
 */
const NormalizePhoneNumber = (phoneNumber: string): string => {
  if (!phoneNumber) return "";
  
  // Remove todos os caracteres não numéricos
  let cleanNumber = phoneNumber.replace(/\D/g, "");
  
  // Se o número tem 10 ou 11 dígitos (padrão brasileiro sem código do país), adiciona 55
  if ((cleanNumber.length === 10 || cleanNumber.length === 11) && !cleanNumber.startsWith("55")) {
    cleanNumber = "55" + cleanNumber;
  }
  
  return cleanNumber;
};

export default NormalizePhoneNumber;