import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import type { LoginScreenProps } from "./LoginScreenProps";

type LoginRecoveryProps = Pick<
  LoginScreenProps,
  | "loginMode"
  | "showResetRequest"
  | "resetUsername"
  | "resetRequestLoading"
  | "resetRequestMessage"
  | "onToggleResetRequest"
  | "onResetUsernameChange"
  | "onResetRequestSubmit"
>;

export function LoginRecovery(props: LoginRecoveryProps) {
  if (props.loginMode === "PERSONAL") {
    return (
      <p className="mt-2 text-ui-aux text-military-muted">
        Si no puedes ingresar, solicita ayuda a un administrador del sistema.
      </p>
    );
  }

  return (
    <div className="mt-2 border-t border-military-border pt-3">
      <Button
        variant="secondary"
        className="w-full"
        onClick={props.onToggleResetRequest}
        aria-expanded={props.showResetRequest}
        aria-controls="login-recovery"
      >
        {props.showResetRequest ? "Cancelar recuperación" : "¿Olvidaste tu contraseña?"}
      </Button>
      <div id="login-recovery" hidden={!props.showResetRequest}>
        {props.showResetRequest ? (
          <form
            onSubmit={props.onResetRequestSubmit}
            className="mt-3 grid gap-3 rounded-[var(--radius-md)] border border-military-border bg-military-subtle p-3"
          >
            <label
              htmlFor="reset-username"
              className="text-ui-base font-semibold text-military-deep"
            >
              Usuario
              <Input
                id="reset-username"
                name="username"
                value={props.resetUsername}
                onChange={(event) => props.onResetUsernameChange(event.target.value)}
                placeholder="Ingresa tu usuario"
                autoComplete="username"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                enterKeyHint="send"
              />
            </label>
            <Button type="submit" busy={props.resetRequestLoading}>
              {props.resetRequestLoading ? "Enviando…" : "Enviar enlace de acceso"}
            </Button>
            {props.resetRequestMessage ? (
              <p role="status" className="break-words text-ui-base text-military-muted">
                {props.resetRequestMessage}
              </p>
            ) : null}
          </form>
        ) : null}
      </div>
    </div>
  );
}
