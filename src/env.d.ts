/// <reference types="astro/client" />

declare namespace App {
  interface Locals {
    user: {
      id: number;
      email: string;
      name: string | null;
      whatsapp: string | null;
      photo_url: string | null;
      province: string | null;
      email_verified_at?: string | null;
      role: 'user' | 'admin';
      status: string;
    } | null;
    session: { id: number } | null;
  }
}
