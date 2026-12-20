import type { DoctorRegistered } from './doctor-registered'
import type { DoctorStatusSet } from './doctor-status-set'
import type { FacilityStatusSet } from './facility-status-set'
import type { PatientAdded } from './patient-added'
import type { PatientBedSet } from './patient-bed-set'
import type { PatientStatusSet } from './patient-status-set'
import type { PatientTriageSet } from './patient-triage-set'
import type { PatientVitalsSet } from './patient-vitals-set'
import type { RoomStateSet } from './room-state-set'

export type {
  DoctorRegistered,
  DoctorStatusSet,
  FacilityStatusSet,
  PatientAdded,
  PatientBedSet,
  PatientStatusSet,
  PatientTriageSet,
  PatientVitalsSet,
  RoomStateSet,
}

export type BoardEvent =
  | DoctorRegistered
  | DoctorStatusSet
  | FacilityStatusSet
  | PatientAdded
  | PatientBedSet
  | PatientStatusSet
  | PatientTriageSet
  | PatientVitalsSet
  | RoomStateSet
