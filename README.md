# 🤖 WhatsApp AI Bot

<p align="center">
  <img src="https://img.shields.io/badge/Node.js-v18+-339933?logo=node.js&logoColor=white" alt="Node.js">
  <img src="https://img.shields.io/badge/Baileys-WebSockets-blue?logo=whatsapp" alt="Baileys">
  <img src="https://img.shields.io/badge/Google-Gemini_AI-orange?logo=google" alt="Gemini AI">
  <img src="https://img.shields.io/badge/Status-Active-brightgreen" alt="Status">
</p>

Um bot automatizado e inteligente para WhatsApp integrado à poderosa API do **Google Gemini** e à biblioteca **Baileys**. Projetado para ser leve, seguro e 100% gratuito utilizando a faixa Free Tier de modelos da nuvem da Google.

---

## ✨ Features Principais

- **🧠 Inteligência Nativa**: Integrado diretamente com o `@google/generative-ai` SDK oficial, garantindo conversas orgânicas, memória transacional contínua e processamento de modelos de ponta.
- **🛡️ Bypass de Raciocínio (Chain of Thought)**: Engine de parser modular e inteligente para depurar modelos instrucionais verbosos (como o limitador Gemma e Gemini Flash), garantindo que apenas a resposta polida seja enviada ao usuário.
- **📱 Integração Contínua**: Utiliza a WebSockets API (`@whiskeysockets/baileys`) para emular instâncias e multidevices do WhatsApp de forma responsiva.
- **🧪 Self-Test Seguro**: Teste e configure seu bot pela funcionalidade "Message Yourself" mandando comandos ocultos pelo prefixo especial `!bot`.
- **⚙️ Personalidade Dinâmica**: Suporte a *System Prompts* configuráveis transformando o bot conforme necessidade do negócio (Atendimento, Recepção, Virtual Assistant, etc).

---

## 🚀 Como Começar

### 1. Pré-Requisitos
* Instale o [Node.js](https://nodejs.org/en/) (recomendado versão 20+ para suporte nativo ao `.env`)
* Tenha o WhatsApp instalado e conectado no seu celular.
* Conta ativa do Google.

### 2. Instalação

Clone o repositório em sua máquina e instale os diretórios via gerenciador de pacotes:
```bash
git clone https://github.com/SeuUsuario/whatsapp-bot.git
cd whatsapp-bot
npm install
```

### 3. Configuração de Segurança (.env)

> [!WARNING]
> NUNCA suba sua chave de API para controle de versão (`GitHub`/`GitLab`) no `config.js`. Scripts de rastreio encontram chaves mal arquivadas rapidamente!

Para evitar limites excedidos e ataques maliciosos de cota:
1. Gere e ative uma chave de acesso gratuita em [Google AI Studio](https://aistudio.google.com/apikey).
2. Na raiz principal do repositório, crie um arquivo chamado DE FORMA EXATA de `.env`.
3. Assinale ao documento:

```env
GEMINI_API_KEY=sua_chave_gerada_aqui
```
*(O `.gitignore` base protegerá para que esse arquivo se mantenha 100% no seu setup isolado)*

### 4. Inicializando

Conecte a emulação do WebSocket utilizando o comando modular de boot:
```bash
npm start
```
Na sua primeira autenticação, a instância imprimirá um grande **QR Code** no terminal.
* Abra o seu aplicativo e acesse: **Configurações > Aparelhos Conectados > Múltiplos Aparelhos > Conectar Aparelho**
* Fotografe do terminal.

> [!NOTE]
> Credenciais criptografadas multidevice serão transferidas em loop para a pasta `/auth_info`. Quer forçar uma desconexão ou trocar de número bot? Pare a aplicação via `Ctrl+C` e exclua a pasta `auth_info/`. A instância requisitará um novo código visual na sua próxima rotação.

---

## 🛠 Automações (O Comando !bot)

Para que o bot não gerasse um ciclo sem fim respondendo ele próprio na thread do aplicativo, um silenciador local verifica o `msg.key.fromMe`. 

Para que você, no cargo de Dev, teste seu assistente sem precisar interceder o celular de um contato ou criar perfis fictícios virtuais, existe uma *keyword* bypass:

Para se comunicar com a IA enviando mensagens para você mesmo:
**Sua Digitação:**
> !bot Me ensine como criar arrays em Javascript.

**Resultado Esperado:** O parser corta o limite, ignora a palavra chave da prompt, processa com o Gemini e devolve a reposta aliadas à notificação ali mesmo sem gerar loop!

---

## ☁️ Protocolos de Nuvem (Railway App)

Caso almeje alocar a infraestrutura à nuvem para atividade de plantão de 24h:
1. Autentique-se pelo [Railway.app](https://railway.app/).
2. Engaje um **Deploy From Github Repo**.
3. Em aba **Variables**, acrescente o slot com `GEMINI_API_KEY=sua_chave_gerada`.
4. Faça Deploy.

> [!IMPORTANT]
> Provedores como Railway/Heroku e Render utilizam Contêineres Efêmeros. Ao rotacionarem IP ou restart de memória, eles irão dizimar o recém criado diretório `auth_info`. Isso provocará deslogues do WhatsApp repentinamente todo dia! Procure engajar e configurar os **Persistent Volumes (Discos Persistentes)** ofertados por plataformas do ramo.

---

## 🏗 Estrutura da Aplicação

```text
📦 whatsapp-bot
 ┣ 📂 src
 ┃ ┣ 📜 index.js       # Core loop listener com emissão de sessões
 ┃ ┣ 📜 gemini.js      # Integração a Google SDK e Regex Manager
 ┃ ┗ 📜 config.js      # Base global customizavel
 ┣ 📂 auth_info        # Sessão P2P Whatsapp (Ignorado Git)
 ┣ 📜 .env             # Tokens vitais (Ignorado Git)
 ┣ 📜 .gitignore
 ┣ 📜 README.md
 ┗ 📜 package.json
```

---

## ⚖️ Custo, Responsabilidade e Limites

**Custos dos Modelos (Google AI Studio)**
O bot foi arquitetado para aproveitar a **Camada Gratuita** da Google. Modelos poderosos como:
- **Gemma 4 26B A4B IT** (Mistura de Especialistas, Instrucional)

---
💡 **Arquitetado e Organizado para Inteligentes Integrações Open-Source.**
