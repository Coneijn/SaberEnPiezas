// src/lib/gateways.ts
import { MercadoPagoConfig, Preference, Payment } from 'mercadopago';

export const mpClient = new MercadoPagoConfig({
  accessToken: process.env.MERCADOPAGO_ACCESS_TOKEN || '',
});

export const mpPreference = new Preference(mpClient);
export const mpPayment = new Payment(mpClient);

export type ShippingRateOption = {
  rateId: string;
  carrier: string;
  service: string;
  totalPrice: number;
  days: number;
};

export type ShippingAddressPayload = {
  fullName: string;
  email: string;
  phone: string;
  zip: string;
  street: string;
  exteriorNumber: string;
  neighborhood: string;
  city: string;
  province: string;
  references?: string;
  selectedRate: ShippingRateOption;
};

const SKYDROPX_BASE_URL = (
  process.env.SKYDROPX_BASE_URL || 'https://pro.skydropx.com/api/v1'
).replace(/\/$/, '');

const DEFAULT_HEADERS = {
  Accept: 'application/json',
  'User-Agent': 'SaberEnPiezas/1.0 (+https://saberenpiezas.com)',
};

// Caché en memoria del token OAuth2 (dura 2 horas en Skydropx Pro)
let cachedToken: string | null = null;
let tokenExpiresAt = 0;

