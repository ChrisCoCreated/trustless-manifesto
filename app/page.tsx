"use client";
import { useEffect, useState } from "react";

type Pledge = {
  id: number;
  name: string;
  amount: number;
  fulfilled: boolean;
};

export default function Home() {
  const [pledges, setPledges] = useState<Pledge[]>([]);
  const [name, setName] = useState("");
  const [amount, setAmount] = useState<number>(1);

  const fetchPledges = async () => {
    const res = await fetch("/api/pledges");
    setPledges(await res.json());
  };

  useEffect(() => {
    fetchPledges();
  }, []);

  const addPledge = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || amount < 1) return;
    await fetch("/api/pledges", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, amount }),
    });
    setName("");
    setAmount(1);
    fetchPledges();
  };

  const toggleFulfilled = async (id: number, fulfilled: boolean) => {
    await fetch(`/api/pledges/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fulfilled }),
    });
    fetchPledges();
  };

  const deletePledge = async (id: number) => {
    await fetch(`/api/pledges/${id}`, { method: "DELETE" });
    fetchPledges();
  };

  return (
    <div className="container">
      <h1>Pledge Tracker</h1>
      <form onSubmit={addPledge}>
        <input
          type="text"
          value={name}
          onChange={e => setName(e.target.value)}
          placeholder="Name"
          required
        />
        <input
          type="number"
          value={amount}
          onChange={e => setAmount(Number(e.target.value))}
          min={1}
          required
        />
        <button type="submit">Add Pledge</button>
      </form>
      <ul>
        {pledges.map(p => (
          <li key={p.id}>
            <span className={p.fulfilled ? "fulfilled" : ""}>
              {p.name} — ${p.amount}
            </span>
            <span className="actions">
              <button onClick={() => toggleFulfilled(p.id, !p.fulfilled)}>
                {p.fulfilled ? "Unfulfill" : "Fulfill"}
              </button>
              <button onClick={() => deletePledge(p.id)}>Delete</button>
            </span>
          </li>
        ))}
      </ul>
      <style jsx>{`
        .container {
          max-width: 400px;
          margin: 40px auto;
          background: #fff;
          padding: 20px;
          border-radius: 8px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        }
        h1 {
          text-align: center;
          color: #333;
        }
        form {
          display: flex;
          gap: 8px;
          margin-bottom: 20px;
        }
        input[type="text"], input[type="number"] {
          flex: 1;
          padding: 8px;
          border: 1px solid #ccc;
          border-radius: 4px;
        }
        button {
          padding: 8px 16px;
          background: #007bff;
          color: #fff;
          border: none;
          border-radius: 4px;
          cursor: pointer;
          transition: background 0.2s;
        }
        button:hover {
          background: #0056b3;
        }
        ul {
          list-style: none;
          padding: 0;
          margin: 0;
        }
        li {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 8px 0;
          border-bottom: 1px solid #eee;
        }
        .fulfilled {
          text-decoration: line-through;
          color: #888;
        }
        .actions button {
          margin-left: 8px;
          font-size: 0.9em;
        }
      `}</style>
    </div>
  );
}

