import { describe, expect, it } from 'vitest';
import { avgPool, dist2, fuzzyComplement, fuzzyIntersection, fuzzyUnion, knn, learn, leastSquares, maxPool, neuronSum, stepFn } from './siaLab';
import { FIT, LEARNED, NEIGHBOURS, PARCEL_CLASS, POOLED, PREDICTED, ROUTE_SETS, SIA_MISSIONS } from './siaMissions';
import { STORIES, storyOf } from './missionStories';

describe('the maths, checked against the exam answers', () => {
  it('a perceptron sums, steps and learns', () => {
    expect(neuronSum([1, 1, 1], [0.4, 0.8, 0.3], -1)).toBe(0.5);
    expect(stepFn(0)).toBe(0);
    expect(learn([0.4, 0.8], -1, [0, 1], 1, 0.5)).toEqual({ w: [0.4, 1.3], b: -0.5 });
  });

  it('pools like q-sia-187', () => {
    const m = [[1, 3, 2, 4], [5, 6, 1, 2], [7, 2, 9, 0], [3, 4, 5, 6]];
    expect(maxPool(m)).toEqual([[6, 4], [7, 9]]);
    expect(avgPool(m)[0][0]).toBe(3.75);
  });

  it('fits a line like q-sia-157 and q-sia-256', () => {
    expect(leastSquares([1, 2, 3, 4], [3, 4, 7, 8])).toMatchObject({ a: 1.8, b: 1 });
    expect(leastSquares([1, 2, 3, 4], [5, 8, 11, 14])).toMatchObject({ a: 3, b: 2 });
  });

  it('votes among the nearest neighbours', () => {
    expect(dist2([1, 2], [4, 6])).toBe(25);
    const pts = [{ at: [0, 0] as [number, number], cls: 'a' }, { at: [1, 0] as [number, number], cls: 'b' }, { at: [0, 1] as [number, number], cls: 'b' }];
    expect(knn(pts, [0, 0], 1)).toBe('a');
    expect(knn(pts, [0, 0], 3)).toBe('b');
  });

  it('combines fuzzy sets like q-sia-147', () => {
    const a = [0.2, 0.7, 1];
    const b = [0.5, 0.4, 0.8];
    expect(fuzzyUnion(a, b)).toEqual([0.5, 0.7, 1]);
    expect(fuzzyIntersection(a, b)).toEqual([0.2, 0.4, 0.8]);
    expect(fuzzyComplement([0.7])).toEqual([0.3]);
  });
});

describe('the missions', () => {
  it('has five missions, each with five sia exam questions', () => {
    expect(STORIES.find((s) => s.id === 'sia')?.count).toBe(SIA_MISSIONS.length);
    expect(SIA_MISSIONS.map((m) => m.id)).toEqual([1, 2, 3, 4, 5]);
    for (const m of SIA_MISSIONS) expect(new Set(m.questions.filter((q) => /^q-sia-\d{3}$/.test(q))).size).toBe(5);
    expect(storyOf('sub-lib-sia')?.id).toBe('sia');
  });

  it('every step answer matches what is shown once found', () => {
    for (const s of SIA_MISSIONS.flatMap((m) => m.steps)) expect(s.answer.length).toBe(s.fields.length);
  });

  it('the numbers of the story', () => {
    expect(LEARNED).toEqual({ w: [0.4, 1.3, 0.3], b: -0.5 });
    expect(POOLED).toEqual([[7, 8], [6, 9]]);
    expect(FIT).toMatchObject({ sx: 10, sy: 40, sxy: 114, sxx: 30, a: 2.8, b: 3 });
    expect(PREDICTED).toBe(19.8);
    // the single nearest parcel is a car, but two of the three nearest are bikes
    expect(NEIGHBOURS.map((n) => n.cls)).toEqual(['Mashina', 'Velo', 'Velo']);
    expect(PARCEL_CLASS).toBe('Velo');
    expect(ROUTE_SETS).toEqual({ union: [0.9, 0.7, 0.8], both: [0.4, 0.6, 0.3], notFast: [0.1, 0.4, 0.7] });
  });
});
