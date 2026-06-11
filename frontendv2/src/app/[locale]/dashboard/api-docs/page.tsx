"use client";

import { useState, useEffect } from "react";

export default function DashboardApiDocsPage() {
  const [src, setSrc] = useState("");

  useEffect(() => {
    const { protocol, hostname } = window.location;
    setSrc(`${protocol}//${hostname}/api-docs`);
  }, []);

  if (!src) return null;

  return (
    <div className="-mx-3 sm:-mx-4 -mt-6 lg:-ms-[calc(var(--sidebar-width,120px)+1rem)]">
      <iframe
        src={src}
        title="API Documentation"
        className="w-full border-0"
        style={{ height: "calc(100vh - 4rem)" }}
        allow="clipboard-write"
      />
    </div>
  );
}
