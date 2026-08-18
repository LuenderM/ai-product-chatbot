# AI Product Chatbot

Chatbot de atendimento para uma loja fictícia de produtos de tecnologia chamada **TechCore**. O usuário conversa pelo navegador e recebe respostas geradas por IA, com recomendações e comparações baseadas em um catálogo fixo de produtos.

## Objetivo do projeto

Fornecer um assistente virtual simples que:
- Responde dúvidas sobre os produtos da loja.
- Recomenda e compara produtos do catálogo.
- Informa educadamente quando um produto perguntado não existe no catálogo.
- Não inventa produtos, preços ou especificações.

## Tecnologias utilizadas

- **Node.js** + **Express** (backend)
- **HTML, CSS e JavaScript puro** (frontend)
- **API da Groq** (geração das respostas de IA)

Sem banco de dados, sem Docker, sem autenticação, sem frameworks de frontend.

## Estrutura do projeto

```
ai-product-chatbot/
├── public/
│   ├── index.html      # Interface do chat
│   ├── style.css        # Estilos do chat
│   └── script.js         # Lógica de envio/recebimento de mensagens
├── products.json         # Catálogo com os 6 produtos fictícios
├── server.js              # Backend Express + integração com a Groq
├── package.json
├── .env.example
├── .gitignore
└── README.md
```

## Como instalar

Pré-requisitos: [Node.js](https://nodejs.org/) versão 18 ou superior instalado.

1. Extraia/coloque o projeto em uma pasta local.
2. No terminal, dentro da pasta do projeto, instale as dependências:

```bash
npm install
```

## Como configurar a GROQ_API_KEY

1. Crie uma conta gratuita em [console.groq.com](https://console.groq.com) e gere uma API Key.
2. Copie o arquivo de exemplo de variáveis de ambiente:

```bash
cp .env.example .env
```

3. Abra o arquivo `.env` e substitua o valor pela sua chave real:

```
GROQ_API_KEY=sua_chave_aqui
```

> O arquivo `.env` está no `.gitignore` e nunca deve ser versionado ou compartilhado.

### Trocar o modelo da Groq (opcional)

O modelo usado é definido em `server.js` na constante `GROQ_MODEL`, com valor padrão `llama-3.3-70b-versatile`. Você também pode sobrescrevê-lo sem editar o código, definindo a variável de ambiente `GROQ_MODEL` no `.env`:

```
GROQ_MODEL=nome-do-modelo-desejado
```

## Como executar

```bash
npm start
```

O servidor iniciará em: `http://localhost:3000`

## Como usar

1. Abra `http://localhost:3000` no navegador.
2. Digite uma mensagem no campo de texto (ex: "Quais smartphones vocês têm?").
3. Envie clicando em **Enviar** ou pressionando **Enter**.
4. Aguarde a resposta do assistente, exibida na área de mensagens.

## Segurança da API Key

- A `GROQ_API_KEY` é lida **exclusivamente** da variável de ambiente, nunca fica hardcoded no código-fonte.
- A chave é usada **apenas no backend** (`server.js`); o frontend nunca tem acesso a ela e se comunica somente com o próprio backend, através do endpoint `/api/chat`.
- Antes de qualquer chamada à API da Groq, o backend valida se `GROQ_API_KEY` foi definida e retorna um erro claro caso não esteja configurada.
- Erros vindos da Groq são tratados e logados apenas no servidor; a resposta enviada ao usuário nunca expõe a chave ou detalhes sensíveis.
- O arquivo `.env` está listado no `.gitignore`, evitando que a chave seja versionada acidentalmente.
