const sql = (strings) => strings.join('');

export const query = sql`SELECT id FROM users WHERE name = NULL`;
