import { useBulkDeliveryPdf } from "./useBulkDeliveryPdf";
import { useBulkDeliveryEmail } from "./useBulkDeliveryEmail";

export function useBulkDelivery(
  count: number,
  referenceEmail: string,
  setStatus: (message: string) => void
) {
  const pdf = useBulkDeliveryPdf(count, setStatus);
  const email = useBulkDeliveryEmail(count, pdf.bulkDeliveryPdfLoading, referenceEmail, setStatus);
  return { ...pdf, ...email };
}
