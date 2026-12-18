"use client";

import { useMemo, type FormEvent } from "react";
import { systemUserLabel } from "@/lib/formatters";
import { buildSearchIndex, filterSearchIndex } from "@/lib/search-index";
import { ROLE_OPTIONS, type Role, type UsuarioAdmin } from "@/types/entities";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import type { RangoConfig } from "@/types/entities/RangoConfig";
import { SmallActionButton } from "../../shared";

type UserAccountType = UsuarioAdmin["accountType"];

type Props = {
  usuarios: UsuarioAdmin[];
  newUserRangoId: string;
  userRangoOptions: RangoConfig[];
  newNombre: string;
  newApellido: string;
  newUsername: string;
  newPassword: string;
  newPasswordConfirm: string;
  newMailReferencia: string;
  newRole: Role;
  onNewUserRangoIdChange: (value: string) => void;
  onNewNombreChange: (value: string) => void;
  onNewApellidoChange: (value: string) => void;
  onNewUsernameChange: (value: string) => void;
  onNewPasswordChange: (value: string) => void;
  onNewPasswordConfirmChange: (value: string) => void;
  onNewMailReferenciaChange: (value: string) => void;
  onNewRoleChange: (role: Role) => void;
  onCreateUsuario: (event: FormEvent<HTMLFormElement>) => void;
  onEditUsuario: (usuario: UsuarioAdmin) => void;
  onChangeUserRole: (usuario: UsuarioAdmin) => void;
  onChangeUserPassword: (usuario: UsuarioAdmin) => void;
  onConfirmUserEmail: (usuario: UsuarioAdmin) => void;
  onToggleUserActive: (usuario: UsuarioAdmin) => void;
  onDeleteUsuario: (usuario: UsuarioAdmin) => void;
  isAdmin: boolean;
  roleLabel: (role: Role | null | undefined) => string;
  roleDescription: (role: Role | null | undefined) => string;
  roleScope: (role: Role | null | undefined) => string;
  activeUserAccountTypeTab: UserAccountType;
  setActiveUserAccountTypeTab: (value: UserAccountType) => void;
  personalUsersSearch: string;
  setPersonalUsersSearch: (value: string) => void;
};

const USER_ACCOUNT_TYPE_TABS: Array<{ value: UserAccountType; label: string }> = [
  { value: "SISTEMA", label: "Usuarios de sistema" },
  { value: "PERSONAL", label: "Usuarios de personal" },
];

function useUsuariosProjection({
  usuarios,
  personalUsersSearch,
  activeUserAccountTypeTab,
}: Pick<Props, "usuarios" | "personalUsersSearch" | "activeUserAccountTypeTab">) {
  const usuariosSistema = useMemo(
    () => usuarios.filter((usuario) => usuario.accountType === "SISTEMA"),
    [usuarios]
  );
  const usuariosPersonal = useMemo(
    () => usuarios.filter((usuario) => usuario.accountType === "PERSONAL"),
    [usuarios]
  );
  const usuariosPersonalSearchIndex = useMemo(
    () =>
      buildSearchIndex(usuariosPersonal, {
        text: (usuario) => {
          const fullName = `${usuario.nombre} ${usuario.apellido}`;
          const invertedFullName = `${usuario.apellido}, ${usuario.nombre}`;
          return [
            usuario.personalCi ?? "",
            usuario.username,
            usuario.nombre,
            usuario.apellido,
            fullName,
            invertedFullName,
            usuario.grado,
            usuario.mailReferencia ?? "",
          ].join(" ");
        },
      }),
    [usuariosPersonal]
  );
  const personalUsersSearchTerm = personalUsersSearch.trim();
  const usuariosPersonalFiltrados = useMemo(() => {
    if (personalUsersSearchTerm === "") {
      return usuariosPersonal;
    }
    return filterSearchIndex(usuariosPersonalSearchIndex, personalUsersSearch);
  }, [usuariosPersonal, usuariosPersonalSearchIndex, personalUsersSearch, personalUsersSearchTerm]);
  const usuariosFiltradosPorTipo =
    activeUserAccountTypeTab === "SISTEMA" ? usuariosSistema : usuariosPersonalFiltrados;
  return { usuariosSistema, usuariosPersonal, personalUsersSearchTerm, usuariosFiltradosPorTipo };
}

