"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.encodeCursor = encodeCursor;
exports.decodeCursor = decodeCursor;
exports.toPage = toPage;
const problem_1 = require("./problem");
function encodeCursor(key) {
    return Buffer.from(JSON.stringify(key), 'utf8').toString('base64url');
}
function decodeCursor(cursor) {
    try {
        const value = JSON.parse(Buffer.from(cursor, 'base64url').toString('utf8'));
        if (!value || typeof value !== 'object' || Array.isArray(value))
            throw new Error('not an object');
        for (const v of Object.values(value)) {
            if (typeof v !== 'string' && typeof v !== 'number')
                throw new Error('not a key');
        }
        return value;
    }
    catch {
        throw new problem_1.ProblemException('validation_failed', 'The cursor is not valid', {
            errors: [{ field: 'cursor', message: 'Use the next_cursor value of the previous page' }],
        });
    }
}
/**
 * Turns `limit + 1` rows read from the database into a page: the extra row only tells
 * whether another page exists.
 */
function toPage(rows, limit, keyOf) {
    const data = rows.slice(0, limit);
    const last = data[data.length - 1];
    return {
        data,
        next_cursor: rows.length > limit && last !== undefined ? encodeCursor(keyOf(last)) : null,
    };
}
//# sourceMappingURL=pagination.js.map