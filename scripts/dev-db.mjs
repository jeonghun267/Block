// 로컬 개발용 D1(.wrangler 안의 SQLite)에 drizzle/*.sql 을 순서대로 적용한다.
// 배포 환경의 D1은 호스팅이 dist/.openai/drizzle 을 보고 직접 적용하므로 이 스크립트를 쓰지 않는다.
// 사용: 개발 서버를 한 번 띄웠다 끈 뒤 `npm run db:local`
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const d1Directory = join(root, ".wrangler", "state", "v3", "d1", "miniflare-D1DatabaseObject");

if (!existsSync(d1Directory)) {
  console.error("로컬 D1 파일이 아직 없습니다. `npm run dev`로 서버를 한 번 띄운 뒤 다시 실행하세요.");
  process.exit(1);
}

const databaseFiles = readdirSync(d1Directory).filter((name) => name.endsWith(".sqlite") && name !== "metadata.sqlite");
if (databaseFiles.length === 0) {
  console.error("로컬 D1 파일이 아직 없습니다. `npm run dev`로 서버를 한 번 띄운 뒤 다시 실행하세요.");
  process.exit(1);
}

const migrationDirectory = join(root, "drizzle");
const migrations = readdirSync(migrationDirectory).filter((name) => name.endsWith(".sql")).sort();

for (const file of databaseFiles) {
  const database = new DatabaseSync(join(d1Directory, file));
  database.exec("CREATE TABLE IF NOT EXISTS _local_migrations (name TEXT PRIMARY KEY, applied_at TEXT NOT NULL)");
  const applied = new Set(database.prepare("SELECT name FROM _local_migrations").all().map((row) => row.name));
  for (const name of migrations) {
    if (applied.has(name)) continue;
    const statements = readFileSync(join(migrationDirectory, name), "utf8")
      .split("--> statement-breakpoint")
      .map((statement) => statement.trim())
      .filter(Boolean);
    database.exec("BEGIN");
    try {
      for (const statement of statements) database.exec(statement);
      database.prepare("INSERT INTO _local_migrations (name, applied_at) VALUES (?, ?)").run(name, new Date().toISOString());
      database.exec("COMMIT");
      console.log(`적용: ${name}`);
    } catch (error) {
      database.exec("ROLLBACK");
      console.error(`실패: ${name} — ${error instanceof Error ? error.message : error}`);
      process.exit(1);
    }
  }
  database.close();
}
console.log("로컬 D1이 최신 상태입니다.");
