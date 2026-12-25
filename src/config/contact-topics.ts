export const CONTACT_TOPICS = [
  { key: 'part', label: 'Finding a part' },
  { key: 'order', label: 'My order' },
  { key: 'service', label: 'Workshop or booking' },
  { key: 'styling', label: 'Styling my car' },
  { key: 'other', label: 'Something else' },
] as const;

export const contactTopicLabel = (key: string) =>
  CONTACT_TOPICS.find((topic) => topic.key === key)?.label ?? 'Something else';
