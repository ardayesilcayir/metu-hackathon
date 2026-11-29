/**
 * Basit kişisel bilgi örüntüsü tespiti. Eşleşirse mesaj içeriği saklanmaz.
 * Amaç: e-posta, telefon, TC kimlik no, açık adres kalıplarını yakalamak.
 */
const PATTERNS: RegExp[] = [
  /[\w.+-]+@[\w-]+\.[\w.]+/i, // e-posta
  /(\+90|0)?\s?\(?5\d{2}\)?[\s-]?\d{3}[\s-]?\d{2}[\s-]?\d{2}/, // cep telefonu
  /\b\d{11}\b/, // TC kimlik numarası
  /\b(mahallesi|mah\.|sokak|sok\.|caddesi|cad\.|apartman|apt\.)\b.*\b(no|numara)\b/i, // adres
  /\b(adım|soyadım|ismim|adım soyadım)\s+[A-ZÇĞİÖŞÜ][a-zçğıöşü]+/u, // "adım Ali"
];

export function containsPii(text: string): boolean {
  return PATTERNS.some((p) => p.test(text));
}

export const PII_WARNING =
  "Mesajında kişisel bilgi (ad, telefon, e-posta, adres gibi) olabilir. Bu mesaj kaydedilmedi. Lütfen kişisel bilgi olmadan tekrar yaz.";
