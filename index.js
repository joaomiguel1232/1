const express = require('express');
const { InteractionType, InteractionResponseType, verifyKeyMiddleware } = require('discord-interactions');

const app = express();
const PORT = 3000;

// O Discord precisa da sua "Public Key" para garantir a segurança
// (Você vai colocar ela na aba Secrets do Replit)
const PUBLIC_KEY = process.env.PUBLIC_KEY; 

// Rota principal para manter o Replit acordado
app.get('/', (req, res) => {
  res.send('Site do Happy rodando e pronto para receber Interações!');
});

// ==========================================
// ROTA DO ENDPOINT (Aqui o Discord manda os dados)
// ==========================================
app.post('/interactions', verifyKeyMiddleware(PUBLIC_KEY), (req, res) => {
  const interaction = req.body;

  // 1. O Discord manda um "Ping" só para ver se o seu site existe
  if (interaction.type === InteractionType.PING) {
    return res.send({ type: InteractionResponseType.PONG });
  }

  // 2. Alguém usou um Slash Command (/comando) lá no servidor
  if (interaction.type === InteractionType.APPLICATION_COMMAND) {
    const commandName = interaction.data.name;

    // Se o comando for "/oi"
    if (commandName === 'oi') {
      return res.send({
        type: InteractionResponseType.CHANNEL_MESSAGE_WITH_SOURCE,
        data: {
          content: 'E aí! Eu sou o Happy e estou respondendo via Endpoint! 🤖✨',
        },
      });
    }
  }
});

// Liga o servidor
app.listen(PORT, () => {
  console.log(`Endpoint rodando na porta ${PORT}!`);
});