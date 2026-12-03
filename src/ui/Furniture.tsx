// Ilustraciones simples de cada mueble para reconocer la ficha de un vistazo (pedido del Taller 4).
const wood = '#C2410C'
const light = '#F59E5B'

function Table() {
  return (
    <>
      <rect x="10" y="22" width="44" height="7" rx="2" fill={wood} />
      <rect x="15" y="29" width="5" height="22" rx="1.5" fill={light} />
      <rect x="44" y="29" width="5" height="22" rx="1.5" fill={light} />
      <path d="M26 18c0-4 2-7 6-7s6 3 6 7" stroke="#2B8A3E" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <rect x="28" y="16" width="8" height="6" rx="1.5" fill="#F7E3D2" />
    </>
  )
}

function Chair() {
  return (
    <>
      <rect x="20" y="9" width="5" height="44" rx="1.5" fill={wood} />
      <rect x="24" y="12" width="16" height="4" rx="1.5" fill={light} />
      <rect x="24" y="19" width="16" height="4" rx="1.5" fill={light} />
      <rect x="20" y="31" width="25" height="6" rx="2" fill={wood} />
      <rect x="40" y="37" width="5" height="16" rx="1.5" fill={light} />
    </>
  )
}

function Shelf() {
  return (
    <>
      <rect x="9" y="30" width="46" height="6" rx="2" fill={wood} />
      <rect x="14" y="36" width="4" height="7" rx="1" fill="#8B8178" />
      <rect x="46" y="36" width="4" height="7" rx="1" fill="#8B8178" />
      <rect x="16" y="19" width="5" height="11" rx="1" fill={light} />
      <rect x="22" y="21" width="5" height="9" rx="1" fill="#2B8A3E" />
      <circle cx="44" cy="25" r="5" fill="#F7E3D2" stroke={light} strokeWidth="2" />
    </>
  )
}

function Door() {
  return (
    <>
      <rect x="18" y="7" width="28" height="50" rx="2.5" fill={wood} />
      <rect x="22" y="11" width="20" height="18" rx="1.5" fill={light} />
      <rect x="22" y="33" width="20" height="20" rx="1.5" fill={light} />
      <circle cx="40" cy="31" r="2" fill="#F7E3D2" />
    </>
  )
}

function Generic() {
  return (
    <>
      <rect x="13" y="16" width="38" height="34" rx="3" fill={wood} />
      <rect x="17" y="20" width="30" height="12" rx="1.5" fill={light} />
      <rect x="17" y="35" width="30" height="11" rx="1.5" fill={light} />
      <rect x="29" y="25" width="6" height="2" rx="1" fill={wood} />
      <rect x="29" y="39" width="6" height="2" rx="1" fill={wood} />
    </>
  )
}

function pick(name: string) {
  const value = name.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
  if (value.includes('mesa')) return Table
  if (value.includes('silla') || value.includes('banco')) return Chair
  if (value.includes('repisa') || value.includes('estante')) return Shelf
  if (value.includes('puerta')) return Door
  return Generic
}

export function FurnitureArt({ name, size = 56 }: { name: string; size?: number }) {
  const Art = pick(name)
  return (
    <span className="furniture-art" style={{ width: size, height: size }} aria-hidden="true">
      <svg viewBox="0 0 64 64" width={size} height={size}>
        <rect width="64" height="64" rx="12" fill="#FBE7D6" />
        <Art />
      </svg>
    </span>
  )
}
