import type { Category, Line, QuoteBody } from '../domain/quote'

function line(category: Category, label: string, quantity: string, unit: string, unitCost: string): Line {
  return { id: crypto.randomUUID(), category, label, quantity, unit, unitCost }
}

export function exampleProducts(): QuoteBody[] {
  return [
    {
      name: 'Mesa de comedor',
      description: '6 puestos · madera de laurel',
      markup: '30',
      lines: [
        line('materials', 'Tablones de laurel', '6', 'tablón', '9,50'),
        line('materials', 'Tornillos', '1', 'caja', '4,50'),
        line('materials', 'Cola de madera', '1', 'litro', '6,00'),
        line('materials', 'Lijas', '4', 'unidad', '0,80'),
        line('materials', 'Sellador y laca', '1', 'galón', '22,00'),
        line('labor', 'Fabricación y acabado', '12', 'hora', '3,50'),
        line('other', 'Luz y transporte', '1', 'trabajo', '8,00'),
      ],
    },
    {
      name: 'Silla de madera',
      description: 'Asiento y respaldo en madera maciza',
      markup: '30',
      lines: [
        line('materials', 'Tablones de laurel', '2', 'tablón', '7,00'),
        line('materials', 'Tornillos y tarugos', '1', 'bolsa', '2,00'),
        line('materials', 'Cola de madera', '0,25', 'litro', '6,00'),
        line('materials', 'Laca y sellador', '1', 'litro', '5,00'),
        line('labor', 'Fabricación y acabado', '3', 'hora', '3,50'),
      ],
    },
    {
      name: 'Repisa flotante',
      description: '80 cm · incluye soportes',
      markup: '30',
      lines: [
        line('materials', 'Tablón de cedro', '1', 'tablón', '8,00'),
        line('materials', 'Soportes ocultos', '2', 'unidad', '2,50'),
        line('materials', 'Lija y laca', '1', 'kit', '2,00'),
        line('labor', 'Fabricación y acabado', '2', 'hora', '3,50'),
      ],
    },
    {
      name: 'Puerta de cedro',
      description: 'Interior · 80 × 205 cm',
      markup: '30',
      lines: [
        line('materials', 'Tablones de cedro', '7', 'tablón', '12,50'),
        line('materials', 'Bisagras', '3', 'unidad', '2,20'),
        line('materials', 'Cerradura', '1', 'unidad', '18,30'),
        line('materials', 'Sellador y laca', '1', 'galón', '22,00'),
        line('materials', 'Lijas', '4', 'unidad', '0,80'),
        line('labor', 'Fabricación y acabado', '16', 'hora', '3,50'),
        line('other', 'Luz y transporte', '1', 'trabajo', '8,00'),
      ],
    },
  ]
}
