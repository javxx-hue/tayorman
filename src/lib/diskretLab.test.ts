import { describe, expect, it } from 'vitest';
import { arrangements, combinations, degree, dijkstra, freeEdge, oddVertices, truthRows, wordPermutations } from './diskretLab';
import { DISKRET_MISSIONS, GATE_COLUMNS, GATE_ROWS, ROAD_DIST, ROAD_PATH, ROADS, STREETS, SURVEY, SURVEY_REGIONS, SURVEY_UNION } from './diskretMissions';
import { STORIES, storyOf } from './missionStories';

describe('the maths', () => {
  it('counts', () => {
    expect(arrangements(10, 4)).toBe(5040);
    expect(combinations(8, 3)).toBe(56);
    expect(combinations(36, 5)).toBe(376992);
    expect(wordPermutations('KURYER')).toBe(360);
    expect(wordPermutations('4244522')).toBe(140); // 7!/(3!·3!)
  });

  it('builds truth tables from 000 to 111', () => {
    expect(truthRows(3)[0]).toEqual([0, 0, 0]);
    expect(truthRows(3)[1]).toEqual([0, 0, 1]);
    expect(truthRows(3)[6]).toEqual([1, 1, 0]);
  });

  it('finds degrees and shortest paths', () => {
    expect(degree([['a', 'b'], ['b', 'c']], 'b')).toBe(2);
    expect(dijkstra(['a', 'b', 'c'], [['a', 'b', 5], ['a', 'c', 1], ['c', 'b', 1]], 'a')).toEqual({ a: 0, b: 2, c: 1 });
  });
});

describe('the missions', () => {
  it('has five missions, each with five exam questions in each diskret subject', () => {
    expect(STORIES.find((s) => s.id === 'diskret')?.count).toBe(DISKRET_MISSIONS.length);
    expect(DISKRET_MISSIONS.map((m) => m.id)).toEqual([1, 2, 3, 4, 5]);
    for (const m of DISKRET_MISSIONS) {
      expect(new Set(m.questions.filter((q) => /^q-diskret-\d{3}$/.test(q))).size).toBe(5);
      expect(new Set(m.questions.filter((q) => /^q-dtk-\d{3}$/.test(q))).size).toBe(5);
      expect(m.questions.length).toBe(10);
    }
    expect(storyOf('sub-lib-diskret-tk')?.id).toBe('diskret');
    expect(storyOf('sub-lib-fizika')).toBeUndefined();
  });

  it('survey regions add up to the union', () => {
    expect(SURVEY_UNION).toBe(108);
    expect(Object.values(SURVEY_REGIONS).reduce((a, b) => a + b, 0)).toBe(SURVEY_UNION);
    expect(SURVEY.total - SURVEY_UNION).toBe(12);
  });

  it('the gate opens in three cases and never with the alarm on', () => {
    const f = GATE_ROWS.map(([x, y, z]) => GATE_COLUMNS[2].value(x, y, z));
    expect(f).toEqual([0, 0, 1, 0, 1, 0, 1, 0]);
  });

  it('the streets have an Euler trail between the two odd crossroads', () => {
    expect(oddVertices(STREETS.vertices, STREETS.edges)).toEqual(['A', 'B']);
    const route = ['A', 'B', 'C', 'D', 'E', 'F', 'A', 'D', 'F', 'B'];
    const used: number[] = [];
    for (let i = 1; i < route.length; i++) {
      const e = freeEdge(STREETS.edges, used, route[i - 1], route[i]);
      expect(e).toBeGreaterThanOrEqual(0);
      used.push(e);
    }
    expect(used.length).toBe(STREETS.edges.length);
  });

  it('the urgent order goes the long-looking way', () => {
    expect(ROAD_DIST).toMatchObject({ A: 3, B: 2, C: 8, D: 10, Shifoxona: 13 });
    expect(ROAD_PATH).toEqual([ROADS.start, 'B', 'A', 'C', 'D', ROADS.goal]);
  });
});
