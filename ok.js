const express = require('express');
const app = express();
const PORT = 3000;

// Pegando as variáveis de segurança do Replit
const CLIENT_ID = process.env.CLIENT_ID;
const CLIENT_SECRET = process.env.CLIENT_SECRET;
const REDIRECT_URI = process.env.REDIRECT_URI;

// ==========================================
// 1. A ROTA QUE VOCÊ PÕE NO DISCORD (Linked Roles Verification URL)
// ==========================================
app.get('/verificar', (req, res) => {
  // O link oficial do Discord para a pessoa fazer login
  const oauthUrl = `https://discord.com/api/oauth2/authorize?client_id=${CLIENT_ID}&redirect_uri=${encodeURIComponent(REDIRECT_URI)}&response_type=code&scope=role_connections.write%20identify`;
  res.redirect(oauthUrl);
});

// ==========================================
// 2. A ROTA DE CALLBACK (Para onde o Discord manda a pessoa após logar)
// ==========================================
app.get('/callback', async (req, res) => {
  const code = req.query.code;
  if (!code) return res.send('Erro: Nenhum código fornecido pelo Discord.');

  try {
    // Passo A: Trocar o código por um Token de Acesso
    const tokenResponse = await fetch('https://discord.com/api/oauth2/token', {
      method: 'POST',
      body: new URLSearchParams({
        client_id: CLIENT_ID,
        client_secret: CLIENT_SECRET,
        grant_type: 'authorization_code',
        code: code,
        redirect_uri: REDIRECT_URI,
      }),
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    });
    
    const tokenData = await tokenResponse.json();

    // Passo B: Atualizar o "Role Connection" do usuário dizendo que ele está verificado
    const metadataResponse = await fetch(`https://discord.com/api/users/@me/applications/${CLIENT_ID}/role-connection`, {
      method: 'PUT',
      body: JSON.stringify({
        platform_name: 'Verificação Happy',
        platform_username: 'Usuário Verificado',
        metadata: {
          is_verified: 1 // Aqui você define que ele passou
        }
      }),
      headers: {
        Authorization: `Bearer ${tokenData.access_token}`,
        'Content-Type': 'application/json',
      },
    });

    if (metadataResponse.ok) {
      res.send('<h1 style="color: green; text-align: center; margin-top: 50px;">Verificação concluída com sucesso! Pode voltar para o Discord. ✅</h1>');
    } else {
      const errorData = await metadataResponse.json();
      res.send(`<h1 style="color: red; text-align: center;">Erro ao atualizar o cargo.</h1><p>${JSON.stringify(errorData)}</p>`);
    }

  } catch (error) {
    console.error(error);
    res.send('Erro interno no servidor.');
  }
});

app.listen(PORT, () => {
  console.log(`Sistema de Linked Roles rodando na porta ${PORT}`);
});