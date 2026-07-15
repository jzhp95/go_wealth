import { useEffect, useState } from "react";
import {
  addTransaction,
  deleteTransaction,
  listTransactions,
  Transaction,
} from "./db";
import "./App.css";

function App() {
  const [items, setItems] = useState<Transaction[]>([]);
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [kind, setKind] = useState<"income" | "expense">("expense");

  async function refresh() {
    setItems(await listTransactions());
  }

  useEffect(() => {
    refresh();
  }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const value = parseFloat(amount);
    if (!title.trim() || Number.isNaN(value)) return;
    await addTransaction(title.trim(), value, kind);
    setTitle("");
    setAmount("");
    await refresh();
  }

  async function onDelete(id: number) {
    await deleteTransaction(id);
    await refresh();
  }

  const balance = items.reduce(
    (sum, t) => sum + (t.kind === "income" ? t.amount : -t.amount),
    0
  );

  return (
    <main className="container">
      <h1>go_wealth 记账</h1>
      <p>结余:{balance.toFixed(2)}</p>

      <form className="row" onSubmit={onSubmit}>
        <input
          placeholder="项目名称"
          value={title}
          onChange={(e) => setTitle(e.currentTarget.value)}
        />
        <input
          placeholder="金额"
          type="number"
          step="0.01"
          value={amount}
          onChange={(e) => setAmount(e.currentTarget.value)}
        />
        <select
          value={kind}
          onChange={(e) =>
            setKind(e.currentTarget.value as "income" | "expense")
          }
        >
          <option value="expense">支出</option>
          <option value="income">收入</option>
        </select>
        <button type="submit">添加</button>
      </form>

      <ul style={{ listStyle: "none", padding: 0, textAlign: "left" }}>
        {items.map((t) => (
          <li key={t.id} style={{ margin: "8px 0" }}>
            <span style={{ color: t.kind === "income" ? "green" : "crimson" }}>
              {t.kind === "income" ? "+" : "-"}
              {t.amount.toFixed(2)}
            </span>{" "}
            {t.title}{" "}
            <small style={{ opacity: 0.6 }}>{t.created_at}</small>{" "}
            <button onClick={() => onDelete(t.id)}>删除</button>
          </li>
        ))}
      </ul>
    </main>
  );
}

export default App;
