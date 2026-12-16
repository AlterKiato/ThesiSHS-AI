// A conservative supplementary filter, not a claim that arbitrary text is synthetic.
// Scope still requires operator-verified fixtures and the participant's explicit notice.
export const FLEXIBLE_SYNTHETIC_SUBMISSION_IDS: readonly number[] = [10];
export function permitsNonPersonalSyntheticText(question: string, excerpt: string) {
    return !/(?:[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}|https?:\/\/|www\.|\b(?:\+?63|0)9\d{9}\b|\b\d{3}[- ]\d{3}[- ]\d{4}\b)/i.test(question + "\n" + excerpt);
}
