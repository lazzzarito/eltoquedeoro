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
      verified?: number | boolean | null;
      verified_at?: string | null;
      verified_until?: string | null;
      account_category?: string | null;
      directory_opt_in?: number | boolean | null;
      directory_bio?: string | null;
      directory_hidden?: number | boolean | null;
      directory_since?: string | null;
      role: 'user' | 'admin';
      status: string;
    } | null;
    session: { id: number } | null;
  }
}
