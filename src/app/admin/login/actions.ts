// src/app/admin/login/actions.ts
'use server';

import { timingSafeEqual } from 'node:crypto';
import { redirect } from 'next/navigation';
import { createAdminSession } from '@/lib/auth';

export type LoginState = {
  error?: string;
};

function safeCompare(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

export async function loginAdminAction(
  _prevState: LoginState,
  formData: FormData
): Promise<LoginState> {
  const email = String(formData.get('email') || '').trim();
  const password = String(formData.get('password') || '');

  const expectedEmail = process.env.ADMIN_EMAIL || '';
  const expectedPassword = process.env.ADMIN_PASSWORD || '';

  if (!expectedEmail || !expectedPassword) {
    return { error: 'Credenciales de administrador no configuradas en el servidor.' };
  }

  const validEmail = safeCompare(email.toLowerCase(), expectedEmail.toLowerCase());
  const validPassword = safeCompare(password, expectedPassword);

  if (!validEmail || !validPassword) {
    return { error: 'Correo o contraseña incorrectos.' };
  }

  await createAdminSession(expectedEmail);
  redirect('/admin');
}