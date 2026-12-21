import { useState, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import type { RoomState } from './board-state'
import { DoctorRow } from './components/doctor-row'
import { PatientRow } from './components/patient-row'
import { SnapshotFileInput } from './components/snapshot-file-input'
import { buildBoardState } from './event-processor'
import { snapshotFeed } from './snapshot-feed'
import './styles.css'

type BoardTableProps = {
  title: string
  columns: string[]
  count: number
  children: ReactNode
}

function BoardTable({ title, columns, count, children }: BoardTableProps) {
  return (
    <div className="panel">
      <div className="panel-title">{title} ({count})</div>
      <div className="scroll" role="region" aria-label={title} tabIndex={0}>
        <table aria-label={title}>
          <thead>
            <tr>{columns.map(column => <th key={column} scope="col">{column}</th>)}</tr>
          </thead>
          <tbody>{children}</tbody>
        </table>
      </div>
    </div>
  )
}

function RoomTable({ title, rooms }: { title: string; rooms: RoomState[] }) {
  return (
    <BoardTable title={title} columns={['Room', 'Type', 'Status', 'Occupant ID']} count={rooms.length}>
      {rooms.map(room => (
        <tr key={room.room_id}>
          <td>{room.room_id}</td>
          <td>{room.type}</td>
          <td>{room.status}</td>
          <td>{room.occupied_by ?? '—'}</td>
        </tr>
      ))}
    </BoardTable>
  )
}

function arrivalOrder(time: string | null): number {
  const timestamp = Date.parse(time ?? '')
  return Number.isFinite(timestamp) ? timestamp : Number.MAX_SAFE_INTEGER
}

function App() {
  const [board, setBoard] = useState(() => buildBoardState([]))
  const patients = Array.from(board.patients).sort(([, a], [, b]) => (
    arrivalOrder(a.arrival_time) - arrivalOrder(b.arrival_time)
  ))
  const doctors = Array.from(board.doctors.values()).sort((a, b) => {
    if (a.status === null || b.status === null) {
      return Number(a.status === null) - Number(b.status === null)
    }
    return a.status.localeCompare(b.status)
  })
  const availableRooms: RoomState[] = []
  const otherRooms: RoomState[] = []
  for (const room of board.rooms.values()) {
    const list = room.status.trim().toLowerCase() === 'available' ? availableRooms : otherRooms
    list.push(room)
  }
  otherRooms.sort((a, b) => a.status.localeCompare(b.status))

  return (
    <>
      <div className="banner">
        {board.facility && <div className="facility">{board.facility}</div>}
        {board.system_status && <div>{board.system_status}</div>}
        <SnapshotFileInput onLoad={loaded => setBoard(buildBoardState(snapshotFeed(loaded)))} />
      </div>
      <BoardTable
        title="Patients"
        columns={['Patient', 'Age', 'Bed', 'Triage', 'Chief complaint', 'Arrival (UTC)', 'Status']}
        count={patients.length}
      >
        {patients.map(([key, patient]) => (
          <PatientRow key={key} patient={patient} />
        ))}
      </BoardTable>
      <BoardTable
        title="Doctors"
        columns={['Doctor', 'Role', 'Specialty', 'Shift', 'Status']}
        count={doctors.length}
      >
        {doctors.map(doctor => (
          <DoctorRow key={doctor.doctor_id} doctor={doctor} />
        ))}
      </BoardTable>
      <div className="rooms">
        <RoomTable title="Available rooms" rooms={availableRooms} />
        <RoomTable title="Other rooms" rooms={otherRooms} />
      </div>
    </>
  )
}

createRoot(document.getElementById('root')!).render(<App />)