function SelectorRolUsuario(
  props: Pick<Props, "newRole" | "onNewRoleChange" | "roleLabel" | "roleDescription" | "roleScope">
) {
  return (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
      {ROLE_OPTIONS.map((role) => {
        const selected = props.newRole === role;
        return (
          <Button
            key={role}
            type="button"
            onClick={() => props.onNewRoleChange(role)}
            variant={selected ? "primary" : "secondary"}
            aria-pressed={selected}
            className="flex-col items-start text-left"
          >
            <span className="text-ui-base font-semibold">{props.roleLabel(role)}</span>
            <span className="text-ui-aux">{props.roleDescription(role)}</span>
            <span className="text-ui-aux uppercase tracking-wide">{props.roleScope(role)}</span>
          </Button>
        );
      })}
    </div>
  );
}

function AltaUsuarioLegada(
  props: Pick<
    Props,
    | "isAdmin"
    | "newApellido"
    | "newMailReferencia"
    | "newNombre"
    | "newPassword"
    | "newPasswordConfirm"
    | "newRole"
    | "newUserRangoId"
    | "newUsername"
    | "onCreateUsuario"
    | "onNewApellidoChange"
    | "onNewMailReferenciaChange"
    | "onNewNombreChange"
    | "onNewPasswordChange"
    | "onNewPasswordConfirmChange"
    | "onNewRoleChange"
    | "onNewUserRangoIdChange"
    | "onNewUsernameChange"
    | "roleDescription"
    | "roleLabel"
    | "roleScope"
    | "userRangoOptions"
  >
) {
  return (
    <form onSubmit={props.onCreateUsuario} className="hidden mt-3 space-y-3">
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        <Select
          value={props.newUserRangoId}
          onChange={(event) => props.onNewUserRangoIdChange(event.target.value)}
        >
          <option value="">Grado</option>
          {props.userRangoOptions.map((rango) => (
            <option key={`config-user-rango-${rango.rangoId}`} value={String(rango.rangoId)}>
              {`${rango.abreviacion} - ${rango.nombreCompleto}`}
            </option>
          ))}
        </Select>
        <Input
          value={props.newNombre}
          onChange={(event) => props.onNewNombreChange(event.target.value)}
          placeholder="Nombre"
        />
        <Input
          value={props.newApellido}
          onChange={(event) => props.onNewApellidoChange(event.target.value)}
          placeholder="Apellido"
        />
        <Input
          value={props.newUsername}
          onChange={(event) => props.onNewUsernameChange(event.target.value)}
          placeholder="Usuario"
        />
      </div>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <Input
          value={props.newPassword}
          onChange={(event) => props.onNewPasswordChange(event.target.value)}
          placeholder="Contraseña (mín. 8)"

          type="password"
          autoComplete="new-password"
        />
        <Input
          value={props.newPasswordConfirm}
          onChange={(event) => props.onNewPasswordConfirmChange(event.target.value)}
          placeholder="Repetir contraseña"

          type="password"
          autoComplete="new-password"
        />
      </div>
      <Input
        value={props.newMailReferencia}
        onChange={(event) => props.onNewMailReferenciaChange(event.target.value)}
        placeholder="Mail de referencia (opcional)"
      />
      <SelectorRolUsuario {...props} />
      <Button type="submit" disabled={!props.isAdmin}>
        Crear usuario
      </Button>
    </form>
  );
}

