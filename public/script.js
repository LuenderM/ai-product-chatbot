const chatMessages = document.getElementById('chat-messages');
const messageInput = document.getElementById('message-input');
const sendButton = document.getElementById('send-button');

function appendMessage(text, role) {
  const messageEl = document.createElement('div');
  messageEl.className = `message ${role}`;

  const bubbleEl = document.createElement('div');
  bubbleEl.className = 'bubble';
  bubbleEl.textContent = text;

  messageEl.appendChild(bubbleEl);
  chatMessages.appendChild(messageEl);
  chatMessages.scrollTop = chatMessages.scrollHeight;

  return bubbleEl;
}

function setInputDisabled(disabled) {
  messageInput.disabled = disabled;
  sendButton.disabled = disabled;
}

async function sendMessage() {
  const text = messageInput.value.trim();
  if (text === '') return;

  appendMessage(text, 'user');
  messageInput.value = '';
  setInputDisabled(true);

  const thinkingBubble = appendMessage('Pensando...', 'assistant');
  thinkingBubble.classList.add('thinking');

  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: text }),
    });

    const data = await response.json();

    if (!response.ok) {
      thinkingBubble.textContent =
        data.error || 'Ocorreu um erro. Tente novamente em instantes.';
      thinkingBubble.classList.remove('thinking');
      thinkingBubble.classList.add('error');
      return;
    }

    thinkingBubble.textContent = data.response;
    thinkingBubble.classList.remove('thinking');
  } catch (err) {
    thinkingBubble.textContent =
      'Não foi possível conectar ao servidor. Verifique sua conexão e tente novamente.';
    thinkingBubble.classList.remove('thinking');
    thinkingBubble.classList.add('error');
  } finally {
    setInputDisabled(false);
    messageInput.focus();
  }
}

sendButton.addEventListener('click', sendMessage);

messageInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') {
    event.preventDefault();
    sendMessage();
  }
});
