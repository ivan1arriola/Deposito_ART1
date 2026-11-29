"use client";

import Image from "next/image";
import type { ClipboardEvent, FormEvent, KeyboardEvent } from "react";
import { LoadingOverlay } from "@/app/components/shared";

type LoginMode = "USUARIO" | "PERSONAL";

type InitMessage = {
  type: "success" | "info";
  text: string;
} | null;

type InitCredentials = {
  username: string;
  password: string;
} | null;

type LoginScreenProps = {
  status: string;
  loginMode: LoginMode;
  loginUsername: string;
  loginPassword: string;
  showLoginPassword: boolean;
  loading: boolean;
  loginLoading: boolean;
  showResetRequest: boolean;
  resetUsername: string;
  resetRequestLoading: boolean;
  resetRequestMessage: string;
  initMessage: InitMessage;
  showInitCredentials: boolean;
  initCredentials: InitCredentials;
  isLoginGlobalBusy: boolean;
  loginBusyLabel: string;
  onSelectPersonalLogin: () => void;
  onSelectSystemLogin: () => void;
  onHideInitCredentials: () => void;
  onLoginSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onLoginUsernameChange: (value: string) => void;
  onLoginUsernamePaste: (event: ClipboardEvent<HTMLInputElement>) => void;
  onLoginUsernameKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
  onLoginPasswordChange: (value: string) => void;
  onToggleLoginPasswordVisibility: () => void;
  onToggleResetRequest: () => void;
  onResetUsernameChange: (value: string) => void;
  onResetRequestSubmit: (event: FormEvent<HTMLFormElement>) => void;
};

const INPUT_CLASS =
  "min-h-[46px] w-full rounded-[9px] border border-[#c3cbd3] bg-white px-3 py-2.5 text-base text-[#17212b] transition-[border-color,box-shadow] duration-150 placeholder:text-[#7a8694] hover:border-[#a7b0ba] focus:border-[#003885] focus:shadow-[0_0_0_3px_rgb(0_56_133/11%)] focus:outline-none";

const SECONDARY_BUTTON_CLASS =
  "min-h-10 rounded-lg border border-[#c3cbd3] bg-white px-3 py-2 text-xs font-bold text-[#303b46] enabled:hover:border-[#7a8694] enabled:hover:bg-[#f7f8f9] disabled:cursor-wait disabled:opacity-60";

const MODE_BUTTON_CLASS =
  "flex min-h-[54px] flex-col items-start justify-center gap-0.5 rounded-[9px] border px-3 py-[9px] text-left transition-colors duration-150 md:min-h-[58px]";

const MODE_ACTIVE_CLASS =
  "border-[#003885]/15 bg-white text-[#003885] shadow-[0_1px_4px_rgb(0_0_0/8%)]";

const MODE_IDLE_CLASS =
  "border-transparent bg-transparent text-[#54606d] hover:bg-white/65 hover:text-[#17212b]";

