import Database from "better-sqlite3";
import { fileURLToPath } from "node:url";

const caminho = fileURLToPath(new URL("./documentos.db", import.meta.url));
const db = new Database(caminho);

db.exec(`
    CREATE TABLE IF NOT EXISTS documentos (
        hash TEXT PRIMARY KEY,
        nome_arquivo TEXT NOT NULL,
        arquivo BLOB NOT NULL,
        data_upload DATETIME DEFAULT CURRENT_TIMESTAMP
    )
`);

export default db;