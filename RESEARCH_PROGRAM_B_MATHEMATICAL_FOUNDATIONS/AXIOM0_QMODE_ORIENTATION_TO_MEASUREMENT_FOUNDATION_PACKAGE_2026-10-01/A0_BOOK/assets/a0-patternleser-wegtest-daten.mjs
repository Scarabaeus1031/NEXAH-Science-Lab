export const caseId = "wegprobe-fenster-01";

export const routes = ["Weg A", "Weg B", "Beobachteter Lauf"];
export const stations = [
  { title: "Start", readings: ["¼ · links", "¼ · links", "¼ · links"] },
  { title: "Schritt 1", readings: ["½", "½", "½"] },
  { title: "Schritt 2", readings: ["¾", "¼", "¼"] },
  { title: "Schritt 3", readings: ["½", "½", "½"] },
  { title: "Ende", readings: ["¼ · links", "¼ · links", "¼ · links"] }
];

export const questions = [
  {
    key: "step",
    title: "Bei welchem Zwischenschritt unterscheiden sich die Öffnungen von A und B?",
    options: [["1", "Schritt 1"], ["2", "Schritt 2"], ["3", "Schritt 3"], ["none", "Bei keinem"]]
  },
  {
    key: "route",
    title: "Welche Öffnungsfolge passt zum beobachteten Lauf?",
    options: [["a", "Weg A"], ["b", "Weg B"], ["both", "Beide passen"]]
  },
  {
    key: "record",
    title: "Lässt sich auch die Punktlage in allen Zwischenschritten aus dem Protokoll rekonstruieren?",
    options: [["yes", "Ja"], ["no", "Nein"]]
  }
];

// Fixed before the first comparison run.
export const answerKey = Object.freeze({ step: "2", route: "b", record: "no" });
export const explanations = Object.freeze({
  step: "Schritt 2. A hat ¾ offen, B hat ¼ offen.",
  route: "Weg B. Der beobachtete Lauf hat in Schritt 2 ebenfalls ¼ offen.",
  record: "Nein. Für die drei Zwischenschritte ist nur die Öffnung aufgezeichnet. Die Punktlage bleibt offen."
});

export function scoreAnswers(answers) {
  return questions.map(({ key }) => ({
    key,
    correct: answers[key] === answerKey[key],
    expected: answerKey[key]
  }));
}
