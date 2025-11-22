import './App.css'
import { Button } from './components/ui/button'

const rooms = [
  { name: 'General', listeners: 18 },
  { name: 'Chill Beats', listeners: 12 },
  { name: 'New Releases', listeners: 9 },
  { name: 'Retro Lounge', listeners: 5 },
  { name: 'Deep Focus', listeners: 4 },
]

const playlist = [
  { title: 'City Lights', artist: 'A. Nova' },
  { title: 'Midnight Drift', artist: 'K. Shore' },
  { title: 'Lofi Bloom', artist: 'Studio Haze' },
  { title: 'Analog Dream', artist: 'Pulse Circuit' },
]

function App() {
  return (
    <div className="app-shell">
      <header className="layout-section layout-header">
        <div>
          <p className="eyebrow">Socket-driven music chat</p>
          <h1>Studio Room</h1>
        </div>
        <div className="header-actions">
          <Button variant="ghost" size="sm">
            Sync
          </Button>
          <Button size="sm">Start session</Button>
        </div>
      </header>

      <main className="layout-middle">
        <section className="panel panel-left">
          <div className="panel-scroll">
            <h2>Live rooms</h2>
            <ul className="list">
              {rooms.map((room) => (
                <li key={room.name}>
                  <div>
                    <strong>{room.name}</strong>
                    <p>{room.listeners} listeners</p>
                  </div>
                  <Button variant="outline" size="sm" className="panel-button">
                    Join
                  </Button>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="panel panel-right">
          <div className="panel-scroll">
            <h2>Now playing</h2>
            <div className="current-track">
              <p className="track-title">Analog Dream</p>
              <p className="track-meta">Pulse Circuit · 3:42</p>
            </div>
            <div className="playlist-card">
              {playlist.map((track) => (
                <article key={track.title}>
                  <p className="track-title">{track.title}</p>
                  <p className="track-meta">{track.artist}</p>
                </article>
              ))}
            </div>
            <div className="right-pane-actions">
              <Button variant="secondary" size="sm">
                Save playlist
              </Button>
              <Button variant="ghost" size="sm">
                Invite listeners
              </Button>
            </div>
          </div>
        </section>
      </main>

      <footer className="layout-section layout-footer">
        <p>Footer navigation · quick links · status indicators</p>
        <Button variant="outline" size="sm">
          Settings
        </Button>
      </footer>
    </div>
  )
}

export default App
