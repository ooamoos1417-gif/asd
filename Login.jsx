/* =====================================================================
   بيانات الحساب البنكي المعروضة في صفحة "التحويل البنكي"
   عدّل القيم التالية ببيانات حسابكم الفعلية قبل النشر
   ===================================================================== */

export const BANK_DETAILS = {
  beneficiaryName: "[سأضيفه لاحقًا]",
  bankName: "[سأضيفه لاحقًا]",
  iban: "[سأضيفه لاحقًا]",
};

export const RECEIPT_MAX_SIZE_MB = 10;
export const RECEIPT_ACCEPTED_TYPES = ["image/jpeg", "image/png", "application/pdf"];
export const RECEIPT_ACCEPTED_EXTENSIONS = [".jpg", ".jpeg", ".png", ".pdf"];

export function isReceiptFileValid(file) {
  const typeOk =
    RECEIPT_ACCEPTED_TYPES.includes(file.type) ||
    RECEIPT_ACCEPTED_EXTENSIONS.some((ext) => file.name.toLowerCase().endsWith(ext));
  const sizeOk = file.size <= RECEIPT_MAX_SIZE_MB * 1024 * 1024;
  return { valid: typeOk && sizeOk, typeOk, sizeOk };
}
