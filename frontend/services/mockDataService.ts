import { DealFeatureCollection, DealFeature } from '../types';

const STORE_NAMES = [
  "Joe's Coffee", "Tech Haven", "Fashion Forward", "Burger Joint", 
  "Yoga Studio", "Fresh Market", "Book Nook", "Gadget Galaxy"
];

const DESCRIPTIONS = [
  "Buy 1 Get 1 Free Latte", "20% off all accessories", "Summer Clearance Sale",
  "Classic Cheeseburger Combo", "First Month Free", "Organic Avocados",
  "Bestsellers 3 for 2", "Wireless Headphones Deal"
];

const CATEGORIES = ['food', 'retail', 'service'] as const;

// Helper to generate random coordinates around a center point
const generateRandomPoint = (centerLat: number, centerLng: number, radiusKm: number): [number, number] => {
  const r = radiusKm / 111.3; // Convert km to degrees (approx)
  const u = Math.random();
  const v = Math.random();
  const w = r * Math.sqrt(u);
  const t = 2 * Math.PI * v;
  const x = w * Math.cos(t);
  const y = w * Math.sin(t);
  
  // Adjust for longitude shrinking at higher latitudes
  const newLat = x + centerLat;
  const newLng = (y / Math.cos(centerLat * Math.PI / 180)) + centerLng;
  
  return [newLng, newLat]; // GeoJSON uses [lng, lat]
};

export const fetchDeals = async (
  latitude: number, 
  longitude: number
): Promise<DealFeatureCollection> => {
  try {
    const response = await fetch(`https://${window.location.hostname}:5001/deals`);
    if (!response.ok) {
      throw new Error('Network response was not ok');
    }
    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Failed to fetch from backend, using fallback:", error);
  }
    
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 800));

  // Fallback Mock Data
  const features: DealFeature[] = Array.from({ length: 15 }).map((_, index) => {
    const originalPrice = Math.floor(Math.random() * 50) + 10;
    const discount = Math.floor(Math.random() * 20) + 5;
    const discountedPrice = originalPrice - (originalPrice * (discount / 100));
    
    return {
      type: 'Feature',
      geometry: {
        type: 'Point',
        coordinates: generateRandomPoint(latitude, longitude, 2.0) // 2km radius
      },
      properties: {
        id: `deal-${index}`,
        storeName: STORE_NAMES[index % STORE_NAMES.length],
        itemDescription: DESCRIPTIONS[index % DESCRIPTIONS.length],
        originalPrice: originalPrice,
        discountedPrice: parseFloat(discountedPrice.toFixed(2)),
        discountPercentage: discount,
        category: CATEGORIES[index % CATEGORIES.length],
        expiresIn: `${Math.floor(Math.random() * 12) + 1}h ${Math.floor(Math.random() * 59)}m`,
        imageUrl: `https://picsum.photos/300/200?random=${index}`
      }
    };
  });

  return {
    type: 'FeatureCollection',
    features
  };
};