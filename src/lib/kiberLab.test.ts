import { describe, expect, it } from 'vitest';
import { caesar, modInverse, modPow, riskLevel, vigenere } from './kiberLab';
import { DH_A, DH_B, DH_K, DH, KIBER_MISSIONS, MAIL, RSA_CIPHER, RSA_D, SYSTEM_LEVEL, SYSTEM_RISK, WORDS } from './kiberMissions';
import { STORIES, storyOf } from './missionStories';

describe('the maths, checked against the exam answers', () => {
  it('Caesar and Vigenère like q-kiber-123 and q-kiber-135', () => {
    expect(caesar('SALOM', 3)).toBe('VDORP');
    expect(caesar('VDORP', -3)).toBe('SALOM');
    expect(caesar('XYZ', 3)).toBe('ABC');
    expect(vigenere('HELLO', 'KEY')).toBe('RIJVS');
    expect(vigenere('RIJVS', 'KEY', -1)).toBe('HELLO');
  });

  it('Diffie–Hellman like q-kiber-194', () => {
    const A = modPow(5, 4, 23);
    const B = modPow(5, 3, 23);
    expect([A, B, modPow(A, 3, 23), modPow(B, 4, 23)]).toEqual([4, 10, 18, 18]);
  });

  it('RSA like q-kiber-207', () => {
    expect(modInverse(3, 40)).toBe(27);
    expect([10, 8, 19, 14, 1].map((m) => modPow(m, 3, 55))).toEqual([10, 17, 39, 49, 1]);
  });

  it('risk levels of the course', () => {
    expect([1, 4, 6, 12, 18, 27].map(riskLevel)).toEqual(['past', 'past', 'o‘rta', 'o‘rta', 'yuqori', 'yuqori']);
  });
});

describe('the missions', () => {
  it('has five missions, each with five kiber exam questions', () => {
    expect(STORIES.find((s) => s.id === 'kiber')?.count).toBe(KIBER_MISSIONS.length);
    expect(KIBER_MISSIONS.map((m) => m.id)).toEqual([1, 2, 3, 4, 5]);
    for (const m of KIBER_MISSIONS) expect(new Set(m.questions.filter((q) => /^q-kiber-\d{3}$/.test(q))).size).toBe(5);
    expect(storyOf('sub-lib-kiber')?.id).toBe('kiber');
  });

  it('the numbers of the story', () => {
    expect(WORDS.map((w) => w.answer)).toEqual(['RPERU', 'TUNDA', 'NCUS']);
    expect([DH_A, DH_B]).toEqual([8, 11]);
    expect(DH_K).toBe(modPow(DH_A, DH.b, DH.p)); // both sides reach the same key
    expect(RSA_D).toBe(27);
    expect(RSA_CIPHER).toEqual([2, 17, 18]);
    expect(MAIL.filter((m) => m.flag).length).toBe(5);
    expect(SYSTEM_RISK).toEqual([27, 8, 2]);
    expect(SYSTEM_LEVEL).toEqual(['yuqori', 'o‘rta', 'past']);
  });
});
