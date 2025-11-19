export interface PlanetData {
  name: string;
  color: string;
  size: number; // Relative visual size
  a: number; // Semi-major axis (AU)
  e: number; // Eccentricity
  T: number; // Orbital period (Earth years)
  M0: number; // Mean anomaly at epoch (degrees)
  L0?: number; // Longitude at epoch (simplified)
  description: string;
}

export interface Position {
  x: number;
  y: number;
  z: number; // Simplified for 2D top-down view, but good to track
}

// Epoch: J2000 (Jan 1, 2000)
const J2000_DATE = new Date('2000-01-01T12:00:00Z');

export const PLANETS: PlanetData[] = [
  { name: "Mercury", color: "#A0A0A0", size: 4, a: 0.387, e: 0.2056, T: 0.2408, M0: 174.79, description: "The swift planet." },
  { name: "Venus", color: "#E6C229", size: 7, a: 0.723, e: 0.0067, T: 0.6152, M0: 50.115, description: "Earth's hot sister." },
  { name: "Earth", color: "#3B82F6", size: 7.5, a: 1.000, e: 0.0167, T: 1.0000, M0: 358.617, description: "Our home." },
  { name: "Mars", color: "#EF4444", size: 5, a: 1.524, e: 0.0934, T: 1.8808, M0: 19.387, description: "The red planet." },
  { name: "Jupiter", color: "#D97706", size: 14, a: 5.203, e: 0.0484, T: 11.862, M0: 20.020, description: "The gas giant." },
  { name: "Saturn", color: "#FCD34D", size: 12, a: 9.537, e: 0.0541, T: 29.457, M0: 317.020, description: "The ringed beauty." },
  { name: "Uranus", color: "#22D3EE", size: 10, a: 19.191, e: 0.0472, T: 84.011, M0: 142.2386, description: "The ice giant." },
  { name: "Neptune", color: "#3B82F6", size: 10, a: 30.069, e: 0.0086, T: 164.79, M0: 256.228, description: "The windy planet." },
];

export const calculatePosition = (planet: PlanetData, date: Date): Position => {
  // Days since J2000
  const dayMilliseconds = 1000 * 60 * 60 * 24;
  const timeDiff = date.getTime() - J2000_DATE.getTime();
  const daysSinceEpoch = timeDiff / dayMilliseconds;

  // Mean Anomaly (M) in degrees
  // M = M0 + n * t
  // n (mean motion) = 360 / T (degrees per day, T in days)
  const T_days = planet.T * 365.25;
  const n = 360 / T_days;
  let M = planet.M0 + n * daysSinceEpoch;
  
  // Normalize M to 0-360
  M = M % 360;
  if (M < 0) M += 360;

  // Convert to radians for calculation
  const Mrad = M * (Math.PI / 180);
  const e = planet.e;

  // Solve Kepler's Equation for Eccentric Anomaly (E)
  // M = E - e * sin(E)
  // Iterative approximation
  let E = Mrad;
  for (let i = 0; i < 5; i++) {
    E = Mrad + e * Math.sin(E);
  }

  // Calculate True Anomaly (nu)
  // tan(nu/2) = sqrt((1+e)/(1-e)) * tan(E/2)
  const numerator = Math.sqrt(1 + e) * Math.sin(E / 2);
  const denominator = Math.sqrt(1 - e) * Math.cos(E / 2);
  const nu = 2 * Math.atan2(numerator, denominator);

  // Distance (r)
  // r = a * (1 - e * cos(E))
  const r = planet.a * (1 - e * Math.cos(E));

  // Heliocentric coordinates in orbital plane
  // We simplified by assuming 2D plane (i=0 for visualization simplicity)
  // In reality, planets have inclination (i) and longitude of ascending node (Omega)
  // For a top-down "map" view, this approximation is sufficient for relative positions.
  const x = r * Math.cos(nu);
  const y = r * Math.sin(nu);

  return { x, y, z: 0 };
};

export const getEarthContext = (date: Date) => {
  const earthPos = calculatePosition(PLANETS[2], date); // Earth
  const marsPos = calculatePosition(PLANETS[3], date); // Mars
  const sunDist = Math.sqrt(earthPos.x ** 2 + earthPos.y ** 2); // Should be approx 1 AU
  
  // Calculate distance to Mars
  const distToMars = Math.sqrt(
    (earthPos.x - marsPos.x) ** 2 + (earthPos.y - marsPos.y) ** 2
  );

  return {
    distToSunAU: sunDist.toFixed(4),
    distToMarsAU: distToMars.toFixed(4),
    season: getSeason(date),
  };
};

const getSeason = (date: Date) => {
  const month = date.getMonth();
  if (month >= 2 && month <= 4) return "Spring";
  if (month >= 5 && month <= 7) return "Summer";
  if (month >= 8 && month <= 10) return "Autumn";
  return "Winter"; // Northern hemisphere centric
};
