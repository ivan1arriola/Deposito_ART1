import { readFile } from "node:fs/promises";
import AxeBuilder from "@axe-core/playwright";
import { PDFDocument } from "pdf-lib";
import { expect, test, type Page, type Route } from "@playwright/test";
import type { PersonalObservacion } from "@/types/entities";

type MockRole = "ADMIN" | "DESARROLLADOR" | "READ_ONLY";

function buildPersonalList(count: number) {
  return Array.from({ length: count }, (_, index) => {
    const num = index + 1;
    const padded = String(num).padStart(2, "0");
    const ci = String(41000000 + num);
    const isFirst = num === 1;
    return {
      ci,
      apellido1: isFirst ? "Álvarez" : `Apellido${padded}`,
      apellido2: isFirst ? "Pérez" : "Silva",
      nombre1: isFirst ? "José" : `Soldado${padded}`,
      nombre2: isFirst ? "María" : null,
      telefonoContacto: null,
      esReingreso: false,
      fechaIngreso: "2022-03-01T00:00:00.000Z",
      fechaIngresoOriginal: null,
      rangoId: 10,
      bateriaId: num % 2 === 0 ? 2 : 1,
      tallas: [],
      bateria: {
        bateriaId: num % 2 === 0 ? 2 : 1,
        nombre: num % 2 === 0 ? "Batería B" : "Batería A",
        orden: num % 2 === 0 ? 2 : 1,
      },
      rango: {
        rangoId: 10,
        abreviacion: "Sdo. 1ra.",
        nombreCompleto: "Soldado de Primera",
        orden: 10,
      },
    };
  });
}

async function installSyntheticAppMocks(
  page: Page,
  options?: {
    role?: MockRole;
    onHojaMatrix?: (route: Route) => Promise<void>;
    onPersonal?: (fulfillDefault: () => Promise<void>) => Promise<void>;
  }
) {
  // Fecha fija: los mocks (fechaLimite) no deben depender del día real de ejecución.
  await page.clock.setFixedTime(new Date("2026-11-27T12:00:00.000Z"));
  const role: MockRole = options?.role ?? "ADMIN";
  const personalList = buildPersonalList(27);
  const tareas: Array<{
    tareaId: string;
    usuarioId: string;
    titulo: string;
    nota: string;
    fechaLimite: string | null;
    prioridad: "NORMAL" | "URGENTE";
    completada: boolean;
    createdAt: string;
    updatedAt: string;
  }> = [
    {
      tareaId: "t-1",
      usuarioId: "u-e2e-1",
      titulo: "Revisar botas Batería A",
      nota: "Control semanal de tallas",
      fechaLimite: "2026-12-01",
      prioridad: "NORMAL",
      completada: false,
      createdAt: "2026-11-20T10:00:00.000Z",
      updatedAt: "2026-11-20T10:00:00.000Z",
    },
  ];

  const user = {
    usuarioId: "u-e2e-1",
    username: role === "ADMIN" ? "admin_e2e" : "lectura_e2e",
    nombre: role === "ADMIN" ? "Ana" : "Luis",
    apellido: role === "ADMIN" ? "García" : "Acosta",
    rol: role,
    accountType: "SISTEMA" as const,
    mailReferencia: "deposito.e2e@art1.test",
    rango: {
      rangoId: 1,
      abreviacion: "Cap.",
      nombreCompleto: "Capitán",
      orden: 1,
    },
  };

  const json = (route: Route, body: unknown, status = 200) =>
    route.fulfill({
      status,
      contentType: "application/json; charset=utf-8",
      body: JSON.stringify(body),
    });

  await page.route("**/api/**", async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const pathname = url.pathname;
    const method = request.method();

    if (pathname === "/api/auth/session") {
      return json(route, {
        user: {
          name: user.username,
          email: user.mailReferencia,
          rol: user.rol,
          accountType: user.accountType,
        },
        expires: "2099-01-01T00:00:00.000Z",
      });
    }
    if (pathname === "/api/auth/me") return json(route, { user });
    if (pathname === "/api/db-status") return json(route, { ok: true });

    if (pathname === "/api/rangos") {
      const tipo = url.searchParams.get("tipo");
      if (tipo === "OFICIAL") {
        return json(route, [
          { rangoId: 1, abreviacion: "Cap.", nombreCompleto: "Capitán", orden: 1 },
        ]);
      }
      if (tipo === "SUBOFICIAL") {
        return json(route, [
          { rangoId: 2, abreviacion: "Sgto.", nombreCompleto: "Sargento", orden: 2 },
        ]);
      }
      return json(route, [
        { rangoId: 10, abreviacion: "Sdo. 1ra.", nombreCompleto: "Soldado de Primera", orden: 10 },
      ]);
    }

    if (pathname === "/api/baterias") {
      return json(route, [
        { bateriaId: 1, nombre: "Batería A", orden: 1 },
        { bateriaId: 2, nombre: "Batería B", orden: 2 },
      ]);
    }

    if (pathname === "/api/articulos") return json(route, []);
    if (pathname === "/api/equipos/tipos") {
      return json(route, [{ tipoEquipoId: 1, nombre: "Uniforme", orden: 1, activo: true }]);
    }
    if (pathname === "/api/equipos") {
      return json(route, [
        {
          equipoId: "eq-1",
          nombre: "Camisa Pixelada",
          tipo: "UNIFORME",
          tipoEquipoId: 1,
          activo: true,
          ordenPdf: 1,
          existenciaSie: 30,
        },
        {
          equipoId: "eq-2",
          nombre: "Botas Tácticas",
          tipo: "UNIFORME",
          tipoEquipoId: 1,
          activo: true,
          ordenPdf: 2,
          existenciaSie: 25,
        },
      ]);
    }

    if (pathname === "/api/personal") {
      if (options?.onPersonal) return options.onPersonal(() => json(route, personalList));
      return json(route, personalList);
    }
    if (pathname === "/api/oficiales-suboficiales") {
      return json(route, [
        {
          ci: "31234567",
          apellido1: "Méndez",
          apellido2: null,
          nombre1: "Carlos",
          nombre2: null,
          telefonoContacto: null,
          rangoId: 1,
          nombre: "Carlos",
          apellido: "Méndez",
          tipo: "OFICIAL",
          gradoMandoId: 1,
          gradoMando: { rangoId: 1, abreviacion: "Cap.", nombreCompleto: "Capitán", orden: 1 },
          tallas: [],
        },
      ]);
    }

    if (pathname === "/api/registros") return json(route, { total: 4 });
    if (pathname === "/api/usuarios") {
      return json(route, [
        {
          ...user,
          rangoId: 1,
          grado: "Cap.",
          mailVerificadaAt: null,
          activo: true,
          createdAt: "2026-01-01T00:00:00.000Z",
          updatedAt: "2026-01-01T00:00:00.000Z",
          personalCi: null,
        },
      ]);
    }
    if (pathname === "/api/auditoria") return json(route, []);
    if (pathname === "/api/firma-config") {
      return json(route, {
        encargadoRango: "Sgto.",
        encargadoNombre: "Encargado Depósito",
        oficialRango: "Cap.",
        oficialNombre: "Oficial S-4",
        updatedAt: null,
      });
    }

    if (pathname === "/api/stock") {
      return json(route, {
        generatedAt: "2026-11-27T12:00:00.000Z",
        resumen: [],
        historial: [],
        prestamos: [],
      });
    }

    if (pathname === "/api/movimientos/recintos") {
      return json(route, { generatedAt: "2026-11-27T12:00:00.000Z", total: 0, rows: [] });
    }

    if (pathname === "/api/hoja-matrix") {
      if (options?.onHojaMatrix) return options.onHojaMatrix(route);
      return json(route, {
        generatedAt: "2026-11-27T12:00:00.000Z",
        equipos: [
          { equipoId: "eq-1", nombre: "Camisa Pixelada" },
          { equipoId: "eq-2", nombre: "Botas Tácticas" },
        ],
        rows: personalList.slice(0, 4).map((p, idx) => ({
          ci: p.ci,
          apellido1: p.apellido1,
          apellido2: p.apellido2,
          nombre1: p.nombre1,
          nombre2: p.nombre2,
          bateria: p.bateria.nombre,
          bateriaOrden: p.bateria.orden,
          grado: p.rango.nombreCompleto,
          gradoOrden: p.rango.orden,
          gradoAbreviacion: p.rango.abreviacion,
          totales: [idx + 1, 1],
          totalGeneral: idx + 2,
        })),
      });
    }

    if (pathname === "/api/tareas") {
      if (method === "POST") {
        const payload = request.postDataJSON() as {
          titulo?: string;
          nota?: string;
          fechaLimite?: string | null;
          prioridad?: "NORMAL" | "URGENTE";
        };
        const created = {
          tareaId: `t-${Date.now()}`,
          usuarioId: "u-e2e-1",
          titulo: payload.titulo ?? "Nueva tarea",
          nota: payload.nota ?? "",
          fechaLimite: payload.fechaLimite ?? null,
          prioridad: payload.prioridad ?? "NORMAL",
          completada: false,
          createdAt: "2026-11-27T12:05:00.000Z",
          updatedAt: "2026-11-27T12:05:00.000Z",
        };
        tareas.push(created);
        return json(route, created, 201);
      }
      return json(route, tareas);
    }

    if (pathname === "/api/tareas/config") {
      return json(route, { mostrarMuneco: true });
    }

    return json(route, {});
  });
}

