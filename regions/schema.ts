export type EventSource = {
  url: string;
  publisher: string;
  sourceType: "official" | "organizer" | "local-media" | "aggregator" | "community";
  retrievedAt: string;
};

export type VerifiedEvent = {
  id: string;
  title: string;
  description: string;
  start: string;
  end: string;
  time: string;
  location: string;
  area: string;
  category: string;
  sources: EventSource[];
  confidence: number;
  status: "candidate" | "verified" | "changed" | "cancelled";
  lastVerifiedAt: string;
};

export type RegionManifest = {
  id: string;
  name: string;
  countryCode: string;
  locale: string;
  timeZone: string;
  center: { latitude: number; longitude: number };
};
