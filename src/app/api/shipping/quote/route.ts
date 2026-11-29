// src/app/api/shipping/quote/route.ts
import { NextResponse } from 'next/server';
import { quoteSkydropxRates } from '@/lib/gateways';

export async function POST(request: Request) {
  try {
    const { zip, totalUnits, province, city, neighborhood } = await request.json();

    if (!zip || !/^\d{5}$/.test(String(zip))) {
      return NextResponse.json(
        { error: 'Ingresa un código postal válido de 5 dígitos.' },
        { status: 400 }
      );
    }

    const rates = await quoteSkydropxRates(String(zip), Number(totalUnits || 1), {
      province,
      city,
      neighborhood,
    });

    if (rates.length === 0) {
      return NextResponse.json(
        { error: 'No se encontraron paqueterías disponibles para ese código postal.' },
        { status: 404 }
      );
    }

    return NextResponse.json({ rates });
  } catch (error) {
    console.error('Error cotizando envío:', error);
    return NextResponse.json(
      { error: 'No fue posible cotizar el envío en este momento.' },
      { status: 500 }
    );
  }
}