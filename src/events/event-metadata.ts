export interface EventMetadata<Type extends string> {
  type: Type
  event_id: string
  source: 'snapshot' | 'live'
  /** UTC time of the event, or null when the source only supplies a current value. */
  occurred_at: string | null
  /** UTC snapshot time for imported records, or the time a live event was recorded. */
  recorded_at: string
}
