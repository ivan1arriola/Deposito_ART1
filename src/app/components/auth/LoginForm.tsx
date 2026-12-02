import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import type { LoginScreenProps } from "./LoginScreenProps";

type LoginFormProps = Pick<
  LoginScreenProps,
  | "loginMode"
  | "loginUsername"
  | "loginPassword"
  | "showLoginPassword"
  | "loading"
  | "loginLoading"
  | "onLoginSubmit"
  | "onLoginUsernameChange"
  | "onLoginUsernamePaste"
  | "onLoginUsernameKeyDown"
  | "onLoginPasswordChange"
  | "onToggleLoginPasswordVisibility"
>;

export function LoginForm(props: LoginFormProps) {
  const isPersonal = props.loginMode === "PERSONAL";
  const isBusy = props.loading || props.loginLoading;

  return (
    <form onSubmit={props.onLoginSubmit} className="grid gap-4">
      <div className="min-w-0">
        <label htmlFor="login-username" className="text-ui-base font-semibold text-military-deep">
          {isPersonal ? "Cédula de identidad" : "Usuario"}
        </label>
        <Input
          id="login-username"
          name="username"
          value={props.loginUsername}
          onChange={(event) => props.onLoginUsernameChange(event.target.value)}
          onPaste={props.onLoginUsernamePaste}
          onKeyDown={props.onLoginUsernameKeyDown}
          placeholder={isPersonal ? "Ej.: 12345678" : "Ingresa tu usuario"}
          inputMode={isPersonal ? "numeric" : undefined}
          pattern={isPersonal ? "[0-9]*" : undefined}
          maxLength={isPersonal ? 8 : undefined}
          autoComplete="username"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="next"
          aria-describedby={isPersonal ? "login-ci-hint" : undefined}
        />
        {isPersonal ? (
          <p id="login-ci-hint" className="mt-1 text-ui-aux text-military-muted">
            Escríbela sin puntos ni guiones.
          </p>
        ) : null}
      </div>
      <div className="min-w-0">
        <label htmlFor="login-password" className="text-ui-base font-semibold text-military-deep">
          Contraseña
        </label>
        <div className="flex min-w-0 items-center gap-2">
          <Input
            id="login-password"
            name="password"
            value={props.loginPassword}
            onChange={(event) => props.onLoginPasswordChange(event.target.value)}
            placeholder="Ingresa tu contraseña"
            type={props.showLoginPassword ? "text" : "password"}
            autoComplete="current-password"
            enterKeyHint="go"
            aria-describedby={isPersonal ? "login-password-hint" : undefined}
            className="min-w-0 flex-1"
          />
          <Button
            variant="secondary"
            onClick={props.onToggleLoginPasswordVisibility}
            aria-label={props.showLoginPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
            aria-pressed={props.showLoginPassword}
            className="mt-1 shrink-0 px-2 text-ui-aux"
          >
            {props.showLoginPassword ? "Ocultar" : "Mostrar"}
          </Button>
        </div>
        {isPersonal ? (
          <p id="login-password-hint" className="mt-1 text-ui-aux text-military-muted">
            En el primer ingreso, la contraseña inicial es tu cédula.
          </p>
        ) : null}
      </div>
      <Button type="submit" busy={isBusy} className="w-full">
        {isBusy ? "Ingresando…" : "Ingresar"}
      </Button>
    </form>
  );
}
