export type DirectorySort<Field extends string = string> = { field: Field; direction: "asc" | "desc" };
type SortValue = string | number | readonly (string | number)[] | null;
const collator = new Intl.Collator("en-PH", { numeric: true, sensitivity: "base" });

/** Missing values remain last in either direction; IDs break equal-value ties. */
export function sortDirectory<Row extends { id: number }, Field extends string>(rows: Row[], sort: DirectorySort<Field> | null, value: (row: Row, field: Field) => SortValue): Row[] {
    if (!sort) return rows;
    return [...rows].sort((a, b) => {
        const left = value(a, sort.field), right = value(b, sort.field);
        const missingLeft = left === null || left === "", missingRight = right === null || right === "";
        if (missingLeft !== missingRight) return missingLeft ? 1 : -1;
        if (missingLeft && missingRight) return a.id - b.id;
        const aa = Array.isArray(left) ? left : [left], bb = Array.isArray(right) ? right : [right];
        let comparison = 0;
        for (let i = 0; i < Math.max(aa.length, bb.length); i++) {
            const x = aa[i] ?? "", y = bb[i] ?? "";
            comparison = typeof x === "number" && typeof y === "number" ? x - y : collator.compare(String(x), String(y));
            if (comparison) break;
        }
        return comparison * (sort.direction === "asc" ? 1 : -1) || a.id - b.id;
    });
}
