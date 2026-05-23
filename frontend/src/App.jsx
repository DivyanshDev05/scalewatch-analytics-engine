import { useState, useEffect } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import heroImg from './assets/hero.png'
import './App.css'

function App() {
  const [backendData, setBackendData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // We use localhost:8080 because our browser is making the request from outside the Docker network
    fetch('http://localhost:8080/api/status')
    .then((res) => res.json())
    .then((data) => {
        setBackendData(data)
        setLoading(false)
      })
    .catch((err) => {
        console.error("Error fetching data: ",err)
        setLoading(false)
      })
  }, [])

  return (
    <div style={{ padding: '40px', fontFamily: 'sans-serif', maxWidth: '600px', margin: '0 auto' }}>
      <h1>Scalewatch Architecture Verification</h1>

      <div style={{ padding: '20px', border: '1px solid #ccc', borderRadius: '8px', background: '#f9f9f9' }}>
        <h3>Backend Connection Status:</h3>
        {loading ? (
          <p>Connecting to backend engine...</p>
        ) : backendData ? (
          <div>
            <p>✅ <strong>Status:</strong> {backendData.status}</p>
            <p>🗄️ <strong>Database:</strong> {backendData.database}</p>
            <p>💬 <strong>Payload:</strong> "{backendData.message}"</p>
          </div>
        ) : (
          <p style={{ color: 'red' }}>❌ Could not establish connection to the API server.</p>
        )}
      </div>
    </div>
  )

}

export default App
