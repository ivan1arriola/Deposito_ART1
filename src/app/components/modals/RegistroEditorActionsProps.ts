export interface RegistroEditorActionsProps {
  saving: boolean;
  isRectificacion: boolean;
  canPrintReceipt: boolean;
  onAddItem: () => void;
  onSubmit: () => void;
  onSubmitAndPrint: () => void;
}
