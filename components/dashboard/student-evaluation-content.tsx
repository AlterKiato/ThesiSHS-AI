import type { StudentEvaluationResult } from "@/lib/student-evaluation";
import resultStyles from "./student-evaluation.module.css";

export default function StudentEvaluationContent({ result }: { result: StudentEvaluationResult | null }) {
    const evaluation = result?.success ? result.data : null;
    return <>{!result ? <p role="status">Loading evaluation…</p> : !result.success ? <p role="alert">{result.message}</p> : !evaluation ?
                <p>No criteria-based evaluation for this review.</p> : <>
                    <h3>{evaluation.templateName}</h3>
                    <p>Template revision {evaluation.templateRevision} · Finalized <time dateTime={evaluation.finalizedAt}>{new Date(evaluation.finalizedAt).toLocaleString("en-PH", { timeZone: "Asia/Manila" })}</time></p>
                    <p><strong>{evaluation.earned} / {evaluation.possible} points</strong></p>
                    <p className="form-help">These points describe feedback for this version. They are not an automatic academic grade or decision.</p>
                    <details><summary>Rating scale · {evaluation.scale.levels.length} points</summary>
                        <ul>{evaluation.scale.levels.map(level => <li key={level.points}><strong>{level.points}: {level.label}</strong>{level.description && <p>{level.description}</p>}</li>)}</ul>
                    </details>
                    <ol className={resultStyles.criteria}>{evaluation.criteria.map((criterion, index) => {
                        const level = evaluation.scale.levels.find(item => item.points === criterion.rating);
                        return <li key={index}><h4>{criterion.name}</h4>{criterion.description && <p>{criterion.description}</p>}
                            <p><strong>{criterion.na ? "N/A" : `${criterion.rating}: ${level?.label}`}</strong></p>
                            {!criterion.na && level?.description && <p>{level.description}</p>}
                            {criterion.na && <p><strong>N/A reason:</strong> {criterion.reason}</p>}
                            {criterion.comment && <p><strong>Comment:</strong> {criterion.comment}</p>}
                        </li>;
                    })}</ol>
                </>}</>;
}
