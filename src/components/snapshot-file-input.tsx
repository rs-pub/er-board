import { useState, type ChangeEvent } from 'react'
import { loadSnapshot, type Snapshot } from '../file-loader'

export function SnapshotFileInput({ onLoad }: { onLoad: (snapshot: Snapshot) => void }) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function selectFile(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget
    const file = input.files?.[0]
    if (!file) return

    input.value = ''
    setLoading(true)
    setError('')
    try {
      onLoad(loadSnapshot(await file.text()))
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not load the selected file.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <label>
        Load snapshot <input type="file" accept=".json,application/json" disabled={loading} onChange={selectFile} />
      </label>
      {error && <div role="alert">{error}</div>}
    </div>
  )
}
