import React, { useMemo, useRef, useState, useEffect } from 'react';
import { PLANETS, calculatePosition } from '../utils/orbitalPhysics';
import { motion } from 'framer-motion';

interface SolarSystemViewProps {
  currentDate: Date;
  onPlanetSelect: (planetName: string) => void;
  selectedPlanet: string | null;
}

// Scales for visualization
// To make it viewable, we can't use linear scale exactly for outer planets or inner planets will be too close.
// We apply a slight logarithmic scaling or just scale factors that look "nice".
const AU_SCALE = 100; // 1 AU = 100 pixels
const SVG_SIZE = 2000; // Canvas size
const CENTER = SVG_SIZE / 2;

const SolarSystemView: React.FC<SolarSystemViewProps> = ({ currentDate, onPlanetSelect, selectedPlanet }) => {
  const [zoom, setZoom] = useState(0.6);
  const [viewOffset, setViewOffset] = useState({ x: 0, y: 0 });
  
  // Calculate all positions
  const planetPositions = useMemo(() => {
    return PLANETS.map(p => {
      const pos = calculatePosition(p, currentDate);
      // Visual adjustments:
      // We keep true relative distance ratios roughly but might compress outer system for UI if needed.
      // For now, linear scale is most accurate to "Exact Location".
      return {
        ...p,
        x: pos.x * AU_SCALE,
        y: pos.y * AU_SCALE,
      };
    });
  }, [currentDate]);

  // Auto-center on selected planet or Earth initially
  useEffect(() => {
    if (selectedPlanet) {
      const target = planetPositions.find(p => p.name === selectedPlanet);
      if (target) {
        // We want target to be in center.
        // Current View Center relative to data space is (-viewOffset.x, -viewOffset.y)
        // We want: target.x * zoom + offset.x = ScreenCenter
        // Actually simpler: just animate viewOffset
        // Let's just set the offset such that the target is at (0,0) visually relative to center
        setViewOffset({
            x: -target.x,
            y: -target.y
        });
      }
    } else {
        // Reset to sun
        setViewOffset({ x: 0, y: 0 });
    }
  }, [selectedPlanet, planetPositions]);

  // Handle Wheel Zoom
  const handleWheel = (e: React.WheelEvent) => {
    const newZoom = Math.min(Math.max(zoom - e.deltaY * 0.001, 0.1), 4);
    setZoom(newZoom);
  };

  return (
    <div 
        className="w-full h-full overflow-hidden bg-slate-900 relative cursor-move"
        onWheel={handleWheel}
    >
      {/* Starfield Background (Static for performance) */}
      <div className="absolute inset-0 pointer-events-none opacity-50" 
           style={{ 
               backgroundImage: 'radial-gradient(white, rgba(255,255,255,.2) 2px, transparent 4px), radial-gradient(white, rgba(255,255,255,.15) 1px, transparent 3px)',
               backgroundSize: '550px 550px, 350px 350px',
               backgroundPosition: '0 0, 40px 60px'
           }}>
      </div>

      <svg 
        viewBox={`0 0 ${SVG_SIZE} ${SVG_SIZE}`} 
        className="w-full h-full"
        style={{ touchAction: 'none' }}
      >
        <g transform={`translate(${CENTER}, ${CENTER}) scale(${zoom}) translate(${viewOffset.x}, ${viewOffset.y})`}>
            {/* Sun */}
            <circle cx={0} cy={0} r={15} fill="#FDB813" className="blur-sm opacity-50" />
            <circle cx={0} cy={0} r={8} fill="#FDB813" />
            <text x={0} y={25} textAnchor="middle" fill="#FDB813" fontSize={12 / zoom} className="font-mono opacity-70 pointer-events-none">Sun</text>

            {/* Orbits and Planets */}
            {planetPositions.map((planet) => (
                <g key={planet.name}>
                    {/* Orbit Path */}
                    <ellipse 
                        cx={-planet.e * planet.a * AU_SCALE} // Offset due to eccentricity usually along x axis in simplified model
                        cy={0} // Simplified
                        rx={planet.a * AU_SCALE} 
                        ry={planet.a * Math.sqrt(1 - planet.e*planet.e) * AU_SCALE} 
                        fill="none" 
                        stroke={planet.name === "Earth" ? "rgba(59, 130, 246, 0.3)" : "rgba(255,255,255,0.1)"}
                        strokeWidth={1 / zoom}
                        // Note: Rotation of orbit (argument of periapsis) is ignored in this simplified view 
                        // but for visual fidelity of positions, we computed x,y directly. 
                        // Drawing the ellipse perfectly matching the calculated point requires aligning the ellipse rotation.
                        // For this visualizer, we draw a simplified circular guide for reference or skip the line if it's distracting.
                        // Let's draw a simple circle guide for reference instead of accurate ellipse to avoid visual mismatch with calculated positions which include complex orbital elements.
                    />
                    <circle 
                        cx={0} cy={0} 
                        r={planet.a * AU_SCALE} 
                        fill="none" 
                        stroke={planet.name === "Earth" ? "rgba(59, 130, 246, 0.1)" : "rgba(255,255,255,0.05)"}
                        strokeWidth={1 / zoom}
                    />

                    {/* Planet Body */}
                    <motion.g 
                        initial={{ x: planet.x, y: planet.y }}
                        animate={{ x: planet.x, y: planet.y }}
                        transition={{ type: "spring", stiffness: 50, damping: 20 }}
                        onClick={(e) => {
                            e.stopPropagation();
                            onPlanetSelect(planet.name);
                        }}
                        className="cursor-pointer hover:opacity-80"
                    >
                        {/* Selection Indicator */}
                        {selectedPlanet === planet.name && (
                             <circle r={planet.size / zoom + 10} stroke="white" strokeWidth={1 / zoom} fill="none" className="animate-pulse"/>
                        )}

                        <circle 
                            r={planet.size / zoom} 
                            fill={planet.color} 
                            stroke="black" 
                            strokeWidth={1 / zoom}
                        />
                        
                        {/* Label */}
                        <text 
                            y={(planet.size / zoom) + (15 / zoom)} 
                            textAnchor="middle" 
                            fill="white" 
                            fontSize={12 / zoom} 
                            className="font-mono pointer-events-none drop-shadow-md"
                        >
                            {planet.name}
                        </text>
                    </motion.g>
                </g>
            ))}
        </g>
      </svg>

      {/* Map Legend / Scale info could go here */}
      <div className="absolute bottom-4 right-4 text-slate-500 text-xs font-mono pointer-events-none">
        1 AU ≈ {AU_SCALE}px @ Zoom x{zoom.toFixed(2)}
      </div>
    </div>
  );
};

export default SolarSystemView;
