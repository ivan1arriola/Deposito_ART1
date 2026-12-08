// @vitest-environment jsdom

import { act, cleanup, renderHook } from "@testing-library/react";
import { useRef, useState } from "react";
import { afterEach, expect, it, vi } from "vitest";
import type { PersonaProfileState } from "@/app/components/views/PersonaProfileView";
import { usePersonalSelfProfile } from "@/app/hooks/home/usePersonalSelfProfile";
import { api } from "@/lib/api";
import type { CurrentUser } from "@/types/entities";

vi.mock("@/lib/api", () => ({ api: vi.fn() }));

const personal: CurrentUser = {
  accountType: "PERSONAL",
  usuarioId: "persona-sintetica",
  rangoId: null,
  grado: "Grado de prueba",
  nombre: "Prueba",
  apellido: "Sintética",
  username: "persona-sintetica",
  mailReferencia: null,
  personalCi: null,
  rol: "READ_ONLY",
};

function useProfileFixture(user: CurrentUser | null) {
  const [profile, setProfile] = useState<PersonaProfileState | null>(null);
  const sessionVersion = useRef(0);
  const reload = usePersonalSelfProfile(user, setProfile, sessionVersion);
  return {
    profile,
    reload,
    clearProfile: () => setProfile(null),
    invalidateSession: () => {
      sessionVersion.current += 1;
    },
  };
}

afterEach(() => {
  cleanup();
  vi.resetAllMocks();
});

it("ignora una recarga de ficha cuando no hay una sesión personal", async () => {
  const { result } = renderHook(() => useProfileFixture(null));

  await act(() => result.current.reload());

  expect(api).not.toHaveBeenCalled();
  expect(result.current.profile).toBeNull();
});

it("recupera la identidad y el error si la ficha compartida se vacía durante la consulta", async () => {
  const pending = Promise.withResolvers<never>();
  vi.mocked(api).mockReturnValueOnce(pending.promise);
  const { result } = renderHook(() => useProfileFixture(personal));

  expect(api).toHaveBeenCalledExactlyOnceWith("/api/personal/self/profile");
  expect(result.current.profile).toMatchObject({
    identity: { nombre: personal.nombre, ci: personal.username },
    loading: true,
    error: null,
  });
  act(() => result.current.clearProfile());
  expect(result.current.profile).toBeNull();

  await act(async () => {
    pending.reject("Respuesta de prueba sin un objeto Error.");
  });

  expect(result.current.profile).toMatchObject({
    identity: { nombre: personal.nombre, ci: personal.username },
    loading: false,
    error: "No se pudo cargar tu ficha personal.",
    registros: [],
    prestamos: [],
    observaciones: [],
    equipmentSummary: [],
    timeline: [],
  });
});

it("no repone una ficha con error si la consulta falla después del cierre de sesión", async () => {
  const pending = Promise.withResolvers<never>();
  vi.mocked(api).mockReturnValueOnce(pending.promise);
  const { result, rerender } = renderHook(({ user }) => useProfileFixture(user), {
    initialProps: { user: personal as CurrentUser | null },
  });

  expect(api).toHaveBeenCalledExactlyOnceWith("/api/personal/self/profile");
  expect(result.current.profile?.loading).toBe(true);
  act(() => result.current.invalidateSession());
  rerender({ user: null });
  expect(result.current.profile).toBeNull();

  await act(async () => {
    pending.reject(new Error("Error tardío de prueba."));
  });

  expect(result.current.profile).toBeNull();
  expect(api).toHaveBeenCalledTimes(1);
});
