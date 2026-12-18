import { describe, expect, it } from 'vitest';
import { getGeminiChatErrorMessage } from '../src/routes/chat';

describe('getGeminiChatErrorMessage', () => {
  it('explains when a configured model cannot be found', () => {
    expect(getGeminiChatErrorMessage(404)).toContain('GEMINI_MODEL');
  });

  it('distinguishes exhausted quota from temporary rate limiting', () => {
    expect(getGeminiChatErrorMessage(429, { status: 'RESOURCE_EXHAUSTED' })).toContain('quota');
    expect(getGeminiChatErrorMessage(429)).toContain('wait a moment');
  });

  it('identifies API key and access errors without exposing provider details', () => {
    const message = getGeminiChatErrorMessage(403, { message: 'Sensitive provider detail' });
    expect(message).toContain('API key');
    expect(message).not.toContain('Sensitive provider detail');
  });
});
