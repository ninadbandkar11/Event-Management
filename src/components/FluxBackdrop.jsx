import FluxLines from './FluxLines.jsx';

export default function FluxBackdrop() {
  return <FluxLines className="agency-dark-flux" colors={["#D4FF3F", "#A8E62A", "#D4FF3F"]} speed={0.12} scale={1.45} turbulence={0.45} fluidity={0.12} rimWidth={0.14} shimmer={0.65} glow={1.1} opacity={0.28} lineWidth={0.65} mouseStrength={0.65} mouseRadius={0.28} intro />;
}
