import makeWASocket, {
  DisconnectReason,
  useMultiFileAuthState,
  fetchLatestBaileysVersion,
  makeCacheableSignalKeyStore,
} from '@whiskeysockets/baileys'
import { GoogleGenerativeAI } from '@google/generative-ai'
import qrcode from 'qrcode-terminal'
import pino from 'pino'
import { config } from './config.js'
import { createConversationHistory } from './gemini.js'

// Logger silencioso (só erros críticos no console)
const logger = pino({ level: 'silent' })

// Histórico de conversa por contato (em memória)
const conversations = new Map()

async function startBot() {
  const { state, saveCreds } = await useMultiFileAuthState('./auth_info')
  const { version } = await fetchLatestBaileysVersion()

  console.log('🤖 Iniciando WhatsApp Bot com IA...')

  const sock = makeWASocket({
    version,
    auth: {
      creds: state.creds,
      keys: makeCacheableSignalKeyStore(state.keys, logger),
    },
    logger,
    printQRInTerminal: false,
    browser: ['WhatsApp AI Bot', 'Chrome', '120.0.0'],
  })

  // Salvar credenciais sempre que atualizar
  sock.ev.on('creds.update', saveCreds)

  // Gerenciar conexão
  sock.ev.on('connection.update', ({ connection, lastDisconnect, qr }) => {
    if (qr) {
      console.log('\n📱 Escaneie o QR Code abaixo com seu WhatsApp:\n')
      qrcode.generate(qr, { small: true })
    }

    if (connection === 'close') {
      const shouldReconnect =
        lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut

      console.log(
        shouldReconnect
          ? '🔄 Reconectando...'
          : '❌ Desconectado. Apague a pasta auth_info e reinicie.'
      )

      if (shouldReconnect) setTimeout(startBot, 3000)
    }

    if (connection === 'open') {
      console.log('✅ Bot conectado ao WhatsApp!\n')
    }
  })

  // Processar mensagens recebidas
  sock.ev.on('messages.upsert', async ({ messages, type }) => {
    if (type !== 'notify') return

    for (const msg of messages) {
      let text =
        msg.message?.conversation ||
        msg.message?.extendedTextMessage?.text ||
        ''

      if (!text.trim()) continue

      // Permitir que o próprio usuário acione o bot usando o prefixo "!bot"
      if (msg.key.fromMe) {
        if (text.toLowerCase().startsWith('!bot')) {
          text = text.substring(4).trim() // Remove o prefixo "!bot"
        } else {
          continue // Ignora outras mensagens próprias para evitar loop infinito
        }
      }

      // Ignorar mensagens de grupos e status
      if (msg.key.remoteJid === 'status@broadcast') continue
      if (msg.key.remoteJid.endsWith('@g.us') && !config.ALLOW_GROUPS) continue

      const jid = msg.key.remoteJid

      const sender = jid.split('@')[0]
      console.log(`📩 [${sender}]: ${text}`)

      try {
        // Indicador de "digitando..."
        await sock.sendPresenceUpdate('composing', jid)

        // Obter ou criar histórico de conversa
        if (!conversations.has(jid)) {
          conversations.set(jid, createConversationHistory())
        }
        const history = conversations.get(jid)

        // Gerar resposta com Gemini
        const reply = await history.sendMessage(text)

        // Enviar resposta
        await sock.sendMessage(jid, { text: reply })
        await sock.sendPresenceUpdate('paused', jid)

        console.log(`🤖 [Bot → ${sender}]: ${reply.substring(0, 80)}...`)
      } catch (err) {
        console.error(`❌ Erro ao processar mensagem de ${sender}:`, err.message)
        await sock.sendMessage(jid, {
          text: '⚠️ Ocorreu um erro. Tente novamente em instantes.',
        })
      }
    }
  })
}

startBot().catch(console.error)
