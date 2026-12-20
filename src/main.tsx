import { createRoot } from 'react-dom/client'
import snapshot from '../er_status_board_data_clean.json'
import './styles.css'

type BoardTableProps = {
  title: string
  columns: string[]
  rows: { id: string; cells: (string | number)[] }[]
}

function BoardTable({ title, columns, rows }: BoardTableProps) {
  return (
    <div className="panel">
      <div className="panel-title">{title} ({rows.length})</div>
      <div className="scroll" role="region" aria-label={title} tabIndex={0}>
        <table aria-label={title}>
          <thead>
            <tr>{columns.map(column => <th key={column} scope="col">{column}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map(({ id, cells }) => (
              <tr key={id}>
                {cells.map((cell, index) => <td key={columns[index]}>{cell}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function App() {
  return (
    <>
      <div className="banner">
        <div className="facility">{snapshot.facility}</div>
        <div>{snapshot.system_status}</div>
      </div>
      <BoardTable
        title="Patients"
        columns={['Patient', 'Age', 'Bed', 'Triage', 'Chief complaint', 'Arrival (UTC)', 'Status']}
        rows={snapshot.patients.map(patient => ({
          id: patient.patient_id,
          cells: [
            patient.name,
            patient.age,
            patient.bed ?? '—',
            patient.triage_level,
            patient.chief_complaint,
            patient.arrival_time?.replace('T', ' ').replace(/Z$/, '') ?? '—',
            patient.status,
          ],
        }))}
      />
      <BoardTable
        title="Doctors"
        columns={['Doctor', 'Role', 'Specialty', 'Shift', 'Status']}
        rows={snapshot.doctors.map(doctor => ({
          id: doctor.doctor_id,
          cells: [doctor.name, doctor.role, doctor.specialty, doctor.shift, doctor.status],
        }))}
      />
    </>
  )
}

createRoot(document.getElementById('root')!).render(<App />)
