export default function Home() {
  return (
    <div style={{ padding: '2rem', fontFamily: 'system-ui' }}>
      <h1>API Server</h1>
      <p>This is an API-only application.</p>
      <h2>Available Endpoints:</h2>
      <ul>
        <li><code>GET /api/loadProgram</code></li>
      </ul>
    </div>
  )
}