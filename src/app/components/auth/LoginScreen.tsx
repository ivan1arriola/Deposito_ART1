"use client";

import Image from "next/image";
import { LoadingOverlay } from "@/app/components/shared";
import { Button } from "@/components/ui/Button";
import { LoginForm } from "./LoginForm";
import { LoginRecovery } from "./LoginRecovery";
import { LoginInitialCredentials } from "./LoginInitialCredentials";
import type { LoginScreenProps } from "./LoginScreenProps";

export function LoginScreen(props: LoginScreenProps) {
  const isPersonal = props.loginMode === "PERSONAL";
  const status = props.status.toLowerCase();
  const checkingSession = status.startsWith("verificando") || status.startsWith("iniciando");
  const busyLabel = props.loginLoading
    ? "Validando credenciales y preparando tu sesión..."
    : "Verificando sesión activa...";
  return (
    <main className="flex min-h-dvh items-start justify-center bg-military-canvas p-4 sm:p-6 lg:items-center lg:p-8">
      <section
        aria-labelledby="login-title"
        className="grid w-full min-w-0 max-w-5xl overflow-hidden rounded-[var(--radius-lg)] border border-military-border bg-military-surface lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]"
      >
        <LoginIdentity />
        <div className="min-w-0 px-4 py-6 sm:p-8 lg:p-10">
          <h1 id="login-title" className="text-ui-h2 font-semibold text-military-deep">
            Iniciar sesión
          </h1>
          <p className="mt-2 text-ui-base text-military-muted">
            Selecciona el tipo de acceso e ingresa tus datos.
          </p>
          <div
            role="group"
            aria-label="Tipo de acceso"
            className="my-6 grid grid-cols-1 gap-2 sm:grid-cols-2"
          >
            <Button
              aria-pressed={isPersonal}
              variant={isPersonal ? "primary" : "secondary"}
              onClick={props.onSelectPersonalLogin}
              className="min-w-0 flex-col items-start gap-1 text-left"
            >
              Personal
              <span className="text-ui-aux font-normal">Ingresar con cédula</span>
            </Button>
            <Button
              aria-pressed={!isPersonal}
              variant={!isPersonal ? "primary" : "secondary"}
              onClick={props.onSelectSystemLogin}
              className="min-w-0 flex-col items-start gap-1 text-left"
            >
              Usuario del sistema
              <span className="text-ui-aux font-normal">Ingresar con usuario</span>
            </Button>
          </div>
          <LoginInitialCredentials {...props} />
          <LoginForm {...props} />
          <p
            role="status"
            aria-live="polite"
            suppressHydrationWarning
            className="mt-3 min-h-5 break-words text-ui-base text-military-muted"
          >
            {props.status}
          </p>
          <LoginRecovery {...props} />
        </div>
      </section>
      <LoadingOverlay visible={checkingSession || props.loginLoading} label={busyLabel} />
    </main>
  );
}

function LoginIdentity() {
  return (
    <aside
      aria-label="Identidad institucional"
      className="flex min-w-0 items-center gap-4 border-b border-military-border bg-military-deep p-4 text-military-on-action sm:p-6 lg:flex-col lg:justify-center lg:gap-6 lg:border-b-0 lg:border-r lg:p-8 lg:text-center"
    >
      <Image
        src="/assets/logo-deposito.png"
        alt="Escudo del Depósito General"
        width={240}
        height={280}
        priority
        className="h-auto w-14 shrink-0 object-contain sm:w-20 lg:w-40"
      />
      <div className="min-w-0">
        <p className="text-ui-h3 font-semibold lg:text-ui-h2">Depósito General</p>
        <p className="mt-2 text-ui-base font-normal">
          Grupo «Brigadier General Manuel Oribe» de Artillería 105 mm N.º 1
        </p>
        <p className="mt-2 hidden text-ui-base font-normal lg:block">Sistema de gestión interna</p>
      </div>
    </aside>
  );
}