async function getSkydropxAccessToken(): Promise<string> {
  if (cachedToken && Date.now() < tokenExpiresAt - 60_000) {
    return cachedToken;
  }

  const clientId = process.env.SKYDROPX_CLIENT_ID;
  const clientSecret = process.env.SKYDROPX_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    throw new Error('Faltan SKYDROPX_CLIENT_ID o SKYDROPX_CLIENT_SECRET en .env');
  }

  const body = new URLSearchParams({
    grant_type: 'client_credentials',
    client_id: clientId,
    client_secret: clientSecret,
  });

  const response = await fetch(`${SKYDROPX_BASE_URL}/oauth/token`, {
    method: 'POST',
    headers: {
      ...DEFAULT_HEADERS,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: body.toString(),
    cache: 'no-store',
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Error autenticando en Skydropx (${response.status}): ${errText}`);
  }

  const data = await response.json();
  cachedToken = String(data.access_token);
  const expiresInSec = Number(data.expires_in || 7200);
  tokenExpiresAt = Date.now() + expiresInSec * 1000;

  return cachedToken;
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function quoteSkydropxRates(
  zipTo: string,
  totalUnits: number,
  destinationHint?: { province?: string; city?: string; neighborhood?: string }
): Promise<ShippingRateOption[]> {
  const token = await getSkydropxAccessToken();
  const weightKg = Math.max(0.6, Number((totalUnits * 0.45).toFixed(2)));
  const heightCm = Math.min(40, 8 * Math.max(1, totalUnits));

  const createRes = await fetch(`${SKYDROPX_BASE_URL}/quotations`, {
    method: 'POST',
    headers: {
      ...DEFAULT_HEADERS,
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      quotation: {
        address_from: {
          country_code: 'MX',
          postal_code: process.env.SKYDROPX_ORIGIN_ZIP || '58880',
          area_level1: process.env.SKYDROPX_ORIGIN_PROVINCE || 'Michoacán',
          area_level2: process.env.SKYDROPX_ORIGIN_CITY || 'Tarímbaro',
          area_level3: process.env.SKYDROPX_ORIGIN_NEIGHBORHOOD || 'Centro',
        },
        address_to: {
          country_code: 'MX',
          postal_code: zipTo,
          area_level1: destinationHint?.province?.trim() || 'México',
          area_level2: destinationHint?.city?.trim() || 'Centro',
          area_level3: destinationHint?.neighborhood?.trim() || 'Centro',
        },
        parcels: [
          {
            length: 30,
            width: 25,
            height: heightCm,
            weight: weightKg,
          },
        ],
      },
    }),
    cache: 'no-store',
  });

  if (!createRes.ok) {
    const errText = await createRes.text();
    throw new Error(`Error Skydropx quotation (${createRes.status}): ${errText}`);
  }

  let quotationData = await createRes.json();
  const quotationId = quotationData.id || quotationData.data?.id;

  // Skydropx Pro consulta las paqueterías de forma asíncrona hasta que is_completed === true
  let attempts = 0;
  while (quotationId && !quotationData.is_completed && attempts < 5) {
    await sleep(900);
    attempts += 1;

    const pollRes = await fetch(`${SKYDROPX_BASE_URL}/quotations/${quotationId}`, {
      method: 'GET',
      headers: {
        ...DEFAULT_HEADERS,
        Authorization: `Bearer ${token}`,
      },
      cache: 'no-store',
    });

    if (pollRes.ok) {
      quotationData = await pollRes.json();
    }
  }

  const rawRates: Record<string, unknown>[] = Array.isArray(quotationData.rates)
    ? quotationData.rates
    : Array.isArray(quotationData.data?.attributes?.rates)
      ? quotationData.data.attributes.rates
      : [];

  return rawRates
    .filter((r) => {
      const price = Number(r.total ?? r.total_pricing ?? r.amount ?? 0);
      const status = String(r.status || 'approved');
      return Boolean(r.id) && price > 0 && status !== 'not_applicable' && status !== 'rejected';
    })
    .map((r) => ({
      rateId: String(r.id),
      carrier: String(r.provider_display_name || r.provider_name || r.provider || 'Paquetería'),
      service: String(r.provider_service_name || r.service_level_name || 'Estándar'),
      totalPrice: Number(r.total ?? r.total_pricing ?? r.amount),
      days: Number(r.days || 3),
    }))
    .sort((a, b) => a.totalPrice - b.totalPrice);
}

export async function createSkydropxShipment(
  address: ShippingAddressPayload,
  totalUnits: number
) {
  const token = await getSkydropxAccessToken();
  const weightKg = Math.max(0.6, Number((totalUnits * 0.45).toFixed(2)));
  const heightCm = Math.min(40, 8 * Math.max(1, totalUnits));

  const response = await fetch(`${SKYDROPX_BASE_URL}/shipments`, {
    method: 'POST',
    headers: {
      ...DEFAULT_HEADERS,
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      shipment: {
        rate_id: address.selectedRate.rateId,
        printing_format: 'thermal',
        address_from: {
          country_code: 'MX',
          postal_code: process.env.SKYDROPX_ORIGIN_ZIP || '58880',
          area_level1: process.env.SKYDROPX_ORIGIN_PROVINCE || 'Michoacán',
          area_level2: process.env.SKYDROPX_ORIGIN_CITY || 'Tarímbaro',
          area_level3: process.env.SKYDROPX_ORIGIN_NEIGHBORHOOD || 'Centro',
          street1: process.env.SKYDROPX_ORIGIN_STREET || 'Taller Saber En Piezas',
          reference: 'Taller de manufactura educativa',
          name: process.env.SKYDROPX_ORIGIN_NAME || 'Saber En Piezas',
          company: 'Saber En Piezas',
          phone: process.env.SKYDROPX_ORIGIN_PHONE || '4430000000',
          email: process.env.SKYDROPX_ORIGIN_EMAIL || 'contacto@saberenpiezas.com',
        },
        address_to: {
          country_code: 'MX',
          postal_code: address.zip,
          area_level1: address.province,
          area_level2: address.city,
          area_level3: address.neighborhood,
          street1: `${address.street} ${address.exteriorNumber}`.trim(),
          reference: address.references || 'Domicilio particular',
          name: address.fullName,
          company: 'Particular',
          phone: address.phone,
          email: address.email,
        },
        parcels: [
          {
            package_number: '1',
            package_type: '4G',
            consignment_note: '60141000',
            weight: weightKg,
            height: heightCm,
            width: 25,
            length: 30,
          },
        ],
      },
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Error Skydropx shipment (${response.status}): ${errText}`);
  }

  const json = await response.json();
  const attrs = json.data?.attributes || json;
  const firstPackage = Array.isArray(attrs.packages) ? attrs.packages[0] : null;

  return {
    carrier: address.selectedRate.carrier,
    trackingNumber: String(
      firstPackage?.tracking_number ||
        attrs.tracking_number ||
        json.data?.id ||
        'PENDIENTE'
    ),
    trackingUrl:
      firstPackage?.label_url || attrs.label_url
        ? String(firstPackage?.label_url || attrs.label_url)
        : null,
  };
} 