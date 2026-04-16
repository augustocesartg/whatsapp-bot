// ============================================================
//  CONFIGURAÇÕES DO BOT — edite aqui
// ============================================================

export const config = {
  // Sua chave da API do Google Gemini
  // Obtenha gratuitamente em: https://aistudio.google.com/apikey
  GEMINI_API_KEY: process.env.GEMINI_API_KEY || 'sua_chave_aqui',

  // Permitir responder em grupos? (true/false)
  ALLOW_GROUPS: false,

  // Personalidade/contexto extra do bot (opcional)
  // Exemplo: "Você é o assistente de uma loja de roupas chamada ModaFácil."
  BOT_PERSONA: '',
}
