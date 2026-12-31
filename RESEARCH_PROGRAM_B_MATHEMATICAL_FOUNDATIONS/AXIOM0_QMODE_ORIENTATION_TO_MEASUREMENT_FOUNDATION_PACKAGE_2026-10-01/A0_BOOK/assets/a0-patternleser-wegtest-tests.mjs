import assert from "node:assert/strict";
import { test } from "node:test";
import { answerKey, caseId, questions, scoreAnswers, stations } from "./a0-patternleser-wegtest-daten.mjs";

test("the locked fixture has one distinguishing observation and one matching route", () => {
  assert.equal(caseId, "wegprobe-fenster-01");
  const distinct = stations.flatMap(({ readings: [a, b] }, index) => a === b ? [] : [String(index)]);
  assert.deepEqual(distinct, [answerKey.step]);
  const matches = ["a", "b"].filter((_, path) =>
    stations.every(({ readings }) => readings[path] === readings[2]));
  assert.deepEqual(matches, [answerKey.route]);
});

test("two different complete point sequences fit the same observed record", () => {
  const fullPaths = [["links", "links", "links"], ["rechts", "links", "links"]];
  const read = intermediate => stations.map(({ readings }, index) => {
    const fullState = index === 0 || index === stations.length - 1
      ? readings[2]
      : `${readings[2]} · ${intermediate[index - 1]}`;
    return index === 0 || index === stations.length - 1 ? fullState : fullState.split(" · ")[0];
  });
  assert.notDeepEqual(fullPaths[0], fullPaths[1]);
  assert.deepEqual(read(fullPaths[0]), read(fullPaths[1]));
  assert.equal(answerKey.record, "no");
});

test("scoring is exact for each answer and rejects missing answers", () => {
  for (const { key, options } of questions) {
    for (const [option] of options) {
      const result = scoreAnswers({ ...answerKey, [key]: option }).find(item => item.key === key);
      assert.equal(result.correct, option === answerKey[key]);
    }
  }
  assert.ok(scoreAnswers({}).every(item => !item.correct));
});
