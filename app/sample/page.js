"use client";
// SAMPLE PAGE — copy this folder into app/<your-route>/ to create a new page.
// This demonstrates a client component that fetches from a template API route
// (see app/api/sample/route.js) and renders a reusable component
// (see components/Sample/samplecomponent.js).

import { useEffect, useState } from "react";
import SampleComponent from "@/components/Sample/samplecomponent";

export default function SamplePage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/sample")
      .then((res) => res.json())
      .then((data) => setItems(data))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <h1>Sample Page</h1>
      <p>This page fetches data from /api/sample on load.</p>
      {loading ? (
        <p>Loading...</p>
      ) : (
        items.map((item) => <SampleComponent key={item.id} name={item.name} />)
      )}
    </div>
  );
}
