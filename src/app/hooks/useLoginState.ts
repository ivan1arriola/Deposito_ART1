"use client";

import { useCallback, useState } from "react";
import type { ClipboardEvent, FormEvent, KeyboardEvent as ReactKeyboardEvent } from "react";
import { requestPasswordResetHandler } from "@/lib/handlers-auth";

export type LoginMode = "USUARIO" | "PERSONAL";

export function useLoginState(onStatusChange: (message: string) => void) {
  const [loginMode, setLoginMode] = useState<LoginMode>("PERSONAL");
  const [loginUsername, setLoginUsername] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const { closeRecovery, ...recovery } = useLoginRecovery(loginMode, loginUsername, onStatusChange);

  const sanitizeLoginCi = useCallback((value: string) => value.replace(/\D+/g, "").slice(0, 8), []);

  const handleLoginUsernameChange = useCallback(
    (value: string) => {
      if (loginMode === "PERSONAL") {
        setLoginUsername(sanitizeLoginCi(value));
        return;
      }
      setLoginUsername(value);
    },
    [loginMode, sanitizeLoginCi]
  );

  const handleLoginUsernamePaste = useCallback(
    (event: ClipboardEvent<HTMLInputElement>) => {
      if (loginMode !== "PERSONAL") return;
      event.preventDefault();
      const pasted = event.clipboardData.getData("text");
      setLoginUsername(sanitizeLoginCi(pasted));
    },
    [loginMode, sanitizeLoginCi]
  );

  const handleLoginUsernameKeyDown = useCallback(
    (event: ReactKeyboardEvent<HTMLInputElement>) => {
      if (loginMode !== "PERSONAL") return;

      const allowedKeys = [
        "Backspace",
        "Delete",
        "ArrowLeft",
        "ArrowRight",
        "Home",
        "End",
        "Tab",
        "Enter",
      ];
      if (allowedKeys.includes(event.key) || event.ctrlKey || event.metaKey || event.altKey) return;

      if (!/^[0-9]$/.test(event.key)) {
        event.preventDefault();
      }
    },
    [loginMode]
  );

  const handleSelectPersonalLogin = useCallback(() => {
    setLoginMode("PERSONAL");
    closeRecovery();
  }, [closeRecovery]);

  const handleSelectSystemLogin = useCallback(() => {
    setLoginMode("USUARIO");
    closeRecovery();
  }, [closeRecovery]);

  return {
    loginMode,
    setLoginMode,
    loginUsername,
    setLoginUsername,
    loginPassword,
    setLoginPassword,
    showLoginPassword,
    setShowLoginPassword,
    loginLoading,
    setLoginLoading,
    handleLoginUsernameChange,
    handleLoginUsernamePaste,
    handleLoginUsernameKeyDown,
    handleSelectPersonalLogin,
    handleSelectSystemLogin,
    ...recovery,
  };
}

function useLoginRecovery(
  loginMode: LoginMode,
  loginUsername: string,
  onStatusChange: (message: string) => void
) {
  const [showResetRequest, setShowResetRequest] = useState(false);
  const [resetUsername, setResetUsername] = useState("");
  const [resetRequestLoading, setResetRequestLoading] = useState(false);
  const [resetRequestMessage, setResetRequestMessage] = useState("");

  const closeRecovery = useCallback(() => {
    setShowResetRequest(false);
    setResetRequestMessage("");
  }, []);

  const handleToggleResetRequest = useCallback(() => {
    setShowResetRequest((current) => !current);
    setResetRequestMessage("");
    setResetUsername((current) => current || loginUsername.trim());
  }, [loginUsername]);

  const requestPasswordReset = useCallback(
    async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      if (resetRequestLoading) return;
      if (loginMode === "PERSONAL") {
        setResetRequestMessage(
          "Las cuentas de personal no usan enlace por mail. Solicita cambio al administrador."
        );
        return;
      }

      const username = resetUsername.trim();
      if (username === "") {
        setResetRequestMessage("Ingresa tu usuario para recibir el enlace.");
        return;
      }

      setResetRequestLoading(true);
      setResetRequestMessage("");
      try {
        const result = await requestPasswordResetHandler(username, {
          onError: (message) => {
            setResetRequestMessage(message);
            onStatusChange(message);
          },
        });
        setResetRequestMessage(result.message);
        onStatusChange(result.message);
      } catch {
        // El handler ya publicó el error. El finally libera la pantalla.
        return;
      } finally {
        setResetRequestLoading(false);
      }
    },
    [loginMode, resetRequestLoading, resetUsername, onStatusChange]
  );

  return {
    showResetRequest,
    resetUsername,
    setResetUsername,
    resetRequestLoading,
    resetRequestMessage,
    closeRecovery,
    handleToggleResetRequest,
    requestPasswordReset,
  };
}
