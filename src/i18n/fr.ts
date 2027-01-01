/** French dictionary — the reference shape. `*word*` renders as the italic serif word. */
export const fr = {
  lang: "fr",
  locale: "fr-FR",
  meta: {
    title: "Maison L, cuisine libanaise à Lille Gambetta",
    description:
      "Maison L, restaurant libanais familial rue Léon Gambetta à Lille. Mezzés, grillades au feu de bois, desserts. Réservation par téléphone.",
    menuTitle: "La Carte de Maison L, Lille",
    menuDescription:
      "La carte de Maison L : mezzés froids et chauds, beignets, grillades au feu de bois, desserts et boissons maison.",
  },
  a11y: {
    skip: "Aller au contenu",
    primaryNav: "Navigation principale",
    language: "Langue",
    langNames: { fr: "Français", en: "English", ar: "العربية" },
    home: "Maison L, accueil",
    phoneCall: "Appeler Maison L",
    categories: "Catégories de la carte",
  },
  nav: {
    home: "Accueil",
    carte: "La Carte",
    info: "Infos",
    reserve: "Réserver",
  },
  hero: {
    reserve: "Réserver une table",
    menu: "Découvrir la carte",
  },
  status: {
    tonight: "Ce soir",
    lunch: "Ce midi",
    from: "de",
    to: "à",
    at: "à",
    closed: "Fermé",
    reopen: "réouverture",
    tomorrow: "demain",
  },
  ticker: [
    "Cuisine libanaise",
    "Lille Gambetta",
    "Grillades au feu de bois",
    "Terrasse",
    "Jusqu'à 120 convives",
    "En famille depuis 2023",
  ],
  days: ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"],
  signatures: {
    label: "Signatures",
    title: "Les *signatures*",
    all: "Toute la carte",
    discover: "Découvrir",
  },
  reviews: {
    label: "Avis des clients",
    on: "sur",
    googleReviews: "avis Google",
    write: "Laisser un avis Google",
  },
  info: {
    title: "Infos *pratiques*",
    byPhone: "Réservations par téléphone",
    online: "Réserver en ligne",
    address: "Adresse",
    hours: "Horaires",
    directions: "Itinéraire",
    mapAlt: "Plan du quartier Gambetta, Maison L au 324 rue Léon Gambetta",
    closed: "Fermé",
    hoursNote: "Horaires indicatifs, à confirmer par téléphone.",
    privatisation: {
      label: "Privatisation ou réservation",
      line: "Jusqu'à 120 invités · privatisation partielle ou totale · *soirées lounge*",
      cta: "Réserver",
    },
    amenities: ["Terrasse", "Accès PMR", "Climatisation"],
  },
  reservation: {
    label: "Réservation",
    title: "Réserver *une table*",
    lead: "Choisissez le jour, l'heure et le nombre de couverts : votre table est confirmée tout de suite, par email.",
    points: [
      "Confirmation immédiate par email",
      "Anniversaire, allergies : laissez une note",
      "Groupes et privatisation sur demande",
    ],
    frameTitle: "Formulaire de réservation de Maison L",
  },
  footer: {
    sister: "La maison sœur\u00a0: Za'atar, boulangerie libanaise, 139 rue des Postes, 59000 Lille.",
    allergens: "Allergènes",
  },
  legal: {
    link: "Mentions légales",
    title: "Mentions *légales*",
    metaTitle: "Mentions légales de Maison L, Lille",
    metaDescription:
      "Qui édite et qui héberge le site du restaurant Maison L à Lille, et ce que deviennent vos données.",
    publisher: "Éditeur du site",
    capital: "au capital de",
    runs: ", qui exploite le restaurant Maison L.",
    tradeName: "Nom commercial\u00a0:",
    office: "Siège\u00a0:",
    registration: "Immatriculation\u00a0:",
    vat: "TVA\u00a0:",
    phone: "Téléphone\u00a0:",
    email: "Email\u00a0:",
    director: "Directeur de la publication",
    host: "Hébergeur",
    data: "Données personnelles",
    booking:
      "La réservation en ligne passe par Locabey, qui traite vos données pour le compte du restaurant. Les données utilisées, leur durée de conservation et vos droits sont expliqués dans sa",
    policy: "politique de confidentialité",
    map: "Le plan vient d'OpenStreetMap, qui reçoit votre adresse IP quand il s'affiche.",
    cookies: "Cookies",
    cookiesText:
      "Ce site n'utilise aucun cookie publicitaire ni de mesure d'audience. Si vous changez de langue, un cookie garde votre choix pendant un an.",
  },
  menuPage: {
    title: "La *Carte*",
    priceTbd: "Prix sur place",
    pieces: "pièces",
    extras: "En supplément :",
    enlargePhoto: "Agrandir la photo",
    closePhoto: "Fermer la photo",
    allergens: "Liste des allergènes disponible sur demande.",
    alcoholTitle: "Boissons alcoolisées",
    alcohol: "L'abus d'alcool est dangereux pour la santé, à consommer avec modération.",
    tags: {
      V: "Végétarien",
      VG: "Végétalien",
      SG: "Sans gluten",
      EPICE: "Épicé",
      A_PARTAGER: "À partager",
      SIGNATURE: "Signature",
    },
    tagShort: {
      V: "V",
      VG: "VG",
      SG: "SG",
      EPICE: "Épicé",
      A_PARTAGER: "À partager",
      SIGNATURE: "Signature",
    },
    back: "Retour à l'accueil",
  },
  units: { currency: "€" },
} as const;

type Widen<T> = T extends string
  ? string
  : T extends readonly (infer U)[]
    ? readonly Widen<U>[]
    : T extends object
      ? { readonly [K in keyof T]: Widen<T[K]> }
      : T;

export type Dictionary = Widen<typeof fr>;
