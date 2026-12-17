// @vitest-environment jsdom
import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { StrictMode, type PropsWithChildren } from "react";
import { afterEach, expect, it, vi } from "vitest";
import { useRecordatorios } from "@/app/hooks/home/useRecordatorios";
import { api } from "@/lib/api";
import type { CurrentUser, RecordatorioTarea } from "@/types/entities";

vi.mock("@/lib/api", () => ({ api: vi.fn() }));
vi.mock("@/app/components/shared", () => ({ toast: { info: vi.fn(), error: vi.fn() } }));

const user: CurrentUser = {
  usuarioId: "fixture",
  rangoId: null,
  grado: "",
  nombre: "Prueba",
  apellido: "Local",
  username: "fixture",
  mailReferencia: null,
  rol: "ADMIN",
  accountType: "SISTEMA",
  personalCi: null,
};

const task: RecordatorioTarea = {
  tareaId: "fixture",
  usuarioId: user.usuarioId,
  titulo: "Tarea de prueba",
  nota: "",
  fechaLimite: null,
  prioridad: "NORMAL",
  completada: false,
  createdAt: "",
  updatedAt: "",
};

afterEach(() => {
  cleanup();
  vi.resetAllMocks();
});

it("carga los recordatorios, permite recargar y conserva el estado inicial al salir", async () => {
  vi.mocked(api).mockResolvedValueOnce([task]).mockResolvedValueOnce({ mostrarMuneco: false });
  const { result, rerender } = renderHook(
    (session: CurrentUser | null) => useRecordatorios(session),
    { initialProps: user as CurrentUser | null }
  );
  await waitFor(() => expect(result.current.tasks).toEqual([task]));
  expect(result.current.config.mostrarMuneco).toBe(false);

  vi.mocked(api).mockResolvedValueOnce([]).mockResolvedValueOnce({ mostrarMuneco: false });
  await act(() => result.current.load());
  expect(result.current.tasks).toEqual([]);
  expect(api).toHaveBeenCalledTimes(4);

  rerender(null);
  expect(result.current.tasks).toEqual([]);
  expect(result.current.config.mostrarMuneco).toBe(true);
  expect(api).toHaveBeenCalledTimes(4);
});

it("cancela la carga al salir e ignora una respuesta que termina después", async () => {
  let finish = (_value: RecordatorioTarea[]) => {};
  const pending = new Promise<RecordatorioTarea[]>((resolve) => {
    finish = resolve;
  });
  vi.mocked(api).mockReturnValueOnce(pending).mockResolvedValueOnce({ mostrarMuneco: false });
  const { result, rerender } = renderHook(
    (session: CurrentUser | null) => useRecordatorios(session),
    { initialProps: user as CurrentUser | null }
  );
  await waitFor(() => expect(api).toHaveBeenCalledTimes(2));
  const signal = vi.mocked(api).mock.calls[0]?.[1]?.signal;
  expect(signal?.aborted).toBe(false);

  rerender(null);
  expect(signal?.aborted).toBe(true);
  await act(async () => finish([task]));
  expect(result.current.tasks).toEqual([]);
  expect(result.current.config.mostrarMuneco).toBe(true);
  expect(result.current.loading).toBe(false);
});

it("conserva la variante persistida y la actualiza sin cargar tareas", () => {
  const key = "soldado-recordatorio-widget-variant";
  localStorage.setItem(key, "TACTICO");
  try {
    const { result } = renderHook(() => useRecordatorios(null));
    expect(result.current.soldadoWidgetVariant).toBe("TACTICO");
    act(() => result.current.toggleSoldadoWidgetVariant());
    expect(localStorage.getItem(key)).toBe("CLASICO");
    expect(api).not.toHaveBeenCalled();
  } finally {
    localStorage.removeItem(key);
  }
});

it("mantiene el error de una carga que sigue vigente", async () => {
  vi.mocked(api)
    .mockRejectedValueOnce(new Error("Error de prueba"))
    .mockResolvedValueOnce({ mostrarMuneco: true });
  const { result } = renderHook(() => useRecordatorios(user));
  await waitFor(() => expect(result.current.error).toBe("Error de prueba"));
});

it("inicia un único par de consultas en modo estricto", async () => {
  vi.mocked(api).mockResolvedValueOnce([task]).mockResolvedValueOnce({ mostrarMuneco: true });
  const wrapper = ({ children }: PropsWithChildren) => <StrictMode>{children}</StrictMode>;
  const { result } = renderHook(() => useRecordatorios(user), { wrapper });
  await waitFor(() => expect(result.current.tasks).toEqual([task]));
  expect(api).toHaveBeenCalledTimes(2);
});
