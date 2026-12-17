// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { LoginScreen } from "@/app/components/auth/LoginScreen";
import type { LoginScreenProps } from "@/app/components/auth/LoginScreenProps";

afterEach(cleanup);

function makeProps(): LoginScreenProps {
  return {
    status: "",
    loginMode: "PERSONAL",
    loginUsername: "12345678",
    loginPassword: "clave-prueba",
    showLoginPassword: false,
    loading: false,
    loginLoading: false,
    showResetRequest: false,
    resetUsername: "",
    resetRequestLoading: false,
    resetRequestMessage: "",
    initMessage: null,
    showInitCredentials: false,
    initCredentials: null,
    onSelectPersonalLogin: vi.fn(),
    onSelectSystemLogin: vi.fn(),
    onHideInitCredentials: vi.fn(),
    onLoginSubmit: vi.fn((event) => event.preventDefault()),
    onLoginUsernameChange: vi.fn(),
    onLoginUsernamePaste: vi.fn(),
    onLoginUsernameKeyDown: vi.fn(),
    onLoginPasswordChange: vi.fn(),
    onToggleLoginPasswordVisibility: vi.fn(),
    onToggleResetRequest: vi.fn(),
    onResetUsernameChange: vi.fn(),
    onResetRequestSubmit: vi.fn((event) => event.preventDefault()),
  };
}

describe("Acceso institucional", () => {
  it("distingue la sesión inicial, la validación y el regreso al formulario", () => {
    const props = makeProps();
    const { rerender } = render(<LoginScreen {...props} status="INICIANDO sesión..." />);
    expect(screen.getByRole("dialog", { name: "Verificando sesión activa..." })).toBeTruthy();

    rerender(<LoginScreen {...props} status="Verificando sesión..." loginLoading />);
    expect(
      screen.getByRole("dialog", { name: "Validando credenciales y preparando tu sesión..." })
    ).toBeTruthy();

    rerender(<LoginScreen {...props} status="No se pudo iniciar sesión." />);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("preserva ingreso personal, atributos del navegador y controles de contraseña", () => {
    const props = makeProps();
    const { rerender } = render(<LoginScreen {...props} />);
    expect(screen.getByRole("heading", { name: "Iniciar sesión" })).toBeTruthy();
    expect(
      screen.getByText("Grupo «Brigadier General Manuel Oribe» de Artillería 105 mm N.º 1")
    ).toBeTruthy();
    const username = screen.getByLabelText<HTMLInputElement>("Cédula de identidad");
    const password = screen.getByLabelText<HTMLInputElement>("Contraseña", { exact: true });
    expect(username.inputMode).toBe("numeric");
    expect(username.maxLength).toBe(8);
    expect(username.autocomplete).toBe("username");
    expect(username.className).toContain("min-h-11");
    expect(username.getAttribute("aria-describedby")).toBe("login-ci-hint");
    expect(password.autocomplete).toBe("current-password");
    expect(password.type).toBe("password");
    fireEvent.change(username, { target: { value: "87654321" } });
    fireEvent.paste(username);
    fireEvent.keyDown(username, { key: "1" });
    expect(props.onLoginUsernameChange).toHaveBeenCalledWith("87654321");
    expect(props.onLoginUsernamePaste).toHaveBeenCalledOnce();
    expect(props.onLoginUsernameKeyDown).toHaveBeenCalledOnce();
    fireEvent.change(password, { target: { value: "otra-clave" } });
    expect(props.onLoginPasswordChange).toHaveBeenCalledWith("otra-clave");
    fireEvent.click(screen.getByRole("button", { name: "Mostrar contraseña" }));
    expect(props.onToggleLoginPasswordVisibility).toHaveBeenCalledOnce();
    fireEvent.click(screen.getByRole("button", { name: "Ingresar" }));
    expect(props.onLoginSubmit).toHaveBeenCalledOnce();

    rerender(<LoginScreen {...props} showLoginPassword loginLoading />);
    expect(password.type).toBe("text");
    expect(screen.getByRole("button", { name: "Ocultar contraseña" })).toBeTruthy();
    expect(screen.getByRole<HTMLButtonElement>("button", { name: "Ingresando…" }).disabled).toBe(
      true
    );
  });

  it("conserva selección de modo, recuperación y estado del servidor", () => {
    const props = makeProps();
    const { rerender } = render(<LoginScreen {...props} />);
    const group = within(screen.getByRole("group", { name: "Tipo de acceso" }));
    fireEvent.click(group.getByRole("button", { name: /Usuario del sistema/ }));
    expect(props.onSelectSystemLogin).toHaveBeenCalledOnce();
    rerender(<LoginScreen {...props} loginMode="USUARIO" status="No se pudo iniciar sesión." />);
    fireEvent.click(group.getByRole("button", { name: /Personal/ }));
    expect(props.onSelectPersonalLogin).toHaveBeenCalledOnce();
    expect(screen.getByText("No se pudo iniciar sesión.")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "¿Olvidaste tu contraseña?" }));
    expect(props.onToggleResetRequest).toHaveBeenCalledOnce();
    rerender(<LoginScreen {...props} loginMode="USUARIO" showResetRequest />);
    const recoveryPanel = document.getElementById("login-recovery");
    if (!recoveryPanel) throw new Error("No se encontró el panel de recuperación");
    const recovery = within(recoveryPanel);
    fireEvent.change(recovery.getByRole("textbox", { name: "Usuario" }), {
      target: { value: "operador" },
    });
    expect(props.onResetUsernameChange).toHaveBeenCalledWith("operador");
    fireEvent.click(recovery.getByRole("button", { name: "Enviar enlace de acceso" }));
    expect(props.onResetRequestSubmit).toHaveBeenCalledOnce();
    rerender(
      <LoginScreen
        {...props}
        loginMode="USUARIO"
        showResetRequest
        resetRequestLoading
        resetRequestMessage="Solicitud recibida."
      />
    );
    expect(recovery.getByRole<HTMLButtonElement>("button", { name: "Enviando…" }).disabled).toBe(
      true
    );
    expect(recovery.getByText("Solicitud recibida.")).toBeTruthy();
  });

  it("mantiene el aviso inicial y su cierre sin cambiar las credenciales", () => {
    const props = {
      ...makeProps(),
      initMessage: { type: "success" as const, text: "Cuenta inicial creada." },
      initCredentials: { username: "cuenta-prueba", password: "clave-inicial-prueba" },
      showInitCredentials: true,
    };
    const { rerender } = render(<LoginScreen {...props} />);
    expect(screen.getByText("cuenta-prueba")).toBeTruthy();
    expect(screen.getByText("clave-inicial-prueba")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Entendido" }));
    expect(props.onHideInitCredentials).toHaveBeenCalledOnce();
    rerender(<LoginScreen {...props} initMessage={{ type: "info", text: "Aviso inicial." }} />);
    expect(screen.getByText("Aviso inicial.")).toBeTruthy();
    rerender(<LoginScreen {...props} showInitCredentials={false} />);
    expect(screen.queryByText("clave-inicial-prueba")).toBeNull();
  });
});
