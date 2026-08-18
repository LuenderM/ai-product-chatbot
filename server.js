// server.js
// Backend do AI Product Chatbot - Node.js + Express + Groq API

const express = require('express');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// Nome do modelo Groq utilizado. Fácil de alterar aqui.
const GROQ_MODEL = process.env.GROQ_MODEL || 'openai/gpt-oss-20b';
const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Carrega o catálogo de produtos a partir de products.json
let products = [];
try {
  const productsRaw = fs.readFileSync(path.join(__dirname, 'products.json'), 'utf-8');
  products = JSON.parse(productsRaw);
} catch (err) {
  console.error('Erro ao carregar products.json:', err.message);
  process.exit(1);
}

// Monta o texto de contexto com o catálogo de produtos para a IA
function buildProductsContext(productList) {
  return productList
    .map(
      (p) =>
        `- ${p.name} (ID: ${p.id}) | Preço: R$ ${p.price.toFixed(2)} | Descrição: ${p.description}`
    )
    .join('\n');
}

const SYSTEM_PROMPT = `Você é o assistente virtual de atendimento da loja fictícia TechCore, especializada em produtos de tecnologia.

Regras que você deve seguir sempre:
1. Você só pode recomendar, comparar e falar sobre os produtos listados abaixo no catálogo.
2. Nunca invente produtos, preços ou especificações que não estejam no catálogo.
3. Se o usuário perguntar sobre um produto que não existe no catálogo, informe educadamente que ele não está disponível.
4. Responda de forma natural, simpática e útil, como um atendente de loja.
5. Você pode conversar normalmente sobre os produtos disponíveis (comparações, sugestões, dúvidas gerais sobre eles).

Catálogo de produtos disponíveis:
${buildProductsContext(products)}
`;

app.post('/api/chat', async (req, res) => {
  try {
    const { message } = req.body || {};

    if (!message || typeof message !== 'string' || message.trim() === '') {
      return res.status(400).json({ error: 'A mensagem não pode estar vazia.' });
    }

    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      console.error('GROQ_API_KEY não foi definida nas variáveis de ambiente.');
      return res.status(500).json({
        error: 'Configuração do servidor incompleta. Entre em contato com o administrador.',
      });
    }

    const groqResponse = await fetch(GROQ_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: GROQ_MODEL,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: message.trim() },
        ],
        temperature: 0.6,
      }),
    });

    if (!groqResponse.ok) {
      const errorBody = await groqResponse.text();
      console.error('Erro na API da Groq:', groqResponse.status, errorBody);
      return res.status(502).json({
        error: 'Não foi possível obter uma resposta da IA no momento. Tente novamente em instantes.',
      });
    }

    const data = await groqResponse.json();
    const aiMessage = data?.choices?.[0]?.message?.content;

    if (!aiMessage) {
      console.error('Resposta inesperada da Groq:', JSON.stringify(data));
      return res.status(502).json({
        error: 'A IA não retornou uma resposta válida. Tente novamente.',
      });
    }

    return res.json({ response: aiMessage.trim() });
  } catch (err) {
    console.error('Erro interno ao processar a mensagem:', err.message);
    return res.status(500).json({
      error: 'Ocorreu um erro inesperado no servidor. Tente novamente mais tarde.',
    });
  }
});

app.listen(PORT, () => {
  console.log(`AI Product Chatbot rodando em http://localhost:${PORT}`);
});
