export interface DealProperties {
  id: string;
  storeName: string;
  itemDescription: string;
  originalPrice: number;
  discountedPrice: number;
  discountPercentage: number;
  category: 'food' | 'retail' | 'service';
  expiresIn: string; // e.g., "2h 30m"
  imageUrl: string;
}

export interface GeoJSONPoint {
  type: 'Point';
  coordinates: [number, number]; // [longitude, latitude]
}

export interface DealFeature {
  type: 'Feature';
  geometry: GeoJSONPoint;
  properties: DealProperties;
}

export interface DealFeatureCollection {
  type: 'FeatureCollection';
  features: DealFeature[];
}

export type ViewMode = 'map' | 'list';

export interface LocationState {
  coords: {
    latitude: number;
    longitude: number;
  } | null;
  error: string | null;
  loading: boolean;
}