import { brand } from "@/site/brand";

/*
  WORDS OF THE STAFF AREA. The source texts are French; EN holds the English ones. brand.staffLanguage picks the language.
  Another language: add a map like EN and choose it below. {0}, {1}… are replaced by the values given to _().
*/
const EN: Record<string, string> = {
  /* navigation and general */
  "Demandes": "Requests", "Demande": "Request", "Produits": "Products", "Réalisations": "Projects", "Articles": "Articles", "Statistiques": "Statistics",
  "Contenu du site": "Site content", "Suivi": "Follow-up", "Aller au contenu": "Skip to content", "Menu": "Menu", "Back-office": "Staff area", "{0}, demandes": "{0}, requests",
  "Fermer le menu": "Close menu", "Ouvrir le menu": "Open menu", "Plier ou déplier le menu": "Fold or unfold the menu", "Mon compte": "My account", "Voir le site": "View the site",
  "Se déconnecter": "Sign out", "à traiter": "to handle", "Aussi en ligne": "Also online", "Seul en ligne": "Only you online", "Connexion…": "Connecting…", "Reconnexion…": "Reconnecting…",
  "Administrateur": "Administrator", "Équipe": "Team", "en direct": "live", "hors ligne": "offline", "lit la demande n° {0}": "reading request no. {0}",
  "Annuler": "Cancel", "Supprimer": "Delete", "Fermer": "Close", "Réessayer": "Try again", "Recharger": "Reload", "Chargement": "Loading", "Chargement…": "Loading…",
  "Erreur": "Error", "Cette page n'a pas pu s'afficher": "This page could not be shown",
  "Les données ne sont pas perdues. Réessayez ; si le problème continue, prévenez la personne qui gère le site.": "Nothing is lost. Try again; if it keeps happening, tell the person who manages the site.",
  "Introuvable": "Not found", "Cet élément n'existe plus": "This item no longer exists", "Il a peut-être été supprimé par un collègue.": "A colleague may have deleted it.", "Retour aux demandes": "Back to requests",
  "Connexion perdue": "Connection lost", " à {0}": " at {0}", "Les demandes affichées datent de ce moment. Reconnexion automatique en cours.": "The requests shown are from that moment. Reconnecting automatically.",
  "Raccourci : touche /": "Shortcut: / key", "Effacer la recherche": "Clear search",

  /* sign-in */
  "Connexion": "Sign in", "Espace équipe": "Staff area", "Demandes des clients, catalogue et contenus du site": "Customer requests, catalogue and site content", "Accès réservé à l'équipe.": "For staff only.",
  "Retour au site": "Back to the site", "{0}, retour au site": "{0}, back to the site", "E-mail": "Email", "Mot de passe": "Password", "Masquer le mot de passe": "Hide password", "Afficher le mot de passe": "Show password",
  "Se connecter": "Sign in", "Indiquez votre e-mail.": "Enter your email.", "Indiquez votre mot de passe.": "Enter your password.", "Cet e-mail n'a pas le bon format.": "This email address is not valid.",
  "Trop de tentatives. Réessayez dans 15 minutes.": "Too many attempts. Try again in 15 minutes.", "E-mail ou mot de passe incorrect.": "Wrong email or password.",
  "Connexion impossible pour le moment. Réessayez dans un instant.": "Sign-in is not possible right now. Try again in a moment.", "Pas de connexion réseau. Vérifiez votre réseau puis réessayez.": "No network connection. Check it, then try again.",

  /* statuses, kinds, stored values */
  "Nouvelles": "New", "Nouvelle": "New", "Contactées": "Contacted", "Contactée": "Contacted", "Devis envoyé": "Quote sent", "Gagnées": "Won", "Gagnée": "Won", "Perdues": "Lost", "Perdue": "Lost",
  "Devis": "Quote", "Rappel": "Callback", "Contact": "Contact", "SAV": "Support", "Newsletter": "Newsletter",
  "Demande de devis": "Quote request", "Demande de rappel": "Callback request", "Message de contact": "Contact message", "Demande d'assistance": "Support request", "Inscription newsletter": "Newsletter sign-up",
  "Urgent": "Urgent", "Sous un mois": "Within a month", "Sous trois mois": "Within three months", "Plus tard": "Later", "Matin": "Morning", "Après-midi": "Afternoon", "Peu importe": "Any time",
  "Français": "French", "Anglais": "English", "Arabe": "Arabic", "Demande {0}": "Request {0}",
  "à l'instant": "just now", "{0} min": "{0} min", "{0} h": "{0} h", "{0} j": "{0} d", "Nouveau": "New", "Sans réponse depuis {0}": "No answer for {0}", "Sans suite depuis {0}": "No follow-up for {0}",

  /* board */
  "Plus récentes": "Newest first", "Plus anciennes": "Oldest first", "Dernière activité": "Last activity", "Nom, A à Z": "Name, A to Z", "Rechercher une demande": "Search requests", "Nom, société, téléphone, ville": "Name, company, phone, city",
  "Télécharger les demandes affichées (Excel)": "Download the requests shown (Excel)", "Exporter": "Export", "Affichage": "View", "Tableau": "Board", "Liste": "List", "Filtres": "Filters", "Type de demande": "Type of request",
  "Tous les types": "All types", "Personne assignée": "Assigned person", "Toute l'équipe": "Whole team", "Mes demandes": "My requests", "Non assignées": "Unassigned", "Non assignée": "Unassigned", "À relancer": "To follow up",
  "Nouvelles sans réponse depuis 48 h, contactées ou devis sans suite depuis 7 jours": "New for 48 h without an answer, contacted or quoted for 7 days without follow-up", "Trier": "Sort", "Tri de la liste": "Order of the list",
  "{0} sur {1} demandes": "{0} of {1} requests", "Effacer les filtres": "Clear filters", "Les demandes n'ont pas pu être chargées": "The requests could not be loaded",
  "Le serveur ne répond pas ou le réseau est coupé. Une nouvelle tentative se fait toute seule ; vous pouvez aussi recharger la page.": "The server does not answer or the network is down. It tries again by itself; you can also reload the page.",
  "Aucune demande pour l'instant": "No requests yet", "Les demandes de devis, de rappel, de contact et de SAV envoyées depuis le site arrivent ici en direct, sans recharger la page.": "Quote, callback, contact and support requests sent from the site arrive here live, without reloading.",
  "Aucune demande ne correspond": "No matching request", "Essayez un autre nom ou un numéro de téléphone, ou retirez un filtre.": "Try another name or a phone number, or remove a filter.", "Statut affiché": "Status shown",
  "Glissez une demande ici": "Drag a request here", "Aucune demande": "No requests", "{0} de plus": "{0} more", "Chargement des demandes": "Loading requests",
  "Au clavier : flèches pour passer d'une demande à l'autre, Entrée pour ouvrir, Maj + flèche gauche ou droite pour changer le statut.": "Keyboard: arrows move between requests, Enter opens, Shift + left or right changes the status.",
  "« {0} »": "“{0}”", "n° {0}": "no. {0}", "{0} a supprimé la demande {1}": "{0} deleted request {1}", "Demande {0} supprimée": "Request {0} deleted", "{0} : {1}": "{0}: {1}",
  "N°": "No.", "Reçue": "Received", "Type": "Type", "Statut": "Status", "Nom": "Name", "Société": "Company", "Téléphone": "Phone", "Ville": "City", "Secteur": "Sector", "Quantité": "Quantity", "Usage": "Use", "Délai": "Timing",
  "Modèle": "Model", "Langue": "Language", "Assignée à": "Assigned to", "Message": "Message", "Notes": "Notes",

  /* list */
  "non renseigné": "not given", "Afficher {0} demandes de plus": "Show {0} more requests", "Client": "Customer", "Besoin": "Need", "Modifiée": "Changed", "{0} consulte": "{0} is viewing", "Statut de {0}": "Status of {0}",

  /* card and panel */
  ", avec pièce jointe": ", with attachment", "Reçue le {0}": "Received {0}", ", reçue il y a": ", received", "consulte": "is viewing", "consultent": "are viewing", "Modifié par {0}, {1}": "Changed by {0}, {1}", "modifié par {0}, {1}": "changed by {0}, {1}",
  "Actions pour {0}": "Actions for {0}", "Changer le statut": "Change status", "Ouvrir la fiche": "Open details", "Demande introuvable": "Request not found", "Elle a peut-être été supprimée par un collègue.": "A colleague may have deleted it.",
  "Créneau préféré": "Preferred time", "Langue du client": "Customer's language", "Envoyée depuis": "Sent from", "Exemple (démo)": "Sample (demo)", "{0} n° {1}, reçue le {2}": "{0} no. {1}, received {2}", "Fermer la fiche": "Close details",
  "consulte aussi cette demande": "is also viewing this request", "consultent aussi cette demande": "are also viewing this request", "Appeler": "Call", "{0}, votre demande n° {1}": "{0}, your request no. {1}", "Pièce jointe": "Attachment",
  "Personne": "Nobody", "Je m'en occupe": "I'll handle it", "Message du client": "Customer's message", "Détails": "Details", "Copier le numéro": "Copy number", "Copié": "Copied", "Historique": "History",
  "L'historique n'a pas pu être chargé.": "The history could not be loaded.", "Chargement de l'historique": "Loading history", "Site web": "Website", "Supprimer la demande": "Delete request", "Supprimer la demande de {0} ?": "Delete the request from {0}?",
  "Les coordonnées, les notes et l'historique seront effacés pour toute l'équipe. Cette action est définitive.": "Contact details, notes and history will be erased for the whole team. This cannot be undone.",
  "Notes internes": "Internal notes", "Enregistrement…": "Saving…", "Enregistré": "Saved", "Non enregistré": "Not saved", "Enregistrées en quittant le champ": "Saved when you leave the field",
  "Ce qui a été dit au client, prochaine étape": "What the customer was told, next step", "Votre texte n'a pas été enregistré": "Your text was not saved", "Le champ montre la version enregistrée. Voici la vôtre :": "The field shows the saved version. Here is yours:",
  "(vide)": "(empty)", "Garder les deux": "Keep both", "Remplacer par la mienne": "Replace with mine", "Enregistrer ma version": "Save my version", "Ignorer la mienne": "Discard mine",
  "Demande reçue": "Request received", "Statut : {0}": "Status: {0}", "Assignée à {0}": "Assigned to {0}", "Assignation retirée": "Assignment removed", "Notes modifiées": "Notes changed",

  /* live messages */
  "Un collègue": "A colleague", "cette demande": "this request", "Le statut reste « {0} ».": "The status stays “{0}”.", "Votre texte n'est pas perdu : choisissez la version à garder dans la fiche.": "Your text is not lost: choose the version to keep in the details.",
  "Votre modification a été annulée.": "Your change was cancelled.", "{0} a modifié « {1} » juste avant vous": "{0} changed “{1}” just before you", "{0} Vérifiez la version à jour puis recommencez si besoin.": "{0} Check the current version, then try again if needed.",
  "Modification non enregistrée": "Change not saved", "Le serveur n'a pas répondu correctement. La carte est revenue à son état précédent.": "The server did not answer correctly. The card is back to its previous state.",
  "« {0} » marquée gagnée": "“{0}” marked as won", "La modification n'a pas pu être envoyée et a été annulée. Réessayez quand le réseau revient.": "The change could not be sent and was cancelled. Try again when the network is back.",
  "Suppression impossible": "Could not delete", "La demande n'a pas été supprimée. Réessayez dans un instant.": "The request was not deleted. Try again in a moment.",

  /* content lists and forms */
  "produit": "product", "réalisation": "project", "article": "article", "Ajouter un produit": "Add a product", "Ajoutez le premier modèle de la gamme.": "Add the first model of the range.", "Brouillons": "Drafts", "Ajouter une réalisation": "Add a project",
  "Ajoutez un premier chantier avec ses photos.": "Add a first project with its photos.", "Écrire un article": "Write an article", "Écrivez un premier article.": "Write a first article.", "Publié": "Published", "Brouillon": "Draft",
  "Rechercher dans {0}": "Search {0}", "Modèle ou nom": "Model or name", "Titre ou ville": "Title or city", "Titre": "Title", "Publication": "Publishing", "Tous": "All", "Publiés": "Published", "Rien ne correspond": "Nothing matches",
  "Essayez un autre mot ou affichez tous les éléments.": "Try another word or show everything.", "Tout afficher": "Show all", "Rien ici pour l'instant": "Nothing here yet", "Sans photo": "No photo", "À confirmer": "To confirm",
  "Données indicatives, à confirmer": "Sample data, to be confirmed", "Modifié le {0}": "Changed {0}",
  "français": "French", "anglais": "English", "arabe": "Arabic", "Nouveau produit": "New product", "Nouvelle réalisation": "New project", "Nouvel article": "New article", "ce produit": "this product", "cette réalisation": "this project", "cet article": "this article",
  "Modifier": "Edit", "Session expirée": "Session expired", "Reconnectez-vous dans un autre onglet, puis enregistrez de nouveau : votre texte est toujours là.": "Sign in again in another tab, then save again: your text is still here.",
  "Enregistrement refusé": "Not saved", "Erreur du serveur. Votre texte est toujours là, réessayez.": "Server error. Your text is still here, try again.", "Créé": "Created", "Visible maintenant sur le site.": "Now visible on the site.",
  "Gardé en brouillon, invisible sur le site.": "Kept as a draft, not visible on the site.", "Pas de connexion": "No connection", "Votre texte est toujours là : enregistrez quand le réseau revient.": "Your text is still here: save when the network is back.",
  "Supprimé": "Deleted", "Réessayez dans un instant.": "Try again in a moment.", "Sans titre": "Untitled", "Modifications non enregistrées": "Unsaved changes", "Enregistré à {0}": "Saved at {0}", "Pas encore créé": "Not created yet", "À jour": "Up to date",
  "Un collègue a modifié cette fiche": "A colleague changed this item",
  "Elle a été enregistrée par quelqu'un d'autre pendant que vous l'aviez ouverte. Votre texte est toujours ici. Pour comparer, ouvrez la fiche dans un autre onglet. Vous pouvez aussi remplacer sa version par la vôtre.": "Someone else saved it while you had it open. Your text is still here. To compare, open the item in another tab. You can also replace their version with yours.",
  "Garder ma page ouverte": "Keep my page open", "Remplacer par ma version": "Replace with my version", "Retour : {0}": "Back: {0}", "Voir sur le site": "View on the site", "Créer": "Create", "Enregistrer": "Save",
  "Un champ est à corriger.": "One field needs correcting.", "{0} champs sont à corriger.": "{0} fields need correcting.", "Voir le premier": "Go to the first", "Langue des textes": "Language of the texts", "{0} à traduire": "{0} to translate", "textes à traduire": "texts to translate",
  "Cette langue sert de secours quand une traduction manque.": "This language is used when a translation is missing.", "Textes à traduire en {0} : {1}.": "Texts to translate into {0}: {1}.", "Tout est traduit en {0}.": "Everything is translated into {0}.",
  "Actuellement": "Currently", "Prend effet à l'enregistrement.": "Takes effect when you save.", "Le site affiche une petite mention.": "The site shows a small note.", "Supprimer « {0} » ?": "Delete “{0}”?",
  "La page disparaît du site et les textes de toutes les langues sont effacés. Pour la cacher sans rien perdre, désactivez plutôt la publication.": "The page disappears from the site and its texts are erased in every language. To hide it without losing anything, switch off publishing instead.",
  "Quitter sans enregistrer ?": "Leave without saving?", "Rester ici": "Stay here", "Quitter sans enregistrer": "Leave without saving", "Vos dernières modifications ne sont pas enregistrées et seront perdues.": "Your latest changes are not saved and will be lost.",
  ", en": ", in", "obligatoire": "required", "Texte en {0} : {1}": "Text in {0}: {1}",
  "Code modèle": "Model code", "Identité": "Identity", "Non traduit.": "Not translated.", "Adresse (slug)": "Address (slug)", "Minuscules et tirets.": "Lower case and hyphens.", "Nom affiché": "Displayed name", "Résumé": "Summary", "Gamme": "Range", "Classement": "Classification",
  "Caractéristiques": "Specifications", "Laissez vide si la valeur n'est pas confirmée.": "Leave empty if the value is not confirmed.", "Photos": "Photos", "Fiche PDF": "PDF sheet", "Chemin public, ex. /downloads/modele.pdf": "Public path, e.g. /downloads/model.pdf",
  "Ordre d'affichage": "Display order", "Données indicatives (à confirmer)": "Sample data (to be confirmed)", "Publié sur le site": "Published on the site", "Client (laisser vide si confidentiel)": "Client (leave empty if confidential)", "Contenu": "Content", "Solution": "Solution", "Date": "Date",
  "Exemple (à remplacer)": "Sample (to be replaced)", "Catégorie": "Category", "Conseils": "Advice", "Guides": "Guides", "Actualités": "News", "Date de publication": "Publication date", "Chapô": "Introduction",
  "Texte (Markdown : ## titre, **gras**, - liste)": "Text (Markdown: ## title, **bold**, - list)", "Image de couverture": "Cover picture",
  "Le texte dans la langue principale est obligatoire.": "The text in the main language is required.", "Texte trop long.": "Text too long.", "Ce champ est obligatoire.": "This field is required.", "Indiquez un nombre.": "Enter a number.", "Choisissez une valeur de la liste.": "Choose a value from the list.",
  "Minuscules, chiffres et tirets uniquement.": "Lower case, digits and hyphens only.", "Date au format AAAA-MM-JJ.": "Date as YYYY-MM-DD.", "Mois au format AAAA-MM.": "Month as YYYY-MM.", "Cette adresse est déjà utilisée par un autre élément.": "This address is already used by another item.",

  /* photos */
  "Ajoutées": "Added", "Exemples": "Samples", "« {0} » n'a pas été ajoutée": "“{0}” was not added", "Erreur réseau, réessayez.": "Network error, try again.", "Photo {0}": "Photo {0}", "Principale": "Main", "Couverture": "Cover", "Avancer la photo {0}": "Move photo {0} forward", "Avancer": "Move forward",
  "Reculer la photo {0}": "Move photo {0} back", "Reculer": "Move back", "Retirer la photo {0}": "Remove photo {0}", "Retirer": "Remove", "Aucune photo choisie.": "No photo chosen.", "Choisir dans la photothèque": "Choose from the library", "Changer de photo": "Change photo", "Choisir une photo": "Choose a photo",
  "Photothèque": "Photo library", "Dossier": "Folder", "Toutes ({0})": "All ({0})", "Terminé": "Done", "Envoi…": "Uploading…", "Importer une photo": "Upload a photo", "Aucun fichier reçu.": "No file received.", "Image trop lourde (15 Mo maximum).": "Picture too large (15 MB maximum).",
  "Format accepté : JPG, PNG, WebP, AVIF.": "Accepted formats: JPG, PNG, WebP, AVIF.", "Image illisible.": "Unreadable picture.",

  /* statistics */
  "Formulaires envoyés": "Forms sent", "Clics « Appeler »": "Clicks on “Call”", "Clics WhatsApp": "WhatsApp clicks", "Fiches PDF téléchargées": "PDF sheets downloaded", "Période": "Period", "{0} jours": "{0} days", "Chiffres de la période": "Figures of the period", "Demandes reçues": "Requests received",
  "Pages vues": "Page views", "Contacts depuis le site": "Contacts from the site", "Formulaires, appels et WhatsApp": "Forms, calls and WhatsApp", "Contacts pour 100 pages vues": "Contacts per 100 page views", "Pages vues par jour": "Page views per day",
  "Seuls les visiteurs qui acceptent les cookies sont comptés : le trafic réel est plus élevé.": "Only visitors who accept cookies are counted: real traffic is higher.", " Mesure commencée le {0}.": " Measuring since {0}.", "Aucune visite enregistrée sur cette période.": "No visits recorded in this period.",
  "Demandes reçues, par statut actuel": "Requests received, by current status", "Demandes reçues, par type": "Requests received, by type", "Aucune demande sur la période. Les exemples de démonstration ne sont pas comptés.": "No requests in this period. Demo samples are not counted.", "Actions sur le site": "Actions on the site",
  "Fiches les plus téléchargées": "Most downloaded sheets", "Pages les plus vues": "Most viewed pages", "Pas encore de visites.": "No visits yet.", "Pas de période précédente": "No previous period", "{0} les {1} jours d'avant": "{0} in the {1} days before", "Aucune donnée.": "No data.",
  "Pages vues par jour, {0} jours. Maximum {1}, le {2}. Flèches gauche et droite pour lire chaque jour.": "Page views per day, {0} days. Highest {1}, on {2}. Left and right arrows read each day.", "Pages vues : {0}, {1}": "Page views: {0}, {1}", "Voir les chiffres en tableau": "Show the figures as a table", "Jour": "Day",
};

const words = brand.staffLanguage === "fr" ? null : EN;
/** Region used for the dates and numbers of the staff area. */
export const staffLocale = brand.staffLanguage === "fr" ? "fr-FR" : "en-GB";
export const _ = (text: string, ...values: (string | number)[]): string =>
  (words?.[text] ?? text).replace(/\{(\d)\}/g, (m, i) => (values[i] === undefined ? m : String(values[i])));