test.describe("Aplicación renderizada sin MUI ni Emotion", () => {
  test.use({ serviceWorkers: "block" });

  test("HTML servido y DOM carecen de data-emotion y clases .Mui*", async ({ page }) => {
    await installSyntheticAppMocks(page, { role: "ADMIN" });
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/#personal");
    await expect(page.getByRole("status").filter({ hasText: /^27 subalternos$/ })).toBeVisible();

    await expect(page.getByRole("heading", { name: "Personal subalterno" })).toBeVisible();

    const rawHtml = await page.content();
    expect(rawHtml).not.toContain("data-emotion");
    expect(rawHtml).not.toMatch(/class="[^"]*\bMui/);

    const domMuiAudit = await page.evaluate(() => {
      const emotionStyles = document.querySelectorAll("style[data-emotion]").length;
      const muiClasses = Array.from(document.querySelectorAll("*")).filter((el) =>
        typeof el.className === "string" ? /\bMui[A-Z]/.test(el.className) : false
      ).length;
      return { emotionStyles, muiClasses };
    });
    expect(domMuiAudit).toEqual({ emotionStyles: 0, muiClasses: 0 });
  });

  test("Personal ADMIN: avisos, operaciones, paginación y foco menú -> confirmar -> cancelar", async ({
    page,
  }) => {
    await installSyntheticAppMocks(page, { role: "ADMIN" });
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/#personal");
    await expect(page.getByRole("status").filter({ hasText: /^27 subalternos$/ })).toBeVisible();

    await expect(page.getByRole("heading", { name: "Personal subalterno" })).toBeVisible();

    // Avisos visibles para ADMIN (notificaciones e instalación PWA)
    await expect(page.getByText("Notificaciones admin")).toBeVisible();
    await expect(page.getByText("Instalar la aplicación")).toBeVisible({ timeout: 5000 });

    // Las cinco operaciones permanecen disponibles, tres dentro de Documentos.
    const operationsGroup = page.getByRole("group", { name: "Operaciones de personal" });
    await expect(page.getByRole("button", { name: "Registrar subalterno" })).toBeVisible();
    await expect(operationsGroup.getByRole("button", { name: "Entrega masiva" })).toBeVisible();
    const documents = operationsGroup.getByRole("button", { name: "Documentos" });
    await documents.click();
    for (const name of [
      "Imprimir hojas de entrega",
      "Enviar hojas por correo",
      "Imprimir lista por batería",
    ]) {
      await expect(page.getByRole("menuitem", { name })).toBeVisible();
    }
    await page.keyboard.press("Escape");

    // Filtros de subalternos
    const apellidoFilter = page.getByPlaceholder("Buscar apellido");
    await apellidoFilter.fill("Álvarez");
    await expect(
      page.getByRole("status").filter({ hasText: /^1 subalterno de 27$/ })
    ).toBeVisible();
    await page.getByRole("button", { name: "Limpiar filtros" }).click();
    await expect(page.getByRole("status").filter({ hasText: /^27 subalternos$/ })).toBeVisible();

    // Paginación en español
    const pagination = page.getByRole("navigation", { name: "Páginas de personal subalterno" });
    await expect(page.getByText("Mostrando 1 a 25 de 27 subalternos")).toBeVisible();
    await expect(pagination.getByRole("button", { name: "Página 1, actual" })).toBeVisible();
    const pageButton = pagination.getByRole("button", { name: "Página 1, actual" });
    const pageButtonBounds = await pageButton.boundingBox();
    expect(pageButtonBounds?.width ?? 0).toBeGreaterThanOrEqual(44);
    expect(pageButtonBounds?.height ?? 0).toBeGreaterThanOrEqual(44);
    await pagination.getByRole("button", { name: "Página siguiente" }).click();
    await expect(page.getByText("Mostrando 26 a 27 de 27 subalternos")).toBeVisible();
    await expect(pagination.getByRole("button", { name: "Página 2, actual" })).toBeVisible();
    await pagination.getByRole("button", { name: "Página anterior" }).click();
    await expect(page.getByText("Mostrando 1 a 25 de 27 subalternos")).toBeVisible();

    // Menú de fila: navegación por teclado, confirmación destructiva y retorno de foco al disparador
    const moreBtn = page.getByRole("button", {
      name: "Más acciones para Álvarez Pérez, José María",
    });
    await moreBtn.focus();
    await expect(moreBtn).toBeFocused();
    await page.keyboard.press("Enter");

    const menu = page.getByRole("menu");
    await expect(menu).toBeVisible();
    await page.keyboard.press("End");
    const borrarItem = menu.getByRole("menuitem", { name: "Borrar" });
    await expect(borrarItem).toBeFocused();
    await page.keyboard.press("Enter");

    const alertDialog = page.getByRole("alertdialog");
    await expect(alertDialog).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(alertDialog).toBeHidden();
    await expect(moreBtn).toBeFocused();
  });

  test("Observaciones de personal: error de lectura, borrador y cancelación sin escritura", async ({
    page,
  }) => {
    await installSyntheticAppMocks(page, { role: "ADMIN" });
    await page.setViewportSize({ width: 1280, height: 800 });
    const methods: string[] = [];
    const record: PersonalObservacion = {
      observacionId: "observacion-e2e",
      ci: "41000001",
      fecha: "2026-11-26",
      texto: "Observación sintética",
      createdAt: "2026-11-26T12:00:00.000Z",
    };
    await page.route(/\/api\/personal\/41000001\/observaciones(?:\/[^/]+)?$/, async (route) => {
      const method = route.request().method();
      methods.push(method);
      if (method !== "GET") {
        return route.fulfill({ status: 405, json: { error: "Escritura inesperada." } });
      }
      if (methods.length === 1) {
        return route.fulfill({ status: 500, json: { error: "Lectura de prueba no disponible." } });
      }
      return route.fulfill({ json: [record] });
    });

    await page.goto("/#personal");
    const more = page.getByRole("button", { name: "Más acciones para Álvarez Pérez, José María" });
    const open = async () => {
      await more.click();
      await page.getByRole("menuitem", { name: "Observación", exact: true }).click();
    };

    await open();
    const createDialog = page.getByRole("dialog", { name: "Registrar Observación" });
    await expect(createDialog.getByText("Lectura de prueba no disponible.")).toBeVisible();
    await createDialog.getByRole("button", { name: "Cerrar", exact: true }).last().click();
    await expect(createDialog).toBeHidden();

    await open();
    await expect(createDialog.getByText(record.texto)).toBeVisible();
    await createDialog.getByRole("button", { name: "Editar", exact: true }).click();
    const editDialog = page.getByRole("dialog", { name: "Editar Observación" });
    await expect(editDialog.getByRole("textbox", { name: "Observación", exact: true })).toHaveValue(
      record.texto
    );
    await editDialog.getByRole("button", { name: "Cancelar edición" }).click();
    await expect(
      createDialog.getByRole("textbox", { name: "Observación", exact: true })
    ).toHaveValue("");
    await createDialog.getByRole("button", { name: "Borrar", exact: true }).click();
    const confirmation = page.getByRole("alertdialog", { name: "Eliminar observación" });
    await expect(confirmation).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(confirmation).toBeHidden();
    await expect(createDialog.getByText(record.texto)).toBeVisible();
    expect(methods).toEqual(["GET", "GET"]);
  });

  test("Observaciones de personal: ignora la lectura tardía al cambiar de fila", async ({
    page,
  }) => {
    await installSyntheticAppMocks(page, { role: "ADMIN" });
    await page.setViewportSize({ width: 1280, height: 800 });
    const first = "/api/personal/41000001/observaciones";
    const second = "/api/personal/41000002/observaciones";
    const pendingFirst = Promise.withResolvers<void>();
    const pendingSecond = Promise.withResolvers<void>();
    const a: PersonalObservacion = {
      observacionId: "observacion-e2e-primera",
      ci: "41000001",
      fecha: "2026-11-25",
      texto: "Primera lectura sintética",
      createdAt: "2026-11-25T12:00:00.000Z",
    };
    const b: PersonalObservacion = {
      ...a,
      observacionId: "observacion-e2e-segunda",
      ci: "41000002",
      texto: "Segunda lectura sintética",
    };
    await page.route(`**${first}`, async (route) => {
      await pendingFirst.promise;
      await route.fulfill({ json: [a] });
    });
    await page.route(`**${second}`, async (route) => {
      await pendingSecond.promise;
      await route.fulfill({ json: [b] });
    });
    const open = async (name: RegExp, pathname: string) => {
      const requested = page.waitForRequest(
        (request) => request.method() === "GET" && new URL(request.url()).pathname === pathname
      );
      await page.getByRole("button", { name }).click();
      await page.getByRole("menuitem", { name: "Observación", exact: true }).click();
      await requested;
    };
    await page.goto("/#personal");
    const dialog = page.getByRole("dialog", { name: "Registrar Observación" });
    try {
      await open(/Más acciones para Álvarez Pérez/, first);
      await expect(dialog.getByText("Cargando observaciones...")).toBeVisible();
      await dialog.getByRole("button", { name: "Cerrar", exact: true }).last().click();
      await expect(dialog).toBeHidden();

      await open(/Más acciones para Apellido02 Silva/, second);
      await expect(dialog.getByText(/Subalterno: Apellido02 Silva/)).toBeVisible();
      const draft = dialog.getByRole("textbox", { name: "Observación", exact: true });
      await draft.fill("Borrador de la segunda fila");

      const firstResponse = page.waitForResponse(
        (response) => new URL(response.url()).pathname === first
      );
      pendingFirst.resolve();
      expect(await (await firstResponse).finished()).toBeNull();
      // Procesar la respuesta y el próximo render antes de comprobar el diálogo.
      await page.evaluate(
        () =>
          new Promise<void>((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
          )
      );
      await expect(dialog.getByText("Cargando observaciones...")).toBeVisible();
      await expect(dialog.getByText(a.texto)).toHaveCount(0);

      pendingSecond.resolve();
      await expect(dialog.getByText(b.texto)).toBeVisible();
      await expect(draft).toHaveValue("Borrador de la segunda fila");
    } finally {
      pendingFirst.resolve();
      pendingSecond.resolve();
    }
  });

  test("Observaciones de personal: conserva el borrador ante un error y recarga tras guardar o eliminar", async ({
    page,
  }) => {
    await installSyntheticAppMocks(page, { role: "ADMIN" });
    await page.setViewportSize({ width: 1280, height: 800 });
    const collection = "/api/personal/41000001/observaciones";
    const item = `${collection}/observacion-e2e`;
    const calls: Array<{ method: string; path: string; payload?: unknown }> = [];
    let records: PersonalObservacion[] = [];
    let rejectFirstSave = true;
    await page.route(/\/api\/personal\/41000001\/observaciones(?:\/[^/]+)?$/, async (route) => {
      const request = route.request();
      const method = request.method();
      const path = new URL(request.url()).pathname;
      calls.push({
        method,
        path,
        ...(request.postData() ? { payload: request.postDataJSON() } : {}),
      });
      if (method === "GET" && path === collection) return route.fulfill({ json: records });
      if (method === "POST" && path === collection && rejectFirstSave) {
        rejectFirstSave = false;
        return route.fulfill({ status: 500, json: { error: "Error de guardado sintético." } });
      }
      if ((method === "POST" && path === collection) || (method === "PUT" && path === item)) {
        const payload = request.postDataJSON() as { texto: string };
        records = [
          {
            ci: "41000001",
            observacionId: "observacion-e2e",
            fecha: "2026-11-27",
            texto: payload.texto,
            createdAt: "2026-11-27T12:00:00.000Z",
          },
        ];
        return route.fulfill({ json: records[0] });
      }
      if (method === "DELETE" && path === item) {
        records = [];
        return route.fulfill({ json: { ok: true } });
      }
      return route.fulfill({ status: 405, json: { error: "Ruta sintética inesperada." } });
    });

    await page.goto("/#personal");
    await page.getByRole("button", { name: /Más acciones para Álvarez Pérez/ }).click();
    await page.getByRole("menuitem", { name: "Observación", exact: true }).click();
    const dialog = page.getByRole("dialog", { name: "Registrar Observación" });
    const draft = dialog.getByRole("textbox", { name: "Observación", exact: true });
    const save = dialog.getByRole("button", { name: "Guardar observación" });
    await expect(dialog.getByText("Sin observaciones registradas.")).toBeVisible();
    await draft.fill("  Texto sintético  ");
    const failedSave = page.waitForResponse(
      (response) => response.status() === 500 && new URL(response.url()).pathname === collection
    );
    await save.click();
    await failedSave;
    await expect(save).toBeEnabled();
    await expect(draft).toHaveValue("  Texto sintético  ");

    await save.click();
    await expect(dialog.getByText("Texto sintético", { exact: true })).toBeVisible();
    await expect(draft).toHaveValue("");

    await dialog.getByRole("button", { name: "Editar", exact: true }).click();
    const edit = page.getByRole("dialog", { name: "Editar Observación" });
    await edit.getByRole("textbox", { name: "Observación", exact: true }).fill("Texto actualizado");
    await edit.getByRole("button", { name: "Guardar cambios" }).click();
    await expect(dialog.getByText("Texto actualizado", { exact: true })).toBeVisible();

    await dialog.getByRole("button", { name: "Borrar", exact: true }).click();
    const confirmation = page.getByRole("alertdialog", { name: "Eliminar observación" });
    await confirmation.getByRole("button", { name: "Eliminar", exact: true }).click();
    await expect(confirmation).toBeHidden();
    await expect(dialog.getByText("Sin observaciones registradas.")).toBeVisible();

    expect(calls).toEqual([
      { method: "GET", path: collection },
      {
        method: "POST",
        path: collection,
        payload: { fecha: "27/11/2026", texto: "Texto sintético" },
      },
      {
        method: "POST",
        path: collection,
        payload: { fecha: "27/11/2026", texto: "Texto sintético" },
      },
      { method: "GET", path: collection },
      { method: "PUT", path: item, payload: { fecha: "27/11/2026", texto: "Texto actualizado" } },
      { method: "GET", path: collection },
      { method: "DELETE", path: item },
      { method: "GET", path: collection },
    ]);
  });

  test("Personal READ_ONLY: respeta permisos de solo lectura y oculta acciones de escritura", async ({
    page,
  }) => {
    await installSyntheticAppMocks(page, { role: "READ_ONLY" });
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/#personal");
    await expect(page.getByRole("status").filter({ hasText: /^27 subalternos$/ })).toBeVisible();

    await expect(page.getByRole("heading", { name: "Personal subalterno" })).toBeVisible();
    await expect(page.getByText("Notificaciones admin")).toHaveCount(0);

    const operationsGroup = page.getByRole("group", { name: "Operaciones de personal" });
    await expect(operationsGroup.getByRole("button")).toHaveCount(1);
    await operationsGroup.getByRole("button", { name: "Documentos" }).click();
    for (const name of [
      "Imprimir hojas de entrega",
      "Enviar hojas por correo",
      "Imprimir lista por batería",
    ]) {
      await expect(page.getByRole("menuitem", { name })).toBeVisible();
    }
    await page.keyboard.press("Escape");
    await expect(page.getByRole("button", { name: "Registrar subalterno" })).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Entrega masiva" })).toHaveCount(0);

    const moreBtn = page.getByRole("button", {
      name: "Más acciones para Álvarez Pérez, José María",
    });
    await moreBtn.click();
    const menu = page.getByRole("menu");
    await expect(menu.getByRole("menuitem", { name: "Ver movimientos" })).toBeVisible();
    await expect(menu.getByRole("menuitem", { name: "Borrar" })).toHaveCount(0);
    await expect(menu.getByRole("menuitem", { name: "Observación", exact: true })).toHaveCount(0);
    await page.keyboard.press("Escape");
  });

  test("Búsqueda global: foco inicial, normalización sin tildes y retorno de foco con Escape", async ({
    page,
  }) => {
    await installSyntheticAppMocks(page, { role: "ADMIN" });
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/#personal");
    await expect(page.getByRole("status").filter({ hasText: /^27 subalternos$/ })).toBeVisible();

    const searchBtn = page.getByRole("button", { name: "Buscar personal" });
    await searchBtn.click();

    const searchInput = page.getByRole("textbox", { name: "Buscar por cédula o nombre" });
    await expect(searchInput).toBeFocused();

    await searchInput.fill("alvarez");
    await expect(page.getByRole("button", { name: /José Álvarez/i })).toBeVisible();

    await searchInput.fill("41000001");
    await expect(page.getByRole("button", { name: /José Álvarez/i })).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(searchInput).toBeHidden();
    await expect(searchBtn).toBeFocused();
  });

  test("Navegación: popover contraído con Escape, umbral 900 px y Hoja matriz", async ({
    page,
  }) => {
    await installSyntheticAppMocks(page, { role: "ADMIN" });
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/#personal");
    await expect(page.getByRole("status").filter({ hasText: /^27 subalternos$/ })).toBeVisible();

    // Colapsar menú y verificar Popover fuera del contenedor
    await page.getByRole("button", { name: "Colapsar menú" }).click();
    const collapsedPersonalTrigger = page
      .locator('nav[data-home-sidebar="true"]')
      .getByRole("button", { name: "Personal", exact: true });
    await expect(collapsedPersonalTrigger).toBeVisible();
    await collapsedPersonalTrigger.focus();
    await page.keyboard.press("Enter");

    const popoverRegion = page.getByRole("region", { name: "Personal", exact: true });
    await expect(popoverRegion).toBeVisible();
    const popoverBox = await popoverRegion.boundingBox();
    expect(popoverBox).not.toBeNull();
    expect(popoverBox!.width).toBeGreaterThan(150);
    const popoverPanel = page.getByRole("dialog").filter({ has: popoverRegion });
    await expect(popoverPanel).toHaveCSS("background-color", "rgb(52, 67, 58)");
    await expect(popoverPanel).toHaveCSS("font-size", "16px");
    await expect(popoverPanel).toHaveCSS("overflow-y", "auto");
    const panelBox = await popoverPanel.boundingBox();
    expect(panelBox).not.toBeNull();
    if (!panelBox) throw new Error("Panel de navegación no disponible");
    expect(panelBox.x).toBeGreaterThanOrEqual(0);
    expect(panelBox.x + panelBox.width).toBeLessThanOrEqual(1280);
    expect(panelBox.y).toBeGreaterThanOrEqual(0);
    expect(panelBox.y + panelBox.height).toBeLessThanOrEqual(800);

    // Escape cierra popover y devuelve el foco al botón disparador
    await page.keyboard.press("Escape");
    await expect(popoverRegion).toBeHidden();
    await expect(collapsedPersonalTrigger).toBeFocused();

    // Abrir Hoja Matriz desde popover
    await page.keyboard.press("Enter");
    await popoverRegion.getByRole("button", { name: "Hoja matriz" }).click();
    await expect(
      page.getByRole("heading", { name: "Hoja Matriz General de Entrega" })
    ).toBeVisible();
    await expect(page.getByText("Unidad Completa")).toBeVisible();

    // Umbral de 900 px vs 899 px
    const sidebar = page.locator('nav[data-home-sidebar="true"]');
    await page.setViewportSize({ width: 900, height: 800 });
    await expect(sidebar).toBeVisible();
    expect(Math.round((await sidebar.boundingBox())!.x)).toBe(0);

    await page.setViewportSize({ width: 899, height: 800 });
    await expect(sidebar).toBeHidden();

    const mobileTrigger = page.getByRole("button", { name: "Abrir menú" });
    await expect(mobileTrigger).toBeVisible();
    await mobileTrigger.click();
    const drawer = page.getByRole("dialog", { name: "Menú principal móvil" });
    await expect(drawer).toBeVisible();
    const box = (await drawer.boundingBox())!;
    expect(Math.round(box.x + box.width)).toBe(899);
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog", { name: "Menú principal móvil" })).toBeHidden();
  });

  test("Recordatorios: avatar en escritorio y acceso integrado en móvil", async ({ page }) => {
    await installSyntheticAppMocks(page, { role: "ADMIN" });
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/#personal");
    await expect(page.getByRole("status").filter({ hasText: /^27 subalternos$/ })).toBeVisible();

    const widgetBtn = page.getByRole("button", { name: "Recordatorios del soldado" });
    await expect(widgetBtn).toBeVisible();
    await widgetBtn.click();

    await page.getByRole("button", { name: /pendiente\(s\)/i }).click();
    await expect(page.getByText("Revisar botas Batería A")).toBeVisible();

    // El acceso móvil no debe superponer el listado ni la paginación.
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(widgetBtn).toBeHidden();
    await expect(page.getByRole("dialog", { name: "Recordatorios" })).toBeHidden();
    const mobileReminder = page.getByRole("button", { name: /^Recordatorios: / });
    await expect(mobileReminder).toBeVisible();
    await mobileReminder.click();
    await expect(page.getByRole("heading", { name: "Recordatorios", exact: true })).toBeVisible();
    await expect(page.getByText("Revisar botas Batería A")).toBeVisible();
    const drawerOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth + 1
    );
    expect(drawerOverflow).toBe(true);
  });

  test("Sweep responsive (320 a 1536 px), zoom 200%, movimiento reducido y WCAG AA", async ({
    page,
  }) => {
    await installSyntheticAppMocks(page, { role: "ADMIN" });
    await page.emulateMedia({ reducedMotion: "reduce" });

    const viewports = [320, 599, 600, 899, 900, 1200, 1536];
    await page.goto("/#personal");
    await expect(page.getByRole("status").filter({ hasText: /^27 subalternos$/ })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Personal subalterno" })).toBeVisible();

    for (const width of viewports) {
      await page.setViewportSize({ width, height: 800 });
      const overflowOk = await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth + 1
      );
      expect(overflowOk, `Sin desbordamiento horizontal en ${width}px`).toBe(true);
    }

    // Simulación equivalente a zoom al 200% sobre viewport de 1280px (ancho efectivo CSS 640px)
    await page.setViewportSize({ width: 640, height: 400 });
    const zoomOverflowOk = await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth + 1
    );
    expect(zoomOverflowOk).toBe(true);

    // Verificar prefers-reduced-motion en elemento animado
    const reducedTransitionMs = await page.evaluate(() => {
      const btn = document.querySelector("button");
      if (!btn) return 0;
      return parseFloat(getComputedStyle(btn).transitionDuration || "0") * 1000;
    });
    expect(reducedTransitionMs).toBeLessThanOrEqual(1);

    // Auditoría Axe WCAG A/AA en vista real Personal y Hoja Matriz
    await page.setViewportSize({ width: 1280, height: 800 });
    const personalAxe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
    const seriousPersonal = personalAxe.violations.filter(
      (v) => v.impact === "critical" || v.impact === "serious"
    );
    expect(seriousPersonal).toEqual([]);

    await page.goto("/#hoja_matrix");
    await expect(
      page.getByRole("heading", { name: "Hoja Matriz General de Entrega" })
    ).toBeVisible();
    const matrixAxe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
    const seriousMatrix = matrixAxe.violations.filter(
      (v) => v.impact === "critical" || v.impact === "serious"
    );
    expect(seriousMatrix).toEqual([]);
  });

  test("Hoja Matriz muestra el fallo y solo reintenta bajo pedido", async ({ page }) => {
    let matrixRequests = 0;
    await installSyntheticAppMocks(page, {
      onHojaMatrix: async (route) => {
        matrixRequests += 1;
        if (matrixRequests === 1) {
          await route.fulfill({
            status: 500,
            contentType: "application/json; charset=utf-8",
            body: JSON.stringify({ error: "Fallo de prueba de Hoja Matriz." }),
          });
          return;
        }
        await route.fulfill({
          status: 200,
          contentType: "application/json; charset=utf-8",
          body: JSON.stringify({ generatedAt: "2026-11-27T12:00:00.000Z", equipos: [], rows: [] }),
        });
      },
    });

    await page.goto("/#hoja_matrix");
    await expect(page.getByText("Fallo de prueba de Hoja Matriz.")).toBeVisible();
    await expect(page.getByRole("button", { name: "Reintentar" })).toBeVisible();
    await expect.poll(() => matrixRequests).toBe(1);
    await page.waitForTimeout(500);
    expect(matrixRequests).toBe(1);

    await page.getByRole("button", { name: "Reintentar" }).click();
    await expect(page.getByText(/Última actualización:/)).toBeVisible();
    expect(matrixRequests).toBe(2);
  });

  test("la carga inicial de catálogos conserva una Hoja Matriz que ya llegó", async ({ page }) => {
    let releasePersonal: (() => void) | undefined;
    await installSyntheticAppMocks(page, {
      onPersonal: async (fulfillDefault) => {
        await new Promise<void>((resolve) => {
          releasePersonal = resolve;
        });
        await fulfillDefault();
      },
    });

    await page.goto("/#hoja_matrix");
    await expect(
      page.getByRole("heading", { name: "Hoja Matriz General de Entrega" })
    ).toBeVisible();
    await expect(page.getByText("Unidad Completa")).toBeVisible();
    await expect.poll(() => Boolean(releasePersonal)).toBe(true);

    releasePersonal?.();
    await expect(page.getByText("Unidad Completa")).toBeVisible();
  });

  test("Dashboard en frío difiere catálogos y comparte la recarga del resumen", async ({
    page,
  }) => {
    const requestPaths: string[] = [];
    page.on("request", (request) => {
      requestPaths.push(new URL(request.url()).pathname);
    });
    await installSyntheticAppMocks(page);

    await page.goto("/");
    await expect(page.getByRole("heading", { name: "Panel operativo" })).toBeVisible();
    await expect.poll(() => requestPaths.filter((path) => path === "/api/stock").length).toBe(1);
    expect(requestPaths.filter((path) => path === "/api/personal")).toHaveLength(0);

    await page.getByRole("button", { name: "Recargar", exact: true }).click();
    await expect.poll(() => requestPaths.filter((path) => path === "/api/stock").length).toBe(2);
    expect(requestPaths.filter((path) => path === "/api/personal")).toHaveLength(0);

    await page.goto("/#personal");
    await expect(page.getByRole("heading", { name: "Personal subalterno" })).toBeVisible();
    await expect.poll(() => requestPaths.filter((path) => path === "/api/personal").length).toBe(1);
  });

  for (const role of ["ADMIN", "DESARROLLADOR", "READ_ONLY"] as const) {
    test(`Catálogo SIE: navegación y permisos de ${role} en escritorio y móvil`, async ({
      page,
    }) => {
      await installSyntheticAppMocks(page, { role });
      const metadata = {
        revision: 5,
        nombreArchivo: "referencias.xlsx",
        extension: "xlsx",
        mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        tamanoBytes: 1200,
        sha256: "hash-sintetico",
        subidoAt: "2026-11-29T12:00:00.000Z",
        subidoPor: null,
      };
      await page.route("**/api/catalogo-sie", (route) =>
        route.fulfill({ json: { catalogo: metadata } })
      );
      await page.route("**/api/catalogo-sie/vista?*", (route) =>
        route.fulfill({
          json: {
            kind: "excel",
            metadata,
            sheets: [
              {
                name: "Referencias",
                rows: Array.from({ length: 30 }, (_, index) => [`Referencia ${index + 1}`]),
                totalRowsOriginal: 30,
                totalColsOriginal: 1,
                truncated: false,
              },
            ],
            printTruncated: false,
            printLimitReason: null,
          },
        })
      );

      await page.setViewportSize({ width: 1280, height: 800 });
      await page.goto("/#personal");
      await expect(page.getByRole("heading", { name: "Personal subalterno" })).toBeVisible();
      const sidebar = page.locator('nav[data-home-sidebar="true"]');
      const entry = sidebar.getByRole("button", { name: "CATÁLOGO DEL SIE" });
      await expect(entry).toBeVisible();
      const entries = await sidebar
        .getByRole("button")
        .evaluateAll((buttons) =>
          buttons.map((button) => button.getAttribute("aria-label") ?? button.textContent?.trim())
        );
      expect(entries.indexOf("CATÁLOGO DEL SIE") + 1).toBe(entries.indexOf("Personal"));
      await entry.focus();
      await page.keyboard.press("Enter");
      await expect(page.getByRole("heading", { name: "CATÁLOGO DEL SIE" })).toBeVisible();
      await expect(page.getByText("Referencia 1", { exact: true })).toBeVisible();
      await expect(entry).toHaveAttribute("aria-current", "page");
      await expect(page.getByRole("link", { name: "Descargar original" })).toHaveAttribute(
        "href",
        "/api/catalogo-sie/archivo?revision=5"
      );
      await expect(page.getByRole("button", { name: "Imprimir catálogo" })).toBeEnabled();
      const upload = page.locator("summary", { hasText: "Subir o reemplazar catálogo" });
      if (role !== "READ_ONLY") {
        await expect(upload).toBeVisible();
        await expect(page.getByLabel("Archivo del catálogo")).toBeHidden();
        await upload.focus();
        await page.keyboard.press("Enter");
        await expect(page.getByLabel("Archivo del catálogo")).toBeVisible();
      } else {
        await expect(upload).toHaveCount(0);
        await expect(page.getByLabel("Archivo del catálogo")).toHaveCount(0);
      }

      await page.getByRole("button", { name: "Página 2" }).click();
      await expect(page.getByText("Referencia 30", { exact: true })).toBeVisible();
      await expect(page.getByText("Referencia 1", { exact: true })).toHaveCount(0);

      const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
      expect(
        axe.violations.filter((v) => v.impact === "critical" || v.impact === "serious")
      ).toEqual([]);

      await page.setViewportSize({ width: 390, height: 844 });
      await page.getByRole("button", { name: "Abrir menú" }).click();
      const mobile = page.getByRole("dialog", { name: "Menú principal móvil" });
      await expect(mobile).toBeVisible();
      const mobileEntry = mobile.getByRole("button", { name: "CATÁLOGO DEL SIE" });
      await expect(mobileEntry).toBeVisible();
      const mobileEntries = await mobile
        .getByRole("button")
        .evaluateAll((buttons) =>
          buttons.map((button) => button.getAttribute("aria-label") ?? button.textContent?.trim())
        );
      expect(mobileEntries.indexOf("CATÁLOGO DEL SIE") + 1).toBe(mobileEntries.indexOf("Personal"));
      await mobileEntry.click();
      await expect(mobile).toBeHidden();
      await expect(page.getByRole("heading", { name: "CATÁLOGO DEL SIE" })).toBeVisible();
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)
      ).toBe(true);
    });
  }

  test("Catálogo Word: vista aislada y PDF A4 vertical con todas las filas", async ({
    page,
  }, testInfo) => {
    await installSyntheticAppMocks(page, { role: "READ_ONLY" });
    const metadata = {
      revision: 6,
      nombreArchivo: "referencias.docx",
      extension: "docx",
      mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      tamanoBytes: 1200,
      sha256: "hash-sintetico",
      subidoAt: "2026-11-29T12:00:00.000Z",
      subidoPor: null,
    };
    const rows = Array.from(
      { length: 100 },
      (_, index) => `<tr><td>Referencia Word ${index + 1}</td></tr>`
    ).join("");
    const html = `<h2>Referencias</h2><p>Introducción</p><ul><li>Consulta</li></ul><table><tbody>${rows}</tbody></table><script>window.alert("activo")</script><p onclick="alert(1)">Final</p>`;

    await page.route("**/api/catalogo-sie", (route) =>
      route.fulfill({ json: { catalogo: metadata } })
    );
    await page.route("**/api/catalogo-sie/vista?*", (route) =>
      route.fulfill({
        json: {
          kind: "word",
          metadata,
          html,
          printTruncated: false,
          printLimitReason: null,
        },
      })
    );
    await page.goto("/#catalogo_sie");
    const preview = page.getByTitle("Vista previa del documento Word");
    await expect(preview).toHaveAttribute("sandbox", "");
    const frame = page.frameLocator('iframe[title="Vista previa del documento Word"]');
    await expect(frame.getByRole("heading", { name: "Referencias" })).toBeVisible();
    await expect(frame.getByText("Consulta", { exact: true })).toBeVisible();
    await expect(frame.locator("tbody tr")).toHaveCount(100);
    await expect(frame.locator("script, [onclick]")).toHaveCount(0);
    const documentHtml = await preview.getAttribute("srcdoc");
    if (!documentHtml) throw new Error("No se generó el documento Word");

    const printPage = await page.context().newPage();
    try {
      await printPage.setViewportSize({ width: 794, height: 1123 });
      await printPage.setContent(documentHtml);
      await printPage.emulateMedia({ media: "print" });
      await expect(printPage.locator("tbody tr")).toHaveCount(100);
      await expect(printPage.getByText("Referencia Word 100", { exact: true })).toBeVisible();
      await expect(printPage.getByRole("button")).toHaveCount(0);
      const pdf = await PDFDocument.load(
        await printPage.pdf({
          path: testInfo.outputPath("catalogo-sie-word-a4.pdf"),
          preferCSSPageSize: true,
          printBackground: true,
        })
      );
      expect(pdf.getPageCount()).toBeGreaterThanOrEqual(2);
      for (const printed of pdf.getPages()) {
        const size = printed.getSize();
        expect(Math.abs(size.width - 595.28)).toBeLessThan(3);
        expect(Math.abs(size.height - 841.89)).toBeLessThan(3);
      }
    } finally {
      await printPage.close();
    }
  });

  test("Catálogo PDF: descarga la revisión original sin alterar bytes ni páginas", async ({
    page,
  }) => {
    await installSyntheticAppMocks(page, { role: "READ_ONLY" });
    const original = await PDFDocument.create();
    original.addPage([595, 842]);
    original.addPage([842, 595]);
    const bytes = Buffer.from(await original.save());
    const metadata = {
      revision: 7,
      nombreArchivo: "referencias.pdf",
      extension: "pdf",
      mimeType: "application/pdf",
      tamanoBytes: bytes.length,
      sha256: "hash-sintetico",
      subidoAt: "2026-11-29T12:00:00.000Z",
      subidoPor: null,
    };
    await page.route("**/api/catalogo-sie", (route) =>
      route.fulfill({ json: { catalogo: metadata } })
    );
    await page.route("**/api/catalogo-sie/vista?*", (route) =>
      route.fulfill({ json: { kind: "pdf", metadata } })
    );
    await page.route("**/api/catalogo-sie/archivo?*", (route) => {
      const params = new URL(route.request().url()).searchParams;
      expect(params.get("revision")).toBe("7");
      const disposition = params.get("disposition") === "inline" ? "inline" : "attachment";
      return route.fulfill({
        contentType: "application/pdf",
        headers: { "Content-Disposition": `${disposition}; filename="referencias.pdf"` },
        body: bytes,
      });
    });

    await page.goto("/#catalogo_sie");
    await expect(page.getByTitle("Vista previa de referencias.pdf")).toHaveAttribute(
      "src",
      "/api/catalogo-sie/archivo?revision=7&disposition=inline"
    );
    const downloading = page.waitForEvent("download");
    await page.getByRole("link", { name: "Descargar original" }).click();
    const downloaded = await downloading;
    expect(downloaded.suggestedFilename()).toBe("referencias.pdf");
    const downloadPath = await downloaded.path();
    if (!downloadPath) throw new Error("No se descargó el archivo");
    const actual = await readFile(downloadPath);
    expect(actual.equals(bytes)).toBe(true);
    const pdf = await PDFDocument.load(actual);
    expect(pdf.getPages().map((printed) => printed.getSize())).toEqual([
      { width: 595, height: 842 },
      { width: 842, height: 595 },
    ]);
  });
});
