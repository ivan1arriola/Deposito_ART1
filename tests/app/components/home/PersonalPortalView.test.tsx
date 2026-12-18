// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ComponentProps } from "react";
import type { PersonaProfileState } from "@/app/components/views/PersonaProfileView";
import { PersonalPortalView } from "@/app/components/home/PersonalPortalView";

vi.mock("@/app/components/views/PersonaProfileView", () => ({
  PersonaProfileView: ({ state }: { state: PersonaProfileState }) => (
    <output aria-label="Ficha presentada">{state.identity.nombre}</output>
  ),
}));

afterEach(() => cleanup());

type PortalProps = ComponentProps<typeof PersonalPortalView>;

function setup(overrides: Partial<PortalProps> = {}) {
  const onSaveContact =
    vi.fn<
      (input: { telefonoContacto: string | null; mailReferencia: string | null }) => Promise<void>
    >();
  const onSavePassword =
    vi.fn<(input: { currentPassword: string; newPassword: string }) => Promise<void>>();
  const onStatusChange = vi.fn();
  render(
    <PersonalPortalView
      currentUser={{
        accountType: "PERSONAL",
        personalCi: 12345678,
        username: "12345678",
        nombre: "Ana",
        apellido: "Pérez",
        grado: "Sdo.",
      }}
      personalSelfProfile={null}
      loading={false}
      onStatusChange={onStatusChange}
      onReloadProfile={vi.fn(async () => {})}
      onOpenOwnDeliverySheetPdf={vi.fn()}
      onLogout={vi.fn(async () => {})}
      onSavePassword={onSavePassword}
      onSaveContact={onSaveContact}
      {...overrides}
    />
  );
  return { onSaveContact, onSavePassword, onStatusChange };
}

describe("Portal de personal", () => {
  const usuario: PortalProps["currentUser"] = {
    accountType: "PERSONAL",
    personalCi: 12345678,
    username: "87.654.321",
    nombre: "Ana",
    apellido: "Pérez",
    grado: "Sdo.",
    mailReferencia: "provisional@example.invalid",
  };

  it("presenta la cédula de sesión y precarga el correo provisional sin guardar", () => {
    const { onSaveContact } = setup({ currentUser: usuario });
    expect(screen.getByText(/CI 1\.234\.567-8/)).toBeTruthy();
    expect(screen.getByLabelText("Ficha presentada").textContent).toBe("Ana");
    fireEvent.click(screen.getByRole("button", { name: "Actualizar contacto" }));
    expect(screen.getByDisplayValue("provisional@example.invalid")).toBeTruthy();
    expect(onSaveContact).not.toHaveBeenCalled();
  });

  it("usa los dígitos del usuario cuando la sesión no trae cédula", () => {
    setup({ currentUser: { ...usuario, personalCi: null } });
    expect(screen.getByText(/CI 8\.765\.432-1/)).toBeTruthy();
  });

  it("muestra Sin CI cuando tampoco hay dígitos en el nombre de usuario", () => {
    setup({ currentUser: { ...usuario, personalCi: null, username: "sin-ci" } });
    expect(screen.getByText(/CI Sin CI/)).toBeTruthy();
  });

  it("prefiere los datos de contacto de la ficha una vez cargada", () => {
    const { onSaveContact } = setup({
      currentUser: usuario,
      personalSelfProfile: {
        identity: {
          ci: "12345678",
          tipo: "SUBALTERNO",
          apellido: "Pérez",
          nombre: "Ana María",
          gradoAbreviacion: "Sdo.",
          gradoNombre: "Soldado",
          bateriaNombre: null,
          telefonoContacto: "099123456",
          mailReferencia: "ficha@example.invalid",
          esReingreso: null,
          fechaIngreso: null,
          fechaIngresoOriginal: null,
          tallas: [],
        },
        loading: false,
        error: null,
        registros: [],
        prestamos: [],
        observaciones: [],
        equipmentSummary: [],
        timeline: [],
      },
    });
    expect(screen.getByLabelText("Ficha presentada").textContent).toBe("Ana María");
    fireEvent.click(screen.getByRole("button", { name: "Actualizar contacto" }));
    expect(screen.getByDisplayValue("099123456")).toBeTruthy();
    expect(screen.getByDisplayValue("ficha@example.invalid")).toBeTruthy();
    expect(onSaveContact).not.toHaveBeenCalled();
  });

  it("rechaza teléfono y correo inválidos antes de enviar", () => {
    const { onSaveContact, onStatusChange } = setup();
    fireEvent.click(screen.getByRole("button", { name: "Actualizar contacto" }));
    fireEvent.change(screen.getByPlaceholderText(/Celular/), { target: { value: "123" } });
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));
    expect(onStatusChange).toHaveBeenCalledWith("El celular debe ser un número uruguayo válido.");
    fireEvent.change(screen.getByPlaceholderText(/Celular/), { target: { value: "" } });
    fireEvent.change(screen.getByPlaceholderText("Correo electrónico"), {
      target: { value: "incorrecto" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));
    expect(onStatusChange).toHaveBeenCalledWith("El correo electrónico no es válido.");
    expect(onSaveContact).not.toHaveBeenCalled();
  });

  it("conserva el contacto ante un error y permite reintentar", async () => {
    const { onSaveContact, onStatusChange } = setup();
    onSaveContact.mockRejectedValueOnce(new Error("Sin conexión")).mockResolvedValueOnce();
    fireEvent.click(screen.getByRole("button", { name: "Actualizar contacto" }));
    fireEvent.change(screen.getByPlaceholderText(/Celular/), { target: { value: "099123456" } });
    fireEvent.change(screen.getByPlaceholderText("Correo electrónico"), {
      target: { value: "ana@example.com" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));
    await waitFor(() => expect(onStatusChange).toHaveBeenCalledWith("Sin conexión"));
    expect((screen.getByPlaceholderText(/Celular/) as HTMLInputElement).value).toBe("099123456");
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));
    await waitFor(() => expect(screen.queryByPlaceholderText(/Celular/)).toBeNull());
    expect(onSaveContact).toHaveBeenLastCalledWith({
      telefonoContacto: "099123456",
      mailReferencia: "ana@example.com",
    });
  });

  it("impide duplicar el envío de contraseña pendiente y limpia al completar", async () => {
    const { onSavePassword } = setup();
    let complete: () => void = () => {};
    onSavePassword.mockImplementation(
      () =>
        new Promise<void>((resolve) => {
          complete = resolve;
        })
    );
    fireEvent.click(screen.getByRole("button", { name: "Cambiar contraseña" }));
    fireEvent.change(screen.getByPlaceholderText("Contraseña actual"), {
      target: { value: "anterior" },
    });
    fireEvent.change(screen.getByPlaceholderText("Nueva contraseña"), {
      target: { value: "nuevaclave" },
    });
    fireEvent.change(screen.getByPlaceholderText("Confirmar contraseña"), {
      target: { value: "nuevaclave" },
    });
    const save = screen.getByRole("button", { name: "Guardar" });
    fireEvent.click(save);
    fireEvent.click(save);
    expect(onSavePassword).toHaveBeenCalledTimes(1);
    complete();
    await waitFor(() => expect(screen.queryByPlaceholderText("Contraseña actual")).toBeNull());
    fireEvent.click(screen.getByRole("button", { name: "Cambiar contraseña" }));
    expect((screen.getByPlaceholderText("Contraseña actual") as HTMLInputElement).value).toBe("");
  });
});
