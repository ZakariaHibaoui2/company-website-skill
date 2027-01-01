import type { Locale } from "@/i18n/config";
import { brand } from "./brand";

/*
  SEARCH TITLES AND DESCRIPTIONS, one per page and language (path without the language, "" = home).
  Title: 50 characters at most, the company name is added when it fits. Description: 135 to 158 characters.
  Write the words customers type (what + where), no price, no promise you cannot prove ("leader", "best", a guaranteed delay).
  The page of one service, solution, sector or area uses its own name and lead; add "/services/<slug>" here to write a better one.
*/
export const META: Record<string, Partial<Record<Locale, readonly [title: string, description: string]>>> = {
  "": {
    en: ["What you sell and where, in ten words", `${brand.name} designs, delivers and looks after its products for businesses across the country. See the range, the finished projects and request a quote online.`],
    fr: ["Ce que vous vendez et où, en dix mots", `${brand.name} conçoit, livre et entretient ses produits pour les entreprises dans tout le pays. Découvrez la gamme, les réalisations et demandez un devis.`],
    ar: ["ما تبيعه وأين، في عشر كلمات", `${brand.name}: تصميم المنتجات وتسليمها وصيانتها للمقاولات في جميع أنحاء البلاد. اكتشف المجموعة والمشاريع المنجزة واطلب عرض السعر عبر الموقع بسهولة.`],
  },
  "/products": {
    en: ["Products: the full range with filters", `The ${brand.name} catalogue: every model with its key figures, photos and data sheet. Filter by family and use, compare up to three and request a quote.`],
    fr: ["Produits : toute la gamme avec filtres", `Le catalogue ${brand.name} : chaque modèle avec ses chiffres clés, ses photos et sa fiche technique. Filtrez, comparez trois modèles et demandez un devis.`],
    ar: ["المنتجات: المجموعة الكاملة مع التصفية", `كتالوج ${brand.name}: كل طراز بأرقامه الأساسية وصوره وبطاقته التقنية. اختر حسب الفئة والاستعمال، وقارن بين ثلاثة طرازات واطلب عرض السعر.`],
  },
  "/quote": {
    en: ["Request a quote", "Request a quote in three short steps: what you need, where the site is and how to reach you. Someone from the team studies it and calls you back."],
    fr: ["Demander un devis", "Demandez un devis en trois étapes courtes : votre besoin, le lieu du site et vos coordonnées. Une personne de l'équipe l'étudie et vous rappelle."],
    ar: ["طلب عرض السعر", "اطلب عرض السعر في ثلاث خطوات قصيرة: حاجتك وموقع المشروع ومعلومات الاتصال. يدرس أحد أفراد الفريق طلبك ويعاود الاتصال بك لتوضيح التفاصيل."],
  },
  "/contact": {
    en: ["Contact us: quotes, service and questions", `Contact ${brand.name} for a quote, a problem with a product, servicing or any other question: phone, email, contact form and a map to find the address.`],
    fr: ["Contact : devis, assistance et questions", `Contactez ${brand.name} pour un devis, une panne, un entretien ou toute autre question : téléphone, e-mail, formulaire et plan d'accès à notre adresse.`],
    ar: ["اتصل بنا: عروض الأسعار والدعم والاستفسار", `تواصل مع ${brand.name} لطلب عرض سعر أو الإبلاغ عن عطل أو طلب صيانة أو طرح أي سؤال آخر: الهاتف والبريد الإلكتروني والاستمارة وخريطة العنوان.`],
  },
  "/solutions": {
    en: ["Tailored solutions for your site", `When a standard model is not enough: the tailored solutions ${brand.name} studies with you, when each one fits and exactly what it includes from start to end.`],
    fr: ["Des solutions adaptées à votre site", `Quand un modèle standard ne suffit pas : les solutions étudiées avec vous par ${brand.name}, dans quels cas elles conviennent et ce qu'elles comprennent.`],
    ar: ["حلول تناسب موقعك", `عندما لا يكفي الطراز العادي: حلول مدروسة معك من ${brand.name}، ومتى يناسب كل حل موقعك، وما الذي يشمله بالتفصيل من الدراسة إلى التشغيل.`],
  },
  "/sectors": {
    en: ["The sectors we work for", "Industry, construction, hotels and more: what matters most in each sector, the products that suit it and the finished projects you can look at in detail."],
    fr: ["Les secteurs que nous équipons", "Industrie, chantiers, hôtels et autres : ce qui compte dans chaque secteur, les produits qui conviennent et les réalisations à découvrir en détail."],
    ar: ["القطاعات التي نعمل معها", "الصناعة والأوراش والفنادق وغيرها: ما يهم في كل قطاع، والمنتجات المناسبة له، والمشاريع المنجزة التي يمكنك الاطلاع على تفاصيلها وصورها."],
  },
  "/services": {
    en: ["Services: installation, maintenance, repair", `What ${brand.name} does before and after delivery: study, installation, maintenance and repair, step by step, with a short form to request a visit.`],
    fr: ["Services : installation, entretien, réparation", `Ce que ${brand.name} fait avant et après la livraison : étude, installation, entretien et réparation, étape par étape, avec un formulaire court.`],
    ar: ["الخدمات: التركيب والصيانة والإصلاح", `ما تقوم به ${brand.name} قبل التسليم وبعده: الدراسة والتركيب والصيانة والإصلاح خطوة بخطوة، مع استمارة قصيرة لطلب زيارة أحد التقنيين لموقعك.`],
  },
  "/projects": {
    en: ["Finished projects, with photos", `Projects delivered by ${brand.name}: the need, what was supplied and photos taken on site. Filter by sector or by city to find a case close to yours.`],
    fr: ["Nos réalisations en photos", `Les projets livrés par ${brand.name} : le besoin, ce qui a été fourni et des photos prises sur place. Filtrez par secteur ou par ville pour trouver le vôtre.`],
    ar: ["مشاريع منجزة بالصور", `مشاريع سلمتها ${brand.name}: الحاجة وما تم توفيره وصور ملتقطة في الموقع. اختر حسب القطاع أو المدينة للعثور على حالة قريبة من مشروعك.`],
  },
  "/about": {
    en: ["About the company", `Who works at ${brand.name}, how the company started, what it stands for and how a product goes from the drawing to the site. Photos of the team and workshop.`],
    fr: ["L'entreprise", `Qui travaille chez ${brand.name}, comment l'entreprise est née, ce qui compte pour elle et comment un produit passe du plan au site. Photos de l'équipe.`],
    ar: ["عن الشركة", `من يعمل في ${brand.name}، وكيف بدأت الشركة، وما الذي يهمها، وكيف ينتقل المنتج من التصميم إلى الموقع. صور للفريق وللورشة أثناء العمل اليومي.`],
  },
  "/news": {
    en: ["Advice, guides and company news", `Practical guides written by the ${brand.name} team: how to choose, how to prepare the site, how to look after the product. And what is new at the company.`],
    fr: ["Conseils, guides et actualités", `Les guides pratiques de l'équipe ${brand.name} : bien choisir, préparer le site, entretenir le produit. Et ce qui se passe dans l'entreprise.`],
    ar: ["نصائح وأدلة وأخبار", `أدلة عملية يكتبها فريق ${brand.name}: كيف تختار، وكيف تجهز الموقع، وكيف تعتني بالمنتج بعد التسليم، إضافة إلى آخر أخبار الشركة ومشاركاتها.`],
  },
  "/downloads": {
    en: ["Data sheets and catalogue to download", `Every data sheet and the ${brand.name} catalogue as PDF files, listed by product family, with no form to fill in. Ask us if the document you need is missing.`],
    fr: ["Fiches techniques et catalogue à télécharger", `Toutes les fiches techniques et le catalogue ${brand.name} en PDF, classés par gamme, sans formulaire à remplir. Un document manque ? Demandez-le-nous.`],
    ar: ["تحميل البطاقات التقنية والكتالوج", `كل البطاقات التقنية وكتالوج ${brand.name} بصيغة PDF، مرتبة حسب فئة المنتجات ودون أي استمارة. إذا لم تجد الوثيقة التي تحتاجها فاطلبها منا.`],
  },
  "/legal": {
    en: ["Legal notice", `Who publishes the ${brand.name} website, who hosts it, who owns the texts and photos, and how the technical data on the product pages should be read.`],
    fr: ["Mentions légales", `Qui édite le site de ${brand.name}, qui l'héberge, à qui appartiennent les textes et les photos, et comment lire les données techniques des produits.`],
    ar: ["الإشعار القانوني", `من ينشر موقع ${brand.name} ومن يستضيفه، ولمن تعود ملكية النصوص والصور، وكيف تُقرأ البيانات التقنية المعروضة في صفحات المنتجات على هذا الموقع.`],
  },
  "/privacy": {
    en: ["Privacy policy", `What ${brand.name} does with the details you send through the forms: which data, for what purpose, for how long, and how to see, correct or delete them.`],
    fr: ["Politique de confidentialité", `Ce que ${brand.name} fait des informations envoyées par les formulaires : quelles données, dans quel but, combien de temps, et comment les corriger.`],
    ar: ["سياسة الخصوصية", `ما تفعله ${brand.name} بالمعلومات المرسلة عبر الاستمارات: ما هي البيانات، ولأي غرض، ولأي مدة، وكيف يمكنك الاطلاع عليها أو تصحيحها أو حذفها.`],
  },
  "/cookies": {
    en: ["Cookies", `What the ${brand.name} website keeps in your browser, what is only measured if you agree, and the button to change your choice whenever you want to.`],
    fr: ["Cookies", `Ce que le site de ${brand.name} garde dans votre navigateur, ce qui n'est mesuré qu'avec votre accord, et le bouton pour changer d'avis à tout moment.`],
    ar: ["ملفات تعريف الارتباط", `ما يحفظه موقع ${brand.name} في متصفحك، وما لا يُقاس إلا بموافقتك، والزر الذي يتيح لك تغيير اختيارك في أي وقت تريده أثناء تصفح الموقع.`],
  },
};
