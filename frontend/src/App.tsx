import { useEffect, useRef, useState } from 'react'

const eras = [
  { id: '1980s', available: false },
  { id: '1990s', available: true },
  { id: '2000s', available: false },
]

export default function App() {
  const [room, setRoom] = useState<string | null>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const entrance = useRef<HTMLButtonElement>(null)
  const hasEntered = useRef(false)

  useEffect(() => {
    if (room) {
      hasEntered.current = true
      heading.current?.focus()
    } else if (hasEntered.current) {
      entrance.current?.focus()
    }
  }, [room])

  return (
    <main>
      <header>The Time Machine</header>
      <section aria-labelledby="scene-heading">
        <h1 id="scene-heading" ref={heading} tabIndex={-1}>
          {room ?? 'The hallway'}
        </h1>
        {room ? (
          <>
            <p>The 1990s room is ready for its Blender scene.</p>
            <button onClick={() => setRoom(null)}>Return to hallway</button>
          </>
        ) : (
          <nav aria-label="Decade rooms" className="doors">
            {eras.map(({ id, available }) => (
              <button
                className="door"
                key={id}
                ref={available ? entrance : undefined}
                disabled={!available}
                onClick={() => setRoom(id)}
              >
                <span>{id}</span>
                <small>{available ? 'Enter room' : 'Closed'}</small>
              </button>
            ))}
          </nav>
        )}
      </section>
    </main>
  )
}
