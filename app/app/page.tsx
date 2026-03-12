"use client";
import { useState } from "react";

export default function Home() {
  const [count, setCount] = useState(0);
  return (
    <main style={{ padding: "2rem", fontFamily: "sans-serif" }}>
      <h1>Counter: <span data-testid="count">{count}</span></h1>
      <button>DummyButton gotchu</button>
      <button onClick={() => setCount((c) => c + 1)}>Random name</button>
      <button onClick={() => setCount((c) => c + 2)}>Up the count by 2</button>
    </main>
  );
}
