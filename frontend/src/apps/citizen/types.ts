export type EmergencyCategory =
  | 'flood'
  | 'fire'
  | 'medical'
  | 'landslide'
  | 'cyclone'
  | 'other';

export interface LocationValue {
  latitude: number;
  longitude: number;
  accuracy_meters?: number;
}

export interface CreateIncidentRequest {
  category: EmergencyCategory;
  description: string;
  latitude: number;
  longitude: number;
  accuracy_meters?: number;
  reporter_name?: string;
  reporter_phone?: string;
  source: 'web_sos' | 'offline_sync';
  idempotency_key: string;
}

export interface CreateIncidentResponse {
  id: number;
  reference_code: string;
  zone_id: number | null;
  status: string;
  created_at: string;
}

export interface IncidentUpdateItem {
  new_status: string;
  note?: string | null;
  created_at: string;
}

export interface IncidentTrackingResponse {
  reference_code: string;
  category: string;
  status: string;
  zone_name: string | null;
  created_at: string;
  updates: IncidentUpdateItem[];
}
