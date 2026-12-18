"use client";

import { useMemo, type FormEvent } from "react";
import { systemUserLabel } from "@/lib/formatters";
import { buildSearchIndex, filterSearchIndex } from "@/lib/search-index";
import { ROLE_OPTIONS, type Role, type UsuarioAdmin } from "@/types/entities";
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
          <button
            key={role}
            type="button"
            onClick={() => props.onNewRoleChange(role)}
            className={`rounded-2xl border px-4 py-3 text-left transition ${
              selected
                ? "border-stone-900 bg-stone-900 text-white shadow-lg"
                : "border-stone-300 bg-white text-stone-800 hover:border-stone-500 hover:bg-stone-50"
            }`}
          >
            <p className="text-sm font-semibold">{props.roleLabel(role)}</p>
            <p className={`mt-1 text-xs ${selected ? "text-stone-200" : "text-stone-500"}`}>
              {props.roleDescription(role)}
            </p>
            <p
              className={`mt-2 text-xs font-medium uppercase tracking-wide ${selected ? "text-stone-300" : "text-stone-400"}`}
            >
              {props.roleScope(role)}
            </p>
          </button>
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
        <select
          value={props.newUserRangoId}
          onChange={(event) => props.onNewUserRangoIdChange(event.target.value)}
          className="rounded-lg border border-stone-300 px-3 py-2 text-sm"
        >
          <option value="">Grado</option>
          {props.userRangoOptions.map((rango) => (
            <option key={`config-user-rango-${rango.rangoId}`} value={String(rango.rangoId)}>
              {`${rango.abreviacion} - ${rango.nombreCompleto}`}
            </option>
          ))}
        </select>
        <input
          value={props.newNombre}
          onChange={(event) => props.onNewNombreChange(event.target.value)}
          placeholder="Nombre"
          className="rounded-lg border border-stone-300 px-3 py-2 text-sm"
        />
        <input
          value={props.newApellido}
          onChange={(event) => props.onNewApellidoChange(event.target.value)}
          placeholder="Apellido"
          className="rounded-lg border border-stone-300 px-3 py-2 text-sm"
        />
        <input
          value={props.newUsername}
          onChange={(event) => props.onNewUsernameChange(event.target.value)}
          placeholder="Usuario"
          className="rounded-lg border border-stone-300 px-3 py-2 text-sm"
        />
      </div>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <input
          value={props.newPassword}
          onChange={(event) => props.onNewPasswordChange(event.target.value)}
          placeholder="Contraseña (mín. 8)"
          className="rounded-lg border border-stone-300 px-3 py-2 text-sm"
          type="password"
          autoComplete="new-password"
        />
        <input
          value={props.newPasswordConfirm}
          onChange={(event) => props.onNewPasswordConfirmChange(event.target.value)}
          placeholder="Repetir contraseña"
          className="rounded-lg border border-stone-300 px-3 py-2 text-sm"
          type="password"
          autoComplete="new-password"
        />
      </div>
      <input
        value={props.newMailReferencia}
        onChange={(event) => props.onNewMailReferenciaChange(event.target.value)}
        placeholder="Mail de referencia (opcional)"
        className="rounded-lg border border-stone-300 px-3 py-2 text-sm"
      />
      <SelectorRolUsuario {...props} />
      <button
        type="submit"
        disabled={!props.isAdmin}
        className="min-h-[38px] rounded-md border border-transparent bg-[var(--color-ejercito-blue)] font-semibold text-[var(--color-text-inverse)] transition-colors duration-150 enabled:hover:bg-[#002f70] disabled:cursor-not-allowed disabled:opacity-60 rounded-lg px-3 py-2 text-sm font-semibold disabled:opacity-50"
      >
        Crear usuario
      </button>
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
    <div className="rounded-lg bg-stone-100/80 p-2">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium text-stone-900">{systemUserLabel(usuario)}</p>
          <p className="mt-1 text-xs text-stone-600">
            {`Usuario: ${usuario.username}${isPersonalAccount ? " (acceso por cédula)" : ""}`}
          </p>
          <p className="text-xs text-stone-600">
            {usuario.mailReferencia
              ? `Mail de referencia: ${usuario.mailReferencia} (${usuario.mailVerificadaAt ? "verificado" : "no verificado"})`
              : "Mail de referencia: sin dato"}
          </p>
          <p className="mt-1 text-xs text-stone-500">
            {isPersonalAccount
              ? "Cuenta de personal: acceso de solo consulta a su ficha."
              : props.roleDescription(usuario.rol)}
          </p>
          <p className="text-xs text-stone-600">{usuario.activo ? "Activo" : "Inactivo"}</p>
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
      <article className="border border-[var(--color-border-subtle)] bg-linear-to-b from-[rgb(248_246_238/96%)] to-[rgb(232_228_214/98%)] shadow-[var(--shadow-xs)] rounded-2xl p-4">
        <h2 className="text-base font-semibold text-stone-900">Usuarios registrados</h2>
        <p className="mt-1 text-xs text-stone-600">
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
              <button
                key={tab.value}
                type="button"
                onClick={() => setActiveUserAccountTypeTab(tab.value)}
                className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                  isActive
                    ? "border-stone-900 bg-stone-900 text-white"
                    : "border-stone-300 bg-white text-stone-700 hover:border-stone-500 hover:bg-stone-50"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-xs ${
                    isActive ? "bg-white/20 text-white" : "bg-stone-200 text-stone-700"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
        {activeUserAccountTypeTab === "PERSONAL" ? (
          <label className="mt-3 block">
            <span className="text-xs font-semibold uppercase tracking-wide text-stone-700">
              Buscar personal
            </span>
            <input
              type="search"
              value={personalUsersSearch}
              onChange={(event) => setPersonalUsersSearch(event.target.value)}
              placeholder="Buscar por cédula, nombre, apellido, usuario o mail"
              className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
            />
          </label>
        ) : null}
        <div className="mt-3 space-y-2">
          {usuariosFiltradosPorTipo.map((usuario) => (
            <UsuarioConfigCard key={usuario.usuarioId} usuario={usuario} opciones={props} />
          ))}
          {usuariosFiltradosPorTipo.length === 0 ? (
            <p className="rounded-lg border border-stone-300 bg-stone-50 px-3 py-2 text-sm text-stone-600">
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
