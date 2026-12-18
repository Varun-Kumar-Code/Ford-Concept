export type ChatHistoryMessage = {
  role: 'user' | 'model';
  text: string;
};

export type ChatVehicle = {
  name: string;
  model: string;
  year?: number;
  price: number;
  offerPrice?: number;
  description: string;
  stock: number;
  status: 'available' | 'out_of_stock' | 'hidden';
  isSample: boolean;
};

type ChatRequest = {
  message: string;
  history: ChatHistoryMessage[];
  vehicles: ChatVehicle[];
};

type ChatResponse = {
  reply?: unknown;
  error?: unknown;
};

export const requestChatReply = async ({ message, history, vehicles }: ChatRequest): Promise<string> => {
  const response = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, history, vehicles }),
  });
  const responseText = await response.text();

  let result: ChatResponse;
  try {
    result = JSON.parse(responseText) as ChatResponse;
  } catch {
    if (!response.ok) {
      throw new Error(`The chat API returned a non-JSON error (HTTP ${response.status}). Check the Vercel function logs for /api/chat.`);
    }
    throw new Error('The chat API returned an unexpected response. Check the Vercel deployment and try again.');
  }

  if (!response.ok) {
    throw new Error(typeof result.error === 'string' ? result.error : 'The assistant could not answer right now. Please try again.');
  }

  if (typeof result.reply !== 'string' || !result.reply.trim()) {
    throw new Error('The assistant returned an empty answer. Please try asking another way.');
  }

  return result.reply;
};
