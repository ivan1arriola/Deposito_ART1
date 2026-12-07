import { Button } from "@/components/ui/Button";
import type { LoginScreenProps } from "./LoginScreenProps";

type LoginInitialCredentialsProps = Pick<
  LoginScreenProps,
  "initMessage" | "showInitCredentials" | "initCredentials" | "onHideInitCredentials"
>;

export function LoginInitialCredentials({
  initMessage,
  showInitCredentials,
  initCredentials,
  onHideInitCredentials,
}: LoginInitialCredentialsProps) {
  if (!initMessage || !showInitCredentials || !initCredentials) return null;

  return (
    <section
      role="status"
      className={`mb-4 min-w-0 rounded-[var(--radius-md)] border p-3 ${
        initMessage.type === "success"
          ? "border-status-success bg-status-success-soft text-status-success"
          : "border-status-info bg-status-info-soft text-status-info"
      }`}
    >
      <p className="text-ui-base font-semibold">{initMessage.text}</p>
      <dl className="mt-3 grid gap-2 rounded-[var(--radius-sm)] bg-military-surface p-3 text-military-deep">
        <div className="min-w-0">
          <dt className="text-ui-aux font-semibold">Usuario</dt>
          <dd className="text-ui-base [overflow-wrap:anywhere]">
            <code>{initCredentials.username}</code>
          </dd>
        </div>
        <div className="min-w-0">
          <dt className="text-ui-aux font-semibold">Contraseña</dt>
          <dd className="text-ui-base [overflow-wrap:anywhere]">
            <code>{initCredentials.password}</code>
          </dd>
        </div>
      </dl>
      <p className="my-3 text-ui-aux">Guarda estas credenciales en un lugar seguro.</p>
      <Button variant="secondary" onClick={onHideInitCredentials}>
        Entendido
      </Button>
    </section>
  );
}
