import type { Text } from "@/i18n/config";
import { brand } from "./brand";

/*
  LEGAL PAGES. A sound starting point, not legal advice: have them read by someone who knows the law of the country,
  and complete what is between square brackets. Identity details come from brand.legal.
*/
export type LegalDoc = { title: Text; summary: Text; sections: { h: Text; body: Text }[] };
const TODO = { en: "[TO BE COMPLETED]", fr: "[À COMPLÉTER]", ar: "[يُستكمل]" };
const v = (key: keyof typeof brand.legal, l: "en" | "fr" | "ar") => brand.legal[key] ?? TODO[l];
const N = brand.name;

export const LEGAL: Record<"legal" | "privacy" | "cookies", LegalDoc> = {
  legal: {
    title: { en: "Legal notice", fr: "Mentions légales", ar: "الإشعار القانوني" },
    summary: { en: "Who publishes this site, who hosts it and how to reach us.", fr: "Qui édite ce site, qui l'héberge et comment nous joindre.", ar: "من ينشر هذا الموقع ومن يستضيفه وكيف تتواصل معنا." },
    sections: [
      { h: { en: "Publisher", fr: "Éditeur", ar: "الناشر" }, body: {
        en: `${N}. Legal entity: ${v("entity", "en")}. Registration: ${v("registration", "en")}. Tax number: ${v("taxId", "en")}. Share capital: ${v("capital", "en")}. Publication director: ${v("publisher", "en")}.`,
        fr: `${N}. Forme juridique : ${v("entity", "fr")}. Immatriculation : ${v("registration", "fr")}. Identifiant fiscal : ${v("taxId", "fr")}. Capital social : ${v("capital", "fr")}. Directeur de la publication : ${v("publisher", "fr")}.`,
        ar: `${N}. الشكل القانوني: ${v("entity", "ar")}. السجل التجاري: ${v("registration", "ar")}. التعريف الضريبي: ${v("taxId", "ar")}. رأس المال: ${v("capital", "ar")}. مدير النشر: ${v("publisher", "ar")}.` } },
      { h: { en: "Hosting", fr: "Hébergement", ar: "الاستضافة" }, body: { en: `Host: ${v("host", "en")}.`, fr: `Hébergeur : ${v("host", "fr")}.`, ar: `المستضيف: ${v("host", "ar")}.` } },
      { h: { en: "Intellectual property", fr: "Propriété intellectuelle", ar: "الملكية الفكرية" }, body: {
        en: `Texts, photos and logos on this site belong to ${N} or to their authors. Any reproduction requires written permission. Other brands mentioned belong to their owners.`,
        fr: `Les textes, photos et logos de ce site appartiennent à ${N} ou à leurs auteurs. Toute reproduction demande une autorisation écrite. Les autres marques citées appartiennent à leurs propriétaires.`,
        ar: `النصوص والصور والشعارات في هذا الموقع ملك لـ ${N} أو لأصحابها. يتطلب أي نسخ إذنا كتابيا. العلامات الأخرى المذكورة ملك لأصحابها.` } },
      { h: { en: "Technical data", fr: "Données techniques", ar: "البيانات التقنية" }, body: {
        en: `Specifications marked as indicative are for information only. Only a signed quote binds ${N}.`,
        fr: `Les caractéristiques marquées comme indicatives sont données à titre d'information. Seul le devis signé engage ${N}.`,
        ar: `الخصائص المشار إليها كبيانات إرشادية مقدمة للإعلام فقط. لا يُلزم ${N} إلا عرض السعر الموقع.` } },
    ],
  },
  privacy: {
    title: { en: "Privacy policy", fr: "Politique de confidentialité", ar: "سياسة الخصوصية" },
    summary: { en: "We only use your details to answer your request. We never sell them.", fr: "Nous utilisons vos coordonnées seulement pour répondre à votre demande. Nous ne les vendons pas.", ar: "نستعمل معلوماتك فقط للرد على طلبك، ولا نبيعها أبدا." },
    sections: [
      { h: { en: "Data collected", fr: "Données collectées", ar: "البيانات المجمعة" }, body: {
        en: "Through the forms: name, company, phone, email, city, sector, need, optional attachment. With your consent: page views and clicks on the call buttons and forms.",
        fr: "Via les formulaires : nom, société, téléphone, e-mail, ville, secteur, besoin, pièce jointe éventuelle. Avec votre accord : pages vues et clics sur les boutons d'appel et les formulaires.",
        ar: "عبر الاستمارات: الاسم، الشركة، الهاتف، البريد الإلكتروني، المدينة، القطاع، الحاجة، ومرفق اختياري. وبموافقتك: مشاهدات الصفحات والنقرات على أزرار الاتصال والاستمارات." } },
      { h: { en: "Purpose and retention", fr: "Finalité et durée", ar: "الغرض ومدة الحفظ" }, body: {
        en: `To handle your request and contact you about it. Retention period: ${TODO.en}.`,
        fr: `Traiter votre demande et vous recontacter à ce sujet. Durée de conservation : ${TODO.fr}.`,
        ar: `معالجة طلبك والتواصل معك بشأنه. مدة الحفظ: ${TODO.ar}.` } },
      { h: { en: "Your rights", fr: "Vos droits", ar: "حقوقك" }, body: {
        en: `You may see, correct or delete your data, or object to its use, by writing to the address on the contact page. Applicable law and authority: ${TODO.en}.`,
        fr: `Vous pouvez consulter vos données, les corriger, les faire supprimer ou vous opposer à leur usage en écrivant à l'adresse indiquée sur la page contact. Loi applicable et autorité : ${TODO.fr}.`,
        ar: `يمكنك الاطلاع على بياناتك أو تصحيحها أو حذفها أو الاعتراض على استعمالها بمراسلتنا على العنوان المبين في صفحة الاتصال. القانون المطبق والهيئة المختصة: ${TODO.ar}.` } },
    ],
  },
  cookies: {
    title: { en: "Cookies", fr: "Cookies", ar: "ملفات تعريف الارتباط" },
    summary: { en: "Without your consent, no audience measurement is sent. You can change your mind at any time.", fr: "Sans votre accord, aucune mesure d'audience n'est envoyée. Vous pouvez changer d'avis à tout moment.", ar: "بدون موافقتك لا يُرسل أي قياس للزيارات. يمكنك تغيير رأيك في أي وقت." },
    sections: [
      { h: { en: "Necessary", fr: "Nécessaires", ar: "الضرورية" }, body: {
        en: "Stored in your browser: your cookie choice, your recent searches, the products you compare and whether films are paused. They never leave your device.",
        fr: "Stockés dans votre navigateur : votre choix de cookies, vos recherches récentes, les produits que vous comparez et la pause des films. Ils ne quittent pas votre appareil.",
        ar: "تُحفظ في متصفحك: اختيارك لملفات تعريف الارتباط، وعمليات بحثك الأخيرة، والمنتجات التي تقارنها، وإيقاف المقاطع. لا تغادر جهازك." } },
      { h: { en: "Audience measurement", fr: "Mesure d'audience", ar: "قياس الزيارات" }, body: {
        en: "If you accept: page views, clicks on the call buttons, downloads and form submissions. The data stays on our own server, with no third party.",
        fr: "Si vous l'acceptez : pages vues, clics sur les boutons d'appel, téléchargements et envois de formulaires. Les données restent sur notre serveur, sans service tiers.",
        ar: "إذا وافقت: مشاهدات الصفحات والنقرات على أزرار الاتصال والتحميلات وإرسال الاستمارات. تبقى البيانات على خادمنا دون أي طرف ثالث." } },
      { h: { en: "Third-party content", fr: "Contenus tiers", ar: "محتوى الأطراف الثالثة" }, body: {
        en: "The map on the contact page may set its own cookies. The videos on this site are hosted on our own server and set none.",
        fr: "La carte de la page contact peut déposer ses propres cookies. Les vidéos du site sont hébergées sur notre serveur et n'en déposent pas.",
        ar: "قد تضع الخريطة في صفحة الاتصال ملفاتها الخاصة. مقاطع الفيديو مستضافة على خادمنا ولا تضع أي ملفات." } },
    ],
  },
};
