import { config } from './config.js'

const SYSTEM_PROMPT = `Você é um assistente prestativo respondendo via WhatsApp.

Regras importantes:
- Responda SEMPRE em português brasileiro
- Seja direto e objetivo — mensagens curtas funcionam melhor no WhatsApp
- Use emojis com moderação para deixar a conversa mais natural
- Não use markdown (sem **negrito**, sem # títulos) — o WhatsApp não renderiza
- Se não souber algo, diga claramente
- Personalidade: amigável, prestativo e levemente descontraído

REGRA CRÍTICA DE FORMATAÇÃO:
Você deve OBRIGATORIAMENTE colocar a mensagem final que será enviada ao usuário dentro das tags <answer> e </answer>. Seu raciocínio pode ficar fora, mas a resposta final DEVE estar dentro da tag.
Exemplo: <answer>Oi! Como posso te ajudar hoje? 😊</answer>

${config.BOT_PERSONA ? `Contexto adicional: ${config.BOT_PERSONA}` : ''}`

import { GoogleGenerativeAI } from '@google/generative-ai'

const genAI = new GoogleGenerativeAI(config.GEMINI_API_KEY)

export function createConversationHistory() {
  // Configurando o modelo (o SDK automaticamente resolve as URLs corretas)
  const model = genAI.getGenerativeModel({
    model: "gemma-4-26b-a4b-it", // Fallback to 1.0 Pro since 1.5 Flash was 404
    systemInstruction: SYSTEM_PROMPT,
  })

  let chatSession = model.startChat({
    generationConfig: { maxOutputTokens: 500, temperature: 0.7 },
    history: [],
  })

  return {
    async sendMessage(text) {
      try {
        const result = await chatSession.sendMessage(text)
        let reply = result.response.text()
        
        // Remove todo o raciocínio (Chain of Thought), mesmo se o modelo repetir a palavra <answer> nas regras
        const parts = reply.split(/<answer>/i)
        
        if (parts.length > 1) {
          // Pega tudo após a ÚLTIMA tag <answer> (escapando de repetições da regra)
          reply = parts.pop().replace(/<\/answer>/ig, '').trim()
        } else {
          // Fallback extremo
          const lines = reply.split('\n').map(l => l.trim()).filter(l => l)
          reply = lines[lines.length - 1]
          reply = reply.replace(/^(Yes|No)\./i, '').replace(/Let's go with:/i, '').trim()
        }

        return reply
      } catch (err) {
        throw new Error(`Gemini SDK Error: ${err.message}`)
      }
    },
    reset() {
      // Reinicia a conversa
      chatSession = model.startChat({
        generationConfig: { maxOutputTokens: 500, temperature: 0.7 },
        history: [],
      })
    },
  }
}