export function LoginScreen({
  status,
  loginMode,
  loginUsername,
  loginPassword,
  showLoginPassword,
  loading,
  loginLoading,
  showResetRequest,
  resetUsername,
  resetRequestLoading,
  resetRequestMessage,
  initMessage,
  showInitCredentials,
  initCredentials,
  isLoginGlobalBusy,
  loginBusyLabel,
  onSelectPersonalLogin,
  onSelectSystemLogin,
  onHideInitCredentials,
  onLoginSubmit,
  onLoginUsernameChange,
  onLoginUsernamePaste,
  onLoginUsernameKeyDown,
  onLoginPasswordChange,
  onToggleLoginPasswordVisibility,
  onToggleResetRequest,
  onResetUsernameChange,
  onResetRequestSubmit,
}: LoginScreenProps) {
  const isPersonal = loginMode === "PERSONAL";
  const isBusy = loading || loginLoading;

  return (
    <main className="flex min-h-dvh items-stretch justify-center bg-[#f7f8f5] p-0 sm:items-start sm:bg-[#eef1eb] sm:p-3 md:items-center md:bg-[linear-gradient(rgb(239_242_235/92%),rgb(239_242_235/92%)),var(--background-camo-pattern)] md:p-6 md:[background-size:auto,220px_220px]">
      <section
        className="grid min-h-dvh w-full overflow-hidden bg-[#f9faf8] sm:min-h-0 sm:max-w-[560px] sm:rounded-2xl sm:border sm:border-[#17212b]/15 md:max-w-[980px] md:grid-cols-[minmax(280px,0.82fr)_minmax(0,1.18fr)] md:rounded-[20px] md:shadow-[0_18px_48px_rgb(28_35_27/16%)]"
        aria-labelledby="login-title"
      >
        <aside
          className="hidden min-h-[620px] items-center justify-center bg-[linear-gradient(160deg,#213b2a_0%,#18291f_100%)] px-[38px] py-12 text-[#f4f5f1] md:flex"
          aria-label="Identidad institucional"
        >
          <div className="flex w-full max-w-[300px] flex-col items-center gap-7 text-center">
            <Image
              src="/assets/logo-deposito.png"
              alt="Escudo del Depósito General"
              width={240}
              height={280}
              priority
              className="h-auto w-[min(100%,190px)] object-contain drop-shadow-[0_10px_20px_rgb(0_0_0/18%)]"
            />
            <div>
              <p className="mb-2.5 text-xs font-bold uppercase leading-snug tracking-[0.07em] text-[#f4f5f1]/70">
                Grupo de Artillería 105 mm N.º 1
              </p>
              <p className="text-2xl font-extrabold leading-[1.05] tracking-[-0.03em] md:text-3xl">
                Depósito General
              </p>
              <p className="mt-2.5 text-sm text-[#f4f5f1]/70">Sistema de gestión interna</p>
            </div>
          </div>
        </aside>

        <div className="mx-auto flex min-h-dvh w-full flex-col justify-center px-[18px] pb-[max(24px,env(safe-area-inset-bottom))] pt-[max(22px,env(safe-area-inset-top))] sm:min-h-0 sm:justify-start sm:px-5 sm:pb-[22px] sm:pt-6 md:max-w-[520px] md:px-[50px] md:pb-10 md:pt-12">
          <div className="mb-5 flex items-center gap-3.5 border-b border-[#e3e7eb] pb-4 sm:mb-6 sm:pb-[18px] md:hidden">
            <Image
              src="/assets/logo-deposito.png"
              alt="Escudo del Depósito General"
              width={96}
              height={112}
              priority
              className="h-auto w-[50px] sm:w-14"
            />
            <div>
              <p className="text-lg font-extrabold leading-tight text-[#17212b]">
                Depósito General
              </p>
              <p className="mt-[3px] text-xs text-[#6c7783]">Acceso al sistema</p>
            </div>
          </div>

          <div className="mb-[18px] sm:mb-5 md:mb-6">
            <p className="mb-1.5 hidden text-xs font-extrabold uppercase tracking-[0.09em] text-[#1f6728] md:block">
              Acceso seguro
            </p>
            <h1
              id="login-title"
              className="text-2xl font-extrabold leading-[1.05] tracking-[-0.035em] text-[#17212b] md:text-3xl"
            >
              Iniciar sesión
            </h1>
            <p className="mt-2.5 max-w-[38ch] text-sm leading-normal text-[#54606d]">
              Selecciona el tipo de acceso e ingresa tus datos.
            </p>
          </div>

          <div
            className="mb-6 grid grid-cols-1 gap-2 rounded-xl border border-[#d5dbe0] bg-[#eef1f3] p-[5px] md:grid-cols-2"
            role="group"
            aria-label="Tipo de acceso"
          >
            <button
              type="button"
              aria-pressed={isPersonal}
              onClick={onSelectPersonalLogin}
              className={`${MODE_BUTTON_CLASS} ${isPersonal ? MODE_ACTIVE_CLASS : MODE_IDLE_CLASS}`}
            >
              <span className="text-sm font-bold leading-tight">Personal</span>
              <span className="text-xs leading-tight opacity-75">Ingresar con cédula</span>
            </button>
            <button
              type="button"
              aria-pressed={!isPersonal}
              onClick={onSelectSystemLogin}
              className={`${MODE_BUTTON_CLASS} ${!isPersonal ? MODE_ACTIVE_CLASS : MODE_IDLE_CLASS}`}
            >
              <span className="text-sm font-bold leading-tight">Usuario del sistema</span>
              <span className="text-xs leading-tight opacity-75">Ingresar con usuario</span>
            </button>
          </div>

          {initMessage && showInitCredentials && initCredentials ? (
            <div
              className={`mb-5 rounded-[10px] border p-3.5 text-[#303b46] ${
                initMessage.type === "success"
                  ? "border-[#1f6728]/30 bg-[#1f6728]/[0.07]"
                  : "border-[#1b75aa]/30 bg-[#1b75aa]/[0.07]"
              }`}
              role="status"
            >
              <p className="text-sm font-bold">{initMessage.text}</p>
              <dl className="mt-3 grid gap-[7px] rounded-lg bg-white/70 p-2.5">
                <div className="grid grid-cols-[86px_minmax(0,1fr)] gap-2">
                  <dt className="text-xs font-bold text-[#54606d]">Usuario</dt>
                  <dd className="min-w-0 text-xs [overflow-wrap:anywhere]">
                    <code>{initCredentials.username}</code>
                  </dd>
                </div>
                <div className="grid grid-cols-[86px_minmax(0,1fr)] gap-2">
                  <dt className="text-xs font-bold text-[#54606d]">Contraseña</dt>
                  <dd className="min-w-0 text-xs [overflow-wrap:anywhere]">
                    <code>{initCredentials.password}</code>
                  </dd>
                </div>
              </dl>
              <p className="mb-2.5 mt-[9px] text-xs text-[#54606d]">
                Guarda estas credenciales en un lugar seguro.
              </p>
              <button
                type="button"
                onClick={onHideInitCredentials}
                className={SECONDARY_BUTTON_CLASS}
              >
                Entendido
              </button>
            </div>
          ) : null}

          <form onSubmit={onLoginSubmit} className="grid gap-[17px]">
            <div className="grid gap-[7px]">
              <label htmlFor="login-username" className="text-sm font-bold text-[#303b46]">
                {isPersonal ? "Cédula de identidad" : "Usuario"}
              </label>
              <input
                id="login-username"
                name="username"
                value={loginUsername}
                onChange={(event) => onLoginUsernameChange(event.target.value)}
                onPaste={onLoginUsernamePaste}
                onKeyDown={onLoginUsernameKeyDown}
                placeholder={isPersonal ? "Ej.: 12345678" : "Ingresa tu usuario"}
                inputMode={isPersonal ? "numeric" : undefined}
                pattern={isPersonal ? "[0-9]*" : undefined}
                maxLength={isPersonal ? 8 : undefined}
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                className={INPUT_CLASS}
              />
              {isPersonal ? (
                <p className="text-xs leading-snug text-[#6c7783]">
                  Escríbela sin puntos ni guiones.
                </p>
              ) : null}
            </div>

            <div className="grid gap-[7px]">
              <label htmlFor="login-password" className="text-sm font-bold text-[#303b46]">
                Contraseña
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  name="password"
                  value={loginPassword}
                  onChange={(event) => onLoginPasswordChange(event.target.value)}
                  placeholder="Ingresa tu contraseña"
                  type={showLoginPassword ? "text" : "password"}
                  autoComplete="current-password"
                  className={`${INPUT_CLASS} pr-[82px]`}
                />
                <button
                  type="button"
                  onClick={onToggleLoginPasswordVisibility}
                  aria-label={showLoginPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                  aria-pressed={showLoginPassword}
                  className="absolute right-1.5 top-1/2 min-h-[34px] min-w-[68px] -translate-y-1/2 rounded-[7px] text-xs font-bold text-[#54606d] hover:bg-[#eef1f3] hover:text-[#17212b]"
                >
                  {showLoginPassword ? "Ocultar" : "Mostrar"}
                </button>
              </div>
              {isPersonal ? (
                <p className="text-xs leading-snug text-[#6c7783]">
                  En el primer ingreso, la contraseña inicial es tu cédula.
                </p>
              ) : null}
            </div>

            <button
              type="submit"
              disabled={isBusy}
              className="mt-0.5 min-h-[46px] w-full rounded-[9px] border border-[#002f70] bg-[#003885] text-sm font-bold text-white transition-[background-color,transform] duration-150 enabled:hover:bg-[#002f70] enabled:active:translate-y-px disabled:cursor-wait disabled:opacity-60"
            >
              {isBusy ? "Ingresando…" : "Ingresar"}
            </button>
          </form>

          <p
            className="mt-3.5 min-h-5 text-xs leading-snug text-[#6c7783]"
            role="status"
            aria-live="polite"
            suppressHydrationWarning
          >
            {status}
          </p>

          {!isPersonal ? (
            <div className="mt-[3px]">
              <button
                type="button"
                onClick={onToggleResetRequest}
                className="min-h-[34px] py-[3px] text-xs font-bold text-[#003885] underline underline-offset-[3px] hover:text-[#002b66]"
                aria-expanded={showResetRequest}
              >
                {showResetRequest ? "Cancelar recuperación" : "¿Olvidaste tu contraseña?"}
              </button>

              {showResetRequest ? (
                <form
                  onSubmit={onResetRequestSubmit}
                  className="mt-2.5 grid gap-3 rounded-[10px] border border-[#d5dbe0] bg-[#f2f4f2] p-3.5"
                >
                  <div className="grid gap-[7px]">
                    <label htmlFor="reset-username" className="text-sm font-bold text-[#303b46]">
                      Usuario
                    </label>
                    <input
                      id="reset-username"
                      value={resetUsername}
                      onChange={(event) => onResetUsernameChange(event.target.value)}
                      placeholder="Ingresa tu usuario"
                      autoComplete="username"
                      autoCapitalize="none"
                      spellCheck={false}
                      className={INPUT_CLASS}
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={resetRequestLoading}
                    className={SECONDARY_BUTTON_CLASS}
                  >
                    {resetRequestLoading ? "Enviando…" : "Enviar enlace de acceso"}
                  </button>
                  {resetRequestMessage ? (
                    <p className="mt-2.5 text-xs leading-snug text-[#6c7783]" role="status">
                      {resetRequestMessage}
                    </p>
                  ) : null}
                </form>
              ) : null}
            </div>
          ) : (
            <p className="mt-2.5 text-xs leading-snug text-[#6c7783]">
              Si no puedes ingresar, solicita ayuda a un administrador del sistema.
            </p>
          )}
        </div>
      </section>

      <LoadingOverlay visible={isLoginGlobalBusy} label={loginBusyLabel} />
    </main>
  );
}
