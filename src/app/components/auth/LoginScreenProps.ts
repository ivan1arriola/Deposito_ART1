import type { ClipboardEvent, FormEvent, KeyboardEvent } from "react";

type LoginMode = "USUARIO" | "PERSONAL";

type InitMessage = {
  type: "success" | "info";
  text: string;
} | null;

type InitCredentials = {
  username: string;
  password: string;
} | null;

export type LoginScreenProps = {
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
