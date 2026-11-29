import Image from "next/image";

export function AppShellBrand({ collapsed = false }: { collapsed?: boolean }) {
  return (
    <div
      className={`flex min-w-0 flex-1 items-center gap-2 ${collapsed ? "justify-center" : ""}`}
    >
      <Image
        src="/assets/logo-deposito.png"
        alt="Escudo institucional"
        width={40}
        height={48}
        className="h-10 w-8 shrink-0 object-contain"
      />
      {!collapsed ? (
        <div className="min-w-0 flex-1">
          <p className="text-[1rem] leading-tight font-semibold text-white">Depósito General</p>
          <p
            className="text-[0.8rem] leading-normal font-normal text-military-border"
            title="Grupo Brigadier General Manuel Oribe de Artillería 105mm No. 1"
          >
            Grupo de Artillería N.º 1
          </p>
        </div>
      ) : null}
    </div>
  );
}
