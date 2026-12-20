import type { ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import snapshot from '../er_status_board_data_clean.json'
import type { BoardState } from './board-state'
import { DoctorRow } from './components/doctor-row'
import { PatientRow } from './components/patient-row'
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

function arrivalOrder(time: string | null): number {
  const timestamp = Date.parse(time ?? '')
  return Number.isFinite(timestamp) ? timestamp : Number.MAX_SAFE_INTEGER
}

function App({ board }: { board: BoardState }) {
  const patients = Array.from(board.patients).sort(([, a], [, b]) => (
    arrivalOrder(a.arrival_time) - arrivalOrder(b.arrival_time)
  ))
  const doctors = Array.from(board.doctors.values()).sort((a, b) => {
    if (a.status === null || b.status === null) {
      return Number(a.status === null) - Number(b.status === null)
    }
    return a.status.localeCompare(b.status)
  })

  return (
    <>
      <div className="banner">
        <div className="facility">{board.facility}</div>
        <div>{board.system_status}</div>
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
    </>
  )
}

const board = buildBoardState(snapshotFeed(snapshot))
createRoot(document.getElementById('root')!).render(<App board={board} />)
