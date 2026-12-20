import type { EventMetadata } from './event-metadata'

export interface FacilityStatusSet extends EventMetadata<'facility.status_set'> {
  facility: string
  system_status: string
}
