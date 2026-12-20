import type { DoctorState } from '../board-state'

export function DoctorRow({ doctor }: { doctor: DoctorState }) {
  return (
    <tr data-doctor-status={doctor.status ?? undefined}>
      <td>{doctor.name}</td>
      <td>{doctor.role}</td>
      <td>{doctor.specialty}</td>
      <td>{doctor.shift ?? '—'}</td>
      <td>{doctor.status ?? '—'}</td>
    </tr>
  )
}
