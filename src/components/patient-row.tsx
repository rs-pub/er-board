import type { PatientState } from '../board-state'

export function PatientRow({ patient }: { patient: PatientState }) {
  const arrival = patient.arrival_time?.replace('T', ' ').replace(/Z$/, '')

  return (
    <tr data-triage={patient.triage_level ?? undefined}>
      <td>{patient.name}</td>
      <td>{patient.age}</td>
      <td>{patient.bed ?? '—'}</td>
      <td>{patient.triage_level ?? '—'}</td>
      <td>{patient.chief_complaint}</td>
      <td>{arrival ?? '—'}</td>
      <td>{patient.status ?? '—'}</td>
    </tr>
  )
}
