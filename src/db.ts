import Database from "@tauri-apps/plugin-sql";

// 数据库连接名要与 Rust 侧 add_migrations 的名字一致
const DB_URL = "sqlite:go_wealth.db";

export interface Transaction {
  id: number;
  title: string;
  amount: number;
  kind: "income" | "expense";
  created_at: string;
}

let dbPromise: Promise<Database> | null = null;

// 单例:整个 app 复用同一个连接
function getDb(): Promise<Database> {
  if (!dbPromise) dbPromise = Database.load(DB_URL);
  return dbPromise;
}

export async function listTransactions(): Promise<Transaction[]> {
  const db = await getDb();
  return db.select<Transaction[]>(
    "SELECT * FROM transactions ORDER BY id DESC"
  );
}

export async function addTransaction(
  title: string,
  amount: number,
  kind: "income" | "expense"
): Promise<void> {
  const db = await getDb();
  // 参数化查询,避免 SQL 注入
  await db.execute(
    "INSERT INTO transactions (title, amount, kind) VALUES ($1, $2, $3)",
    [title, amount, kind]
  );
}

export async function deleteTransaction(id: number): Promise<void> {
  const db = await getDb();
  await db.execute("DELETE FROM transactions WHERE id = $1", [id]);
}
