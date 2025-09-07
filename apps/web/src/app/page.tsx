export default function Home() {
  const tabs = ["Library", "Document", "Management", "Settings"]
  return (
    <main className="p-6">
      <h1 className="text-2xl font-semibold">LLM Document Management App</h1>
      <div className="mt-4 flex gap-3">
        {tabs.map((t) => (
          <a
            key={t}
            href={`/${t.toLowerCase()}`}
            className="px-3 py-2 rounded bg-gray-100 hover:bg-gray-200"
          >
            {t}
          </a>
        ))}
      </div>
      <p className="mt-6 text-gray-600">
        Dev Lite mode is running. Switch to Full Stack to enable RAG and background ingestion.
      </p>
    </main>
  )
}
