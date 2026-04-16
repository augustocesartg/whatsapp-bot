const reply = `\` tags.

    *   I am an AI assistant. I don't have a traditional human name, but I can say I'm your virtual assistant.
    *   Draft 1: Oi! Eu não tenho um nome como as pessoas, sou seu assistente virtual. Como posso te ajudar? 😊
    *   Draft 2: Olá! Eu sou seu assistente virtual. Não tenho um nome específico, mas estou aqui para te ajudar no que precisar! 👋

    *   No markdown (no **).
    *   Short and sweet.

    <answer>Oi! Eu não tenho um nome oficial, sou seu assistente virtual. Como posso te ajudar hoje? 😊`;

const match = reply.match(/<answer>\s*([\s\S]*?)(?:<\/answer>|$)/i);
console.log(match ? 'MATCHED: ' + match[1].trim() : 'NOT MATCHED');