function UsuarioConfigCard({
  usuario,
  opciones: props,
}: {
  usuario: UsuarioAdmin;
  opciones: Pick<
    Props,
    | "onChangeUserPassword"
    | "onChangeUserRole"
    | "onConfirmUserEmail"
    | "onDeleteUsuario"
    | "onEditUsuario"
    | "onToggleUserActive"
    | "roleDescription"
  >;
}) {
  const isPersonalAccount = usuario.accountType === "PERSONAL";
  return (
    <div className="rounded-[var(--radius-sm)] bg-military-subtle p-2">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-ui-base font-semibold text-military-deep">
            {systemUserLabel(usuario)}
          </p>
          <p className="mt-1 text-ui-aux text-military-muted">
            {`Usuario: ${usuario.username}${isPersonalAccount ? " (acceso por cédula)" : ""}`}
          </p>
          <p className="text-ui-aux text-military-muted">
            {usuario.mailReferencia
              ? `Mail de referencia: ${usuario.mailReferencia} (${usuario.mailVerificadaAt ? "verificado" : "no verificado"})`
              : "Mail de referencia: sin dato"}
          </p>
          <p className="mt-1 text-ui-aux text-military-muted">
            {isPersonalAccount
              ? "Cuenta de personal: acceso de solo consulta a su ficha."
              : props.roleDescription(usuario.rol)}
          </p>
          <p className="text-ui-aux text-military-muted">
            {usuario.activo ? "Activo" : "Inactivo"}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {!isPersonalAccount ? (
            <SmallActionButton
              text="Datos"
              tone="edit"
              onClick={() => props.onEditUsuario(usuario)}
            />
          ) : null}
          {!isPersonalAccount ? (
            <SmallActionButton
              text="Editar rol"
              tone="edit"
              onClick={() => props.onChangeUserRole(usuario)}
            />
          ) : null}
          <SmallActionButton
            text="Contraseña"
            tone="edit"
            onClick={() => props.onChangeUserPassword(usuario)}
          />
          {!isPersonalAccount && usuario.mailReferencia && !usuario.mailVerificadaAt ? (
            <SmallActionButton
              text="Confirmar correo"
              tone="ok"
              onClick={() => props.onConfirmUserEmail(usuario)}
            />
          ) : null}
          <SmallActionButton
            text={usuario.activo ? "Desactivar" : "Activar"}
            tone="neutral"
            onClick={() => props.onToggleUserActive(usuario)}
          />
          {!isPersonalAccount ? (
            <SmallActionButton
              text="Borrar"
              tone="delete"
              onClick={() => props.onDeleteUsuario(usuario)}
            />
          ) : null}
        </div>
      </div>
    </div>
  );
}

export function UsuariosConfigView(props: Props) {
  const {
    activeUserAccountTypeTab,
    setActiveUserAccountTypeTab,
    personalUsersSearch,
    setPersonalUsersSearch,
  } = props;
  const { usuariosSistema, usuariosPersonal, personalUsersSearchTerm, usuariosFiltradosPorTipo } =
    useUsuariosProjection(props);
  return (
    <section className="mt-6 grid grid-cols-1 gap-4">
      <article className="min-w-0 rounded-[var(--radius-md)] border border-military-border bg-military-surface p-4">
        <h2 className="text-ui-base font-semibold text-military-deep">Usuarios registrados</h2>
        <p className="mt-1 text-ui-aux text-military-muted">
          Desde esta vista puedes editar, activar, desactivar o eliminar usuarios existentes. Las
          altas nuevas se hacen desde el menú `Configuración`.
        </p>
        <AltaUsuarioLegada {...props} />
        <div className="mt-3 flex flex-wrap gap-2">
          {USER_ACCOUNT_TYPE_TABS.map((tab) => {
            const isActive = activeUserAccountTypeTab === tab.value;
            const count =
              tab.value === "SISTEMA" ? usuariosSistema.length : usuariosPersonal.length;

            return (
              <Button
                key={tab.value}
                type="button"
                onClick={() => setActiveUserAccountTypeTab(tab.value)}
                variant={isActive ? "primary" : "secondary"}
                aria-pressed={isActive}
              >
                <span>{tab.label}</span>
                <span className="rounded-full px-1.5 py-0.5 text-ui-aux">{count}</span>
              </Button>
            );
          })}
        </div>
        {activeUserAccountTypeTab === "PERSONAL" ? (
          <label className="mt-3 block">
            <span className="text-ui-aux font-semibold uppercase tracking-wide text-military-deep">
              Buscar personal
            </span>
            <Input
              type="search"
              value={personalUsersSearch}
              onChange={(event) => setPersonalUsersSearch(event.target.value)}
              placeholder="Buscar por cédula, nombre, apellido, usuario o mail"
              className="mt-1 w-full"
            />
          </label>
        ) : null}
        <div className="mt-3 space-y-2">
          {usuariosFiltradosPorTipo.map((usuario) => (
            <UsuarioConfigCard key={usuario.usuarioId} usuario={usuario} opciones={props} />
          ))}
          {usuariosFiltradosPorTipo.length === 0 ? (
            <p className="rounded-[var(--radius-sm)] border border-military-border bg-military-subtle px-3 py-2 text-ui-base text-military-muted">
              {activeUserAccountTypeTab === "SISTEMA"
                ? "No hay usuarios de sistema para mostrar."
                : personalUsersSearchTerm
                  ? "No hay coincidencias para esa búsqueda en usuarios de personal."
                  : "No hay usuarios de personal para mostrar."}
            </p>
          ) : null}
        </div>
      </article>
    </section>
  );
}
