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
        line('other', 'Otros gastos', '1', '', '8,00'),
      ],
    },
    {
      name: 'Silla de madera',
      description: 'Asiento y respaldo en madera maciza',
      markup: '30',
      lines: [line('materials', 'Materiales y fabricación', '1', 'silla', '33,00')],
    },
    {
      name: 'Repisa flotante',
      description: '80 cm · incluye soportes',
      markup: '30',
      lines: [line('materials', 'Materiales y fabricación', '1', 'repisa', '22,00')],
    },
    {
      name: 'Puerta de cedro',
      description: 'Interior · 80 × 205 cm',
      markup: '30',
      lines: [line('materials', 'Materiales y fabricación', '1', 'puerta', '201,60')],
    },
  ]
}
