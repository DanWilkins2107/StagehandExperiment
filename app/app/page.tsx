"use client";
import { useState } from "react";

export default function Home() {
  const [count, setCount] = useState(0);
  return (
    <main style={{ padding: "2rem", fontFamily: "sans-serif" }}>
      <h1>Counter: <span data-testid="count">{count}</span></h1>
      <button onClick={() => setCount((c) => c + 1)}>Increment</button>
    </main>
  );
}
