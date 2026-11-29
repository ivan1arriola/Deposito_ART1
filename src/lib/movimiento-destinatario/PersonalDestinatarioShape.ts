import type { TipoPersonal } from "@/generated/prisma/client";

export type PersonalDestinatarioShape = {
  ci: string;
  apellido1: string;
  apellido2: string | null;
  nombre1: string;
  nombre2: string | null;
  rango: {
    abreviacion: string;
    nombreCompleto?: string | null;
    tipo?: TipoPersonal;
    orden?: number | null;
  };
  bateria?: {
    nombre: string;
    orden?: number | null;
  } | null;
};
