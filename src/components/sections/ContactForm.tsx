"use client";

import { useState } from "react";
import { SITE_CONFIG } from "@/config/site";

/**
 * Formulario de contacto (sin backend).
 *
 * El sitio no tiene ningún backend de formularios, así que la opción
 * honesta es un formulario `mailto`: al enviar, abre la aplicación de
 * correo del visitante con el mensaje dirigido a
 * alexis@alexiscerda.com.mx. El mensaje NO se guarda en el sitio y
 * depende de que el visitante tenga una aplicación de correo
 * configurada. La nota bajo el botón lo dice en claro.
 */
export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const subject = encodeURIComponent("Mensaje desde saberenpiezas.com");
    const body = encodeURIComponent(
      `Nombre: ${name}\nCorreo: ${email}\n\n${message}`
    );
    window.location.href = `mailto:${SITE_CONFIG.contactEmail}?subject=${subject}&body=${body}`;
  };

  const inputClass =
    "w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-salvia-600 focus:outline-none";

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="contact-name" className="mb-1 block text-sm font-semibold text-indigo-950">
          Nombre
        </label>
        <input
          id="contact-name"
          type="text"
          required
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Tu nombre"
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="contact-email" className="mb-1 block text-sm font-semibold text-indigo-950">
          Correo electrónico
        </label>
        <input
          id="contact-email"
          type="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="tu@correo.com"
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="contact-message" className="mb-1 block text-sm font-semibold text-indigo-950">
          Mensaje
        </label>
        <textarea
          id="contact-message"
          required
          rows={4}
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          placeholder="Cuéntanos qué material necesitas o qué quieres cotizar"
          className={inputClass}
        />
      </div>

      <button
        type="submit"
        className="rounded-xl bg-indigo-950 px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-900"
      >
        Enviar por correo
      </button>

      <p className="text-xs leading-relaxed text-slate-500">
        Al enviar, se abre tu aplicación de correo con el mensaje dirigido
        a {SITE_CONFIG.contactEmail}. El mensaje no se guarda en el sitio.
      </p>
    </form>
  );
}
