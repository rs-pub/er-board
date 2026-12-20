import type { EventMetadata } from './event-metadata'

/** Room occupancy records the room's state alongside the patient's bed assignment. */
export interface RoomStateSet extends EventMetadata<'room.state_set'> {
  room_id: string
  room_type: string
  status: string
  occupied_by: string | null
}
