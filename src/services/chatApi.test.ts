import { afterEach, describe, expect, it, vi } from 'vitest';
import { requestChatReply } from './chatApi';

afterEach(() => {
  vi.unstubAllGlobals();
});

const request = {
  message: 'Suggest an electric vehicle',
  history: [],
  vehicles: [],
};

describe('requestChatReply', () => {
  it('explains non-JSON server errors without trying to parse them as JSON', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(
      new Response('A server error has occurred', {
        status: 500,
        headers: { 'Content-Type': 'text/plain' },
      }),
    ));

    await expect(requestChatReply(request)).rejects.toThrow(
      'The chat API returned a non-JSON error (HTTP 500). Check the Vercel function logs for /api/chat.',
    );
  });

  it('returns a valid assistant reply', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(
      Response.json({ reply: 'Tell me your budget and range needs.' }),
    ));

    await expect(requestChatReply(request)).resolves.toBe('Tell me your budget and range needs.');
  });
});
