import { describe, expect, it } from 'vitest';
import { isSafetyCriticalProblem } from '../src/troubleshootSafety';

describe('isSafetyCriticalProblem', () => {
  it.each([
    'There is smoke coming from the engine bay',
    'The brake pedal feels soft',
    'My EV shows a high-voltage warning',
    'The EV battery is getting hot',
    'I smell fuel near the car',
  ])('escalates safety-critical symptom: %s', (problem) => {
    expect(isSafetyCriticalProblem(problem)).toBe(true);
  });

  it('allows a low-risk infotainment symptom through to guided checks', () => {
    expect(isSafetyCriticalProblem('Bluetooth will not pair with my phone')).toBe(false);
  });
});
