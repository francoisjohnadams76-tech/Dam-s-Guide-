/* Dam's Guide: app prive. Login Google, apwobasyon pa administratè, done sou Firebase (Firestore). */
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth, onAuthStateChanged, GoogleAuthProvider, signInWithPopup, signOut } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import {
  initializeFirestore, getFirestore, persistentLocalCache, persistentMultipleTabManager,
  doc, getDoc, setDoc, updateDoc, deleteDoc, addDoc, collection, onSnapshot, serverTimestamp,
  writeBatch, terminate, clearIndexedDbPersistence, query, where
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyD6aNisgFExlygSy9h-q_1Y8plfm642O54",
  authDomain: "dam-s-guide.firebaseapp.com",
  projectId: "dam-s-guide",
  storageBucket: "dam-s-guide.firebasestorage.app",
  messagingSenderId: "397188829899",
  appId: "1:397188829899:web:f47a88bebe0ff2e46d414e"
};
/* Administratè a: sèl imèl sa a ka apwouve itilizatè ak ajoute kote. Li dwe menm ak règ Firestore yo. */
const ADMIN_EMAIL = "francoisjohnadams76@gmail.com";

const fbApp = initializeApp(firebaseConfig);
const auth = getAuth(fbApp);
let db;
try {
  db = initializeFirestore(fbApp, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) });
} catch (e) {
  db = getFirestore(fbApp);
}

const DEPS = [
  { id: "ouest", n: "Ouest", cl: "Port-au-Prince", lat: 18.5944, lng: -72.3074 },
  { id: "artibonite", n: "Artibonite", cl: "Gonaïves", lat: 19.4451, lng: -72.6896 },
  { id: "nord", n: "Nord", cl: "Cap-Haïtien", lat: 19.7578, lng: -72.2042 },
  { id: "nord-est", n: "Nord-Est", cl: "Fort-Liberté", lat: 19.658, lng: -71.839 },
  { id: "nord-ouest", n: "Nord-Ouest", cl: "Port-de-Paix", lat: 19.9394, lng: -72.8306 },
  { id: "centre", n: "Centre", cl: "Hinche", lat: 19.15, lng: -72.0167 },
  { id: "sud", n: "Sud", cl: "Les Cayes", lat: 18.2, lng: -73.75 },
  { id: "sud-est", n: "Sud-Est", cl: "Jacmel", lat: 18.2342, lng: -72.5347 },
  { id: "grandanse", n: "Grand'Anse", cl: "Jérémie", lat: 18.65, lng: -74.1167 },
  { id: "nippes", n: "Nippes", cl: "Miragoâne", lat: 18.4439, lng: -73.0889 }
];
/* Komin yo, chef-lieu an premye. */
const COMM = {
  "ouest": ["Port-au-Prince", "Delmas", "Carrefour", "Pétion-Ville", "Kenscoff", "Gressier", "Tabarre", "Cité Soleil", "Croix-des-Bouquets", "Thomazeau", "Ganthier", "Fonds-Verrettes", "Cornillon", "Arcahaie", "Cabaret", "Léogâne", "Petit-Goâve", "Grand-Goâve", "Anse-à-Galets", "Pointe-à-Raquette"],
  "artibonite": ["Gonaïves", "Ennery", "L'Estère", "Gros-Morne", "Anse-Rouge", "Terre-Neuve", "Marmelade", "Saint-Michel-de-l'Attalaye", "Saint-Marc", "Verrettes", "La Chapelle", "Dessalines", "Desdunes", "Grande-Saline", "Petite-Rivière de l'Artibonite"],
  "nord": ["Cap-Haïtien", "Limonade", "Quartier-Morin", "Plaine-du-Nord", "Milot", "Acul-du-Nord", "Limbé", "Port-Margot", "Bas-Limbé", "Pilate", "Plaisance", "Borgne", "Dondon", "Grande-Rivière-du-Nord", "Bahon", "Saint-Raphaël", "Pignon", "Ranquitte", "La Victoire"],
  "nord-est": ["Fort-Liberté", "Ferrier", "Perches", "Ouanaminthe", "Capotille", "Mont-Organisé", "Vallières", "Carice", "Mombin-Crochu", "Trou-du-Nord", "Caracol", "Sainte-Suzanne", "Terrier-Rouge"],
  "nord-ouest": ["Port-de-Paix", "Bassin-Bleu", "Chansolme", "Jean-Rabel", "Môle-Saint-Nicolas", "Baie-de-Henne", "Bombardopolis", "Saint-Louis-du-Nord", "Anse-à-Foleur", "La Tortue"],
  "centre": ["Hinche", "Maïssade", "Cerca-la-Source", "Thomassique", "Mirebalais", "Saut-d'Eau", "Boucan-Carré", "Lascahobas", "Belladère", "Savanette", "Thomonde", "Cerca-Carvajal"],
  "sud": ["Les Cayes", "Torbeck", "Chantal", "Camp-Perrin", "Maniche", "Île-à-Vache", "Port-Salut", "Saint-Jean-du-Sud", "Arniquet", "Aquin", "Cavaillon", "Saint-Louis-du-Sud", "Roche-à-Bateaux", "Port-à-Piment", "Chardonnières", "Les Anglais", "Tiburon", "Côteaux"],
  "sud-est": ["Jacmel", "Cayes-Jacmel", "Marigot", "La Vallée", "Bainet", "Côtes-de-Fer", "Belle-Anse", "Anse-à-Pitres", "Thiotte", "Grand-Gosier"],
  "grandanse": ["Jérémie", "Abricots", "Bonbon", "Chambellan", "Moron", "Roseaux", "Anse-d'Hainault", "Dame-Marie", "Les Irois", "Corail", "Pestel", "Beaumont"],
  "nippes": ["Miragoâne", "Petite-Rivière-de-Nippes", "Fonds-des-Nègres", "Paillant", "Anse-à-Veau", "L'Asile", "Petit-Trou-de-Nippes", "Plaisance-du-Sud", "Arnaud", "Baradères", "Grand-Boucan"]
};

/* ---------- langues ---------- */
const T = {
  ht: {
    nav_cat: "Kategori", nav_dep: "Depatman", nav_home: "Home", nav_loc: "Lokalizasyon", nav_info: "Info",
    c_hop: "Lopital", c_uni: "Inivèsite", c_res: "Restoran ak Bar", c_lek: "Lekòl", c_leg: "Legliz", c_biz: "Biznis ak magazen", c_otl: "Otèl", c_ist: "Lye istorik", c_pol: "Komisarya", c_etn: "Létan", c_riv: "Rivyè", c_plj: "Plaj", c_mer: "Lanmè", c_lak: "Lak", c_gro: "Gwòt",
    search_ph: "Chèche yon kote, kategori, komin...", search_aria: "Rechèch",
    cat_title: "Kategori", cat_sub: "Chwazi kalite kote w ap chèche a.", n_places: "{n} kote",
    cat_list_sub: "{n} kote nan tout peyi a, pi pre a anlè.", cat_empty: "Poko gen kote anrejistre nan kategori sa a.",
    dep_title: "Depatman", dep_sub: "Chwazi yon depatman pou w wè komin yo ak kote ki ladan yo.", dep_row: "Chef-lieu: {cl} · {n} komin",
    lbl_commune: "Komin", lbl_cat: "Kategori", all: "Tout", cl_note: "chef-lieu depatman an",
    dep_empty: "Poko gen done pou {c}.", dep_empty_cat: "Poko gen done pou {c} nan kategori sa a.", see_cl: "Wè done chef-lieu a ({c})",
    loc_title: "Lokalizasyon", online: "Online", offline: "San entènèt (offline)", you_are: "Kote ou ye", nearest: "Vil ki pi pre",
    btn_gps: "Jwenn pozisyon mwen kounye a", btn_busy: "Y ap chèche pozisyon ou...", or_city: "Oswa chwazi vil ki pi pre w", choose: "Chwazi...",
    pick_place: "Chwazi yon kote pou wè distans ak adrès", find_ph: "Chèche yon kote", none: "Pa gen kote ki koresponn.",
    no_gps: "Aparèy sa a pa gen GPS. Chwazi yon vil nan lis la.", gps_ok: "Pozisyon ou mete ajou.",
    gps_fail: "GPS la pa disponib. Aksepte pèmisyon lokalizasyon an, oswa chwazi vil ki pi pre w nan lis la.", gps_label: "Pozisyon aktyèl ou",
    info_sub: "Jwenn kote ki enpòtan toupre w nan tout peyi Dayiti.", version: "Vèsyon", mode: "Mòd", mode_v: "Pi fò fonksyon mache san entènèt",
    places: "Kote anrejistre", depts: "Depatman", communes: "Komin", owner: "Pwopriyetè app la", name: "Non", phone: "Telefòn", email: "Imèl", language: "Lang",
    info_note: "Entènèt sèvi pou konekte w ak pou mete done yo ajou. Rès la fonksyone sou aparèy la.",
    dist_from: "Distans depi {p}", by_car: "an machin", on_foot: "a pye", address: "Adrès", commune: "Komin", dept: "Depatman", resp: "Responsab",
    color: "Koulè", category: "Kategori", position: "Pozisyon", copy: "Kopye", copied: "Kopye!", na: "Poko ranpli", example: "Egzanp",
    ex_note: "", close: "Fèmen",
    search_res: "{n} rezilta pou “{q}”, pi pre a anlè.", search_none: "Pa gen rezilta. Eseye yon lòt mo.",
    min: "min", hr: "è", skip: "Sote",
    ask1: "Kikote ou ye?", ask2: "Ki kote ou vle ale?", ask3: "Kisa ou vle dekouvri?",
    inst_btn: "Enstale app la", inst_hint: "Nan Chrome: peze meni ⋮ epi chwazi “Enstale app la” (oswa “Ajoute sou ekran dakèy”).", inst_ios: "Sou iPhone: peze bouton Pataje, epi chwazi “Ajoute sou ekran dakèy”.",
    fb_avi: "Bay yon avi", fb_kritik: "Kite yon kritik", fb_title: "Mesaj pou pwopriyetè a", fb_ph: "Ekri mesaj ou la...", fb_send: "Voye", fb_done: "Mèsi! Mesaj ou an voye.", fb_queued: "Mesaj ou sove sou telefòn lan. Li ap voye otomatikman lè ou gen entènèt.", fb_err: "Erè pandan voye a.", fb_need: "Ekri omwen kèk mo.",
    news_title: "Nouvèl", news_none: "Pa gen nouvèl pou kounye a.", bell: "Nouvèl", comm_dist: "Distans komin lan depi ou", comm_has: "Sa komin lan genyen",
    reg_queued: "Demann ou sove sou telefòn lan. Li ap voye otomatikman lè ou gen entènèt.", loc_off: "Ou pa gen entènèt. Chwazi kote ou ye a:", lc_dep: "Depatman", lc_com: "Komin", lc_hint: "Chwazi kote ou ye (san GPS):",
    live_busy: "Y ap chèche sou kat OpenStreetMap...", live_title: "Sou kat la (OpenStreetMap)", live_none: "Mwen pa jwenn anyen sou kat la pou zòn sa a.", live_note: "Done: © OpenStreetMap contributors", live_more: "Wè plis kote sou kat la",
    reg_review: "Verifye enfòmasyon yo", reg_confirm: "Konfime ak voye", reg_edit: "Modifye", reg_opt: "(opsyonèl)", reg_check: "Verifye",
    reg_add: "Ajoute yon biznis", reg_title: "Ajoute yon biznis", reg_left: "Ou gen {n} demand ki rete.", reg_full: "Ou fin itilize 3 demand ou yo. Kontakte administratè a pou plis.",
    reg_s1: "Ki sèvis ou vle enskri?", reg_s2: "Kote li ye?", reg_s3: "Enfòmasyon yo", reg_next: "Kontinye", reg_back: "Retounen", lbl_name: "Non", lbl_adr: "Adrès", lbl_tel: "Nimewo telefòn", lbl_resp: "Non responsab",
    lbl_st: "Leta oswa prive", lbl_photo: "Foto", reg_submit: "Soumèt",
    reg_need: "Ranpli non, adrès ak responsab (epi leta/prive pou lekòl ak inivèsite, restoran/bar pou restoran).", reg_done: "Mèsi! Demann ou an voye. Administratè a ap verifye l anvan li parèt nan app la.",
    reg_err: "Erè pandan voye a. Verifye entènèt la epi eseye ankò.", reg_mine: "Demann ou yo", st_pending: "An atant", st_approved: "Apwouve", st_rejected: "Rejte", reg_sub: "Restoran, bar oswa tou de",
    sub_restoran: "Restoran", sub_bar: "Bar", sub_both: "Restoran ak Bar", reg_close: "Fèmen", reg_offline: "Ou bezwen entènèt pou voye demann nan.", no_pos: "Pozisyon poko disponib pou kote sa a.",
    tip_restoran: "Restoran", tip_bar: "Bar", tip_q_res: "Restoran oswa bar?", tip_hint_res: "Chwazi Restoran oswa Bar, oswa wè tout yo.", st_label: "Estati",
    ch_title: "Asistan Dam's Guide", ch_ph: "Poze yon kesyon...", ch_send: "Voye",
    ch_hi: "Bonjou! Mwen se asistan Dam's Guide. Mande m pou kote ki nan app la: lopital, lekòl, otèl, legliz... nan yon komin oswa toupre w.",
    ch_help: "Mwen ka jwenn lopital, lekòl, inivèsite, legliz, otèl, restoran, biznis ak lye istorik. Egzanp: “lopital Delmas”, “lekòl prive pre mwen”, “otèl Kap Ayisyen”. Mwen reponn sèlman ak sa ki nan app la.",
    ch_found: "Mwen jwenn {n} {what}{where}. Men {k} ki pi pre w:", ch_none: "Mwen pa jwenn {what}{where} nan app la pou kounye a. Eseye yon lòt komin oswa yon lòt kategori.",
    ch_count: "Gen {n} {what}{where} nan app la.", ch_owner: "Pwopriyetè app la: {name}. Telefòn: {tel}. Imèl: {email}.",
    ch_thanks: "Pa dekwa! Si ou bezwen lòt bagay, mande m.", ch_fallback: "Mwen pa konprann kesyon an. Eseye: “lopital Delmas”, “lekòl prive pre mwen” oswa “otèl Kap Ayisyen”.",
    ch_in: "nan", ch_places: "kote", ch_byname: "Men sa mwen jwenn:", ch_s1: "Lopital pre mwen", ch_s2: "Lekòl prive Delmas", ch_s3: "Otèl Cap-Haïtien", ch_s4: "Kontak pwopriyetè",
    tip_q: "Ki kalite {c} ou vle?", tip_leta: "Leta", tip_prive: "Prive", tip_all: "Tout", tip_hint: "Chwazi Leta oswa Prive, oswa wè tout yo.", maps: "Wout sou kat", gps_upd: "Mete GPS ajou", gps_src: "pa GPS", gps_city: "vil chwazi",
    gate_title: "Konekte pou kontinye", gate_text: "Dam's Guide se pou itilizatè ki gen kont. Konekte ak Google, epi tann apwobasyon.",
    gate_btn: "Kontinye ak Google", gate_priv: "Nou sove imèl ak non Google ou sèlman pou jere aksè a app la.",
    gate_offline: "Ou pa gen entènèt. Ou bezwen entènèt pou premye koneksyon an.", gate_err: "Koneksyon an echwe. Eseye ankò.",
    gate_wait: "Y ap chaje...", pend_title: "Kont ou an atant", pend_text: "Mèsi! Demann ou an voye. Administratè a ap apwouve kont ou, epi ou ap wè done yo otomatikman.",
    block_title: "Aksè refize", block_text: "Kont sa a pa gen aksè nan Dam's Guide.", signout: "Dekonekte", account: "Kont ou", admin_btn: "Panèl administratè"
  },
  fr: {
    nav_cat: "Catégories", nav_dep: "Départements", nav_home: "Accueil", nav_loc: "Localisation", nav_info: "Infos",
    c_hop: "Hôpital", c_uni: "Université", c_res: "Restaurant et bar", c_lek: "École", c_leg: "Église", c_biz: "Commerces et magasins", c_otl: "Hôtel", c_ist: "Lieu historique", c_pol: "Commissariat", c_etn: "Étang", c_riv: "Rivière", c_plj: "Plage", c_mer: "Mer", c_lak: "Lac", c_gro: "Grotte",
    search_ph: "Chercher un lieu, une catégorie, une commune...", search_aria: "Recherche",
    cat_title: "Catégories", cat_sub: "Choisissez le type de lieu que vous cherchez.", n_places: "{n} lieux",
    cat_list_sub: "{n} lieux dans tout le pays, du plus proche au plus loin.", cat_empty: "Aucun lieu enregistré dans cette catégorie pour l'instant.",
    dep_title: "Départements", dep_sub: "Choisissez un département pour voir ses communes et les lieux qu'elles contiennent.", dep_row: "Chef-lieu : {cl} · {n} communes",
    lbl_commune: "Commune", lbl_cat: "Catégorie", all: "Tout", cl_note: "chef-lieu du département",
    dep_empty: "Pas encore de données pour {c}.", dep_empty_cat: "Pas encore de données pour {c} dans cette catégorie.", see_cl: "Voir les données du chef-lieu ({c})",
    loc_title: "Localisation", online: "En ligne", offline: "Hors ligne", you_are: "Vous êtes ici", nearest: "Ville la plus proche",
    btn_gps: "Trouver ma position maintenant", btn_busy: "Recherche de votre position...", or_city: "Ou choisissez la ville la plus proche", choose: "Choisir...",
    pick_place: "Choisissez un lieu pour voir la distance et l'adresse", find_ph: "Chercher un lieu", none: "Aucun lieu correspondant.",
    no_gps: "Cet appareil n'a pas de GPS. Choisissez une ville dans la liste.", gps_ok: "Position mise à jour.",
    gps_fail: "Le GPS n'est pas disponible. Acceptez l'autorisation de localisation ou choisissez la ville la plus proche.", gps_label: "Votre position actuelle",
    info_sub: "Trouvez les lieux importants près de vous partout en Haïti.", version: "Version", mode: "Mode", mode_v: "La plupart des fonctions marchent hors ligne",
    places: "Lieux enregistrés", depts: "Départements", communes: "Communes", owner: "Propriétaire de l'application", name: "Nom", phone: "Téléphone", email: "E-mail", language: "Langue",
    info_note: "Internet sert à vous connecter et à mettre les données à jour. Le reste fonctionne sur l'appareil.",
    dist_from: "Distance depuis {p}", by_car: "en voiture", on_foot: "à pied", address: "Adresse", commune: "Commune", dept: "Département", resp: "Responsable",
    color: "Couleur", category: "Catégorie", position: "Position", copy: "Copier", copied: "Copié", na: "Pas encore renseigné", example: "Exemple",
    ex_note: "", close: "Fermer",
    search_res: "{n} résultats pour « {q} », du plus proche au plus loin.", search_none: "Aucun résultat. Essayez un autre mot.",
    min: "min", hr: "h", skip: "Passer",
    ask1: "Où êtes-vous ?", ask2: "Où voulez-vous aller ?", ask3: "Que voulez-vous découvrir ?",
    inst_btn: "Installer l'application", inst_hint: "Dans Chrome : menu ⋮ puis « Installer l'application » (ou « Ajouter à l'écran d'accueil »).", inst_ios: "Sur iPhone : touchez Partager, puis « Sur l'écran d'accueil ».",
    fb_avi: "Donner un avis", fb_kritik: "Laisser une critique", fb_title: "Message au propriétaire", fb_ph: "Écrivez votre message...", fb_send: "Envoyer", fb_done: "Merci ! Votre message est envoyé.", fb_queued: "Message enregistré sur le téléphone. Il sera envoyé automatiquement avec Internet.", fb_err: "Erreur d'envoi.", fb_need: "Écrivez quelques mots.",
    news_title: "Nouvelles", news_none: "Pas de nouvelles pour le moment.", bell: "Nouvelles", comm_dist: "Distance de la commune depuis vous", comm_has: "Ce que contient la commune",
    reg_queued: "Demande enregistrée sur le téléphone. Elle sera envoyée automatiquement avec Internet.", loc_off: "Pas d'Internet. Choisissez où vous êtes :", lc_dep: "Département", lc_com: "Commune", lc_hint: "Choisissez où vous êtes (sans GPS) :",
    live_busy: "Recherche sur la carte OpenStreetMap...", live_title: "Sur la carte (OpenStreetMap)", live_none: "Je ne trouve rien sur la carte pour cette zone.", live_note: "Données : © contributeurs OpenStreetMap", live_more: "Voir plus de lieux sur la carte",
    reg_review: "Vérifiez les informations", reg_confirm: "Confirmer et envoyer", reg_edit: "Modifier", reg_opt: "(facultatif)", reg_check: "Vérifier",
    reg_add: "Ajouter une entreprise", reg_title: "Ajouter une entreprise", reg_left: "Il vous reste {n} demande(s).", reg_full: "Vous avez utilisé vos 3 demandes. Contactez l'administrateur pour en avoir plus.",
    reg_s1: "Quel service voulez-vous enregistrer ?", reg_s2: "Où se trouve-t-il ?", reg_s3: "Informations", reg_next: "Continuer", reg_back: "Retour", lbl_name: "Nom", lbl_adr: "Adresse", lbl_tel: "Numéro de téléphone", lbl_resp: "Nom du responsable",
    lbl_st: "Public ou privé", lbl_photo: "Photo", reg_submit: "Soumettre",
    reg_need: "Remplissez nom, adresse et responsable (et public/privé pour écoles et universités, restaurant/bar pour restaurants).", reg_done: "Merci ! Votre demande est envoyée. L'administrateur la vérifiera avant qu'elle apparaisse dans l'application.",
    reg_err: "Erreur d'envoi. Vérifiez Internet et réessayez.", reg_mine: "Vos demandes", st_pending: "En attente", st_approved: "Approuvée", st_rejected: "Refusée", reg_sub: "Restaurant, bar ou les deux",
    sub_restoran: "Restaurant", sub_bar: "Bar", sub_both: "Restaurant et bar", reg_close: "Fermer", reg_offline: "Il faut Internet pour envoyer la demande.", no_pos: "Position pas encore disponible pour ce lieu.",
    tip_restoran: "Restaurant", tip_bar: "Bar", tip_q_res: "Restaurant ou bar ?", tip_hint_res: "Choisissez Restaurant ou Bar, ou voyez tout.", st_label: "Statut",
    ch_title: "Assistant Dam's Guide", ch_ph: "Posez une question...", ch_send: "Envoyer",
    ch_hi: "Bonjour ! Je suis l'assistant de Dam's Guide. Demandez-moi les lieux de l'application : hôpitaux, écoles, hôtels, églises... dans une commune ou près de vous.",
    ch_help: "Je peux trouver des hôpitaux, écoles, universités, églises, hôtels, restaurants, commerces et lieux historiques. Exemples : « hôpital Delmas », « école privée près de moi », « hôtel Cap-Haïtien ». Je réponds uniquement avec ce qui est dans l'application.",
    ch_found: "J'ai trouvé {n} {what}{where}. Voici les {k} plus proches de vous :", ch_none: "Je ne trouve pas de {what}{where} dans l'application pour l'instant. Essayez une autre commune ou catégorie.",
    ch_count: "Il y a {n} {what}{where} dans l'application.", ch_owner: "Propriétaire de l'application : {name}. Téléphone : {tel}. E-mail : {email}.",
    ch_thanks: "Avec plaisir ! Si vous avez besoin d'autre chose, demandez-moi.", ch_fallback: "Je n'ai pas compris la question. Essayez : « hôpital Delmas », « école privée près de moi » ou « hôtel Cap-Haïtien ».",
    ch_in: "à", ch_places: "lieux", ch_byname: "Voici ce que j'ai trouvé :", ch_s1: "Hôpital près de moi", ch_s2: "École privée Delmas", ch_s3: "Hôtel Cap-Haïtien", ch_s4: "Contact du propriétaire",
    tip_q: "Quel type de {c} ?", tip_leta: "Public", tip_prive: "Privé", tip_all: "Tout", tip_hint: "Choisissez Public ou Privé, ou voyez tout.", maps: "Itinéraire sur la carte", gps_upd: "Actualiser le GPS", gps_src: "par GPS", gps_city: "ville choisie",
    gate_title: "Connectez-vous pour continuer", gate_text: "Dam's Guide est réservé aux utilisateurs ayant un compte. Connectez-vous avec Google, puis attendez l'approbation.",
    gate_btn: "Continuer avec Google", gate_priv: "Nous gardons uniquement votre e-mail et votre nom Google pour gérer l'accès à l'application.",
    gate_offline: "Vous n'avez pas Internet. Il faut Internet pour la première connexion.", gate_err: "La connexion a échoué. Réessayez.",
    gate_wait: "Chargement...", pend_title: "Compte en attente", pend_text: "Merci ! Votre demande est envoyée. L'administrateur va approuver votre compte, et les données apparaîtront automatiquement.",
    block_title: "Accès refusé", block_text: "Ce compte n'a pas accès à Dam's Guide.", signout: "Se déconnecter", account: "Votre compte", admin_btn: "Panneau administrateur"
  },
  en: {
    nav_cat: "Categories", nav_dep: "Departments", nav_home: "Home", nav_loc: "Location", nav_info: "Info",
    c_hop: "Hospital", c_uni: "University", c_res: "Restaurant & bar", c_lek: "School", c_leg: "Church", c_biz: "Businesses & stores", c_otl: "Hotel", c_ist: "Historic site", c_pol: "Police station", c_etn: "Pond", c_riv: "River", c_plj: "Beach", c_mer: "Sea", c_lak: "Lake", c_gro: "Cave",
    search_ph: "Search a place, category, commune...", search_aria: "Search",
    cat_title: "Categories", cat_sub: "Choose the kind of place you are looking for.", n_places: "{n} places",
    cat_list_sub: "{n} places across the country, nearest first.", cat_empty: "No places saved in this category yet.",
    dep_title: "Departments", dep_sub: "Choose a department to see its communes and the places in them.", dep_row: "Capital: {cl} · {n} communes",
    lbl_commune: "Commune", lbl_cat: "Category", all: "All", cl_note: "department capital",
    dep_empty: "No data for {c} yet.", dep_empty_cat: "No data for {c} in this category yet.", see_cl: "See the capital's data ({c})",
    loc_title: "Location", online: "Online", offline: "Offline", you_are: "You are here", nearest: "Nearest town",
    btn_gps: "Find my position now", btn_busy: "Finding your position...", or_city: "Or pick the nearest town", choose: "Choose...",
    pick_place: "Pick a place to see the distance and address", find_ph: "Search a place", none: "No matching places.",
    no_gps: "This device has no GPS. Pick a town from the list.", gps_ok: "Position updated.",
    gps_fail: "GPS is not available. Allow location permission, or pick the nearest town from the list.", gps_label: "Your current position",
    info_sub: "Find the places that matter near you across Haiti.", version: "Version", mode: "Mode", mode_v: "Most features work offline",
    places: "Saved places", depts: "Departments", communes: "Communes", owner: "App owner", name: "Name", phone: "Phone", email: "Email", language: "Language",
    info_note: "The internet is used to sign you in and to update the data. Everything else runs on your device.",
    dist_from: "Distance from {p}", by_car: "by car", on_foot: "on foot", address: "Address", commune: "Commune", dept: "Department", resp: "Person in charge",
    color: "Color", category: "Category", position: "Position", copy: "Copy", copied: "Copied", na: "Not filled in yet", example: "Example",
    ex_note: "", close: "Close",
    search_res: "{n} results for “{q}”, nearest first.", search_none: "No results. Try another word.",
    min: "min", hr: "h", skip: "Skip",
    ask1: "Where are you?", ask2: "Where do you want to go?", ask3: "What do you want to discover?",
    inst_btn: "Install the app", inst_hint: "In Chrome: tap the ⋮ menu then “Install app” (or “Add to Home screen”).", inst_ios: "On iPhone: tap Share, then “Add to Home Screen”.",
    fb_avi: "Give feedback", fb_kritik: "Leave a complaint", fb_title: "Message to the owner", fb_ph: "Write your message...", fb_send: "Send", fb_done: "Thank you! Your message was sent.", fb_queued: "Message saved on your phone. It will be sent automatically when you are online.", fb_err: "Error while sending.", fb_need: "Write a few words.",
    news_title: "News", news_none: "No news for now.", bell: "News", comm_dist: "Commune distance from you", comm_has: "What the commune has",
    reg_queued: "Request saved on your phone. It will be sent automatically when you are online.", loc_off: "You are offline. Pick where you are:", lc_dep: "Department", lc_com: "Commune", lc_hint: "Pick where you are (no GPS):",
    live_busy: "Searching the OpenStreetMap map...", live_title: "On the map (OpenStreetMap)", live_none: "I can't find anything on the map for this area.", live_note: "Data: © OpenStreetMap contributors", live_more: "See more places on the map",
    reg_review: "Check the details", reg_confirm: "Confirm and send", reg_edit: "Edit", reg_opt: "(optional)", reg_check: "Check",
    reg_add: "Add a business", reg_title: "Add a business", reg_left: "You have {n} request(s) left.", reg_full: "You have used your 3 requests. Contact the administrator for more.",
    reg_s1: "Which service do you want to register?", reg_s2: "Where is it?", reg_s3: "Details", reg_next: "Continue", reg_back: "Back", lbl_name: "Name", lbl_adr: "Address", lbl_tel: "Phone number", lbl_resp: "Person in charge",
    lbl_st: "Public or private", lbl_photo: "Photo", reg_submit: "Submit",
    reg_need: "Fill in name, address and person in charge (and public/private for schools and universities, restaurant/bar for restaurants).", reg_done: "Thank you! Your request was sent. The administrator will check it before it appears in the app.",
    reg_err: "Error while sending. Check the internet and try again.", reg_mine: "Your requests", st_pending: "Pending", st_approved: "Approved", st_rejected: "Rejected", reg_sub: "Restaurant, bar or both",
    sub_restoran: "Restaurant", sub_bar: "Bar", sub_both: "Restaurant & bar", reg_close: "Close", reg_offline: "You need the internet to send the request.", no_pos: "Position not available yet for this place.",
    tip_restoran: "Restaurant", tip_bar: "Bar", tip_q_res: "Restaurant or bar?", tip_hint_res: "Choose Restaurant or Bar, or see all.", st_label: "Status",
    ch_title: "Dam's Guide assistant", ch_ph: "Ask a question...", ch_send: "Send",
    ch_hi: "Hello! I'm the Dam's Guide assistant. Ask me about places in the app: hospitals, schools, hotels, churches... in a commune or near you.",
    ch_help: "I can find hospitals, schools, universities, churches, hotels, restaurants, businesses and historic sites. Examples: “hospital Delmas”, “private school near me”, “hotel Cap-Haïtien”. I only answer with what is in the app.",
    ch_found: "I found {n} {what}{where}. Here are the {k} nearest to you:", ch_none: "I can't find any {what}{where} in the app yet. Try another commune or category.",
    ch_count: "There are {n} {what}{where} in the app.", ch_owner: "App owner: {name}. Phone: {tel}. Email: {email}.",
    ch_thanks: "You're welcome! Ask me if you need anything else.", ch_fallback: "I didn't understand the question. Try: “hospital Delmas”, “private school near me” or “hotel Cap-Haïtien”.",
    ch_in: "in", ch_places: "places", ch_byname: "Here is what I found:", ch_s1: "Hospital near me", ch_s2: "Private school Delmas", ch_s3: "Hotel Cap-Haïtien", ch_s4: "Owner contact",
    tip_q: "Which kind of {c}?", tip_leta: "Public", tip_prive: "Private", tip_all: "All", tip_hint: "Choose Public or Private, or see all.", maps: "Route on map", gps_upd: "Update GPS", gps_src: "by GPS", gps_city: "chosen town",
    gate_title: "Sign in to continue", gate_text: "Dam's Guide is for users with an account. Sign in with Google, then wait for approval.",
    gate_btn: "Continue with Google", gate_priv: "We only keep your Google email and name to manage access to the app.",
    gate_offline: "You are offline. You need the internet for your first sign-in.", gate_err: "Sign-in failed. Please try again.",
    gate_wait: "Loading...", pend_title: "Account pending", pend_text: "Thank you! Your request was sent. The administrator will approve your account, and the data will appear automatically.",
    block_title: "Access denied", block_text: "This account does not have access to Dam's Guide.", signout: "Sign out", account: "Your account", admin_btn: "Administrator panel"
  }
};
const SPLASH = [
  { l: "en", name: "English", code: "EN", text: "Welcome to Dam's Guide", bg: "#1740b8" },
  { l: "fr", name: "Français", code: "FR", text: "Bienvenue sur Dam's Guide", bg: "#c8102e" },
  { l: "ht", name: "Kreyòl", code: "HT", text: "Byenvini sou Dam's Guide", bg: "#0b6b45" }
];

const state = {
  lang: "ht", view: "home", cat: null, tip: null, dep: null, commune: null, dcat: "all", q: "", lq: "", pos: null, open: null,
  online: navigator.onLine !== false, locMsg: "", locBusy: false, tried: false,
  chat: [], chatOpen: false, reg: null, subCount: 0, mine: [], subs: [], photos: {}, osm: null, live: {}, liveRes: {}, liveSrch: {}, news: [], anno: "", ov: null, fb: null, instHint: false, feedback: [], stage: "splash", authReady: false, user: null, status: null, gateMsg: "",
  places: [], users: [], edit: null, confirmDel: null, posts: [], myPosts: [], requests: [], chats: [], pay: {}, mk: null, me: null, refUi: { open: false, m: "", name: null, num: null, msg: "", bad: false }
};
const $ = (id) => document.getElementById(id);
function t(k, v) {
  let s = (T[state.lang] && T[state.lang][k] != null) ? T[state.lang][k] : T.ht[k];
  if (v) for (const x in v) s = s.split("{" + x + "}").join(v[x]);
  return s;
}
function store(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
function load(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
function norm(s) { return String(s == null ? "" : s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").trim(); }
const depById = (id) => DEPS.filter((d) => d.id === id)[0] || { id: id, n: String(id || ""), cl: "" };
const chefLieu = (depId) => (COMM[depId] || [""])[0];
const isAdmin = () => !!(state.user && state.user.email === ADMIN_EMAIL && state.user.emailVerified);
const findPlace = (id) => state.places.filter((p) => p.id === id)[0] || state.live[id];

/* ---------- icônes ---------- */
const I = {
  home: '<path d="M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10"/>',
  cat: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/>',
  dep: '<path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15"/>',
  loc: '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="8"/><path d="M12 1v3M12 20v3M1 12h3M20 12h3"/>',
  info: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>',
  pin: '<path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.6"/>',
  hop: '<path d="M5 21V6a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v15M3 21h18M12 9v6M9 12h6"/>',
  lek: '<path d="M3 9l9-5 9 5-9 5zM7 11.5V16c0 1.2 2.3 2.5 5 2.5s5-1.3 5-2.5v-4.5"/>',
  leg: '<path d="M12 2v4M10 4h4M6 21V12l6-5 6 5v9zM10 21v-5h4v5"/>',
  biz: '<path d="M4 9l1.6-5h12.8L20 9M4 9v11h16V9M4 9c0 1.7 1.3 3 2.7 3S9.4 10.7 9.4 9c0 1.7 1.3 3 2.6 3s2.6-1.3 2.6-3c0 1.7 1.3 3 2.7 3s2.7-1.3 2.7-3"/>',
  otl: '<path d="M3 19V6M3 15h18v4M21 15v-2.5A3.5 3.5 0 0 0 17.5 9H11v6"/><circle cx="7" cy="11.5" r="1.6"/>',
  ist: '<path d="M3 20h18M5 20V10M9.7 20V10M14.3 20V10M19 20V10M3 9l9-6 9 6z"/>',
  pol: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M12 8.5l1.2 2.4 2.6.4-1.9 1.8.5 2.6-2.4-1.3-2.4 1.3.5-2.6-1.9-1.8 2.6-.4z"/>',
  etn: '<ellipse cx="12" cy="15" rx="9" ry="5"/><path d="M8 15c1.5-1 3-1 4 0s2.5 1 4 0M12 10V4M9 6l3-2 3 2"/>',
  riv: '<path d="M6 3c4 3-2 6 2 9s-2 6 2 9M15 3c4 3-2 6 2 9s-2 6 2 9"/>',
  plj: '<path d="M12 3a8 6 0 0 1 8 6H4a8 6 0 0 1 8-6zM12 9v9M2 21c3-2 5-2 8 0s5 2 8 0"/>',
  mer: '<path d="M2 8c3-3 5 3 8 0s5 3 8 0 3 0 4 0M2 14c3-3 5 3 8 0s5 3 8 0 3 0 4 0M2 20c3-3 5 3 8 0s5 3 8 0"/>',
  lak: '<circle cx="12" cy="12" r="9"/><path d="M6 13c2-2 3 2 6 0s4 2 6 0M8 9c1.5-1 2.5 1 4 0s2.5 1 4 0"/>',
  gro: '<path d="M2 21c0-9 4-15 10-15s10 6 10 15M8 21c0-5 1.5-8 4-8s4 3 4 8M2 21h20"/>',
  uni: '<path d="M2 9l10-5 10 5-10 5zM6 11.5V16c0 1.5 2.7 3 6 3s6-1.5 6-3v-4.5M22 9v6"/>',
  res: '<path d="M7 3v8M4 3v5a3 3 0 0 0 6 0V3M7 11v10M17 3c-2 2-3 5-3 8h3v10"/>',
  chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.4A8 8 0 1 1 21 12z"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  right: '<path d="M9 5l7 7-7 7"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  google: '<path d="M21 12.2c0-.7-.1-1.3-.2-1.9H12v3.6h5a4.3 4.3 0 0 1-1.9 2.8v2.3h3A9 9 0 0 0 21 12.2z"/><path d="M12 21c2.5 0 4.6-.8 6.1-2.3l-3-2.3a5.6 5.6 0 0 1-8.4-2.9H3.6v2.4A9 9 0 0 0 12 21z"/><path d="M6.7 13.5a5.4 5.4 0 0 1 0-3.4V7.7H3.6a9 9 0 0 0 0 8.2z"/><path d="M12 6.6c1.4 0 2.6.5 3.6 1.4l2.7-2.7A9 9 0 0 0 3.6 7.7l3.1 2.4C7.4 8 9.5 6.6 12 6.6z"/>'
};
const svg = (k, s, w) => '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + (w || 1.9) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + I[k] + "</svg>";

/* Imaj yo: ilistrasyon orijinal, pa foto. */
const scene = (sky, ground, inner) => '<svg viewBox="0 0 160 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect width="160" height="120" fill="' + sky + '"/><rect y="96" width="160" height="24" fill="' + ground + '"/>' + inner + "</svg>";
const ART = {
  otl: scene("#f7e4ef", "#cfd6e6",
    '<rect x="44" y="16" width="72" height="80" fill="#b0357c"/><rect x="40" y="12" width="80" height="8" fill="#7d2358"/>' +
    '<g fill="#ffe9a8"><rect x="52" y="28" width="12" height="11"/><rect x="74" y="28" width="12" height="11"/><rect x="96" y="28" width="12" height="11"/>' +
    '<rect x="52" y="46" width="12" height="11"/><rect x="74" y="46" width="12" height="11"/><rect x="96" y="46" width="12" height="11"/>' +
    '<rect x="52" y="64" width="12" height="11"/><rect x="96" y="64" width="12" height="11"/></g>' +
    '<rect x="72" y="70" width="16" height="26" fill="#3d1030"/><rect x="62" y="86" width="36" height="4" fill="#ffe9a8"/>'),
  lek: scene("#e3eafc", "#7fb77e",
    '<rect x="28" y="54" width="104" height="42" fill="#e8a33d"/><polygon points="24,54 80,26 136,54" fill="#1740b8"/>' +
    '<rect x="72" y="72" width="16" height="24" fill="#0d1b36"/><rect x="40" y="64" width="18" height="14" fill="#ffffff"/><rect x="102" y="64" width="18" height="14" fill="#ffffff"/>' +
    '<circle cx="80" cy="44" r="6" fill="#ffffff"/><rect x="144" y="18" width="2.5" height="78" fill="#55627f"/><rect x="146.5" y="18" width="12" height="5" fill="#1740b8"/><rect x="146.5" y="23" width="12" height="5" fill="#c8102e"/>'),
  leg: scene("#efe9f8", "#9bc58f",
    '<rect x="36" y="58" width="88" height="38" fill="#f5f1fb"/><polygon points="30,58 80,38 130,58" fill="#7a3fb0"/>' +
    '<rect x="68" y="26" width="24" height="34" fill="#f5f1fb"/><polygon points="64,26 80,10 96,26" fill="#7a3fb0"/>' +
    '<rect x="79" y="2" width="2.5" height="11" fill="#3b1d5e"/><rect x="75.5" y="5.5" width="9.5" height="2.5" fill="#3b1d5e"/>' +
    '<circle cx="80" cy="40" r="5" fill="#7a3fb0"/><rect x="72" y="72" width="16" height="24" rx="8" fill="#3b1d5e"/>' +
    '<rect x="44" y="68" width="10" height="16" rx="5" fill="#7a3fb0"/><rect x="106" y="68" width="10" height="16" rx="5" fill="#7a3fb0"/>'),
  ist: scene("#def2ee", "#5fae8a",
    '<polygon points="18,96 30,50 130,50 142,96" fill="#b9b29a"/>' +
    '<g fill="#b9b29a"><rect x="30" y="41" width="12" height="11"/><rect x="50" y="41" width="12" height="11"/><rect x="70" y="41" width="12" height="11"/><rect x="90" y="41" width="12" height="11"/><rect x="110" y="41" width="12" height="11"/></g>' +
    '<rect x="68" y="68" width="24" height="28" rx="12" fill="#5a5846"/><rect x="44" y="62" width="4" height="14" fill="#5a5846"/><rect x="112" y="62" width="4" height="14" fill="#5a5846"/>' +
    '<rect x="79" y="14" width="2" height="28" fill="#5a5846"/><rect x="81" y="14" width="18" height="6" fill="#1740b8"/><rect x="81" y="20" width="18" height="6" fill="#c8102e"/>'),
  biz: scene("#fbeed6", "#cfd6e6",
    '<rect x="28" y="48" width="104" height="48" fill="#ffffff"/><rect x="50" y="18" width="60" height="12" rx="2" fill="#0d1b36"/>' +
    '<g><rect x="28" y="32" width="21" height="18" fill="#b36b00"/><rect x="49" y="32" width="21" height="18" fill="#ffffff"/><rect x="70" y="32" width="21" height="18" fill="#b36b00"/><rect x="91" y="32" width="21" height="18" fill="#ffffff"/><rect x="112" y="32" width="20" height="18" fill="#b36b00"/></g>' +
    '<rect x="28" y="48" width="104" height="3" fill="#8a5200"/><rect x="38" y="60" width="44" height="26" fill="#bcd6f2"/><rect x="94" y="60" width="26" height="36" fill="#b36b00"/><circle cx="114" cy="80" r="1.8" fill="#fff"/>'),
  hop: scene("#fde7ea", "#cfd6e6",
    '<rect x="34" y="34" width="92" height="62" fill="#ffffff"/><rect x="28" y="28" width="104" height="10" fill="#c8102e"/>' +
    '<rect x="75.5" y="44" width="9" height="24" fill="#c8102e"/><rect x="68" y="51.5" width="24" height="9" fill="#c8102e"/>' +
    '<rect x="72" y="74" width="16" height="22" fill="#0d1b36"/><rect x="42" y="72" width="16" height="13" fill="#9fb4dc"/><rect x="102" y="72" width="16" height="13" fill="#9fb4dc"/>')
};
ART.uni = scene("#e1ecf9", "#8cc08a",
  '<rect x="26" y="56" width="108" height="40" fill="#f2efe6"/><polygon points="20,56 80,26 140,56" fill="#0a6aa8"/>' +
  '<g fill="#d8d2bf"><rect x="36" y="60" width="9" height="36"/><rect x="56" y="60" width="9" height="36"/><rect x="95" y="60" width="9" height="36"/><rect x="115" y="60" width="9" height="36"/></g>' +
  '<rect x="70" y="70" width="20" height="26" fill="#0d1b36"/><circle cx="80" cy="42" r="6" fill="#f2efe6"/>' +
  '<polygon points="80,8 100,16 80,24 60,16" fill="#0d1b36"/><rect x="76" y="22" width="8" height="5" fill="#0d1b36"/><rect x="99" y="16" width="1.8" height="10" fill="#c8a24a"/>');
ART.res = scene("#fdeadb", "#cfd6e6",
  '<rect x="26" y="46" width="108" height="50" fill="#fff6ea"/><rect x="22" y="38" width="116" height="12" fill="#c4500a"/>' +
  '<g fill="#fff6ea"><rect x="36" y="38" width="10" height="12"/><rect x="58" y="38" width="10" height="12"/><rect x="80" y="38" width="10" height="12"/><rect x="102" y="38" width="10" height="12"/><rect x="124" y="38" width="10" height="12"/></g>' +
  '<rect x="34" y="60" width="50" height="24" fill="#bcd6f2"/><rect x="96" y="58" width="26" height="38" fill="#5a2d0c"/>' +
  '<circle cx="59" cy="76" r="9" fill="#fff"/><circle cx="59" cy="76" r="5" fill="#e8a33d"/><rect x="62" y="22" width="36" height="12" rx="3" fill="#0d1b36"/>');
ART.pol = scene("#e4e9f6", "#cfd6e6",
  '<rect x="34" y="42" width="92" height="54" fill="#f1f3fa"/><rect x="28" y="36" width="104" height="10" fill="#1d2f6f"/>' +
  '<rect x="72" y="24" width="16" height="12" fill="#1d2f6f"/><rect x="76" y="12" width="8" height="12" rx="4" fill="#c8102e"/><rect x="62" y="16" width="6" height="2.5" fill="#2f6bff"/><rect x="92" y="16" width="6" height="2.5" fill="#2f6bff"/>' +
  '<polygon points="80,50 91,54 91,64 80,72 69,64 69,54" fill="#1d2f6f"/><circle cx="80" cy="61" r="4" fill="#ffd34d"/>' +
  '<rect x="72" y="76" width="16" height="20" fill="#0d1b36"/><rect x="40" y="56" width="16" height="14" fill="#9fb4dc"/><rect x="104" y="56" width="16" height="14" fill="#9fb4dc"/>');
ART.etn = scene("#dff1fa", "#8cc08a",
  '<circle cx="128" cy="26" r="11" fill="#ffd34d"/><polygon points="0,62 30,40 62,60 96,38 160,66 160,96 0,96" fill="#9fcf9a"/>' +
  '<ellipse cx="80" cy="96" rx="64" ry="15" fill="#4aa3d8"/><ellipse cx="62" cy="93" rx="22" ry="4" fill="#8fd0f2"/>' +
  '<g stroke="#4f7a2e" stroke-width="2.5"><line x1="20" y1="100" x2="18" y2="78"/><line x1="26" y1="100" x2="28" y2="74"/><line x1="32" y1="100" x2="34" y2="82"/></g>' +
  '<g fill="#6a4a2a"><rect x="16.5" y="72" width="3.5" height="9" rx="1.5"/><rect x="26.5" y="68" width="3.5" height="9" rx="1.5"/></g>' +
  '<ellipse cx="102" cy="100" rx="9" ry="3.2" fill="#3f9a4f"/><circle cx="104" cy="98.5" r="2.2" fill="#f7b6d2"/>');
ART.riv = scene("#e1f0fa", "#7fb77e",
  '<polygon points="0,64 34,30 70,60 104,26 160,66 160,96 0,96" fill="#8cbf8a"/><polygon points="40,60 104,26 160,66 160,96 40,96" fill="#6aa772"/>' +
  '<path d="M72 58 C 40 72, 112 84, 74 100 S 60 118, 74 124" fill="none" stroke="#3f9ad6" stroke-width="14" stroke-linecap="round"/>' +
  '<path d="M72 58 C 40 72, 112 84, 74 100" fill="none" stroke="#8fd0f2" stroke-width="3" stroke-linecap="round"/>' +
  '<g fill="#2d6a3f"><polygon points="14,96 20,78 26,96"/><polygon points="130,98 137,76 144,98"/></g><circle cx="132" cy="22" r="9" fill="#ffd34d"/>');
ART.plj = scene("#fff1d6", "#f3d99b",
  '<circle cx="128" cy="28" r="12" fill="#ffb347"/><rect y="56" width="160" height="42" fill="#3aa6d8"/>' +
  '<g fill="none" stroke="#bfe6f7" stroke-width="2" stroke-linecap="round"><path d="M10 68c6-4 10 4 16 0s10 4 16 0"/><path d="M80 78c6-4 10 4 16 0s10 4 16 0"/><path d="M30 88c6-4 10 4 16 0"/></g>' +
  '<path d="M30 112 C 34 90, 36 74, 42 56" fill="none" stroke="#7a5230" stroke-width="4" stroke-linecap="round"/>' +
  '<g fill="#2f9a4f"><polygon points="42,56 18,60 34,52"/><polygon points="42,56 66,60 50,50"/><polygon points="42,56 28,40 42,48"/><polygon points="42,56 56,40 44,48"/></g>' +
  '<rect x="108" y="78" width="2.5" height="30" fill="#7a5230"/><path d="M96 80a14 12 0 0 1 28 0z" fill="#e8453c"/><path d="M110 80a0 0 0 0 1 0 0" /><path d="M96 80a7 12 0 0 1 14 0z" fill="#fff"/>');
ART.mer = scene("#d8ecfa", "#1f78b8",
  '<circle cx="124" cy="28" r="12" fill="#ffd34d"/><rect y="58" width="160" height="62" fill="#2b8fd0"/><rect y="58" width="160" height="3" fill="#8fd0f2"/>' +
  '<g fill="none" stroke="#cfeaf9" stroke-width="2" stroke-linecap="round"><path d="M8 78c8-5 14 5 22 0s14 5 22 0"/><path d="M96 86c8-5 14 5 22 0s14 5 22 0"/><path d="M30 104c8-5 14 5 22 0s14 5 22 0"/></g>' +
  '<polygon points="52,70 94,70 86,82 60,82" fill="#7a3f1f"/><rect x="72" y="36" width="2.5" height="34" fill="#4a3320"/><polygon points="76,38 76,66 100,66" fill="#fff"/><polygon points="70,44 70,66 54,66" fill="#f4e7c8"/>');
ART.lak = scene("#e4f1f7", "#86bd88",
  '<polygon points="0,70 36,26 70,62 100,34 160,72 160,96 0,96" fill="#8aa7c4"/><polygon points="36,26 46,38 40,36 36,42 30,36 26,38" fill="#fff"/><polygon points="100,34 110,46 104,44 100,50 94,44 90,46" fill="#fff"/>' +
  '<ellipse cx="80" cy="92" rx="62" ry="17" fill="#4fb0d6"/><ellipse cx="66" cy="89" rx="22" ry="4" fill="#9ad9ef"/>' +
  '<g fill="#2d6a3f"><polygon points="14,96 20,66 26,96"/><polygon points="24,100 30,74 36,100"/><polygon points="132,98 138,68 144,98"/></g><circle cx="130" cy="20" r="8" fill="#ffd34d"/>');
ART.gro = scene("#efe8dc", "#8a7a62",
  '<polygon points="0,96 22,52 52,30 90,22 126,34 150,60 160,96" fill="#6f6552"/><polygon points="22,52 52,30 40,66" fill="#80745f"/>' +
  '<path d="M46 96 C 46 62, 66 48, 80 48 S 114 62, 114 96 Z" fill="#241d15"/>' +
  '<g fill="#6f6552"><polygon points="58,58 62,58 60,70"/><polygon points="72,50 77,50 74.5,66"/><polygon points="88,50 93,50 90.5,63"/><polygon points="100,58 104,58 102,68"/></g>' +
  '<g fill="#d8cdb0"><polygon points="66,96 70,84 74,96"/><polygon points="90,96 93,80 97,96"/></g>' +
  '<g fill="#3f8a4a"><circle cx="30" cy="92" r="8"/><circle cx="130" cy="92" r="9"/><circle cx="140" cy="86" r="6"/></g>');
const CAT_KEYS = ["hop", "lek", "uni", "leg", "biz", "res", "otl", "ist", "pol", "etn", "riv", "plj", "mer", "lak", "gro"];
const NAT_KEYS = ["riv", "plj", "mer", "lak", "etn", "gro", "pol"];
const TIP_CATS = ["lek", "uni"];
const CHOOSE = { lek: ["leta", "prive"], uni: ["leta", "prive"], res: ["restoran", "bar"] };
const HOME_ORDER = ["otl", "lek", "uni", "leg", "ist", "biz", "res", "hop", "pol", "plj", "mer", "riv", "lak", "etn", "gro"];
const CCOL = { hop: "var(--c-hop)", lek: "var(--c-lek)", leg: "var(--c-leg)", biz: "var(--c-biz)", otl: "var(--c-otl)", ist: "var(--c-ist)", uni: "var(--c-uni)", res: "var(--c-res)", pol: "#2f4fd0", etn: "#2a95b8", riv: "#2e86de", plj: "#d99a14", mer: "#1767b0", lak: "#1fa3a3", gro: "#8a6d3b" };

/* ---------- envitasyon ak pwen ---------- */
const REF_PTS = 10, REF_GOAL = 2500, REF_GOUD = 0; /* REF_GOUD: kantite goud pou 2500 pwen. 0 = poko fikse (app la ap di administratè a ap konfime l). */
try { const rq = new URLSearchParams(location.search).get("ref"); if (rq && /^[A-Za-z0-9]{4,12}$/.test(rq) && !localStorage.getItem("dg-ref")) localStorage.setItem("dg-ref", rq); } catch (e) {}
const myCode = () => (state.user ? state.user.uid.slice(0, 8) : "");
const refLink = () => location.origin + location.pathname.replace(/index\.html$/, "") + "?ref=" + myCode();
const REFT = {
  ht: { title: "Envite zanmi ou yo", sub: "Pataje lyen pa w la. Chak moun ou envite ki antre epi administratè a apwouve li ba ou " + REF_PTS + " pwen.", code: "Kòd ou", share: "Envite zanmi ou yo (pataje lyen ou)", copied: "Lyen kopye", people: "moun antre", pts: "pwen",
    ex: "Chanje pwen mwen yo an goud", need: "Tout pwen yo dwe totalize avan yo kredite", where: "Kote ou vle resevwa komisyon ou?", mc: "MonCash", nc: "NatCash", name: "Non ou", num: "Nimewo", save: "Anrejistre", saved: "Enfòmasyon anrejistre.", bad: "Mete non ou ak yon nimewo valab.",
    info: "Kòb la ap voye sou", goud: "Ou ap resevwa", goudNo: "Montan an goud: administratè a ap konfime l lè ou rive 2500.", sent: "Demann ou voye. Administratè a ap peye ou epi li ap kontakte ou.", paid: "Deja peye", setpay: "Anrejistre nimewo ou anvan.", note: "Pwen yo konte sèlman lè administratè a apwouve moun ou envite a." },
  fr: { title: "Invitez vos amis", sub: "Partagez votre lien. Chaque personne invitée et approuvée par l'administrateur vous rapporte " + REF_PTS + " points.", code: "Votre code", share: "Inviter vos amis (partager votre lien)", copied: "Lien copié", people: "personnes inscrites", pts: "points",
    ex: "Convertir mes points en gourdes", need: "Tous les points doivent être totalisés avant d'être crédités", where: "Où voulez-vous recevoir votre commission ?", mc: "MonCash", nc: "NatCash", name: "Votre nom", num: "Numéro", save: "Enregistrer", saved: "Informations enregistrées.", bad: "Entrez votre nom et un numéro valide.",
    info: "L'argent sera envoyé sur", goud: "Vous recevrez", goudNo: "Montant en gourdes : l'administrateur le confirmera à 2500.", sent: "Demande envoyée. L'administrateur vous paiera et vous contactera.", paid: "Déjà payé", setpay: "Enregistrez d'abord votre numéro.", note: "Les points comptent seulement quand l'administrateur approuve la personne invitée." },
  en: { title: "Invite your friends", sub: "Share your link. Each person you invite who is approved by the admin earns you " + REF_PTS + " points.", code: "Your code", share: "Invite your friends (share your link)", copied: "Link copied", people: "people joined", pts: "points",
    ex: "Convert my points to gourdes", need: "All points must be totaled before they are credited", where: "Where do you want to receive your commission?", mc: "MonCash", nc: "NatCash", name: "Your name", num: "Number", save: "Save", saved: "Details saved.", bad: "Enter your name and a valid number.",
    info: "The money will be sent to", goud: "You will receive", goudNo: "Amount in gourdes: the admin will confirm it at 2500.", sent: "Request sent. The admin will pay you and contact you.", paid: "Already paid", setpay: "Save your number first.", note: "Points count only once the admin approves the person you invited." }
};
const rt = (k) => (REFT[state.lang] || REFT.ht)[k];
function refHtml() {
  const me = state.me || {}, ui = state.refUi, bal = (me.refCount || 0) * REF_PTS - (me.refPaid || 0), ok = bal >= REF_GOAL, shown = Math.max(0, bal);
  const pct = Math.min(100, Math.round(shown / REF_GOAL * 100));
  const hasPay = !!(me.payM && me.payNum);
  const m = ui.m || me.payM || "", nm = ui.name != null ? ui.name : (me.payName || ""), nu = ui.num != null ? ui.num : (me.payNum || "");
  const chip = (k, lab) => '<button class="chip" type="button" data-refm="' + k + '" aria-pressed="' + (m === k) + '">' + esc(lab) + "</button>";
  return '<p class="sec">' + esc(rt("title")) + '</p><div class="card form">' +
    '<p class="note" style="margin-top:0">' + esc(rt("sub")) + "</p>" +
    '<dl class="kv"><dt>' + esc(rt("code")) + "</dt><dd><b>" + esc(myCode()) + '</b><button class="copy" type="button" data-copy="' + esc(refLink()) + '">' + esc(t("copy") || "Kopye") + "</button></dd></dl>" +
    '<button class="btn" type="button" data-refshare="1" style="width:100%;margin:10px 0">' + esc(rt("share")) + "</button>" +
    '<p class="note" id="refMsg" style="margin:0 0 10px;word-break:break-all">' + esc(refLink()) + "</p>" +
    '<div style="display:flex;justify-content:space-between;font-weight:600"><span>' + shown + "/" + REF_GOAL + " " + esc(rt("pts")) + "</span><span>" + (me.refCount || 0) + " " + esc(rt("people")) + "</span></div>" +
    '<div style="height:10px;border-radius:6px;background:var(--line);overflow:hidden;margin:6px 0 12px"><div style="height:100%;width:' + pct + '%;background:var(--accent,#1740b8)"></div></div>' +
    (me.refPaid ? '<p class="note" style="margin:0 0 8px">' + esc(rt("paid")) + ": " + me.refPaid + " " + esc(rt("pts")) + "</p>" : "") +
    '<button class="btn" type="button" data-refclaim="1" style="width:100%' + (ok && !me.claimAt ? "" : ";background:#c4c9d4;color:#fff") + '"' + (ok && !me.claimAt ? "" : " disabled") + ">" + esc(rt("ex")) + "</button>" +
    (me.claimAt ? '<p class="note msg-ok">' + esc(rt("sent")) + "</p>" : "") +
    '<details id="refDet"' + (ui.open ? " open" : "") + ' style="margin-top:12px"><summary style="font-weight:600;cursor:pointer">' + esc(rt("where")) + '</summary><div style="margin-top:10px">' +
    '<div class="chips">' + chip("moncash", rt("mc")) + chip("natcash", rt("nc")) + "</div>" +
    (m ? '<label for="rf_name">' + esc(rt("name")) + '</label><input id="rf_name" data-rf="name" value="' + esc(nm) + '" autocomplete="name">' +
      '<label for="rf_num">' + esc(rt("num")) + " " + esc(m === "moncash" ? rt("mc") : rt("nc")) + '</label><input id="rf_num" data-rf="num" inputmode="tel" value="' + esc(nu) + '" placeholder="+509 ...">' +
      '<p class="note" style="margin:10px 0 6px">' + esc(rt("need")) + ": " + shown + "/" + REF_GOAL + "</p>" +
      '<button class="btn" type="button" data-refsave="1" style="width:100%">' + esc(rt("save")) + "</button>" : "") +
    (ui.msg ? '<p class="note ' + (ui.bad ? "msg-bad" : "msg-ok") + '">' + esc(ui.msg) + "</p>" : "") +
    "</div></details>" +
    (hasPay ? '<p class="note">' + esc(rt("info")) + " <b>" + esc(me.payM === "moncash" ? rt("mc") : rt("nc")) + " " + esc(me.payNum) + "</b> (" + esc(me.payName || "") + ")<br>" + (REF_GOUD > 0 ? esc(rt("goud")) + " <b>" + REF_GOUD + " goud</b>." : esc(rt("goudNo"))) + "</p>" : '<p class="note">' + (REF_GOUD > 0 ? esc(rt("goud")) + " <b>" + REF_GOUD + " goud</b> / " + REF_GOAL + " " + esc(rt("pts")) + "." : esc(rt("goudNo"))) + "</p>") +
    '<p class="note">' + esc(rt("note")) + "</p></div>";
}
const OWNER = { name: "John-Adams François", tel: "+509 3442 2018", email: "francoisjohnadams76@gmail.com" };
const VERSION = "2.0";

/* ---------- distances (kalkil sou aparèy la, san entènèt) ---------- */
function haversine(a, b) {
  const R = 6371, r = Math.PI / 180, dLa = (b.lat - a.lat) * r, dLn = (b.lng - a.lng) * r;
  const h = Math.sin(dLa / 2) * Math.sin(dLa / 2) + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLn / 2) * Math.sin(dLn / 2);
  return 2 * R * Math.asin(Math.sqrt(h));
}
/* Wout yo pa dwat: distans an liy dwat x 1.35. Machin 30 km/è, a pye 5 km/è. */
const hasPos = (p) => p && p.lat !== null && p.lat !== "" && p.lat !== undefined && isFinite(parseFloat(p.lat)) && isFinite(parseFloat(p.lng));
const road = (p) => (hasPos(p) ? haversine(state.pos, { lat: parseFloat(p.lat), lng: parseFloat(p.lng) }) * 1.35 : Infinity);
function fmtDur(min) { min = Math.max(1, Math.round(min)); if (min < 60) return min + " " + t("min"); const h = Math.floor(min / 60), m = min % 60; return h + " " + t("hr") + (m ? " " + (m < 10 ? "0" : "") + m : ""); }
function fmtDist(km) { if (km < 1) return Math.max(10, Math.round(km * 100) * 10) + " m"; return (km < 10 ? km.toFixed(1) : Math.round(km)) + " km"; }
function sortByDist(list) { list.forEach((p) => { p.km = road(p); }); return list.slice().sort((a, b) => (a.km === b.km ? 0 : a.km < b.km ? -1 : 1)); }
const posLabel = () => (state.pos.src === "gps" ? t("gps_label") : state.pos.label);

function tagExtra(p) {
  let s = "";
  if (p.cat === "res" && p.sub) s += " · " + esc(t("sub_" + p.sub));
  if (p.tip) s += " · " + esc(t("tip_" + p.tip));
  return s;
}
function placeItem(p) {
  const fin = isFinite(p.km);
  let lines = fin ? "<span>~" + fmtDur(p.km / 30 * 60) + " " + t("by_car") + "</span>" : "";
  if (fin && p.km <= 10) lines += "<span>~" + fmtDur(p.km / 5 * 60) + " " + t("on_foot") + "</span>";
  return '<li><button class="place" type="button" data-open="' + esc(p.id) + '"><div class="info">' +
    '<span class="tag" style="--dot:' + (CCOL[p.cat] || "var(--muted)") + '"><span class="dot"></span>' + esc(catLabel(p)) + tagExtra(p) + "</span>" +
    "<h3>" + esc(p.name) + "</h3><p>" + esc(p.commune ? p.commune + " · " + depById(p.dep).n : (p.adr || "")) + "</p></div>" +
    '<div class="dist"><strong>' + (fin ? fmtDist(p.km) : "—") + "</strong>" + lines + "</div></button></li>";
}
function placeList(list, emptyHtml) {
  if (!list.length) return emptyHtml;
  return '<ul class="list">' + sortByDist(list).map(placeItem).join("") + "</ul>";
}
const statusPill = () => '<span class="pill ' + (state.online ? "on" : "") + '"><i></i>' + (state.online ? t("online") : t("offline")) + "</span>";

/* ---------- views ---------- */
function gpsBar() {
  const src = state.pos.src === "gps" ? t("gps_src") : t("gps_city");
  return '<div class="card" style="display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:12px"><div style="min-width:0"><span class="lbl">' + t("you_are") + '</span><p style="margin:2px 0 0;font-weight:600">' + esc(posLabel()) + ' <span style="font-weight:400;opacity:.7">(' + src + ")</span></p></div>" +
    '<button class="sbtn" type="button" data-gps="1">' + (state.locBusy ? t("btn_busy") : t("gps_upd")) + "</button></div>";
}
function renderHome() {
  $("v-home").innerHTML = annoHtml() + gpsBar() + '<div class="imggrid">' + HOME_ORDER.map((k) =>
    '<button class="imgtile" type="button" data-catgo="' + k + '"><span class="pic">' + ART[k] + "</span><b>" + esc(t("c_" + k)) + "</b></button>"
  ).join("") + '</div><button class="btn" type="button" data-regopen="1" style="width:100%;margin-top:16px">+ ' + esc(t("reg_add")) + (isAdmin() ? "" : " (" + quotaLeft() + "/" + REG_MAX + ")") + '</button><div class="two" style="margin-top:10px"><button class="btn" type="button" data-mkopen="biz">Sevis Biznis</button><button class="btn" type="button" data-mkopen="req">Sevis-Demann</button></div><button class="btn soft" type="button" data-mkopen="inbox" style="width:100%;margin-top:10px">Mesaj mwen yo' + (state.chats.filter((c) => state.user && c.unreadFor === state.user.uid).length ? " ●" : "") + '</button><button class="btn soft" type="button" data-go="info" style="width:100%;margin-top:10px">' + esc(rt("title")) + "</button>" + installHtml();
}

function renderCat() {
  const v = $("v-cat");
  if (!state.cat) {
    v.innerHTML = '<h1 class="h-title">' + t("cat_title") + '</h1><p class="sub">' + t("cat_sub") + '</p><div class="tiles">' +
      CAT_KEYS.map((k) => {
        const n = state.places.filter((p) => p.cat === k).length;
        return '<button class="tile" type="button" data-catgo="' + k + '" style="--dot:' + CCOL[k] + '"><span class="ic">' + svg(k, 30) + "</span><b>" + esc(t("c_" + k)) + "</b><span>" + t("n_places", { n: n }) + "</span></button>";
      }).join("") + "</div>";
    return;
  }
  const opts = CHOOSE[state.cat], isTip = !!opts, isRes = state.cat === "res";
  const passC = (p, x) => (isRes ? p.sub === x || p.sub === "both" : p.tip === x);
  if (isTip && state.tip === null) {
    const cnt = (x) => state.places.filter((p) => p.cat === state.cat && passC(p, x)).length;
    const big = (k) => '<button class="tile" type="button" data-tip="' + k + '" style="--dot:' + CCOL[state.cat] + '"><b>' + esc(t("tip_" + k)) + "</b><span>" + t("n_places", { n: cnt(k) }) + "</span></button>";
    v.innerHTML = '<button class="back" type="button" data-back="cat">' + svg("back", 20, 2.2) + t("nav_cat") + "</button>" +
      '<h1 class="h-title" style="color:' + CCOL[state.cat] + '">' + esc(isRes ? t("tip_q_res") : t("tip_q", { c: t("c_" + state.cat).toLowerCase() })) + '</h1><p class="sub">' + t(isRes ? "tip_hint_res" : "tip_hint") + "</p>" +
      '<div class="tiles">' + opts.map(big).join("") + "</div>" +
      '<button class="btn soft" type="button" data-tip="all" style="margin-top:14px;width:100%">' + esc(t("tip_all")) + "</button>";
    return;
  }
  const list = state.places.filter((p) => p.cat === state.cat && (!isTip || state.tip === "all" || passC(p, state.tip)));
  const tipChips = isTip ? '<div class="chips" style="margin-bottom:8px">' + opts.concat(["all"]).map((k) => '<button class="chip" type="button" data-tip="' + k + '" aria-pressed="' + (state.tip === k) + '">' + esc(t("tip_" + k)) + "</button>").join("") + "</div>" : "";
  v.innerHTML = '<button class="back" type="button" data-back="cat">' + svg("back", 20, 2.2) + t("nav_cat") + "</button>" +
    '<h1 class="h-title" style="color:' + CCOL[state.cat] + '">' + esc(t("c_" + state.cat)) + "</h1>" + tipChips +
    '<p class="sub">' + t("cat_list_sub", { n: list.length }) + "</p>" +
    placeList(list, '<div class="empty">' + t("cat_empty") + "</div>");
}

function communeSummary(depId, com, inCom) {
  const c = communeCenter(depId, com), km = haversine(state.pos, c) * 1.35;
  const parts = CAT_KEYS.map((k) => ({ k: k, n: inCom.filter((p) => p.cat === k).length })).filter((x) => x.n > 0).map((x) => t("c_" + x.k) + " " + x.n);
  return '<div class="card" style="margin:8px 0"><p class="note" style="margin:0"><b>' + esc(t("comm_dist")) + ":</b> " + (c.approx ? "≈ " : "") + fmtDist(km) + " · ~" + fmtDur(km / 30 * 60) + " " + esc(t("by_car")) + "</p>" +
    (parts.length ? '<p class="note" style="margin:6px 0 0"><b>' + esc(t("comm_has")) + ":</b> " + esc(parts.join(" · ")) + "</p>" : "") + "</div>";
}
function renderDep() {
  const v = $("v-dep");
  if (!state.dep) {
    v.innerHTML = '<h1 class="h-title">' + t("dep_title") + '</h1><p class="sub">' + t("dep_sub") + '</p><div class="list">' +
      DEPS.map((d) => {
        const n = state.places.filter((p) => p.dep === d.id).length;
        return '<button class="dep-row" type="button" data-depgo="' + d.id + '"><div><b>' + esc(d.n) + "</b><span>" + esc(t("dep_row", { cl: d.cl, n: COMM[d.id].length })) + '</span></div><div class="n">' + t("n_places", { n: n }) + " " + svg("right", 18, 2.2) + "</div></button>";
      }).join("") + "</div>";
    return;
  }
  const d = depById(state.dep);
  const cm = state.commune || chefLieu(d.id);
  const isCl = cm === chefLieu(d.id);
  const inCom = state.places.filter((p) => p.dep === d.id && p.commune === cm);
  const list = inCom.filter((p) => state.dcat === "all" || p.cat === state.dcat);
  const head = '<button class="back" type="button" data-back="dep">' + svg("back", 20, 2.2) + t("nav_dep") + "</button>" +
    '<h1 class="h-title">' + esc(d.n) + "</h1>" +
    '<p class="lbl">' + t("lbl_commune") + '</p><div class="chips">' +
    COMM[d.id].map((c) => '<button class="chip" type="button" data-commune="' + esc(c) + '" aria-pressed="' + (c === cm) + '">' + esc(c) + (c === chefLieu(d.id) ? " ★" : "") + "</button>").join("") + "</div>" +
    '<p class="lbl">' + t("lbl_cat") + '</p><div class="chips">' +
    '<button class="chip" type="button" data-dcat="all" aria-pressed="' + (state.dcat === "all") + '">' + t("all") + "</button>" +
    CAT_KEYS.map((k) => '<button class="chip" type="button" data-dcat="' + k + '" aria-pressed="' + (state.dcat === k) + '"><span class="dot" style="--dot:' + CCOL[k] + '"></span>' + esc(t("c_" + k)) + "</button>").join("") + "</div>" +
    '<p class="note">' + esc(cm) + (isCl ? " · " + t("cl_note") : "") + " · " + t("n_places", { n: list.length }) + "</p>" + communeSummary(d.id, cm, inCom);
  const empty = '<div class="empty"><span>' + esc(t(state.dcat !== "all" ? "dep_empty_cat" : "dep_empty", { c: cm })) + "</span>" +
    (!isCl ? '<button class="btn soft" type="button" data-commune="' + esc(chefLieu(d.id)) + '">' + esc(t("see_cl", { c: chefLieu(d.id) })) + "</button>" : "") + "</div>";
  const lkey = liveKeyOf(d.id, cm, state.dcat);
  const lr = state.liveRes[lkey];
  if (!lr && (!list.length || true) && state.online) { liveCommune(d.id, cm, state.dcat).then(() => { if (state.view === "dep" && state.dep === d.id && (state.commune || chefLieu(d.id)) === cm) renderDep(); }); state.liveRes[lkey] = state.liveRes[lkey] || { busy: true, rows: [] }; }
  else if (!lr && !state.online) { liveCommune(d.id, cm, state.dcat); }
  const emptyMsg = t(state.dcat !== "all" ? "dep_empty_cat" : "dep_empty", { c: cm });
  v.innerHTML = head + placeList(list, "") + liveSection(lkey, list, emptyMsg) + (list.length || !state.liveRes[lkey] || !state.liveRes[lkey].done || state.liveRes[lkey].rows.length ? "" : (!isCl ? '<button class="btn soft" type="button" data-commune="' + esc(chefLieu(d.id)) + '">' + esc(t("see_cl", { c: chefLieu(d.id) })) + "</button>" : ""));
}

function nearestTown() {
  let best = null;
  DEPS.forEach((d) => { const k = haversine(state.pos, d); if (!best || k < best.k) best = { d: d, k: k }; });
  return best;
}
function renderLoc() {
  const nt = nearestTown();
  const opts = DEPS.map((d) => '<option value="' + d.id + '"' + (state.pos.src === "city" && state.pos.id === d.id ? " selected" : "") + ">" + esc(d.cl) + " (" + esc(d.n) + ")</option>").join("");
  const q = norm(state.lq || "");
  const found = q ? state.places.filter((p) => norm(p.name + " " + p.commune + " " + t("c_" + p.cat)).indexOf(q) !== -1) : state.places;
  $("v-loc").innerHTML =
    '<h1 class="h-title">' + t("loc_title") + "</h1><p>" + statusPill() + "</p>" +
    '<div class="card"><span class="lbl">' + t("you_are") + '</span><p class="big">' + esc(posLabel()) + "</p>" +
    '<p class="note">' + state.pos.lat.toFixed(4) + ", " + state.pos.lng.toFixed(4) + " · " + t("nearest") + ": " + esc(nt.d.cl) + " (" + fmtDist(nt.k * 1.35) + ")</p></div>" +
    '<button class="btn" type="button" id="gpsBtn">' + (state.locBusy ? t("btn_busy") : t("btn_gps")) + "</button>" +
    (state.locMsg ? '<p class="note">' + esc(state.locMsg) + "</p>" : "") +
    (!state.online ? '<p class="note msg-bad">' + esc(t("loc_off")) + "</p>" : '<p class="lbl">' + esc(t("lc_hint")) + "</p>") +
    '<div class="two"><div class="field"><label class="lbl" for="lc_dep">' + esc(t("lc_dep")) + '</label><select id="lc_dep"><option value="">' + t("choose") + "</option>" + DEPS.map((d) => '<option value="' + d.id + '"' + (state.pos.id === d.id ? " selected" : "") + ">" + esc(d.n) + "</option>").join("") + "</select></div>" +
    '<div class="field"><label class="lbl" for="lc_com">' + esc(t("lc_com")) + '</label><select id="lc_com"><option value="">' + t("choose") + "</option>" + (state.pos.id ? (COMM[state.pos.id] || []).map((c) => '<option value="' + esc(c) + '"' + (state.pos.com === c ? " selected" : "") + ">" + esc(c) + "</option>").join("") : "") + "</select></div></div>" +
    '<p class="sec">' + t("pick_place") + "</p>" +
    '<div class="field"><input id="lq" type="search" placeholder="' + esc(t("find_ph")) + '" value="' + esc(state.lq || "") + '" aria-label="' + esc(t("find_ph")) + '"></div>' +
    placeList(found.slice(0, 20), '<div class="empty">' + t("none") + "</div>");
}

function renderInfo() {
  const row = (k, v, copy) => "<dt>" + k + "</dt><dd" + (v ? "" : ' class="na"') + ">" + (v ? esc(v) : t("na")) + (v && copy ? '<button class="copy" type="button" data-copy="' + esc(v) + '">' + t("copy") + "</button>" : "") + "</dd>";
  const comm = Object.keys(COMM).reduce((a, k) => a + COMM[k].length, 0);
  const u = state.user;
  $("v-info").innerHTML =
    '<div class="logo-big">' + svg("pin", 46, 1.8) + '</div><h1 class="h-title">Dam\'s Guide</h1><p class="sub">' + t("info_sub") + "</p>" +
    (u ? '<p class="sec">' + t("account") + '</p><div class="card"><dl class="kv">' + row(t("name"), u.displayName || "") + row(t("email"), u.email || "") + "</dl>" +
      '<div class="acts" style="margin-top:12px"><button class="sbtn" type="button" data-signout="1">' + t("signout") + "</button>" +
      (isAdmin() ? '<button class="sbtn ok" type="button" data-go="admin">' + t("admin_btn") + "</button>" : "") + "</div></div>" : "") +
    (u && state.status === "approved" ? refHtml() : "") +
    '<div class="card"><dl class="kv">' + row(t("version"), VERSION) + row(t("mode"), t("mode_v")) + row(t("places"), String(state.places.length)) + row(t("depts"), "10") + row(t("communes"), String(comm)) + "</dl></div>" +
    '<p class="sec">' + t("owner") + '</p><div class="card"><dl class="kv">' + row(t("name"), OWNER.name) + row(t("phone"), OWNER.tel, true) + row(t("email"), OWNER.email, true) + "</dl></div>" +
    '<div class="acts" style="margin:14px 0"><button class="sbtn" type="button" data-fbopen="avi">' + esc(t("fb_avi")) + '</button><button class="sbtn" type="button" data-fbopen="kritik">' + esc(t("fb_kritik")) + "</button></div>" + installHtml() +
    '<p class="sec">' + t("language") + '</p><div class="chips">' + SPLASH.map((s) =>
      '<button class="chip" type="button" data-lang="' + s.l + '" aria-pressed="' + (state.lang === s.l) + '">' + s.name + "</button>").join("") + "</div>" +
    '<p class="note">' + t("info_note") + "</p>";
}

function renderSearch() {
  const words = norm(state.q).split(/\s+/);
  const found = state.places.filter((p) => {
    const hay = norm(p.name + " " + p.commune + " " + t("c_" + p.cat) + " " + depById(p.dep).n + " " + (p.resp || "") + " " + (p.adr || ""));
    return words.every((w) => hay.indexOf(w) !== -1);
  });
  const ls = state.liveSrch[norm(state.q).trim()];
  const lrows = ls && ls.rows ? ls.rows.filter((r) => !found.some((p) => norm(p.name) === norm(r.name))) : [];
  let extra = "";
  if (state.q.trim().length >= 3) {
    if (!ls || ls.busy) extra = '<p class="note">' + esc(t("live_busy")) + "</p>";
    else if (lrows.length) extra = '<p class="sec">' + esc(t("live_title")) + "</p>" + placeList(lrows, "") + '<p class="note">' + esc(t("live_note")) + "</p>";
  }
  $("v-search").innerHTML = '<p class="sub">' + esc(t("search_res", { n: found.length, q: state.q })) + "</p>" + placeList(found, found.length || lrows.length || (!ls || ls.busy) ? "" : '<div class="empty">' + t("search_none") + "</div>") + extra;
}

function renderNav() {
  const items = [["cat", "nav_cat"], ["dep", "nav_dep"], ["home", "nav_home"], ["loc", "nav_loc"], ["info", "nav_info"]];
  $("nav").innerHTML = items.map((it) => {
    const k = it[0], cur = (state.view === k || (k === "info" && state.view === "admin")) && !state.q.trim(), label = t(it[1]);
    if (k === "home") return '<button class="home" type="button" data-go="home"' + (cur ? ' aria-current="page"' : "") + '><span class="bub">' + svg("home", 26, 2.1) + "</span>" + label + "</button>";
    return '<button type="button" data-go="' + k + '"' + (cur ? ' aria-current="page"' : "") + ">" + svg(k, 24) + label + "</button>";
  }).join("");
}

function renderSheet() {
  const sh = $("sheet");
  const p = state.open === null ? null : findPlace(state.open);
  if (!p) { sh.hidden = true; return; }
  const d = depById(p.dep), km = road(p), fin = isFinite(km);
  const row = (k, v, copy) => "<dt>" + k + "</dt><dd" + (v ? "" : ' class="na"') + ">" + (v ? esc(v) : t("na")) + (v && copy ? '<button class="copy" type="button" data-copy="' + esc(v) + '">' + t("copy") + "</button>" : "") + "</dd>";
  const walk = fin && km <= 10 ? "<span>~" + fmtDur(km / 5 * 60) + " " + t("on_foot") + "</span>" : "";
  $("panel").innerHTML =
    '<div class="sheet-head"><div><span class="tag" style="--dot:' + (CCOL[p.cat] || "var(--muted)") + '"><span class="dot"></span>' + esc(catLabel(p)) + tagExtra(p) + "</span><h2>" + esc(p.name) + '</h2></div><button class="icon-btn" type="button" data-close="1" aria-label="' + esc(t("close")) + '">' + svg("close", 20, 2.2) + '</button></div><div id="sPhoto"></div>' +
    (!fin ? '<div class="how"><div><span>' + esc(t("no_pos")) + "</span></div></div>" : '<div class="how"><div><span>' + esc(t("dist_from", { p: posLabel() })) + '</span><p class="big">' + fmtDist(km) + '</p></div><div style="text-align:right"><span>~' + fmtDur(km / 30 * 60) + " " + t("by_car") + "</span>" + walk + "</div></div>") +
    '<dl class="kv">' + row(t("address"), p.adr || (p.commune + ", " + d.n)) + row(t("commune"), p.commune) + row(t("dept"), d.n) +
    row(t("resp"), p.resp) + row(t("phone"), p.tel, true) + row(t("color"), p.color) + row(t("category"), catLabel(p)) +
    (fin ? row(t("position"), Number(p.lat).toFixed(4) + ", " + Number(p.lng).toFixed(4)) : "") + "</dl>" +
    (!fin ? "" : '<div class="acts" style="margin-top:14px"><a class="btn" style="text-decoration:none;display:inline-flex;align-items:center" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=' + Number(p.lat) + "," + Number(p.lng) + '&travelmode=driving">' + esc(t("maps")) + '</a><button class="sbtn" type="button" data-gps="1">' + esc(state.locBusy ? t("btn_busy") : t("gps_upd")) + "</button></div>");
  if (p.hasPhoto) loadPhoto(p.id);
  sh.hidden = false;
}

/* ---------- panèl administratè (Kreyòl sèlman) ---------- */
const CAT_NAMES = { hop: "Lopital", uni: "Inivèsite", res: "Restoran ak Bar", lek: "Lekòl", leg: "Legliz", biz: "Biznis ak magazen", otl: "Otèl", ist: "Lye istorik", pol: "Komisarya", etn: "Létan", riv: "Rivyè", plj: "Plaj", mer: "Lanmè", lak: "Lak", gro: "Gwòt" };
function buildAdmin() {
  if ($("admUsers")) return;
  $("v-admin").innerHTML =
    '<button class="back" type="button" data-go="info">' + svg("back", 20, 2.2) + "Info</button>" +
    '<h1 class="h-title">Panèl administratè</h1>' +
    '<div class="stats" id="admStats"></div>' +
    '<p class="sec">Anons ak nouvèl</p><div class="card form"><label for="an_text">Anons ki pase sou Home (kite vid pou retire l)</label><textarea id="an_text" rows="2" maxlength="300"></textarea>' +
    '<div class="acts"><button class="btn" type="button" id="an_save">Pibliye anons</button><button class="sbtn no" type="button" id="an_clear">Retire anons</button></div>' +
    '<label for="nw_title">Nouvèl (bouton klòch la)</label><input id="nw_title" type="text" maxlength="80" placeholder="Tit"><textarea id="nw_text" rows="3" maxlength="500" placeholder="Mesaj"></textarea><button class="btn" type="button" id="nw_send">Pibliye nouvèl</button><p class="note" id="nw_msg"></p><div class="list" id="admNews"></div></div>' +
    '<p class="sec">Kritik ak avi (<span id="admFbCount">0</span>)</p><div class="list" id="admFb"></div>' +
    '<p class="sec">Demand an atant (<span id="admSubCount">0</span>)</p><div class="list" id="admSubs"></div>' +
    '<p class="sec">Sevis Biznis: piblikasyon (<span id="admPostCount">0</span> ap tann)</p><div class="list" id="admPosts"></div>' +
    '<p class="sec">Frè pwomosyon ak nimewo peman</p><div class="card form"><p class="note">Itilizatè yo wè enfòmasyon sa yo lè yo chwazi piblikasyon peye.</p>' +
    '<label for="ps_fee">Frè an goud</label><input id="ps_fee" inputmode="numeric"><label for="ps_mc">MonCash (nimewo)</label><input id="ps_mc" inputmode="tel"><label for="ps_nc">NatCash (nimewo)</label><input id="ps_nc" inputmode="tel"><label for="ps_sg">Sogebank (nimewo kont goud)</label><input id="ps_sg" inputmode="numeric">' +
    '<button class="btn" type="button" data-paysave="1">Sove</button><p class="note" id="ps_msg"></p>' +
    '<button class="sbtn" type="button" data-notif="1">Aktive notifikasyon sou telefòn sa a</button></div>' +
    '<p class="sec">Sevis-Demann: demann yo</p><div class="list" id="admReqs"></div>' +
    '<p class="sec">Itilizatè</p><div class="list" id="admUsers"></div>' +
    '<p class="sec" id="formTitle">Ajoute yon kote</p>' +
    '<form class="card form" id="plForm" autocomplete="off">' +
    '<div><label for="f_name">Non kote a</label><input id="f_name" type="text"></div>' +
    '<div class="two"><div><label for="f_cat">Kategori</label><select id="f_cat">' + CAT_KEYS.map((k) => '<option value="' + k + '">' + CAT_NAMES[k] + "</option>").join("") + "</select></div>" +
    '<div><label for="f_dep">Depatman</label><select id="f_dep">' + DEPS.map((d) => '<option value="' + d.id + '">' + esc(d.n) + "</option>").join("") + "</select></div></div>" +
    '<div><label for="f_com">Komin</label><select id="f_com"></select></div>' +
    '<div class="two"><div><label for="f_lat">Latitid</label><input id="f_lat" type="text" inputmode="decimal" placeholder="18.5413"></div>' +
    '<div><label for="f_lng">Lonjitid</label><input id="f_lng" type="text" inputmode="decimal" placeholder="-72.3390"></div></div>' +
    '<div class="acts"><button class="sbtn" type="button" id="f_geo">Chèche pozisyon otomatikman</button><button class="sbtn" type="button" id="f_gps">Itilize pozisyon mwen kounye a</button></div>' +
    '<div><label for="f_resp">Responsab</label><input id="f_resp" type="text"></div>' +
    '<div class="two"><div><label for="f_tel">Telefòn</label><input id="f_tel" type="text" inputmode="tel"></div>' +
    '<div><label for="f_color">Koulè bilding lan</label><input id="f_color" type="text"></div></div>' +
    '<div><label for="f_adr">Adrès</label><input id="f_adr" type="text"></div>' +
    '<div><label for="f_tip">Leta oswa prive (lekòl ak inivèsite)</label><select id="f_tip"><option value="">Pa aplikab</option><option value="leta">Leta</option><option value="prive">Prive</option></select></div>' +
    '<div><label for="f_sub">Restoran oswa bar (pou restoran sèlman)</label><select id="f_sub"><option value="">Pa aplikab</option><option value="restoran">Restoran</option><option value="bar">Bar</option><option value="both">Tou de</option></select></div>' +
    '<div class="acts"><button class="btn" type="submit" id="f_save">Sove</button><button class="sbtn" type="button" id="f_cancel" hidden>Anile modifikasyon</button></div>' +
    '<p class="note" id="f_msg"></p></form>' +
    '<p class="sec">Ajoute plizyè kote ansanm</p>' +
    '<div class="card form"><p class="note">Yon liy pou chak kote:<br>Non | kategori | komin | depatman | lat, lng | responsab | telefòn | koulè | adrès | leta oswa prive<br>Egzanp: Lekòl Nasyonal | lekòl | Hinche | Centre | 19.15, -72.01 | Jan Pyè | +509 3000 0000 | jòn | Rit Prensipal | leta</p>' +
    '<textarea id="impText" rows="6" aria-label="Lis kote yo"></textarea><label style="display:flex;gap:8px;align-items:center;margin:8px 0"><input type="checkbox" id="impGeo" style="width:auto"> Chèche GPS egzak otomatikman (1 liy chak segonn, bezwen entènèt)</label><button class="btn" type="button" id="impBtn">Enpòte</button><p class="note" id="impMsg"></p></div>' +
    '<p class="sec">Enpòte soti nan OpenStreetMap</p><div class="card form"><p class="note">Chwazi yon komin ak kategori. App la rale vrè kote yo ak GPS yo nan kat la. Ou wè yon apèsi anvan ou enpòte.</p>' +
    '<div class="two"><div><label for="o_dep">Depatman</label><select id="o_dep">' + DEPS.map((d) => '<option value="' + d.id + '">' + esc(d.n) + "</option>").join("") + "</select></div>" +
    '<div><label for="o_com">Komin</label><select id="o_com"></select></div></div>' +
    '<div><label for="o_cat">Kategori</label><select id="o_cat"><option value="all">Tout kategori</option>' + CAT_KEYS.map((k) => '<option value="' + k + '">' + CAT_NAMES[k] + "</option>").join("") + "</select></div>" +
    '<button class="btn" type="button" id="osmGo">Chèche</button><div id="osmOut"></div></div>' +
    '<p class="sec">Enpòte kote nati ak komisarya nan tout peyi a</p><div class="card form"><p class="note">App la chèche rivyè, plaj, lanmè, lak, létan, gwòt ak komisarya nan OpenStreetMap, epi li mete chak youn nan komin li ye a. Pou chak depatman sa pran 1 a 3 minit, kite paj la louvri. Yon rivyè long antre nan yon sèl komin (kote mitan l ye a). Apre sa ou wè yon apèsi anvan ou enpòte.</p>' +
    '<div class="two"><div><label for="o_ndep">Depatman</label><select id="o_ndep"><option value="all">Tout peyi a (10 depatman)</option>' + DEPS.map((d) => '<option value="' + d.id + '">' + esc(d.n) + "</option>").join("") + "</select></div>" +
    '<div><label for="o_ncat">Kategori</label><select id="o_ncat"><option value="nat">Tout sa yo (7)</option>' + NAT_KEYS.map((k) => '<option value="' + k + '">' + CAT_NAMES[k] + "</option>").join("") + "</select></div></div>" +
    '<button class="btn" type="button" id="natGo">Chèche nan peyi a</button></div>' +
    '<p class="sec">Kote anrejistre (<span id="admCount">0</span>)</p><div class="list" id="admPlaces"></div>';
  fillCommune("ouest"); fillOsmCom("ouest");
}
function fillCommune(depId, sel) {
  $("f_com").innerHTML = (COMM[depId] || []).map((c) => '<option value="' + esc(c) + '"' + (c === sel ? " selected" : "") + ">" + esc(c) + "</option>").join("");
}
function fmtDate(ts) { try { return ts && ts.toDate ? ts.toDate().toLocaleDateString() : ""; } catch (e) { return ""; } }
function renderAdminLists() {
  if (!$("admUsers")) return;
  const us = state.users.slice().sort((a, b) => (a.status === "pending" ? -1 : 0) - (b.status === "pending" ? -1 : 0) || String(a.email).localeCompare(String(b.email)));
  const count = (s) => state.users.filter((u) => u.status === s).length;
  $("admStats").innerHTML =
    '<div class="stat"><b>' + state.users.length + "</b><span>Total itilizatè</span></div>" +
    '<div class="stat"><b>' + count("pending") + "</b><span>An atant</span></div>" +
    '<div class="stat"><b>' + count("approved") + "</b><span>Apwouve</span></div>" +
    '<div class="stat"><b>' + count("blocked") + "</b><span>Bloke</span></div>";
  const lab = { pending: "An atant", approved: "Apwouve", blocked: "Bloke" };
  $("admUsers").innerHTML = us.length ? us.map((u) => {
    const acts = (u.status !== "approved" ? '<button class="sbtn ok" type="button" data-uset="approved" data-uid="' + esc(u.id) + '">Apwouve</button>' : "") +
      (u.status !== "blocked" ? '<button class="sbtn no" type="button" data-uset="blocked" data-uid="' + esc(u.id) + '">Bloke</button>' : "");
    return '<div class="urow"><div class="em">' + esc(u.name || "(san non)") + '</div><small>' + esc(u.email) + (fmtDate(u.createdAt) ? " · " + fmtDate(u.createdAt) : "") + '</small><div><span class="st ' + esc(u.status) + '">' + esc(lab[u.status] || u.status) + "</span></div>" +
      ((u.refBy || u.refCount) ? "<small>Envitasyon: " + (u.refCount || 0) + " moun · pwen " + ((u.refCount || 0) * REF_PTS - (u.refPaid || 0)) + "/" + REF_GOAL + (u.refPaid ? " · peye " + u.refPaid : "") + (u.refBy ? " · envite pa " + esc(u.refBy) : "") + "</small>" : "") +
      (u.claimAt ? '<div class="card" style="margin:6px 0"><b>Demann peman ' + REF_GOAL + ' pwen</b><br><small>' + esc(u.payM === "moncash" ? "MonCash" : "NatCash") + " · " + esc(u.payName || "") + " · " + esc(u.payNum || "") + '</small><div class="acts"><button class="sbtn ok" type="button" data-refpaid="' + esc(u.id) + '">Mwen peye l</button></div></div>' : "") +
      (u.email === ADMIN_EMAIL ? "" : "<small>Demand: " + (u.subCount || 0) + "/3</small>" + '<div class="acts">' + acts + '<button class="sbtn" type="button" data-ureset="' + esc(u.id) + '">Rann 3 demand ankò</button></div>') + "</div>";
  }).join("") : '<div class="empty">Poko gen itilizatè.</div>';
  $("admSubCount").textContent = state.subs.length;
  if ($("an_text") && !$("an_text").value && document.activeElement !== $("an_text")) $("an_text").value = state.anno || "";
  $("admNews").innerHTML = state.news.slice().sort((x, y) => tsMs(y.createdAt) - tsMs(x.createdAt)).map((n) => '<div class="urow"><div class="em">' + esc(n.title) + "</div><small>" + esc(n.text) + '</small><div class="acts"><button class="sbtn no" type="button" data-ndel="' + esc(n.id) + '">Efase</button></div></div>').join("");
  $("admFbCount").textContent = state.feedback.length;
  $("admFb").innerHTML = state.feedback.length ? state.feedback.slice().sort((x, y) => tsMs(y.createdAt) - tsMs(x.createdAt)).map((f) => '<div class="urow"><div class="em">' + (f.type === "kritik" ? "Kritik" : "Avi") + " · " + esc(f.name || f.email) + "</div><small>" + esc(f.email) + " · " + new Date(tsMs(f.createdAt)).toLocaleDateString() + '</small><div style="white-space:pre-wrap">' + esc(f.text) + '</div><div class="acts"><button class="sbtn no" type="button" data-fdel="' + esc(f.id) + '">Efase</button></div></div>').join("") : '<div class="empty">Pa gen mesaj.</div>';
  renderAdminMk();
  $("admSubs").innerHTML = state.subs.length ? state.subs.map(subHtml).join("") : '<div class="empty">Pa gen demand an atant.</div>';
  const ps = state.places.slice().sort((a, b) => String(a.name).localeCompare(String(b.name))).slice(0, 150);
  $("admCount").textContent = ps.length;
  $("admPlaces").innerHTML = ps.length ? ps.map((p) =>
    '<div class="urow"><div class="em">' + esc(p.name) + "</div><small>" + esc(CAT_NAMES[p.cat] || p.cat) + " · " + esc(p.commune) + " · " + esc(depById(p.dep).n) + '</small><div class="acts">' +
    '<button class="sbtn" type="button" data-pedit="' + esc(p.id) + '">Modifye</button>' + (hasPos(p) ? "" : '<button class="sbtn ok" type="button" data-pgeo="' + esc(p.id) + '">Chèche GPS</button>') +
    (state.confirmDel === p.id ? '<button class="sbtn no" type="button" data-pdel="' + esc(p.id) + '">Konfime efase</button>' : '<button class="sbtn no" type="button" data-pdel="' + esc(p.id) + '">Efase</button>') +
    "</div></div>").join("") : '<div class="empty">Poko gen kote anrejistre.</div>';
}
function renderAdmin() { buildAdmin(); renderAdminLists(); }

function parseLatLng(latS, lngS) {
  let a = String(latS || "").trim(), b = String(lngS || "").trim();
  if (a.indexOf(",") !== -1 && !b) { const p = a.split(","); a = p[0].trim(); b = (p[1] || "").trim(); }
  return { lat: parseFloat(a.replace(",", ".")), lng: parseFloat(b.replace(",", ".")) };
}
function coordError(c) {
  if (!isFinite(c.lat) || !isFinite(c.lng)) return "Pozisyon an pa valid. Mete de nimewo (egzanp 18.5413 ak -72.3390).";
  if (c.lat < 17 || c.lat > 21 || c.lng < -76 || c.lng > -71) return "Pozisyon an pa sanble nan peyi Dayiti. Verifye siy (-) lonjitid la.";
  return "";
}
function setMsg(id, text, bad) { const el = $(id); if (el) { el.textContent = text; el.className = "note " + (bad ? "msg-bad" : "msg-ok"); } }

/* Rechèch pozisyon otomatik (OpenStreetMap / Nominatim, gratis). Li bezwen entènèt. */
async function geocode(q, near) {
  try {
    const r = await fetch("https://nominatim.openstreetmap.org/search?format=json&limit=3&countrycodes=ht&accept-language=fr&q=" + encodeURIComponent(q), { headers: { Accept: "application/json" } });
    if (!r.ok) return null;
    const list = await r.json();
    for (const x of list) {
      const c = { lat: parseFloat(x.lat), lng: parseFloat(x.lon), name: x.display_name };
      if (coordError(c)) continue;
      if (near && haversine(near, c) > 40) continue;
      return c;
    }
  } catch (e) {}
  return null;
}
const sleep = (ms) => new Promise((res) => setTimeout(res, ms));
async function geoForm() {
  const name = $("f_name").value.trim();
  if (!name) { setMsg("f_msg", "Ekri non kote a anvan.", true); return; }
  if (!navigator.onLine) { setMsg("f_msg", "Ou bezwen entènèt pou rechèch sa a.", true); return; }
  setMsg("f_msg", "Y ap chèche pozisyon...", false);
  const com = $("f_com").value, dep = depById($("f_dep").value).n;
  let c = await geocode(name + ", " + com + ", " + dep + ", Haiti");
  if (!c) { await sleep(1100); c = await geocode(name + ", " + com + ", Haiti"); }
  if (c) { $("f_lat").value = c.lat.toFixed(6); $("f_lng").value = c.lng.toFixed(6); setMsg("f_msg", "Jwenn: " + c.name + ". Verifye si se bon kote a anvan ou sove.", false); return; }
  setMsg("f_msg", "Pa jwenn kote sa a sou kat la. Eseye yon lòt non, oswa itilize GPS la lè ou la.", true);
}

async function savePlace() {
  const v = (id) => $(id).value.trim();
  if (!v("f_name")) { setMsg("f_msg", "Ekri non kote a.", true); return; }
  const blank = !v("f_lat") && !v("f_lng");
  const c = blank ? { lat: null, lng: null } : parseLatLng(v("f_lat"), v("f_lng"));
  const err = blank ? "" : coordError(c);
  if (err) { setMsg("f_msg", err, true); return; }
  const data = { name: v("f_name"), cat: v("f_cat"), dep: v("f_dep"), commune: v("f_com"), lat: c.lat, lng: c.lng, resp: v("f_resp"), tel: v("f_tel"), color: v("f_color"), adr: v("f_adr"), tip: v("f_tip"), sub: v("f_cat") === "res" ? v("f_sub") : "" };
  try {
    const off = !navigator.onLine;
    const pr = state.edit ? updateDoc(doc(db, "places", state.edit), Object.assign({}, data, { updatedAt: serverTimestamp() })) : addDoc(collection(db, "places"), Object.assign({}, data, { createdAt: serverTimestamp() }));
    if (off) { pr.catch(() => {}); setMsg("f_msg", "Sove sou telefòn. Li ap voye otomatikman lè ou gen entènèt.", false); }
    else { await pr; setMsg("f_msg", state.edit ? "Modifikasyon sove." : "Kote a ajoute.", false); }
    resetForm(true);
  } catch (e) { setMsg("f_msg", "Erè: " + (e.code || e.message), true); }
}
function resetForm(keepMsg) {
  state.edit = null;
  ["f_name", "f_lat", "f_lng", "f_resp", "f_tel", "f_color", "f_adr", "f_tip", "f_sub"].forEach((id) => { $(id).value = ""; });
  $("formTitle").textContent = "Ajoute yon kote"; $("f_cancel").hidden = true;
  if (!keepMsg) setMsg("f_msg", "", false);
}
function editPlace(id) {
  const p = findPlace(id); if (!p) return;
  state.edit = id;
  $("f_name").value = p.name || ""; $("f_cat").value = p.cat; $("f_dep").value = p.dep; fillCommune(p.dep, p.commune);
  $("f_lat").value = p.lat; $("f_lng").value = p.lng; $("f_resp").value = p.resp || ""; $("f_tel").value = p.tel || "";
  $("f_color").value = p.color || ""; $("f_adr").value = p.adr || ""; $("f_tip").value = p.tip || ""; $("f_sub").value = p.sub || "";
  $("formTitle").textContent = "Modifye kote a"; $("f_cancel").hidden = false; setMsg("f_msg", "", false);
  $("formTitle").scrollIntoView({ behavior: "smooth", block: "start" });
}
function catFromWord(w) {
  const n = norm(w);
  if (/lopital|hopital|hospital|klinik|clinique/.test(n)) return "hop";
  if (/inivesite|universite|university|faculte|fakilte/.test(n)) return "uni";
  if (/restoran|restaurant|resto|manje|kafe|cafe/.test(n)) return "res";
  if (/lekol|ecole|school|college|lise/.test(n)) return "lek";
  if (/legliz|eglise|church|katedral|cathedrale|chapel|kapel/.test(n)) return "leg";
  if (/otel|hotel/.test(n)) return "otl";
  if (/komisarya|commissariat|police|polis/.test(n)) return "pol";
  if (/letan|etang|pond/.test(n)) return "etn";
  if (/rivye|riviere|river/.test(n)) return "riv";
  if (/plaj|plage|beach/.test(n)) return "plj";
  if (/lanmer|oseyan|ocean|^mer$|^sea$/.test(n)) return "mer";
  if (/^lak$|^lac$|^lake$/.test(n)) return "lak";
  if (/gwot|grot|grotte|cave/.test(n)) return "gro";
  if (/istorik|historique|historic|fort|sitadel|citadelle|monimen|mize|musee|sit/.test(n)) return "ist";
  if (/biznis|magazen|commerce|store|business|boutik|machann|mache|market|supermarche/.test(n)) return "biz";
  return "";
}
function parseImport(text) {
  const rows = [], errors = [];
  text.split(/\r?\n/).forEach((line, i) => {
    if (!line.trim()) return;
    const f = line.split("|").map((x) => x.trim());
    const nm = f[0], cat = catFromWord(f[1] || "");
    if (!nm) { errors.push("Liy " + (i + 1) + ": non kote a manke."); return; }
    if (!cat) { errors.push("Liy " + (i + 1) + ": kategori pa rekonèt (" + (f[1] || "vid") + ")."); return; }
    let dep = DEPS.filter((d) => norm(d.n) === norm(f[3]) || d.id === norm(f[3]))[0];
    const comF = f[2] || "";
    if (!dep) dep = DEPS.filter((d) => COMM[d.id].some((c) => norm(c) === norm(comF)))[0];
    if (!dep) { errors.push("Liy " + (i + 1) + ": depatman pa rekonèt."); return; }
    const commune = COMM[dep.id].filter((c) => norm(c) === norm(comF))[0] || comF || chefLieu(dep.id);
    const c = parseLatLng(f[4] || "", "");
    const ce = coordError(c);
    const blank = !(f[4] || "").trim();
    if (ce && !blank) { errors.push("Liy " + (i + 1) + ": " + ce); return; }
    rows.push({ blank: blank, approx: /apwoksimatif/.test(f[8] || ""), name: nm, cat: cat, dep: dep.id, commune: commune, lat: c.lat, lng: c.lng, resp: f[5] || "", tel: f[6] || "", color: f[7] || "", adr: f[8] || "", tip: (/prive|private/.test(norm(f[9] || "")) ? "prive" : /leta|public|etat/.test(norm(f[9] || "")) ? "leta" : "") });
  });
  return { rows: rows, errors: errors };
}
async function runImport() {
  const r = parseImport($("impText").value);
  if ($("impGeo") && $("impGeo").checked && r.rows.length) {
    if (!navigator.onLine) { setMsg("impMsg", "Ou bezwen entènèt pou rechèch GPS la.", true); return; }
    const keep = [];
    for (let i = 0; i < r.rows.length; i++) {
      const row = r.rows[i];
      if (row.blank || row.approx) {
        setMsg("impMsg", "Y ap chèche GPS " + (i + 1) + " / " + r.rows.length + "...", false);
        const near = row.blank ? null : { lat: row.lat, lng: row.lng };
        const c = await geocode(row.name + ", " + row.commune + ", Haiti", near);
        await sleep(1100);
        if (c) { row.lat = c.lat; row.lng = c.lng; row.adr = (row.adr || "").replace(/\s*\(pozisyon apwoksimatif\)/, ""); row.blank = false; }
        else if (row.blank) { r.errors.push(row.name + ": GPS pa jwenn."); continue; }
      }
      keep.push(row);
    }
    r.rows = keep;
  } else {
    const nb = r.rows.filter((x) => x.blank).length;
    if (nb) { r.rows = r.rows.filter((x) => !x.blank); r.errors.push(nb + " liy san GPS pa enpòte (make kare a pou chèche GPS otomatikman)."); }
  }
  r.rows.forEach((x) => { delete x.blank; delete x.approx; });
  if (!r.rows.length) { setMsg("impMsg", r.errors.length ? r.errors.join(" ") : "Pa gen anyen pou enpòte.", true); return; }
  try {
    for (let i = 0; i < r.rows.length; i += 400) {
      const b = writeBatch(db);
      r.rows.slice(i, i + 400).forEach((row) => b.set(doc(collection(db, "places")), Object.assign({}, row, { createdAt: serverTimestamp() })));
      await b.commit();
    }
    $("impText").value = "";
    setMsg("impMsg", r.rows.length + " kote ajoute." + (r.errors.length ? " " + r.errors.length + " erè: " + r.errors.join(" ") : ""), r.errors.length > 0);
  } catch (e) { setMsg("impMsg", "Erè: " + (e.code || e.message), true); }
}


/* ---------- chatbot gratis (san AI): li reponn sèlman ak done app la ---------- */
const CHAT_CAT = [
  ["uni", /\b(inivesite|universite|university|fakilte|faculte)\b/], ["lek", /\b(lekol|ecole|ecoles|school|schools|lise|college)\b/],
  ["hop", /\b(lopital|hopital|hopitaux|hospital|hospitals|klinik|clinique|medikal)\b/], ["leg", /\b(legliz|eglise|eglises|church|churches|katedral|cathedrale|kapel|chapelle)\b/],
  ["otl", /\b(otel|hotel|hotels|loje|motel)\b/], ["res", /\b(restoran|restaurant|restaurants|resto|manje|kafe|cafe|food)\b/],
  ["ist", /\b(istorik|historique|historic|sitadel|citadelle|mize|musee|museum|monimen|fort)\b/], ["pol", /\b(komisarya|commissariat|police|polis)\b/], ["etn", /\b(letan|etang|pond)\b/], ["riv", /\b(rivye|riviere|river)\b/], ["plj", /\b(plaj|plage|beach)\b/],
  ["mer", /\b(lanmer|oseyan|ocean|mer|sea)\b/], ["lak", /\b(lak|lac|lake)\b/], ["gro", /\b(gwot|grot|grotte|cave)\b/], ["biz", /\b(biznis|magazen|boutik|commerce|commerces|magasin|store|stores|shop|business|mache|market)\b/]
];
const CHAT_ALIAS = { "potoprens": "Port-au-Prince", "port au prince": "Port-au-Prince", "kap ayisyen": "Cap-Haïtien", "kap": "Cap-Haïtien", "cap haitien": "Cap-Haïtien", "okay": "Les Cayes", "jeremi": "Jérémie", "jakmel": "Jacmel", "gonayiv": "Gonaïves", "sen mak": "Saint-Marc", "mibelas": "Mirebalais", "petyonvil": "Pétion-Ville", "petion ville": "Pétion-Ville", "wanament": "Ouanaminthe", "miragwan": "Miragoâne", "hinch": "Hinche", "leogan": "Léogâne" };
const wordsOf = (s) => " " + norm(s).replace(/[^a-z0-9]+/g, " ").trim() + " ";
function chatFindCommune(w) {
  let best = null;
  const all = [];
  Object.keys(COMM).forEach((d) => COMM[d].forEach((c) => all.push({ n: c, dep: d, k: wordsOf(c) })));
  Object.keys(CHAT_ALIAS).forEach((al) => { const c = all.filter((x) => x.n === CHAT_ALIAS[al])[0]; if (c) all.push({ n: c.n, dep: c.dep, k: wordsOf(al) }); });
  all.forEach((x) => { if (w.indexOf(x.k) !== -1 && (!best || x.k.length > best.k.length)) best = x; });
  return best;
}
function chatFindDep(w) {
  let best = null;
  DEPS.forEach((d) => { const k = wordsOf(d.n); if (w.indexOf(k) !== -1 && (!best || k.length > best.k.length)) best = { d: d, k: k }; });
  return best ? best.d : null;
}
function chatAnswer(q) {
  const n = norm(q), w = wordsOf(q);
  if (/\b(mesi|merci|thanks|thank)\b/.test(n)) return { text: t("ch_thanks") };
  if (/^(bonjou|bonswa|alo|salut|hello|hi|hey|bonjour|bonsoir)\b/.test(n)) return { text: t("ch_hi") };
  let cat = ""; CHAT_CAT.forEach((c) => { if (!cat && c[1].test(n)) cat = c[0]; });
  if (!cat && /\b(ede|help|aide|kisa ou ka|what can)\b/.test(n)) return { text: t("ch_help") };
  if (!cat && /(kontak|contact|pwopriyete|proprietaire|owner|telefon|phone|imel|email|nimewo)/.test(n)) return { text: t("ch_owner", { name: OWNER.name, tel: OWNER.tel, email: OWNER.email }) };
  const tip = true ? (/\b(prive|prives|privee|private)\b/.test(n) ? "prive" : /\b(leta|public|publique|etat|state)\b/.test(n) ? "leta" : "") : "";
  const cm = chatFindCommune(w), dep = cm ? depById(cm.dep) : chatFindDep(w);
  const near = /(pre mwen|pi pre|toupre|pres de moi|pres d ici|pres de|proche|near|nearby|closest|nearest)/.test(n);
  const count = /\b(konbyen|combien|how many)\b/.test(n);
  const stop0 = /^(ki|kote|gen|yon|nan|pou|the|les|des|une|est|ou|sa|mwen|pre|pi|near|konbyen|combien|many|how|prive|private|privee|leta|public|publique|etat|state|moi|pres|de|du|la|le|un|in|at|to|of|and|ak|epi)$/;
  const rest = n.replace(/[^a-z0-9]+/g, " ").split(" ").filter((x) => x.length >= 3 && !stop0.test(x) && !CHAT_CAT.some((c) => c[1].test(x)));
  if (!cm && !dep && rest.length) {
    const sc0 = state.places.map((p) => { const hay = wordsOf(p.name); return { p: p, s: rest.filter((x) => hay.indexOf(" " + x) !== -1).length }; }).filter((x) => x.s > 0).sort((a, b) => b.s - a.s).slice(0, 5);
    if (sc0.length) { const l0 = sortByDist(sc0.map((x) => x.p)); return { text: t("ch_byname"), ids: l0.map((p) => p.id) }; }
  }
  if (cat || cm || dep || near) {
    let list = state.places.filter((p) => (!cat || p.cat === cat) && (!tip || p.tip === tip) && (!cm || (p.commune === cm.n && p.dep === cm.dep)) && (!cm && dep ? p.dep === dep.id : true));
    const what = (cat ? t("c_" + cat).toLowerCase() : t("ch_places")) + (tip ? " " + t("tip_" + tip).toLowerCase() : "");
    const where = cm ? " " + t("ch_in") + " " + cm.n : dep ? " " + t("ch_in") + " " + dep.n : "";
    if (!list.length) return { text: t("ch_none", { what: what, where: where }) };
    if (count) return { text: t("ch_count", { n: list.length, what: what, where: where }) };
    list = sortByDist(list).slice(0, 5);
    return { text: t("ch_found", { n: state.places.filter((p) => list.length && (!cat || p.cat === cat) && (!tip || p.tip === tip) && (!cm || (p.commune === cm.n && p.dep === cm.dep)) && (!cm && dep ? p.dep === dep.id : true)).length, what: what, where: where, k: list.length }), ids: list.map((p) => p.id) };
  }
  const stop = /^(ki|kote|gen|yon|nan|pou|the|les|des|une|est|ou|sa|mwen)$/;
  const ws = n.replace(/[^a-z0-9]+/g, " ").split(" ").filter((x) => x.length >= 3 && !stop.test(x));
  if (ws.length) {
    const sc = state.places.map((p) => { const hay = wordsOf(p.name + " " + (p.adr || "")); return { p: p, s: ws.filter((x) => hay.indexOf(" " + x) !== -1).length }; }).filter((x) => x.s > 0).sort((a, b) => b.s - a.s).slice(0, 5);
    if (sc.length) { const l = sortByDist(sc.map((x) => x.p)); return { text: t("ch_byname"), ids: l.map((p) => p.id) }; }
  }
  return { text: t("ch_fallback") };
}
function renderChat() {
  $("chatTitle").textContent = t("ch_title");
  $("chatIn").placeholder = t("ch_ph");
  $("chatSend").textContent = t("ch_send");
  $("chatChips").innerHTML = ["ch_s1", "ch_s2", "ch_s3", "ch_s4"].map((k) => '<button class="chip" type="button" data-chat="' + esc(t(k)) + '">' + esc(t(k)) + "</button>").join("");
  if (!state.chat.length) state.chat.push({ r: "b", text: t("ch_hi") });
  $("chatLog").innerHTML = state.chat.map((m) => {
    let h = '<div class="msg ' + m.r + '">' + esc(m.text);
    (m.ids || []).forEach((id) => { const p = findPlace(id); if (p) { p.km = road(p); h += '<button class="cplace" type="button" data-open="' + esc(id) + '"><b>' + esc(p.name) + "</b><small>" + esc(p.commune) + " · " + esc(depById(p.dep).n) + " · " + (isFinite(p.km) ? fmtDist(p.km) : "") + "</small></button>"; } });
    return h + "</div>";
  }).join("");
  $("chatLog").scrollTop = $("chatLog").scrollHeight;
}
function chatSend(text) {
  text = String(text || "").trim(); if (!text) return;
  state.chat.push({ r: "u", text: text });
  const a = chatAnswer(text);
  state.chat.push({ r: "b", text: a.text, ids: a.ids });
  $("chatIn").value = "";
  renderChat();
}
function openChat() { state.chatOpen = true; $("chat").hidden = false; renderChat(); }
function closeChat() { state.chatOpen = false; $("chat").hidden = true; }


/* ---------- enskripsyon biznis pa itilizatè (max 3, administratè apwouve) ---------- */
const REG_MAX = 3;
const quotaLeft = () => (isAdmin() ? 99 : Math.max(0, REG_MAX - (state.subCount || 0)));
const newReg = () => ({ step: 0, cat: "", dep: "", commune: "", name: "", adr: "", tel: "", resp: "", tip: "", sub: "", photo: "", lat: "", lng: "", busy: false, msg: "", bad: false });
function openReg() { state.reg = newReg(); $("reg").hidden = false; renderReg(); }
function closeReg() { state.reg = null; $("reg").hidden = true; }
function mineHtml() {
  if (!state.mine.length) return "";
  const lab = { pending: t("st_pending"), approved: t("st_approved"), rejected: t("st_rejected") };
  return '<p class="sec">' + esc(t("reg_mine")) + '</p><div class="list">' + state.mine.map((s) => '<div class="urow"><div class="em">' + esc(s.name) + "</div><small>" + esc(t("c_" + s.cat)) + " · " + esc(s.commune) + '</small><div><span class="st ' + (s.status === "approved" ? "approved" : s.status === "rejected" ? "blocked" : "pending") + '">' + esc(lab[s.status] || s.status) + "</span></div></div>").join("") + "</div>";
}
function renderReg() {
  const r = state.reg; if (!r) return;
  $("regTitle").textContent = t("reg_title");
  const left = quotaLeft();
  let h = "";
  const needTip = r.cat === "lek" || r.cat === "uni";
  const chip = (attr, val, label, on) => '<button class="chip" type="button" ' + attr + '="' + val + '" aria-pressed="' + on + '">' + esc(label) + "</button>";
  const inp = (key, label, type, opt) => '<div class="field"><label class="lbl" for="rg_' + key + '">' + esc(label) + (opt ? " " + esc(t("reg_opt")) : " *") + '</label><input id="rg_' + key + '" data-reg="' + key + '" type="' + (type || "text") + '" value="' + esc(r[key]) + '"></div>';
  if (r.step === 3) {
    const rw = (k, v) => v ? "<dt>" + esc(k) + "</dt><dd>" + esc(v) + "</dd>" : "";
    h = '<h2 class="h-title" style="font-size:20px">' + esc(t("reg_review")) + '</h2><div class="card"><dl class="kv">' + rw(t("lbl_name"), r.name) + rw(t("category"), t("c_" + r.cat) + (r.sub ? " · " + t("sub_" + r.sub) : "")) + rw(t("dept"), depById(r.dep).n) + rw(t("commune"), r.commune) + rw(t("lbl_adr"), r.adr) + rw(t("lbl_resp"), r.resp) + rw(t("lbl_tel"), r.tel) + rw(t("lbl_st"), r.tip ? t("tip_" + r.tip) : "") + "</dl>" +
      (r.photo ? '<img src="' + esc(r.photo) + '" alt="" style="width:100%;max-height:200px;object-fit:cover;border-radius:12px;margin-top:8px">' : "") + "</div>" +
      (r.msg ? '<p class="note msg-bad">' + esc(r.msg) + "</p>" : "") +
      '<div class="acts" style="margin-top:14px"><button class="sbtn" type="button" data-regstep="2">' + esc(t("reg_edit")) + '</button><button class="btn" type="button" data-regsubmit="1"' + (r.busy ? " disabled" : "") + ">" + esc(t("reg_confirm")) + "</button></div>";
  } else if (r.step === 4) {
    h = '<div class="card"><p>' + esc(r.queued ? t("reg_queued") : t("reg_done")) + '</p></div><button class="btn" type="button" data-regclose="1" style="width:100%;margin-top:12px">' + esc(t("reg_close")) + "</button>" + mineHtml();
  } else if (!isAdmin() && left <= 0) {
    h = '<div class="empty">' + esc(t("reg_full")) + "</div>" + mineHtml();
  } else if (r.step === 0) {
    h = '<p class="sub">' + esc(t("reg_left", { n: left })) + '</p><h2 class="h-title" style="font-size:20px">' + esc(t("reg_s1")) + '</h2><div class="tiles">' +
      CAT_KEYS.map((k) => '<button class="tile" type="button" data-regcat="' + k + '" style="--dot:' + CCOL[k] + '"><span class="ic">' + svg(k, 30) + "</span><b>" + esc(t("c_" + k)) + "</b></button>").join("") + "</div>" + mineHtml();
  } else if (r.step === 1) {
    h = '<h2 class="h-title" style="font-size:20px">' + esc(t("reg_s2")) + '</h2><div class="field"><label class="lbl" for="rg_dep">' + esc(t("dept")) + '</label><select id="rg_dep" data-reg="dep"><option value="">' + esc(t("choose")) + "</option>" +
      DEPS.map((d) => '<option value="' + d.id + '"' + (r.dep === d.id ? " selected" : "") + ">" + esc(d.n) + "</option>").join("") + "</select></div>" +
      (r.dep ? '<div class="field"><label class="lbl" for="rg_com">' + esc(t("commune")) + '</label><select id="rg_com" data-reg="commune"><option value="">' + esc(t("choose")) + "</option>" + COMM[r.dep].map((c) => '<option value="' + esc(c) + '"' + (r.commune === c ? " selected" : "") + ">" + esc(c) + "</option>").join("") + "</select></div>" : "") +
      '<div class="acts" style="margin-top:14px"><button class="sbtn" type="button" data-regstep="0">' + esc(t("reg_back")) + '</button><button class="btn" type="button" data-regnext="1"' + (r.dep && r.commune ? "" : " disabled") + ">" + esc(t("reg_next")) + "</button></div>";
  } else {
    h = '<h2 class="h-title" style="font-size:20px">' + esc(t("reg_s3")) + '</h2><p class="note">' + esc(t("c_" + r.cat)) + " · " + esc(r.commune) + " · " + esc(depById(r.dep).n) + "</p>" +
      inp("name", t("lbl_name")) + inp("adr", t("lbl_adr")) + inp("tel", t("lbl_tel"), "tel", true) + inp("resp", t("lbl_resp")) +
      '<p class="lbl">' + esc(t("lbl_st")) + (needTip ? " *" : " " + esc(t("reg_opt"))) + '</p><div class="chips">' + chip("data-regtip", "leta", t("tip_leta"), r.tip === "leta") + chip("data-regtip", "prive", t("tip_prive"), r.tip === "prive") + "</div>" +
      (r.cat === "res" ? '<p class="lbl">' + esc(t("reg_sub")) + ' *</p><div class="chips">' + ["restoran", "bar", "both"].map((k) => chip("data-regsub", k, t("sub_" + k), r.sub === k)).join("") + "</div>" : "") +
      '<div class="field"><label class="lbl" for="rg_photo">' + esc(t("lbl_photo")) + " " + esc(t("reg_opt")) + '</label><input id="rg_photo" type="file" accept="image/*">' + (r.photo ? '<img src="' + esc(r.photo) + '" alt="" style="width:100%;max-height:200px;object-fit:cover;border-radius:12px;margin-top:8px">' : "") + "</div>" +
      (r.msg ? '<p class="note ' + (r.bad ? "msg-bad" : "msg-ok") + '">' + esc(r.msg) + "</p>" : "") +
      '<div class="acts" style="margin-top:14px"><button class="sbtn" type="button" data-regstep="1">' + esc(t("reg_back")) + '</button><button class="btn" type="button" data-regreview="1">' + esc(t("reg_check")) + "</button></div>";
  }
  $("regBody").innerHTML = h;
}
function compressImage(file, cb) {
  const url = URL.createObjectURL(file), img = new Image();
  img.onload = () => {
    let max = 900, q = 0.72;
    for (let i = 0; i < 5; i++) {
      const sc = Math.min(1, max / Math.max(img.width, img.height)), cv = document.createElement("canvas");
      cv.width = Math.max(1, Math.round(img.width * sc)); cv.height = Math.max(1, Math.round(img.height * sc));
      cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height);
      const d = cv.toDataURL("image/jpeg", q);
      if (d.length < 250000) { URL.revokeObjectURL(url); cb(d); return; }
      max = Math.round(max * 0.78); q = Math.max(0.5, q - 0.06);
    }
    URL.revokeObjectURL(url); cb("");
  };
  img.onerror = () => { URL.revokeObjectURL(url); cb(""); };
  img.src = url;
}
async function submitReg() {
  const r = state.reg; if (!r || r.busy) return;
  r.busy = true; r.msg = ""; renderReg();
  try {
    const sref = doc(collection(db, "submissions"));
    const data = { uid: state.user.uid, email: state.user.email || "", status: "pending", name: r.name.trim(), cat: r.cat, dep: r.dep, commune: r.commune, adr: r.adr.trim(), tel: r.tel.trim(), resp: r.resp.trim(), tip: r.tip, sub: r.cat === "res" ? r.sub : "", photo: r.photo, createdAt: serverTimestamp() };
    const b = writeBatch(db);
    b.set(sref, data);
    if (!isAdmin()) b.update(doc(db, "users", state.user.uid), { subCount: (state.subCount || 0) + 1 });
    const pr = b.commit();
    if (!navigator.onLine) { pr.catch(() => {}); r.queued = true; } else { await pr; r.queued = false; }
    r.step = 4; r.busy = false; renderReg();
  } catch (e) { r.busy = false; r.msg = t("reg_err") + " (" + ((e && e.code) || "") + ")"; r.bad = true; renderReg(); }
}

/* ---------- apwobasyon demand yo (administratè) ---------- */
async function approveSub(id) {
  const s = state.subs.filter((x) => x.id === id)[0]; if (!s) return;
  let lat = parseFloat(s.lat), lng = parseFloat(s.lng), ps = "user";
  if (!isFinite(lat) || !isFinite(lng)) {
    const c = navigator.onLine ? await geocode(s.name + ", " + s.commune + ", Haiti") : null;
    if (c) { lat = c.lat; lng = c.lng; ps = "osm"; } else { lat = null; lng = null; ps = ""; }
  }
  const place = { name: s.name, cat: s.cat, dep: s.dep, commune: s.commune, lat: lat, lng: lng, posSrc: ps, resp: s.resp, tel: s.tel, color: "", adr: s.adr, tip: s.tip || "", sub: s.sub || "", hasPhoto: !!s.photo, src: "user", uid: s.uid, createdAt: serverTimestamp() };
  const b = writeBatch(db);
  b.set(doc(db, "places", id), place);
  if (s.photo) b.set(doc(db, "photos", id), { data: s.photo });
  b.update(doc(db, "submissions", id), { status: "approved", photo: "" });
  try { await b.commit(); } catch (e) { alert("Erè: " + ((e && e.code) || "")); }
}
function rejectSub(id) { updateDoc(doc(db, "submissions", id), { status: "rejected", photo: "" }).catch(() => {}); }
function subHtml(s) {
  const gps = isFinite(parseFloat(s.lat)) ? "wi" : "pa gen (m ap chèche l otomatikman)";
  return '<div class="urow"><div class="em">' + esc(s.name) + "</div><small>" + esc(CAT_NAMES[s.cat] || s.cat) + (s.sub ? " · " + esc(T.ht["sub_" + s.sub]) : "") + " · " + esc(s.commune) + " · " + esc(depById(s.dep).n) + "</small>" +
    (s.photo ? '<img src="' + esc(s.photo) + '" alt="" style="width:100%;max-height:200px;object-fit:cover;border-radius:10px">' : "") +
    "<small>Adrès: " + esc(s.adr) + " · Tel: " + esc(s.tel) + " · Responsab: " + esc(s.resp) + " · " + (s.tip === "leta" ? "Leta" : "Prive") + " · GPS: " + gps + " · " + esc(s.email) + '</small><div class="acts"><button class="sbtn ok" type="button" data-sapprove="' + esc(s.id) + '">Apwouve</button><button class="sbtn no" type="button" data-sreject="' + esc(s.id) + '">Rejte</button></div></div>';
}

/* ---------- enpòte soti nan OpenStreetMap (administratè) ---------- */
const OSM_Q = {
  lek: 'nwr["amenity"~"^(school|kindergarten)$"]', uni: 'nwr["amenity"~"^(university|college)$"]', hop: 'nwr["amenity"~"^(hospital|clinic)$"]',
  leg: 'nwr["amenity"="place_of_worship"]', otl: 'nwr["tourism"~"^(hotel|guest_house|motel|hostel)$"]', res: 'nwr["amenity"~"^(restaurant|bar|pub|fast_food|cafe)$"]',
  ist: 'nwr["historic"]', biz: 'nwr["shop"]',
  pol: 'nwr["amenity"="police"]', etn: 'nwr["water"="pond"]', riv: 'nwr["waterway"="river"]', plj: 'nwr["natural"="beach"]',
  mer: 'nwr["natural"~"^(bay|strait)$"]', lak: 'nwr["water"="lake"]', gro: 'nwr["natural"="cave_entrance"]'
};
function osmClass(tg) {
  const a = tg.amenity, tu = tg.tourism;
  if (a === "school" || a === "kindergarten") return { cat: "lek" };
  if (a === "university" || a === "college") return { cat: "uni" };
  if (a === "hospital" || a === "clinic") return { cat: "hop" };
  if (a === "place_of_worship") return { cat: "leg" };
  if (tu === "hotel" || tu === "guest_house" || tu === "motel" || tu === "hostel") return { cat: "otl" };
  if (a === "bar" || a === "pub") return { cat: "res", sub: "bar" };
  if (a === "restaurant" || a === "fast_food" || a === "cafe") return { cat: "res", sub: "restoran" };
  if (a === "police") return { cat: "pol" };
  if (tg.water === "pond") return { cat: "etn" };
  if (tg.water === "lake") return { cat: "lak" };
  if (tg.waterway === "river") return { cat: "riv" };
  if (tg.natural === "beach") return { cat: "plj" };
  if (tg.natural === "bay" || tg.natural === "strait") return { cat: "mer" };
  if (tg.natural === "cave_entrance") return { cat: "gro" };
  if (tg.historic) return { cat: "ist" };
  if (tg.shop) return { cat: "biz" };
  return null;
}
function inRing(x, y, ring) {
  let ins = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const xi = ring[i][0], yi = ring[i][1], xj = ring[j][0], yj = ring[j][1];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins;
  }
  return ins;
}
function inGeo(lat, lng, geo) {
  if (!geo) return true;
  const polys = geo.type === "Polygon" ? [geo.coordinates] : geo.type === "MultiPolygon" ? geo.coordinates : null;
  return polys ? polys.some((pl) => inRing(lng, lat, pl[0])) : true;
}
function fillOsmCom(depId) { $("o_com").innerHTML = (COMM[depId] || []).map((c) => '<option value="' + esc(c) + '">' + esc(c) + "</option>").join(""); }
function renderOsm() {
  const o = state.osm, out = $("osmOut"); if (!out) return;
  if (!o) { out.innerHTML = ""; return; }
  let h = o.msg ? '<p class="note ' + (o.bad ? "msg-bad" : "msg-ok") + '">' + esc(o.msg) + "</p>" : "";
  if (o.rows && o.rows.length) {
    const cats = CAT_KEYS.filter((k) => o.rows.some((r) => r.cat === k));
    h += cats.map((k) => '<label style="display:flex;gap:8px;align-items:center;margin:6px 0"><input type="checkbox" data-osmcat="' + k + '" style="width:auto"' + (o.on[k] ? " checked" : "") + "> " + esc(CAT_NAMES[k]) + ": " + o.rows.filter((r) => r.cat === k).length + "</label>").join("");
    h += '<p class="note">' + esc(o.rows.slice(0, 6).map((r) => r.name).join(", ")) + "…</p>";
    const n = o.rows.filter((r) => o.on[r.cat]).length;
    h += '<button class="btn" type="button" id="osmSave"' + (o.busy ? " disabled" : "") + ">Enpòte " + n + " kote</button>";
  }
  out.innerHTML = h;
}
async function osmSearch() {
  const dep = $("o_dep").value, com = $("o_com").value, cat = $("o_cat").value;
  if (!dep || !com) { state.osm = { msg: "Chwazi depatman ak komin.", bad: true }; renderOsm(); return; }
  if (!navigator.onLine) { state.osm = { msg: "Ou bezwen entènèt.", bad: true }; renderOsm(); return; }
  state.osm = { msg: "Y ap chèche limit komin lan...", bad: false, busy: true }; renderOsm();
  try {
    const hit = await nomFind(com, depById(dep).n, dep);
    if (!hit) { state.osm = { msg: "Mwen pa jwenn komin sa a sou kat la. Eseye ankò nan yon minit.", bad: true }; renderOsm(); return; }
    const bb = hit.boundingbox.map(parseFloat), geo = hit.geojson;
    state.osm = { msg: "Y ap rale kote yo nan OpenStreetMap (sa ka pran 1 minit)...", bad: false, busy: true }; renderOsm();
    const cats = cat === "all" ? Object.keys(OSM_Q) : [cat];
    const q = "[out:json][timeout:90];(" + cats.map((c) => OSM_Q[c] + "(" + bb[0] + "," + bb[2] + "," + bb[1] + "," + bb[3] + ");").join("") + ");out center tags 3000;";
    const data = await overpass(q);
    if (!data) { state.osm = { msg: "OpenStreetMap okipe kounye a. Eseye ankò nan yon minit.", bad: true }; renderOsm(); return; }
    const rows = [], seen = {};
    (data.elements || []).forEach((el) => {
      const tg = el.tags || {}, name = (tg.name || tg["name:fr"] || "").trim();
      const lat = el.lat !== undefined ? el.lat : el.center && el.center.lat, lng = el.lon !== undefined ? el.lon : el.center && el.center.lon;
      const c = osmClass(tg);
      if (!name || !c || cats.indexOf(c.cat) === -1 || !isFinite(lat) || !isFinite(lng) || !inGeo(lat, lng, geo)) return;
      const key = norm(name) + c.cat + lat.toFixed(3) + lng.toFixed(3);
      if (seen[key]) return; seen[key] = 1;
      if (/^(riv|mer|lak|etn)$/.test(c.cat)) { const nk = c.cat + norm(name); if (seen[nk]) return; seen[nk] = 1; }
      if (state.places.some((p) => hasPos(p) && norm(p.name) === norm(name) && haversine(p, { lat: lat, lng: lng }) < 0.15)) return;
      const ot = tg["operator:type"] || "";
      rows.push({ name: name, cat: c.cat, sub: c.sub || "", tip: /public|government/.test(ot) ? "leta" : /private/.test(ot) ? "prive" : "", lat: lat, lng: lng,
        adr: [tg["addr:housenumber"], tg["addr:street"]].filter(Boolean).join(" ") || tg["addr:full"] || "", tel: tg.phone || tg["contact:phone"] || "", resp: tg.operator || "", osmId: el.type + "/" + el.id });
    });
    const on = {}; rows.forEach((r) => { on[r.cat] = true; });
    state.osm = { rows: rows, on: on, dep: dep, com: com, msg: rows.length ? rows.length + " nouvo kote jwenn. Retire kategori ou pa vle yo, epi enpòte." : "Pa gen nouvo kote jwenn pou komin sa a.", bad: !rows.length };
    renderOsm();
  } catch (e) { state.osm = { msg: "Erè rezo. Verifye entènèt la epi eseye ankò.", bad: true }; renderOsm(); }
}
let natRun = false;
async function natFind(com, d) {
  const qs = [com + ", " + d.n + ", Haiti", com + ", Haiti"];
  for (const q of qs) {
    try {
      const r = await fetch("https://nominatim.openstreetmap.org/search?format=json&limit=3&countrycodes=ht&polygon_geojson=1&accept-language=fr&q=" + encodeURIComponent(q));
      if (r.ok) {
        const l = await r.json();
        const ok = l.filter((x) => x.boundingbox && Math.abs(parseFloat(x.lat) - d.lat) < 1.3 && Math.abs(parseFloat(x.lon) - d.lng) < 1.6);
        if (ok.length) { const x = ok.filter((y) => /boundary|place/.test(y.class))[0] || ok[0]; await sleep(1100); return x; }
      }
    } catch (e) {}
    await sleep(1100);
  }
  return null;
}
async function natSearch() {
  if (natRun) return;
  if (!navigator.onLine) { state.osm = { msg: "Ou bezwen entènèt.", bad: true }; renderOsm(); return; }
  const dv = $("o_ndep").value, cv = $("o_ncat").value;
  const cats = cv === "nat" ? NAT_KEYS : [cv], deps = dv === "all" ? DEPS : [depById(dv)];
  natRun = true;
  const rows = [], seen = {}, missed = [];
  const prog = (m) => { state.osm = { msg: m, bad: false, busy: true, rows: rows.slice(), on: {} }; cats.forEach((c) => { state.osm.on[c] = true; }); renderOsm(); };
  try {
    for (const d of deps) {
      const comps = [], list = COMM[d.id] || [];
      for (let i = 0; i < list.length; i++) {
        prog(d.n + ": limit komin yo (" + (i + 1) + "/" + list.length + ")... " + rows.length + " kote jwenn");
        const hit = await natFind(list[i], d);
        if (!hit) { missed.push(list[i]); continue; }
        const bb = hit.boundingbox.map(parseFloat);
        comps.push({ n: list[i], bb: bb, geo: hit.geojson, lat: (bb[0] + bb[1]) / 2, lng: (bb[2] + bb[3]) / 2 });
      }
      if (!comps.length) continue;
      const u = [Math.min.apply(null, comps.map((c) => c.bb[0])), Math.max.apply(null, comps.map((c) => c.bb[1])), Math.min.apply(null, comps.map((c) => c.bb[2])), Math.max.apply(null, comps.map((c) => c.bb[3]))];
      prog(d.n + ": y ap rale kote yo nan OpenStreetMap... " + rows.length + " kote jwenn");
      const q = "[out:json][timeout:120];(" + cats.map((c) => OSM_Q[c] + "(" + u[0] + "," + u[2] + "," + u[1] + "," + u[3] + ");").join("") + ");out center tags 6000;";
      const data = await overpass(q);
      if (!data) { missed.push(d.n + " (OpenStreetMap okipe)"); continue; }
      (data.elements || []).forEach((el) => {
        const tg = el.tags || {}, name = (tg.name || tg["name:fr"] || "").trim();
        const lat = el.lat !== undefined ? el.lat : el.center && el.center.lat, lng = el.lon !== undefined ? el.lon : el.center && el.center.lon;
        const c = osmClass(tg);
        if (!name || !c || cats.indexOf(c.cat) === -1 || !isFinite(lat) || !isFinite(lng)) return;
        let cm = comps.filter((x) => x.geo && lat >= x.bb[0] && lat <= x.bb[1] && lng >= x.bb[2] && lng <= x.bb[3] && inGeo(lat, lng, x.geo))[0];
        if (!cm) { let bd = 12; comps.forEach((x) => { const dd = haversine({ lat: lat, lng: lng }, { lat: x.lat, lng: x.lng }); if (dd < bd) { bd = dd; cm = x; } }); }
        if (!cm) return;
        const key = c.cat + "|" + norm(name) + "|" + cm.n + (/^(riv|mer|lak|etn)$/.test(c.cat) ? "" : "|" + lat.toFixed(3) + lng.toFixed(3));
        if (seen[key]) return; seen[key] = 1;
        if (state.places.some((p) => p.cat === c.cat && norm(p.name) === norm(name) && p.commune === cm.n && p.dep === d.id)) return;
        rows.push({ name: name, cat: c.cat, sub: "", tip: "", lat: lat, lng: lng, dep: d.id, com: cm.n, adr: "", tel: tg.phone || tg["contact:phone"] || "", resp: tg.operator || "", osmId: el.type + "/" + el.id });
      });
      await sleep(1500);
    }
    const on = {}; rows.forEach((r) => { on[r.cat] = true; });
    state.osm = { rows: rows, on: on, msg: rows.length ? rows.length + " nouvo kote jwenn nan " + deps.length + " depatman. Retire kategori ou pa vle yo, epi enpòte." + (missed.length ? " Pa jwenn: " + missed.join(", ") + "." : "") : "Pa gen nouvo kote jwenn." + (missed.length ? " Pa jwenn: " + missed.join(", ") + "." : ""), bad: !rows.length };
    renderOsm();
  } catch (e) { state.osm = { msg: "Erè rezo. Eseye ankò.", bad: true }; renderOsm(); }
  natRun = false;
}
async function osmSave() {
  const o = state.osm; if (!o || !o.rows || o.busy) return;
  const rows = o.rows.filter((r) => o.on[r.cat]);
  if (!rows.length) return;
  o.busy = true; o.msg = "Y ap sove 0/" + rows.length + "... pa kite paj la.", o.bad = false; renderOsm();
  let done = 0, err = "";
  const keep = o.rows.filter((r) => !o.on[r.cat]), onMap = o.on;
  for (let i = 0; i < rows.length; i += 200) {
    const chunk = rows.slice(i, i + 200);
    try {
      const b = writeBatch(db);
      chunk.forEach((r) => b.set(doc(collection(db, "places")), { name: r.name, cat: r.cat, dep: r.dep || o.dep, commune: r.com || o.com, lat: r.lat, lng: r.lng, posSrc: "osm", resp: r.resp, tel: r.tel, color: "", adr: r.adr, tip: r.tip, sub: r.sub, src: "osm", osmId: r.osmId, createdAt: serverTimestamp() }));
      if (navigator.onLine) await b.commit(); else b.commit().catch(() => {});
      done += chunk.length;
      o.msg = "Y ap sove " + done + "/" + rows.length + "... pa kite paj la."; renderOsm();
    } catch (e) { err = (e && e.code) || (e && e.message) || "erè"; break; }
  }
  const msg = err ? done + " kote sove, men gen erè: " + err + ". Reeseye pou rès la." : done + " kote ajoute nan app la. Ale gade nan Kategori.";
  state.osm = { msg: msg, bad: !!err, rows: keep, on: onMap };
  renderOsm(); try { alert(msg); } catch (e) {}
}
async function loadPhoto(id) {
  try {
    if (!state.photos[id]) { const s = await getDoc(doc(db, "photos", id)); if (s.exists()) state.photos[id] = s.data().data; }
    const el = $("sPhoto");
    if (el && state.open === id && state.photos[id]) el.innerHTML = '<img src="' + esc(state.photos[id]) + '" alt="" style="width:100%;max-height:220px;object-fit:cover;border-radius:12px;margin:10px 0">';
  } catch (e) {}
}


/* ---------- rezilta an dirèk soti nan OpenStreetMap (lè pa gen done lokal) ---------- */
const catLabel = (p) => (p.cat ? t("c_" + p.cat) : p.typeLabel || "");
function lsGet(k) { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } }
function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
const liveStore = lsGet("dg-live") || {};
function liveSave(key, rows) {
  liveStore[key] = rows;
  const ks = Object.keys(liveStore); if (ks.length > 25) delete liveStore[ks[0]];
  lsSet("dg-live", liveStore);
}
const LIVE_ALL = ["hop", "lek", "uni", "leg", "otl", "res", "ist", "pol", "etn", "riv", "plj", "mer", "lak", "gro"];
const liveKeyOf = (dep, com, cat) => dep + "|" + com + "|" + cat;
function liveRegister(rows) { rows.forEach((r) => { state.live[r.id] = r; }); }
const OVERPASS = ["https://overpass-api.de/api/interpreter", "https://overpass.kumi.systems/api/interpreter", "https://overpass.private.coffee/api/interpreter"];
async function nomFind(com, depName, depId) {
  const qs = [com + ", " + depName + ", Haiti", com + ", Haiti", "commune de " + com + ", Haiti", com];
  for (const q of qs) {
    try {
      const r = await fetch("https://nominatim.openstreetmap.org/search?format=json&limit=5&countrycodes=ht&polygon_geojson=1&accept-language=fr&q=" + encodeURIComponent(q));
      if (!r.ok) continue;
      const l = await r.json();
      const ok = l.filter((x) => x.boundingbox && /boundary|place/.test(x.class)).concat(l.filter((x) => x.boundingbox));
      if (ok.length) return ok[0];
    } catch (e) {}
    await sleep(1100);
  }
  const d = depId && depById(depId);
  if (d && com === d.cl) return { boundingbox: [d.lat - 0.1, d.lat + 0.1, d.lng - 0.12, d.lng + 0.12], geojson: null, fallback: true };
  return null;
}
async function overpass(q) {
  for (const u of OVERPASS) {
    try {
      const r = await fetch(u, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: "data=" + encodeURIComponent(q) });
      if (!r.ok) continue;
      const d = await r.json();
      if (d.remark && /error|timed out|out of memory/i.test(d.remark) && !(d.elements || []).length) continue;
      return d;
    } catch (e) {}
  }
  return null;
}
async function liveCommune(dep, com, cat) {
  const key = liveKeyOf(dep, com, cat);
  if (state.liveRes[key] && (state.liveRes[key].busy || state.liveRes[key].done)) return;
  if (liveStore[key] && liveStore[key].length) { liveRegister(liveStore[key]); state.liveRes[key] = { done: true, rows: liveStore[key] }; return; }
  if (!navigator.onLine) { state.liveRes[key] = { done: true, rows: [], off: true }; return; }
  state.liveRes[key] = { busy: true, rows: [] };
  try {
    const hit = await nomFind(com, depById(dep).n, dep);
    if (!hit) { state.liveRes[key] = { done: true, rows: [], err: true }; return; }
    const bb = hit.boundingbox.map(parseFloat), geo = hit.geojson;
    const cats = cat === "all" ? LIVE_ALL : [cat];
    const q = "[out:json][timeout:90];(" + cats.map((c) => OSM_Q[c] + "(" + bb[0] + "," + bb[2] + "," + bb[1] + "," + bb[3] + ");").join("") + ");out center tags 400;";
    const data = await overpass(q);
    if (!data) { state.liveRes[key] = { done: true, rows: [], err: true }; return; }
    const rows = [], seen = {};
    (data.elements || []).forEach((el) => {
      const tg = el.tags || {}, name = (tg.name || tg["name:fr"] || "").trim();
      const lat = el.lat !== undefined ? el.lat : el.center && el.center.lat, lng = el.lon !== undefined ? el.lon : el.center && el.center.lon;
      const c = osmClass(tg);
      if (!name || !c || cats.indexOf(c.cat) === -1 || !isFinite(lat) || !isFinite(lng) || !inGeo(lat, lng, geo)) return;
      const id = "osm:" + el.type[0] + el.id; if (seen[id]) return; seen[id] = 1;
      if (/^(riv|mer|lak|etn)$/.test(c.cat)) { const nk = c.cat + norm(name); if (seen[nk]) return; seen[nk] = 1; }
      const ot = tg["operator:type"] || "";
      rows.push({ id: id, live: true, name: name, cat: c.cat, sub: c.sub || "", tip: /public|government/.test(ot) ? "leta" : /private/.test(ot) ? "prive" : "", lat: lat, lng: lng, dep: dep, commune: com,
        adr: [tg["addr:housenumber"], tg["addr:street"]].filter(Boolean).join(" ") || tg["addr:full"] || "", tel: tg.phone || tg["contact:phone"] || "", resp: tg.operator || "" });
    });
    liveRegister(rows); if (rows.length) liveSave(key, rows);
    state.liveRes[key] = { done: true, rows: rows };
  } catch (e) { state.liveRes[key] = { done: true, rows: [], err: true }; }
}
window.dgRetry = function (k) {
  delete state.liveRes[decodeURIComponent(k)];
  if (state.view === "dep") renderDep();
};
function liveSection(key, localList, emptyHtml) {
  const lr = state.liveRes[key];
  const names = {}; localList.forEach((p) => { names[norm(p.name)] = 1; });
  let rows = lr && lr.rows ? lr.rows.filter((r) => !names[norm(r.name)]) : [];
  let h = "";
  if (lr && lr.busy) h += '<p class="note">' + esc(t("live_busy")) + "</p>";
  if (rows.length) h += '<p class="sec">' + esc(t("live_title")) + "</p>" + placeList(rows, "") + '<p class="note">' + esc(t("live_note")) + "</p>";
  else if (lr && lr.done && lr.err) h += '<div class="empty">Koneksyon an te chaje oswa sèvè kat la okipe. <button class="btn" type="button" onclick="dgRetry(\'' + encodeURIComponent(key).replace(/'/g, "%27") + '\')">Eseye ankò</button></div>';
  else if (lr && lr.done && !localList.length) h += '<div class="empty">' + esc(lr.off ? emptyHtml : t("live_none")) + "</div>";
  else if (!lr && !localList.length) h += emptyHtml ? '<div class="empty">' + esc(emptyHtml) + "</div>" : "";
  return h;
}
async function liveSearch(q) {
  const key = norm(q).trim();
  if (state.liveSrch[key]) return;
  if (!navigator.onLine) { state.liveSrch[key] = { done: true, rows: [] }; return; }
  state.liveSrch[key] = { busy: true, rows: [] };
  try {
    const r = await fetch("https://nominatim.openstreetmap.org/search?format=json&limit=8&countrycodes=ht&accept-language=fr&q=" + encodeURIComponent(q));
    const l = r.ok ? await r.json() : [];
    const rows = l.map((x) => {
      const tg = {}; tg[x.class] = x.type;
      const c = osmClass(tg);
      return { id: "osm:" + (x.osm_type || "n")[0] + x.osm_id, live: true, name: (x.name || x.display_name.split(",")[0]).trim(), cat: c ? c.cat : "", sub: c && c.sub || "", typeLabel: x.type ? String(x.type).replace(/_/g, " ") : "", tip: "", lat: parseFloat(x.lat), lng: parseFloat(x.lon), dep: "", commune: "", adr: x.display_name, tel: "", resp: "" };
    }).filter((x) => isFinite(x.lat) && isFinite(x.lng));
    liveRegister(rows); state.liveSrch[key] = { done: true, rows: rows };
  } catch (e) { state.liveSrch[key] = { done: true, rows: [], err: true }; }
}
let liveTimer = null;
function queueLiveSearch() {
  clearTimeout(liveTimer);
  const q = state.q.trim();
  if (q.length < 3) return;
  liveTimer = setTimeout(async () => { await liveSearch(q); if (state.q.trim() === q) renderSearch(); }, 700);
}


/* ---------- enstalasyon, anons, nouvèl, kritik/avi ---------- */
let deferredInstall = null;
const isStandalone = () => (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true;
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent);
window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); deferredInstall = e; if (state.stage === "main") route(); });
window.addEventListener("appinstalled", () => { deferredInstall = null; if (state.stage === "main") route(); });
function installHtml() {
  return "";
  if (isStandalone()) return "";
  return '<button class="btn" type="button" data-install="1" style="width:100%;margin-top:12px">' + esc(t("inst_btn")) + "</button>" + (state.instHint ? '<p class="note">' + esc(isIOS() ? t("inst_ios") : t("inst_hint")) + "</p>" : "");
}
async function doInstall() {
  if (deferredInstall) { deferredInstall.prompt(); try { await deferredInstall.userChoice; } catch (e) {} deferredInstall = null; }
  else state.instHint = true;
  route();
}
const tsMs = (v) => (v && v.toMillis ? v.toMillis() : Date.now());
const newsSeen = () => Number(load("dg-news-seen") || 0);
function newsUnread() { const s = newsSeen(); return state.news.filter((n) => tsMs(n.createdAt) > s).length; }
function renderBell() {
  const n = newsUnread() + (state.user ? state.chats.filter((c) => c.unreadFor === state.user.uid).length : 0) + (isAdmin() ? adminPending() : 0), b = $("bellBadge");
  if (!b) return;
  b.hidden = n === 0; b.textContent = n > 9 ? "9+" : String(n);
}
function annoHtml() { return state.anno ? '<div class="anno" role="note"><div class="anno-in">' + esc(state.anno) + "</div></div>" : ""; }
function openOv(kind) { state.ov = kind; if (kind === "fb") state.fb = state.fb && !state.fb.done ? state.fb : { type: "avi", text: "", msg: "", bad: false, done: false, busy: false }; if (kind === "news") store("dg-news-seen", String(Date.now())); $("ov").hidden = false; renderOv(); renderBell(); }
function closeOv() { if (state.ov === "mk" && state.mk) mkSub(null); state.ov = null; $("ov").hidden = true; }
function renderOv() {
  if (!state.ov) return;
  if (state.ov === "mk") { renderMk(); return; }
  const body = $("ovBody");
  if (state.ov === "news") {
    $("ovTitle").textContent = t("news_title");
    const l = state.news.slice().sort((a, b) => tsMs(b.createdAt) - tsMs(a.createdAt));
    body.innerHTML = l.length ? l.map((n) => '<div class="card" style="margin-bottom:10px"><b>' + esc(n.title) + '</b><p style="margin:6px 0 0;white-space:pre-wrap">' + esc(n.text) + '</p><small style="color:var(--muted)">' + new Date(tsMs(n.createdAt)).toLocaleDateString() + "</small></div>").join("") : '<div class="empty">' + esc(t("news_none")) + "</div>";
    body.insertAdjacentHTML("afterbegin", mkBellExtras());
    return;
  }
  const f = state.fb;
  $("ovTitle").textContent = t("fb_title");
  if (f.done) { body.innerHTML = '<div class="card"><p>' + esc(f.queued ? t("fb_queued") : t("fb_done")) + '</p></div><button class="btn" type="button" data-ovclose="1" style="width:100%;margin-top:12px">' + esc(t("reg_close")) + "</button>"; return; }
  body.innerHTML = '<div class="chips">' + ["avi", "kritik"].map((k) => '<button class="chip" type="button" data-fbtype="' + k + '" aria-pressed="' + (f.type === k) + '">' + esc(t("fb_" + k)) + "</button>").join("") + "</div>" +
    '<div class="field"><textarea id="fb_text" data-fb="text" maxlength="500" rows="7" placeholder="' + esc(t("fb_ph")) + '">' + esc(f.text) + "</textarea></div>" +
    (f.msg ? '<p class="note ' + (f.bad ? "msg-bad" : "msg-ok") + '">' + esc(f.msg) + "</p>" : "") +
    '<button class="btn" type="button" data-fbsend="1"' + (f.busy ? " disabled" : "") + ' style="width:100%">' + esc(t("fb_send")) + "</button>";
}
async function sendFb() {
  const f = state.fb; if (!f || f.busy) return;
  if (f.text.trim().length < 3) { f.msg = t("fb_need"); f.bad = true; renderOv(); return; }
  f.busy = true; renderOv();
  const pr = addDoc(collection(db, "feedback"), { uid: state.user.uid, email: state.user.email || "", name: state.user.displayName || "", type: f.type, text: f.text.trim().slice(0, 500), createdAt: serverTimestamp() });
  if (!navigator.onLine) { pr.catch(() => {}); f.done = true; f.queued = true; f.busy = false; renderOv(); return; }
  try { await pr; f.done = true; f.queued = false; } catch (e) { f.msg = t("fb_err") + " (" + ((e && e.code) || "") + ")"; f.bad = true; }
  f.busy = false; renderOv();
}
async function saveAnno(text) {
  try { await setDoc(doc(db, "settings", "announce"), { text: text, updatedAt: serverTimestamp() }); } catch (e) { alert("Erè: " + ((e && e.code) || "")); }
}
function sendNews() {
  const ti = $("nw_title").value.trim(), tx = $("nw_text").value.trim();
  if (!ti || !tx) { setMsg("nw_msg", "Ekri tit la ak mesaj la.", true); return; }
  const pr = addDoc(collection(db, "news"), { title: ti, text: tx, createdAt: serverTimestamp() });
  pr.then(() => setMsg("nw_msg", "Nouvèl la pibliye.", false)).catch((e) => setMsg("nw_msg", "Erè: " + ((e && e.code) || ""), true));
  $("nw_title").value = ""; $("nw_text").value = "";
}
function communeCenter(depId, com) {
  const ps = state.places.filter((p) => p.dep === depId && p.commune === com && hasPos(p));
  if (ps.length) return { lat: ps.reduce((s, p) => s + parseFloat(p.lat), 0) / ps.length, lng: ps.reduce((s, p) => s + parseFloat(p.lng), 0) / ps.length, approx: false };
  const d = depById(depId);
  return { lat: d.lat, lng: d.lng, approx: com !== chefLieu(depId) };
}
function setCommunePos(depId, com) {
  const c = communeCenter(depId, com);
  store("dg-city", depId + "|" + com);
  state.pos = { lat: c.lat, lng: c.lng, label: com + (c.approx ? " (≈)" : ""), src: "city", id: depId, com: com };
}
async function geoPlace(id) {
  const p = findPlace(id); if (!p || !navigator.onLine) return;
  const c = await geocode(p.name + ", " + p.commune + ", Haiti");
  if (c) updateDoc(doc(db, "places", id), { lat: c.lat, lng: c.lng, posSrc: "osm" }).catch(() => {});
}

/* ---------- render prensipal ---------- */
function render() {
  document.documentElement.lang = state.lang;
  $("q").placeholder = t("search_ph");
  $("q").setAttribute("aria-label", t("search_aria"));
  $("searchBtn").setAttribute("aria-label", t("search_aria"));
  const searching = state.q.trim().length > 0;
  ["home", "cat", "dep", "loc", "info", "admin", "search"].forEach((k) => { $("v-" + k).hidden = !(searching ? k === "search" : k === state.view); });
  if (searching) renderSearch();
  else if (state.view === "home") renderHome();
  else if (state.view === "cat") renderCat();
  else if (state.view === "dep") renderDep();
  else if (state.view === "loc") renderLoc();
  else if (state.view === "admin" && isAdmin()) renderAdmin();
  else renderInfo();
  renderNav();
  renderSheet();
  if (state.chatOpen) renderChat();
  if (state.reg) renderReg();
  if (state.ov) renderOv();
  renderBell();
}

/* ---------- gate: login / apwobasyon ---------- */
function renderGate() {
  const body = $("gateBody"), foot = $("gateFoot");
  const langs = '<div class="gate-langs">' + SPLASH.map((s) => '<button type="button" data-lang="' + s.l + '" aria-pressed="' + (state.lang === s.l) + '">' + s.name + "</button>").join("") + "</div>";
  const out = '<button class="gbtn ghost" type="button" data-signout="1">' + esc(t("signout")) + "</button>";
  if (!state.authReady || (state.user && state.status === null)) {
    body.innerHTML = '<p class="gate-text">' + esc(t("gate_wait")) + "</p>"; foot.innerHTML = state.user ? out : ""; return;
  }
  if (!state.user) {
    body.innerHTML = '<h1 class="gate-title">' + esc(t("gate_title")) + '</h1><p class="gate-text">' + esc(t("gate_text")) + "</p>" +
      (!state.online ? '<p class="gate-err">' + esc(t("gate_offline")) + "</p>" : "") +
      (state.gateMsg ? '<p class="gate-err">' + esc(state.gateMsg) + "</p>" : "");
    foot.innerHTML = '<button class="gbtn" type="button" data-signin="1"><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' + I.google + "</svg>" + esc(t("gate_btn")) + "</button>" +
      '<p class="gate-small">' + esc(t("gate_priv")) + "</p>" + langs;
    return;
  }
  if (state.status === "blocked") {
    body.innerHTML = '<h1 class="gate-title">' + esc(t("block_title")) + '</h1><p class="gate-text">' + esc(t("block_text")) + '</p><p class="gate-small">' + esc(state.user.email || "") + "</p>";
    foot.innerHTML = out + langs; return;
  }
  body.innerHTML = '<h1 class="gate-title">' + esc(t("pend_title")) + '</h1><p class="gate-text">' + esc(t("pend_text")) + '</p><p class="gate-small">' + esc(state.user.email || "") + "</p>";
  foot.innerHTML = out + langs;
}
function route() {
  if (state.stage !== "main") return;
  const ok = !!state.user && state.status === "approved";
  $("app").hidden = !ok;
  $("gate").hidden = ok;
  if (!ok) { closeChat(); closeReg(); closeOv(); }
  if (ok) { render(); if (!state.tried && state.online && navigator.geolocation) locate(); } else renderGate();
}

let unsubUser = null, unsubPlaces = null, unsubUsers = null, unsubMine = null, unsubSubs = null, unsubAnno = null, unsubNews = null, unsubFb = null;
function cleanup() {
  [unsubUser, unsubPlaces, unsubUsers, unsubMine, unsubSubs, unsubAnno, unsubNews, unsubFb].forEach((f) => { if (f) f(); });
  unsubUser = unsubPlaces = unsubUsers = unsubMine = unsubSubs = unsubAnno = unsubNews = unsubFb = null;
  state.news = []; state.anno = ""; state.feedback = [];
  stopMk(); state.me = null; state.places = []; state.users = []; state.status = null; state.mine = []; state.subs = []; state.subCount = 0; state.photos = {};
}
/* ---------- SEVIS BIZNIS / SEVIS-DEMANN / MESAJ ---------- */
const POST_LOCK_MS = 5 * 86400000;
const MK_KIND = { stab: "Biznis Stab", anliy: "Biznis an liy" };
const MK_ST = { pending: "Ap tann apwobasyon admin", paidwait: "Peman an verifikasyon", awaitpay: "Admin mande ou peye frè a", approved: "Pibliye", rejected: "Refize" };
const profGet = () => { try { return JSON.parse(localStorage.getItem("dg-prof") || "{}"); } catch (e) { return {}; } };
const profSet = (o) => { try { localStorage.setItem("dg-prof", JSON.stringify(o)); } catch (e) {} };
const waLink = (tel) => { let d = String(tel || "").replace(/\D/g, ""); if (d.length === 8) d = "509" + d; return "https://wa.me/" + d; };
const uname = () => (state.user && (state.user.displayName || String(state.user.email || "").split("@")[0])) || "Itilizatè";
function postsAll() { const m = {}; state.posts.concat(state.myPosts).forEach((p) => { m[p.id] = p; }); return Object.keys(m).map((k) => m[k]); }
function imgShrink(src, max, q, limit, cb) {
  const img = new Image();
  img.onload = () => {
    let mx = max, qq = q;
    for (let i = 0; i < 6; i++) {
      const sc = Math.min(1, mx / Math.max(img.width, img.height)), cv = document.createElement("canvas");
      cv.width = Math.max(1, Math.round(img.width * sc)); cv.height = Math.max(1, Math.round(img.height * sc));
      cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height);
      const d = cv.toDataURL("image/jpeg", qq);
      if (d.length < limit) { cb(d); return; }
      mx = Math.round(mx * 0.8); qq = Math.max(0.4, qq - 0.07);
    }
    cb("");
  };
  img.onerror = () => cb("");
  img.src = src;
}
function fileShrink(file, max, q, limit, cb) { const u = URL.createObjectURL(file); imgShrink(u, max, q, limit, (d) => { URL.revokeObjectURL(u); cb(d); }); }
function blankForm() { const p = profGet(); return { title: "", resp: p.resp || "", adr: p.adr || "", tel: p.tel || "", dep: p.dep || "", commune: p.commune || "", desc: "", photos: [], plan: "free", payM: "", payRef: "" }; }
function newMk() { return { s: "menu", kind: "stab", dep: "", id: null, f: blankForm(), t: {}, ph: {}, items: [], edit: null, msg: "", bad: false, busy: false, cid: null, rq: { dep: "", commune: "", text: "", photo: "" } }; }
const depOpts = (sel, all) => (all ? '<option value="">Tout depatman</option>' : '<option value="">Chwazi depatman</option>') + DEPS.map((d) => '<option value="' + d.id + '"' + (d.id === sel ? " selected" : "") + ">" + esc(d.n) + "</option>").join("");
const comOpts = (dep, sel) => '<option value="">Chwazi komin</option>' + (COMM[dep] || []).map((c) => '<option value="' + esc(c) + '"' + (c === sel ? " selected" : "") + ">" + esc(c) + "</option>").join("");
function openMk(s) {
  if (!state.mk) state.mk = newMk();
  state.ov = "mk"; $("ov").hidden = false; mkGo(s || "menu"); renderBell();
}
let unsubMkSub = null;
function mkSub(kind, id) {
  if (unsubMkSub) { unsubMkSub(); unsubMkSub = null; }
  state.mk.items = [];
  if (!kind) return;
  const col = kind === "chat" ? collection(db, "chats", id, "messages") : collection(db, "requests", id, "replies");
  unsubMkSub = onSnapshot(col, (snap) => {
    state.mk.items = snap.docs.map((d) => Object.assign({ id: d.id }, d.data())).sort((a, b) => tsMs(a.createdAt) - tsMs(b.createdAt));
    if (state.ov === "mk" && (state.mk.s === "chat" || state.mk.s === "reqd")) renderMk();
  }, () => {});
}
function mkLoadPhotos(id) {
  const m = state.mk; if (m.ph[id] !== undefined) return;
  m.ph[id] = null;
  getDoc(doc(db, "postPhotos", id)).then((s) => { m.ph[id] = s.exists() ? (s.data().imgs || []) : []; if (state.ov === "mk") renderMk(); }).catch(() => { m.ph[id] = []; });
}
function mkGo(target) {
  const m = state.mk, i = target.indexOf(":"), s = i < 0 ? target : target.slice(0, i), id = i < 0 ? null : target.slice(i + 1);
  m.s = s; m.id = id; m.msg = ""; m.bad = false; m.busy = false;
  if (s === "chat") {
    m.cid = id; const c = state.chats.filter((x) => x.id === id)[0];
    if (c) { mkSub("chat", id); if (c.unreadFor === state.user.uid) updateDoc(doc(db, "chats", id), { unreadFor: "" }).catch(() => {}); } else mkSub(null);
  } else if (s === "reqd") mkSub("reply", id);
  else mkSub(null);
  if (s === "detail" && id) mkLoadPhotos(id);
  if (s === "form" && !m.edit) m.f = blankForm();
  if (s === "pay") m.f = blankForm();
  renderOv();
}
function lockLeft(p) { const ms = tsMs(p.createdAt) + POST_LOCK_MS - Date.now(); return ms > 0 ? Math.ceil(ms / 86400000) : 0; }
function payBox(m) {
  const pay = state.pay || {}, f = m.f;
  const meth = [["moncash", "MonCash", pay.moncash], ["natcash", "NatCash", pay.natcash], ["sogebank", "Sogebank (goud)", pay.sogebank]];
  const cur = meth.filter((x) => x[0] === f.payM)[0];
  return '<div class="card form" style="margin:10px 0"><p style="margin:0 0 8px"><b>Frè pwomosyon:</b> ' + (pay.fee ? esc(pay.fee) + " goud" : "administratè a ap di ou montan an") + "</p>" +
    '<p class="note" style="margin:0 0 8px">Voye frè a sou youn nan nimewo sa yo, epi ekri non ou oswa kòd tranzaksyon an anba.</p>' +
    '<div class="chips">' + meth.map((x) => '<button class="chip" type="button" data-mkpaym="' + x[0] + '" aria-pressed="' + (f.payM === x[0]) + '">' + esc(x[1]) + "</button>").join("") + "</div>" +
    (cur ? '<p style="margin:10px 0 4px"><b>' + esc(cur[1]) + ":</b> " + (cur[2] ? esc(cur[2]) + ' <button class="copy" type="button" data-copy="' + esc(cur[2]) + '">Kopye</button>' : "(administratè a poko mete nimewo a)") + "</p>" : "") +
    '<label for="mk_ref">Non ou oswa kòd tranzaksyon an</label><input id="mk_ref" data-mkf="payRef" value="' + esc(f.payRef) + '" maxlength="60"></div>';
}
function postCard(p, own) {
  return '<button class="card" type="button" data-mkgo="detail:' + esc(p.id) + '" style="display:flex;gap:10px;text-align:left;width:100%;margin-bottom:10px;align-items:center">' +
    (p.thumb ? '<img src="' + esc(p.thumb) + '" alt="" style="width:76px;height:76px;object-fit:cover;border-radius:10px;flex:none">' : "") +
    '<span style="min-width:0"><b>' + esc(p.title) + "</b>" + (p.promo && p.status === "approved" ? ' <span class="st approved">Pwomosyon</span>' : "") + '<br><small style="color:var(--muted)">' + esc(MK_KIND[p.kind] || "") + " · " + esc(p.commune || "") + (p.dep ? " · " + esc(depById(p.dep).n) : "") + "<br>Pa " + esc(p.owner || "") + (own ? " · " + esc(MK_ST[p.status] || p.status) : "") + "</small></span></button>";
}
function renderMk() {
  const m = state.mk, body = $("ovBody"); if (!m) return;
  const back = (to, lab) => '<button class="back" type="button" data-mkgo="' + to + '">' + svg("back", 20, 2.2) + esc(lab || "Retounen") + "</button>";
  const msg = m.msg ? '<p class="note ' + (m.bad ? "msg-bad" : "msg-ok") + '">' + esc(m.msg) + "</p>" : "";
  const me = state.user ? state.user.uid : "";
  let h = "", title = "Sevis";
  if (m.s === "menu") {
    const un = state.chats.filter((c) => c.unreadFor === me).length;
    h = '<div class="tiles"><button class="tile" type="button" data-mkgo="biz"><b>Sevis Biznis</b><span>Biznis stab ak biznis an liy</span></button>' +
      '<button class="tile" type="button" data-mkgo="req"><b>Sevis-Demann</b><span>Mande sa ou bezwen achte</span></button>' +
      '<button class="tile" type="button" data-mkgo="inbox"><b>Mesaj mwen yo' + (un ? " (" + un + ")" : "") + "</b><span>Chat ak mèt piblikasyon yo</span></button>" +
      '<button class="tile" type="button" data-mkgo="my"><b>Piblikasyon mwen yo</b><span>Wè estati yo, modifye</span></button></div>';
  } else if (m.s === "biz") {
    title = "Sevis Biznis";
    const list = postsAll().filter((p) => p.status === "approved" && p.kind === m.kind && (!m.dep || p.dep === m.dep)).sort((a, b) => (b.promo ? 1 : 0) - (a.promo ? 1 : 0) || tsMs(b.createdAt) - tsMs(a.createdAt));
    h = back("menu") + '<div class="chips" style="margin:8px 0">' + Object.keys(MK_KIND).map((k) => '<button class="chip" type="button" data-mkkind="' + k + '" aria-pressed="' + (m.kind === k) + '">' + esc(MK_KIND[k]) + "</button>").join("") + "</div>" +
      '<select data-mkdep="1" aria-label="Depatman">' + depOpts(m.dep, true) + "</select>" +
      '<button class="btn" type="button" data-mknew="1" style="width:100%;margin:10px 0">Kreye espas mwen</button>' +
      (list.length ? list.map((p) => postCard(p, false)).join("") : '<div class="empty">Poko gen piblikasyon nan kategori sa a.</div>');
  } else if (m.s === "my") {
    title = "Piblikasyon mwen yo";
    const list = state.myPosts.slice().sort((a, b) => tsMs(b.createdAt) - tsMs(a.createdAt));
    h = back("menu") + (list.length ? list.map((p) => postCard(p, true) + (p.status === "awaitpay" ? '<button class="btn" type="button" data-mkgo="pay:' + esc(p.id) + '" style="width:100%;margin:-4px 0 10px">Peye frè a</button>' : "")).join("") : '<div class="empty">Ou poko pibliye anyen.</div>');
  } else if (m.s === "detail") {
    const p = postsAll().filter((x) => x.id === m.id)[0];
    if (!p) { h = back("biz") + '<div class="empty">Piblikasyon sa a pa disponib ankò.</div>'; }
    else {
      const own = p.uid === me, imgs = m.ph[p.id], left = lockLeft(p);
      title = p.title;
      h = back(own ? "my" : "biz") + '<div class="card"><b style="font-size:18px">' + esc(p.title) + "</b>" + (p.promo && p.status === "approved" ? ' <span class="st approved">Pwomosyon</span>' : "") +
        '<p style="margin:4px 0;color:var(--muted)">' + esc(MK_KIND[p.kind] || "") + " · " + esc(p.commune || "") + (p.dep ? " · " + esc(depById(p.dep).n) : "") + "</p>" +
        (imgs && imgs.length ? '<div style="display:flex;gap:8px;overflow-x:auto;margin:8px 0">' + imgs.map((s) => '<img src="' + esc(s) + '" alt="" style="height:170px;border-radius:10px;flex:none">').join("") + "</div>" : (imgs === null && p.thumb ? '<img src="' + esc(p.thumb) + '" alt="" style="width:100%;max-height:200px;object-fit:cover;border-radius:10px;margin:8px 0">' : "")) +
        '<dl class="kv"><dt>Mèt pòs la</dt><dd>' + esc(p.owner || "") + "</dd><dt>Responsab</dt><dd>" + esc(p.resp || "") + "</dd><dt>Adrès</dt><dd>" + esc(p.adr || "—") + "</dd><dt>Telefòn</dt><dd>" + esc(p.tel || "") + "</dd></dl>" +
        (p.desc ? '<p style="white-space:pre-wrap">' + esc(p.desc) + "</p>" : "") +
        (own ? '<p class="note">Estati: <b>' + esc(MK_ST[p.status] || p.status) + "</b></p>" : "") + "</div>" +
        (!own && p.status === "approved" ? '<button class="btn" type="button" data-mkchat="' + esc(p.id) + '" style="width:100%;margin-top:10px">Chat ak mèt pòs la</button>' +
          '<div class="acts" style="margin-top:8px"><a class="sbtn" href="tel:' + esc(p.tel) + '">Rele</a><a class="sbtn" href="' + esc(waLink(p.tel)) + '" target="_blank" rel="noopener">WhatsApp</a></div>' : "") +
        (own ? '<div class="acts" style="margin-top:10px">' + (left ? '<span class="note">Ou ka modifye apre ' + left + " jou.</span>" : '<button class="sbtn" type="button" data-mkedit="' + esc(p.id) + '">Modifye</button>') + '<button class="sbtn no" type="button" data-mkdel="' + esc(p.id) + '">Siprime</button></div>' : "") +
        (isAdmin() && !own ? '<div class="acts" style="margin-top:10px"><button class="sbtn no" type="button" data-mkdel="' + esc(p.id) + '">Siprime (admin)</button></div>' : "");
    }
  } else if (m.s === "form") {
    const f = m.f; title = m.edit ? "Modifye espas mwen" : "Kreye espas mwen";
    h = back(m.edit ? "detail:" + m.edit : "biz") +
      (m.edit ? "" : '<div class="chips" style="margin:8px 0">' + Object.keys(MK_KIND).map((k) => '<button class="chip" type="button" data-mkkind="' + k + '" aria-pressed="' + (m.kind === k) + '">' + esc(MK_KIND[k]) + "</button>").join("") + "</div>") +
      '<div class="card form"><label for="mk_t">Non biznis la *</label><input id="mk_t" data-mkf="title" maxlength="80" value="' + esc(f.title) + '">' +
      '<label for="mk_r">Non responsab *</label><input id="mk_r" data-mkf="resp" maxlength="60" value="' + esc(f.resp) + '">' +
      '<label for="mk_a">Adrès' + (m.kind === "stab" ? " *" : "") + '</label><input id="mk_a" data-mkf="adr" maxlength="120" value="' + esc(f.adr) + '">' +
      '<label for="mk_tel">Nimewo pou kontakte *</label><input id="mk_tel" data-mkf="tel" inputmode="tel" maxlength="20" value="' + esc(f.tel) + '">' +
      '<label for="mk_d">Depatman *</label><select id="mk_d" data-mkfs="dep">' + depOpts(f.dep, false) + "</select>" +
      '<label for="mk_c">Komin *</label><select id="mk_c" data-mkfs="commune">' + comOpts(f.dep, f.commune) + "</select>" +
      '<label for="mk_ds">Deskripsyon (opsyonèl)</label><textarea id="mk_ds" data-mkf="desc" rows="3" maxlength="500">' + esc(f.desc) + "</textarea>" +
      '<label>' + (m.kind === "stab" ? "Foto biznis la" : "Foto pwodwi ou vann yo") + " (jiska 5) *</label>" +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;margin:6px 0">' + f.photos.map((s, i) => '<span style="position:relative"><img src="' + esc(s) + '" alt="" style="width:70px;height:70px;object-fit:cover;border-radius:8px"><button type="button" data-mkrm="' + i + '" aria-label="Retire" style="position:absolute;top:-6px;right:-6px;border-radius:50%;width:22px;height:22px;border:0;background:#c8102e;color:#fff">×</button></span>').join("") + "</div>" +
      (f.photos.length < 5 ? '<input id="mk_ph" type="file" accept="image/*" multiple>' : "") + "</div>" +
      (m.edit ? '<p class="note">Apre ou modifye, piblikasyon an tounen "ap tann apwobasyon" jiskaske admin lan apwouve l ankò.</p>' :
        '<p class="sec">Kijan ou vle pibliye?</p><div class="chips"><button class="chip" type="button" data-mkplan="free" aria-pressed="' + (f.plan === "free") + '">Pibliye gratis</button><button class="chip" type="button" data-mkplan="paid" aria-pressed="' + (f.plan === "paid") + '">Pibliye peye frè</button></div>' +
        (f.plan === "paid" ? payBox(m) + '<p class="note">Piblikasyon peye a parèt kòm Pwomosyon. Admin lan ap verifye peman an anvan l pibliye l.</p>' : '<p class="note">Admin lan ap apwouve piblikasyon an. Li ka mande ou peye yon frè pwomosyon.</p>')) +
      msg + '<button class="btn" type="button" data-mksubmit="1"' + (m.busy ? " disabled" : "") + ' style="width:100%;margin-top:10px">' + (m.edit ? "Sove modifikasyon yo" : "Pibliye") + "</button>";
  } else if (m.s === "pay") {
    const p = state.myPosts.filter((x) => x.id === m.id)[0]; title = "Peye frè a";
    h = back("my") + (p ? "<p><b>" + esc(p.title) + "</b></p>" + payBox(m) + msg + '<button class="btn" type="button" data-mkpaysend="' + esc(p.id) + '" style="width:100%">Mwen peye, voye</button>' : '<div class="empty">Pa jwenn piblikasyon an.</div>');
  } else if (m.s === "req") {
    title = "Sevis-Demann";
    const list = state.requests.filter((r) => !m.dep || r.dep === m.dep).sort((a, b) => tsMs(b.createdAt) - tsMs(a.createdAt)).slice(0, 80);
    h = back("menu") + '<select data-mkdep="1" aria-label="Depatman" style="margin-top:8px">' + depOpts(m.dep, true) + "</select>" +
      '<button class="btn" type="button" data-mkgo="reqnew" style="width:100%;margin:10px 0">Mande yon sèvis</button>' +
      (list.length ? list.map((r) => '<button class="card" type="button" data-mkgo="reqd:' + esc(r.id) + '" style="display:block;text-align:left;width:100%;margin-bottom:10px"><b>' + esc(String(r.text).slice(0, 90)) + (String(r.text).length > 90 ? "…" : "") + '</b><br><small style="color:var(--muted)">Pa ' + esc(r.owner || "") + " · " + esc(r.commune || "") + (r.dep ? " · " + esc(depById(r.dep).n) : "") + (fmtDate(r.createdAt) ? " · " + fmtDate(r.createdAt) : "") + "</small></button>").join("") : '<div class="empty">Poko gen demann.</div>');
  } else if (m.s === "reqnew") {
    const q = m.rq; title = "Mande yon sèvis";
    h = back("req") + '<div class="card form"><label for="rq_d">Depatman *</label><select id="rq_d" data-mkrs="dep">' + depOpts(q.dep, false) + "</select>" +
      '<label for="rq_c">Komin *</label><select id="rq_c" data-mkrs="commune">' + comOpts(q.dep, q.commune) + "</select>" +
      '<label for="rq_t">Sa ou bezwen achte oswa jwenn? *</label><textarea id="rq_t" data-mkr="text" rows="4" maxlength="600">' + esc(q.text) + "</textarea>" +
      '<label>Foto sa ou bezwen an (opsyonèl)</label>' + (q.photo ? '<img src="' + esc(q.photo) + '" alt="" style="width:120px;border-radius:8px;margin:6px 0"><button class="sbtn" type="button" data-mkrmreq="1">Retire foto</button>' : '<input id="rq_ph" type="file" accept="image/*">') + "</div>" +
      msg + '<button class="btn" type="button" data-mkreqsend="1"' + (m.busy ? " disabled" : "") + ' style="width:100%;margin-top:10px">Pibliye demann lan</button>';
  } else if (m.s === "reqd") {
    const r = state.requests.filter((x) => x.id === m.id)[0]; title = "Demann";
    if (!r) h = back("req") + '<div class="empty">Demann sa a pa disponib ankò.</div>';
    else h = back("req") + '<div class="card"><p style="white-space:pre-wrap;margin:0 0 6px"><b>' + esc(r.text) + '</b></p><small style="color:var(--muted)">Pa ' + esc(r.owner || "") + " · " + esc(r.commune || "") + (r.dep ? " · " + esc(depById(r.dep).n) : "") + "</small>" +
      (r.photo ? '<img src="' + esc(r.photo) + '" alt="" style="width:100%;border-radius:10px;margin-top:8px">' : "") + "</div>" +
      (r.uid === me || isAdmin() ? '<div class="acts" style="margin:8px 0"><button class="sbtn no" type="button" data-mkdelreq="' + esc(r.id) + '">Siprime demann lan</button></div>' : "") +
      '<p class="sec">Repons (' + m.items.length + ")</p>" +
      (m.items.length ? m.items.map((x) => '<div class="card" style="margin-bottom:8px"><b>' + esc(x.owner || "") + "</b><p style=\"margin:4px 0 0;white-space:pre-wrap\">" + esc(x.text) + "</p>" + (x.uid === me || isAdmin() ? '<button class="copy" type="button" data-mkdelrep="' + esc(x.id) + '">Siprime</button>' : "") + "</div>").join("") : '<div class="empty">Poko gen repons.</div>') +
      '<div class="card form"><label for="rp_t">Reponn demann lan</label><textarea id="rp_t" data-mkt="reply" rows="3" maxlength="400">' + esc(m.t.reply || "") + "</textarea></div>" + msg +
      '<button class="btn" type="button" data-mkreply="' + esc(r.id) + '" style="width:100%;margin-top:8px">Voye repons</button>';
  } else if (m.s === "inbox") {
    title = "Mesaj mwen yo";
    const l = state.chats.slice().sort((a, b) => tsMs(b.lastAt) - tsMs(a.lastAt));
    h = back("menu") + (l.length ? l.map((c) => '<button class="card" type="button" data-mkgo="chat:' + esc(c.id) + '" style="display:block;text-align:left;width:100%;margin-bottom:10px"><b>' + esc(c.title || "") + (c.unreadFor === me ? ' <span class="st pending">nouvo</span>' : "") + '</b><br><small style="color:var(--muted)">' + esc(c.ownerUid === me ? c.buyerName : c.ownerName) + " · " + esc(String(c.last || "").slice(0, 60)) + "</small></button>").join("") : '<div class="empty">Poko gen mesaj.</div>');
  } else if (m.s === "chat") {
    const c = state.chats.filter((x) => x.id === m.cid)[0] || (m.newChat && m.newChat.id === m.cid ? m.newChat : null); title = c ? c.title : "Chat";
    h = back(c && c.postId ? "detail:" + c.postId : "inbox") + (c ? '<p class="note" style="margin:6px 0">Chat ak <b>' + esc(c.ownerUid === me ? c.buyerName : c.ownerName) + "</b></p>" : "") +
      '<div id="chatLog">' + (m.items.length ? m.items.map((x) => '<div style="display:flex;justify-content:' + (x.uid === me ? "flex-end" : "flex-start") + ';margin:6px 0"><span style="max-width:80%;padding:8px 12px;border-radius:14px;background:' + (x.uid === me ? "var(--accent,#1740b8);color:#fff" : "var(--card,#eef1f8)") + ';white-space:pre-wrap">' + esc(x.text) + "</span></div>").join("") : '<div class="empty">Ekri premye mesaj la.</div>') + "</div>" +
      '<div class="card form" style="margin-top:8px"><textarea id="ch_t" data-mkt="msg" rows="2" maxlength="500" placeholder="Ekri mesaj ou...">' + esc(m.t.msg || "") + "</textarea></div>" + msg +
      '<button class="btn" type="button" data-mksend="1" style="width:100%;margin-top:8px">Voye</button>';
  }
  $("ovTitle").textContent = title; body.innerHTML = h;
}
async function mkSubmitPost() {
  const m = state.mk, f = m.f; if (m.busy) return;
  const fail = (t) => { m.msg = t; m.bad = true; m.busy = false; renderMk(); };
  if (!f.title.trim() || !f.resp.trim() || !f.tel.trim() || !f.dep || !f.commune) return fail("Ranpli tout chan ki gen etwal yo.");
  if (m.kind === "stab" && !f.adr.trim()) return fail("Adrès la obligatwa pou biznis stab.");
  if (!f.photos.length) return fail("Mete omwen yon foto.");
  if (!m.edit && f.plan === "paid" && (!f.payM || !f.payRef.trim())) return fail("Chwazi kote ou peye a epi ekri non ou oswa kòd tranzaksyon an.");
  m.busy = true; m.msg = ""; renderMk();
  imgShrink(f.photos[0], 340, 0.6, 45000, async (thumb) => {
    try {
      const pref = m.edit ? doc(db, "posts", m.edit) : doc(collection(db, "posts"));
      const common = { title: f.title.trim(), resp: f.resp.trim(), adr: f.adr.trim(), tel: f.tel.trim(), desc: f.desc.trim(), dep: f.dep, commune: f.commune, thumb: thumb || "", n: f.photos.length, updatedAt: serverTimestamp() };
      const b = writeBatch(db);
      if (m.edit) b.update(pref, Object.assign({}, common, { status: "pending" }));
      else b.set(pref, Object.assign({}, common, { uid: state.user.uid, owner: uname(), kind: m.kind, plan: f.plan, payM: f.plan === "paid" ? f.payM : "", payRef: f.plan === "paid" ? f.payRef.trim() : "", status: f.plan === "paid" ? "paidwait" : "pending", createdAt: serverTimestamp() }));
      b.set(doc(db, "postPhotos", pref.id), { uid: state.user.uid, imgs: f.photos });
      const pr = b.commit();
      if (navigator.onLine) await pr; else pr.catch(() => {});
      profSet({ resp: f.resp.trim(), adr: f.adr.trim(), tel: f.tel.trim(), dep: f.dep, commune: f.commune });
      const wasEdit = !!m.edit; m.edit = null; m.f = blankForm(); m.busy = false; mkGo("my"); m.msg = wasEdit ? "Modifikasyon voye. Ap tann apwobasyon admin." : "Piblikasyon voye. Admin lan ap verifye l.";
      renderMk();
    } catch (e) { fail("Erè: " + ((e && e.code) || (e && e.message) || "?")); }
  });
}
async function mkSendChat() {
  const m = state.mk, text = String(m.t.msg || "").trim(); if (!text || m.busy) return;
  const me = state.user.uid, c = state.chats.filter((x) => x.id === m.cid)[0] || (m.newChat && m.newChat.id === m.cid ? m.newChat : null); if (!c) return;
  m.busy = true;
  try {
    const b = writeBatch(db), cref = doc(db, "chats", m.cid), other = c.ownerUid === me ? c.buyerUid : c.ownerUid;
    if (state.chats.filter((x) => x.id === m.cid)[0]) b.update(cref, { last: text.slice(0, 80), lastAt: serverTimestamp(), unreadFor: other });
    else b.set(cref, { postId: c.postId, title: c.title, ownerUid: c.ownerUid, ownerName: c.ownerName, buyerUid: me, buyerName: uname(), last: text.slice(0, 80), lastAt: serverTimestamp(), unreadFor: other, createdAt: serverTimestamp() });
    b.set(doc(collection(db, "chats", m.cid, "messages")), { uid: me, text: text.slice(0, 500), createdAt: serverTimestamp() });
    const pr = b.commit();
    if (navigator.onLine) await pr; else pr.catch(() => {});
    m.t.msg = ""; m.busy = false;
    if (!unsubMkSub) mkSub("chat", m.cid);
    renderMk();
  } catch (e) { m.busy = false; m.msg = "Erè: " + ((e && e.code) || "?"); m.bad = true; renderMk(); }
}
function mkStartChat(pid) {
  const p = postsAll().filter((x) => x.id === pid)[0]; if (!p) return;
  const cid = pid + "_" + state.user.uid, m = state.mk;
  m.newChat = { id: cid, postId: pid, title: p.title, ownerUid: p.uid, ownerName: p.owner || "", buyerUid: state.user.uid, buyerName: uname() };
  mkGo("chat:" + cid);
}
function mkBellExtras() {
  let h = "";
  const me = state.user ? state.user.uid : "";
  const un = state.chats.filter((c) => c.unreadFor === me).length;
  if (un) h += '<div class="card" style="margin-bottom:10px"><b>Ou gen ' + un + ' nouvo mesaj</b><br><button class="sbtn" type="button" data-bellgo="inbox" style="margin-top:6px">Louvri mesaj yo</button></div>';
  if (isAdmin()) { const pn = adminPending(); if (pn) h += '<div class="card" style="margin-bottom:10px"><b>' + pn + ' demann ap tann apwobasyon ou</b><br><button class="sbtn" type="button" data-bellgo="admin" style="margin-top:6px">Louvri panèl admin</button></div>'; }
  return h;
}
const adminPending = () => state.posts.filter((p) => p.status === "pending" || p.status === "paidwait").length + state.subs.length;
function adminPostHtml(p) {
  const act = (a, lab, cls) => '<button class="sbtn ' + (cls || "") + '" type="button" data-padm="' + a + ":" + esc(p.id) + '">' + lab + "</button>";
  let acts = "";
  if (p.status === "pending") acts = act("ok", "Apwouve gratis", "ok") + act("ask", "Mande peye frè") + act("no", "Bloke", "no");
  else if (p.status === "paidwait") acts = act("okpaid", "Konfime peman & apwouve", "ok") + act("no", "Bloke", "no");
  else if (p.status === "approved") acts = (p.promo ? "" : act("okpaid", "Make kòm pwomosyon")) + act("no", "Retire", "no");
  else if (p.status === "awaitpay") acts = act("okpaid", "Konfime peman & apwouve", "ok") + act("ok", "Apwouve gratis");
  acts += act("del", "Siprime", "no");
  return '<div class="urow" style="display:flex;gap:10px">' + (p.thumb ? '<img src="' + esc(p.thumb) + '" alt="" style="width:64px;height:64px;object-fit:cover;border-radius:8px;flex:none">' : "") + '<div style="min-width:0"><div class="em">' + esc(p.title) + '</div><small>' + esc(MK_KIND[p.kind] || "") + " · " + esc(p.owner || "") + " · " + esc(p.commune || "") + " · " + esc(p.tel || "") + '</small><div><span class="st ' + (p.status === "approved" ? "approved" : p.status === "rejected" ? "blocked" : "pending") + '">' + esc(MK_ST[p.status] || p.status) + "</span>" + (p.promo ? " Pwomosyon" : "") + "</div>" +
    (p.payRef ? "<small>Peman: " + esc(p.payM) + " · " + esc(p.payRef) + "</small>" : "") + '<div class="acts"><button class="sbtn" type="button" data-mkview="' + esc(p.id) + '">Gade</button>' + acts + "</div></div></div>";
}
function renderAdminMk() {
  if (!$("admPosts")) return;
  const order = { pending: 0, paidwait: 0, awaitpay: 1, approved: 2, rejected: 3 };
  const l = state.posts.slice().sort((a, b) => (order[a.status] || 0) - (order[b.status] || 0) || tsMs(b.createdAt) - tsMs(a.createdAt)).slice(0, 60);
  $("admPostCount").textContent = state.posts.filter((p) => p.status === "pending" || p.status === "paidwait").length;
  $("admPosts").innerHTML = l.length ? l.map(adminPostHtml).join("") : '<div class="empty">Poko gen piblikasyon.</div>';
  $("admReqs").innerHTML = state.requests.length ? state.requests.slice().sort((a, b) => tsMs(b.createdAt) - tsMs(a.createdAt)).slice(0, 30).map((r) => '<div class="urow"><div class="em">' + esc(String(r.text).slice(0, 100)) + "</div><small>" + esc(r.owner || "") + " · " + esc(r.commune || "") + '</small><div class="acts"><button class="sbtn no" type="button" data-padm="delreq:' + esc(r.id) + '">Siprime</button></div></div>').join("") : '<div class="empty">Poko gen demann.</div>';
  const pay = state.pay || {};
  [["ps_fee", "fee"], ["ps_mc", "moncash"], ["ps_nc", "natcash"], ["ps_sg", "sogebank"]].forEach((x) => { const el = $(x[0]); if (el && !el.value && document.activeElement !== el) el.value = pay[x[1]] != null ? pay[x[1]] : ""; });
}
let lastPend = -1;
function adminNotify() {
  const n = adminPending();
  if (lastPend >= 0 && n > lastPend) {
    try { if ("Notification" in window && Notification.permission === "granted" && navigator.serviceWorker) navigator.serviceWorker.ready.then((r) => r.showNotification("Dam's Guide", { body: "Ou gen yon nouvo demann ki bezwen apwobasyon ou.", icon: "icon-192.png" })); } catch (e) {}
  }
  lastPend = n;
}
let unsubMk = [];
function startMk() {
  if (unsubMk.length) return;
  const me = state.user.uid, redraw = () => { if (state.ov === "mk") renderMk(); renderBell(); if (state.view === "admin") renderAdminLists(); if (isAdmin()) adminNotify(); };
  if (isAdmin()) unsubMk.push(onSnapshot(collection(db, "posts"), (s) => { state.posts = s.docs.map((d) => Object.assign({ id: d.id }, d.data())); state.myPosts = state.posts.filter((p) => p.uid === me); redraw(); }, () => {}));
  else {
    unsubMk.push(onSnapshot(query(collection(db, "posts"), where("status", "==", "approved")), (s) => { state.posts = s.docs.map((d) => Object.assign({ id: d.id }, d.data())); redraw(); }, () => {}));
    unsubMk.push(onSnapshot(query(collection(db, "posts"), where("uid", "==", me)), (s) => { state.myPosts = s.docs.map((d) => Object.assign({ id: d.id }, d.data())); redraw(); }, () => {}));
  }
  unsubMk.push(onSnapshot(collection(db, "requests"), (s) => { state.requests = s.docs.map((d) => Object.assign({ id: d.id }, d.data())); redraw(); }, () => {}));
  unsubMk.push(onSnapshot(doc(db, "settings", "pay"), (s) => { state.pay = s.exists() ? s.data() : {}; redraw(); }, () => {}));
  const cm = {};
  const chatSnap = (key) => (s) => { cm[key] = s.docs.map((d) => Object.assign({ id: d.id }, d.data())); const u = {}; (cm.o || []).concat(cm.b || []).forEach((c) => { u[c.id] = c; }); state.chats = Object.keys(u).map((k) => u[k]); redraw(); };
  unsubMk.push(onSnapshot(query(collection(db, "chats"), where("ownerUid", "==", me)), chatSnap("o"), () => {}));
  unsubMk.push(onSnapshot(query(collection(db, "chats"), where("buyerUid", "==", me)), chatSnap("b"), () => {}));
}
function stopMk() { unsubMk.forEach((f) => f()); unsubMk = []; if (unsubMkSub) { unsubMkSub(); unsubMkSub = null; } state.posts = []; state.myPosts = []; state.requests = []; state.chats = []; state.pay = {}; state.mk = null; lastPend = -1; }

function startExtras() {
  unsubAnno = onSnapshot(doc(db, "settings", "announce"), (s) => { state.anno = s.exists() ? String(s.data().text || "") : ""; if (state.view === "home" && !state.q.trim() && state.status === "approved") renderHome(); if (state.view === "admin") renderAdminLists(); }, () => {});
  unsubNews = onSnapshot(collection(db, "news"), (snap) => { state.news = snap.docs.map((d) => Object.assign({ id: d.id }, d.data())); renderBell(); if (state.ov === "news") renderOv(); if (state.view === "admin") renderAdminLists(); }, () => {});
}
function startFb() {
  unsubFb = onSnapshot(collection(db, "feedback"), (snap) => { state.feedback = snap.docs.map((d) => Object.assign({ id: d.id }, d.data())); if (state.view === "admin") renderAdminLists(); }, () => {});
}
function startMine() {
  unsubMine = onSnapshot(query(collection(db, "submissions"), where("uid", "==", state.user.uid)), (snap) => {
    state.mine = snap.docs.map((d) => Object.assign({ id: d.id }, d.data())); if (state.reg) renderReg();
  }, () => {});
}
function startSubs() {
  unsubSubs = onSnapshot(query(collection(db, "submissions"), where("status", "==", "pending")), (snap) => {
    state.subs = snap.docs.map((d) => Object.assign({ id: d.id }, d.data())); if (state.view === "admin") renderAdminLists();
  }, () => {});
}
function startPlaces() {
  unsubPlaces = onSnapshot(collection(db, "places"), (snap) => {
    state.places = snap.docs.map((d) => Object.assign({ id: d.id }, d.data()));
    route();
  }, () => {});
}
let recountT = null;
function refRecount() {
  if (!isAdmin()) return;
  const cnt = {}; state.users.forEach((u) => { if (u.refBy && u.status === "approved") cnt[u.refBy] = (cnt[u.refBy] || 0) + 1; });
  state.users.forEach((u) => { const n = cnt[u.id.slice(0, 8)] || 0; if ((u.refCount || 0) !== n) updateDoc(doc(db, "users", u.id), { refCount: n }).catch(() => {}); });
}
function startUsers() {
  unsubUsers = onSnapshot(collection(db, "users"), (snap) => {
    state.users = snap.docs.map((d) => Object.assign({ id: d.id }, d.data()));
    if (state.view === "admin") renderAdminLists();
    clearTimeout(recountT); recountT = setTimeout(refRecount, 2000);
  }, () => {});
}
async function wipeCache() { try { await terminate(db); await clearIndexedDbPersistence(db); } catch (e) {} }
function afterStatus() {
  if (state.status === "approved") {
    if (!unsubPlaces) startPlaces();
    if (!unsubMine) startMine();
    if (!unsubAnno) startExtras();
    if (!unsubMk.length) startMk();
    if (isAdmin() && !unsubFb) startFb();
    if (isAdmin() && !unsubUsers) startUsers();
    if (isAdmin() && !unsubSubs) startSubs();
  } else {
    if (unsubPlaces) { unsubPlaces(); unsubPlaces = null; }
    state.places = [];
    if (state.status === "blocked") wipeCache();
  }
  route();
}
onAuthStateChanged(auth, async (u) => {
  cleanup();
  state.user = u; state.authReady = true;
  if (!u) { $("v-admin").innerHTML = ""; route(); return; }
  const ref = doc(db, "users", u.uid);
  const admin = isAdmin();
  if (admin) state.status = "approved";
  route();
  try {
    const s = await getDoc(ref);
    if (!s.exists()) { const rb = load("dg-ref"), nd = { email: u.email || "", name: u.displayName || "", status: admin ? "approved" : "pending", createdAt: serverTimestamp() }; if (rb && rb !== u.uid.slice(0, 8) && !admin) nd.refBy = rb; await setDoc(ref, nd); }
  } catch (e) { /* san entènèt: nou itilize kopi lokal la */ }
  unsubUser = onSnapshot(ref, (s) => {
    const st = s.exists() ? s.data().status : "pending";
    state.subCount = s.exists() ? (s.data().subCount || 0) : 0;
    state.me = s.exists() ? s.data() : {};
    state.status = admin ? "approved" : st;
    afterStatus();
  }, () => {});
  updateDoc(ref, { lastSeen: serverTimestamp() }).catch(() => {});
});

async function signIn() {
  state.gateMsg = "";
  try {
    const p = new GoogleAuthProvider();
    p.setCustomParameters({ prompt: "select_account" });
    await signInWithPopup(auth, p);
  } catch (e) {
    const quiet = e && (e.code === "auth/popup-closed-by-user" || e.code === "auth/cancelled-popup-request");
    state.gateMsg = quiet ? "" : t("gate_err") + " (" + ((e && e.code) || "?") + ")";
    renderGate();
  }
}
async function signOutNow() {
  const wasBlocked = state.status === "blocked";
  try { await signOut(auth); } catch (e) {}
  state.view = "home";
  if (wasBlocked) location.reload();
}

/* ---------- position ---------- */
function setCity(id) {
  const d = depById(id).cl ? depById(id) : DEPS[0];
  store("dg-city", d.id);
  state.pos = { lat: d.lat, lng: d.lng, label: d.cl, src: "city", id: d.id };
}
function locate() {
  state.tried = true;
  if (!navigator.geolocation) { state.locMsg = t("no_gps"); render(); return; }
  state.locBusy = true; state.locMsg = ""; render();
  const done = (msg) => { state.locBusy = false; state.locMsg = msg; render(); };
  try {
    navigator.geolocation.getCurrentPosition((r) => {
      state.pos = { lat: r.coords.latitude, lng: r.coords.longitude, label: "", src: "gps" };
      done(t("gps_ok"));
    }, () => done(t("gps_fail")), { enableHighAccuracy: true, timeout: 10000 });
  } catch (e) { done(t("gps_fail")); }
}

/* ---------- splash ---------- */
let timer = null, spIdx = 0, locked = false;
function setSegs(cur) {
  const segs = $("spSegs").children;
  for (let i = 0; i < segs.length; i++) {
    segs[i].className = "seg" + (i < cur ? " done" : "");
    if (i === cur) { void segs[i].offsetWidth; segs[i].className = "seg active"; }
  }
}
function showSplash(i) {
  spIdx = i;
  const s = SPLASH[i];
  $("splash").style.backgroundColor = s.bg;
  $("spLang").textContent = s.name;
  const h = $("spText"); h.textContent = s.text; h.className = ""; void h.offsetWidth; h.className = "swap";
  $("langCode").textContent = s.code;
  $("skipBtn").textContent = T[s.l].skip;
  $("splash").setAttribute("lang", s.l);
  setSegs(i);
  clearTimeout(timer);
  timer = setTimeout(() => { if (!locked && i < SPLASH.length - 1) showSplash(i + 1); else toAsk(); }, 3000);
}
function toAsk() {
  clearTimeout(timer);
  state.stage = "ask";
  $("splash").hidden = true;
  $("ask").hidden = false;
  $("ask").setAttribute("lang", state.lang);
  $("askBody").innerHTML = '<h1 class="ask-line">' + esc(t("ask1")) + '</h1><h1 class="ask-line">' + esc(t("ask2")) + '</h1><h1 class="ask-line">' + esc(t("ask3")) + "</h1>";
  $("askSkip").textContent = t("skip");
  const seg = $("askSeg"); seg.style.setProperty("--dur", "4s"); seg.className = "seg"; void seg.offsetWidth; seg.className = "seg active";
  timer = setTimeout(toApp, 4000);
}
function toApp() {
  clearTimeout(timer);
  state.stage = "main";
  $("splash").hidden = true; $("ask").hidden = true;
  state.view = "home";
  route();
}

/* ---------- events ---------- */
$("langBtn").addEventListener("click", () => {
  locked = true;
  const next = (spIdx + 1) % SPLASH.length;
  state.lang = SPLASH[next].l;
  store("dg-lang", state.lang);
  showSplash(next);
});
$("skipBtn").addEventListener("click", toAsk);
$("askSkip").addEventListener("click", toApp);

document.addEventListener("click", (e) => {
  const tg = e.target; let el;
  if (tg.closest("[data-signin]")) { signIn(); return; }
  if (tg.closest("[data-signout]")) { signOutNow(); return; }
  if ((el = tg.closest("[data-close]")) || tg.id === "sheet") { state.open = null; render(); return; }
  if ((el = tg.closest("[data-copy]"))) {
    const v = el.getAttribute("data-copy");
    try { navigator.clipboard.writeText(v).then(() => { el.textContent = t("copied"); }, () => { el.textContent = v; }); } catch (err) { el.textContent = v; }
    return;
  }
  if ((el = tg.closest("[data-open]"))) { state.open = el.getAttribute("data-open"); render(); return; }
  if ((el = tg.closest("[data-lang]"))) {
    state.lang = el.getAttribute("data-lang"); store("dg-lang", state.lang);
    if (state.stage === "main") route();
    return;
  }
  if ((el = tg.closest("[data-mkopen]"))) { openMk(el.getAttribute("data-mkopen")); return; }
  if ((el = tg.closest("[data-mkgo]"))) { if (state.ov === "mk") mkGo(el.getAttribute("data-mkgo")); return; }
  if ((el = tg.closest("[data-mkkind]"))) { state.mk.kind = el.getAttribute("data-mkkind"); renderMk(); return; }
  if (tg.closest("[data-mknew]")) { state.mk.edit = null; mkGo("form"); return; }
  if ((el = tg.closest("[data-mkplan]"))) { state.mk.f.plan = el.getAttribute("data-mkplan"); renderMk(); return; }
  if ((el = tg.closest("[data-mkpaym]"))) { state.mk.f.payM = el.getAttribute("data-mkpaym"); renderMk(); return; }
  if (tg.closest("[data-mksubmit]")) { mkSubmitPost(); return; }
  if ((el = tg.closest("[data-mkrm]"))) { state.mk.f.photos.splice(Number(el.getAttribute("data-mkrm")), 1); renderMk(); return; }
  if ((el = tg.closest("[data-mkedit]"))) {
    const p = postsAll().filter((x) => x.id === el.getAttribute("data-mkedit"))[0], m = state.mk; if (!p) return;
    m.edit = p.id; m.kind = p.kind; m.f = { title: p.title || "", resp: p.resp || "", adr: p.adr || "", tel: p.tel || "", dep: p.dep || "", commune: p.commune || "", desc: p.desc || "", photos: (m.ph[p.id] || []).slice(), plan: p.plan || "free", payM: "", payRef: "" };
    mkGo("form"); return;
  }
  if ((el = tg.closest("[data-mkdel]"))) {
    const id = el.getAttribute("data-mkdel");
    if (!confirm("Siprime piblikasyon sa a?")) return;
    deleteDoc(doc(db, "postPhotos", id)).catch(() => {}); deleteDoc(doc(db, "posts", id)).catch(() => {});
    state.myPosts = state.myPosts.filter((x) => x.id !== id); state.posts = state.posts.filter((x) => x.id !== id); mkGo(isAdmin() ? "biz" : "my"); return;
  }
  if ((el = tg.closest("[data-mkchat]"))) { mkStartChat(el.getAttribute("data-mkchat")); return; }
  if (tg.closest("[data-mksend]")) { mkSendChat(); return; }
  if (tg.closest("[data-mkrmreq]")) { state.mk.rq.photo = ""; renderMk(); return; }
  if (tg.closest("[data-mkreqsend]")) {
    const m = state.mk, q = m.rq;
    if (!q.dep || !q.commune || q.text.trim().length < 5) { m.msg = "Chwazi depatman, komin epi ekri sa ou bezwen."; m.bad = true; renderMk(); return; }
    const pr = addDoc(collection(db, "requests"), { uid: state.user.uid, owner: uname(), dep: q.dep, commune: q.commune, text: q.text.trim().slice(0, 600), photo: q.photo || "", createdAt: serverTimestamp() });
    if (!navigator.onLine) pr.catch(() => {});
    m.rq = { dep: q.dep, commune: q.commune, text: "", photo: "" }; mkGo("req"); return;
  }
  if ((el = tg.closest("[data-mkreply]"))) {
    const m = state.mk, text = String(m.t.reply || "").trim(); if (!text) return;
    addDoc(collection(db, "requests", el.getAttribute("data-mkreply"), "replies"), { uid: state.user.uid, owner: uname(), text: text.slice(0, 400), createdAt: serverTimestamp() }).catch(() => {});
    m.t.reply = ""; renderMk(); return;
  }
  if ((el = tg.closest("[data-mkdelreq]"))) { if (confirm("Siprime demann sa a?")) { deleteDoc(doc(db, "requests", el.getAttribute("data-mkdelreq"))).catch(() => {}); state.requests = state.requests.filter((x) => x.id !== el.getAttribute("data-mkdelreq")); mkGo("req"); } return; }
  if ((el = tg.closest("[data-mkdelrep]"))) { deleteDoc(doc(db, "requests", state.mk.id, "replies", el.getAttribute("data-mkdelrep"))).catch(() => {}); return; }
  if ((el = tg.closest("[data-mkpaysend]"))) {
    const m = state.mk, f = m.f;
    if (!f.payM || !f.payRef.trim()) { m.msg = "Chwazi kote ou peye a epi ekri non ou oswa kòd tranzaksyon an."; m.bad = true; renderMk(); return; }
    updateDoc(doc(db, "posts", el.getAttribute("data-mkpaysend")), { status: "paidwait", payM: f.payM, payRef: f.payRef.trim().slice(0, 60), plan: "paid" }).catch(() => {});
    m.f = blankForm(); mkGo("my"); m.msg = "Peman voye. Admin lan ap verifye l."; renderMk(); return;
  }
  if ((el = tg.closest("[data-bellgo]"))) { const k = el.getAttribute("data-bellgo"); closeOv(); if (k === "admin" && isAdmin()) { state.view = "admin"; route(); } else openMk(k); return; }
  if ((el = tg.closest("[data-mkview]"))) { openMk("detail:" + el.getAttribute("data-mkview")); return; }
  if ((el = tg.closest("[data-padm]"))) {
    const v = el.getAttribute("data-padm"), i = v.indexOf(":"), a = v.slice(0, i), id = v.slice(i + 1);
    if (a === "del") { if (confirm("Siprime piblikasyon sa a?")) { deleteDoc(doc(db, "postPhotos", id)).catch(() => {}); deleteDoc(doc(db, "posts", id)).catch(() => {}); } return; }
    if (a === "delreq") { deleteDoc(doc(db, "requests", id)).catch(() => {}); return; }
    const upd = a === "ok" ? { status: "approved" } : a === "okpaid" ? { status: "approved", promo: true, plan: "paid" } : a === "ask" ? { status: "awaitpay" } : { status: "rejected" };
    updateDoc(doc(db, "posts", id), upd).catch(() => {}); return;
  }
  if (tg.closest("[data-paysave]")) {
    const g = (k) => ($(k).value || "").trim();
    setDoc(doc(db, "settings", "pay"), { fee: g("ps_fee"), moncash: g("ps_mc"), natcash: g("ps_nc"), sogebank: g("ps_sg") }).then(() => setMsg("ps_msg", "Sove.", false)).catch((e) => setMsg("ps_msg", "Erè: " + ((e && e.code) || "?"), true));
    if (!navigator.onLine) setMsg("ps_msg", "Sove (ap voye lè entènèt la tounen).", false); return;
  }
  if (tg.closest("[data-notif]")) { try { Notification.requestPermission().then((p) => setMsg("ps_msg", p === "granted" ? "Notifikasyon aktive (li mache lè app la ouvè oswa nan background)." : "Notifikasyon pa aktive.", p !== "granted")); } catch (e) { setMsg("ps_msg", "Telefòn sa a pa sipòte notifikasyon.", true); } return; }
  if ((el = tg.closest("[data-refpaid]"))) {
    const uid = el.getAttribute("data-refpaid"), uu = state.users.filter((x) => x.id === uid)[0] || {};
    updateDoc(doc(db, "users", uid), { refPaid: (uu.refPaid || 0) + REF_GOAL, claimAt: null }).catch(() => {}); return;
  }
  if ((el = tg.closest("[data-refm]"))) { state.refUi.m = el.getAttribute("data-refm"); state.refUi.msg = ""; renderInfo(); return; }
  if (tg.closest("[data-refshare]")) {
    const url = refLink(), txt = "Dam's Guide";
    if (navigator.share) { navigator.share({ title: txt, text: txt, url: url }).catch(() => {}); }
    else { try { navigator.clipboard.writeText(url); } catch (err) {} const m = $("refMsg"); if (m) m.textContent = rt("copied") + ": " + url; }
    return;
  }
  if (tg.closest("[data-refsave]")) {
    const ui = state.refUi, me = state.me || {}, m = ui.m || me.payM || "", nm = String(ui.name != null ? ui.name : (me.payName || "")).trim(), nu = String(ui.num != null ? ui.num : (me.payNum || "")).replace(/[^0-9+]/g, "");
    if (!m || nm.length < 2 || nu.replace(/\D/g, "").length < 8) { ui.msg = rt("bad"); ui.bad = true; renderInfo(); return; }
    updateDoc(doc(db, "users", state.user.uid), { payM: m, payName: nm.slice(0, 60), payNum: nu.slice(0, 20) }).then(() => {}).catch(() => {});
    state.me = Object.assign({}, me, { payM: m, payName: nm, payNum: nu }); ui.msg = rt("saved"); ui.bad = false; ui.name = null; ui.num = null; renderInfo(); return;
  }
  if (tg.closest("[data-refclaim]")) {
    const me = state.me || {};
    if (!(me.payM && me.payNum)) { state.refUi.open = true; state.refUi.msg = rt("setpay"); state.refUi.bad = true; renderInfo(); return; }
    updateDoc(doc(db, "users", state.user.uid), { claimAt: serverTimestamp() }).catch(() => {}); return;
  }
  if ((el = tg.closest("[data-uset]"))) {
    updateDoc(doc(db, "users", el.getAttribute("data-uid")), { status: el.getAttribute("data-uset") }).catch(() => {});
    return;
  }
  if ((el = tg.closest("[data-pedit]"))) { editPlace(el.getAttribute("data-pedit")); return; }
  if ((el = tg.closest("[data-pdel]"))) {
    const id = el.getAttribute("data-pdel");
    if (state.confirmDel === id) { state.confirmDel = null; deleteDoc(doc(db, "places", id)).catch(() => {}); }
    else { state.confirmDel = id; renderAdminLists(); }
    return;
  }
  if ((el = tg.closest("[data-go]"))) {
    const k = el.getAttribute("data-go");
    if (state.q.trim()) { state.q = ""; $("q").value = ""; $("searchRow").hidden = true; $("searchBtn").setAttribute("aria-expanded", "false"); }
    if (state.view === k) { if (k === "cat") { state.cat = null; state.tip = null; } if (k === "dep") { state.dep = null; state.commune = null; state.dcat = "all"; } }
    state.view = k;
    render();
    $("main").scrollTop = 0;
    if (k === "loc" && state.online && !state.tried) locate();
    return;
  }
  if (tg.closest("[data-gps]")) { locate(); return; }
  if ((el = tg.closest("[data-tip]"))) { state.tip = el.getAttribute("data-tip"); renderCat(); $("main").scrollTop = 0; return; }
  if ((el = tg.closest("[data-catgo]"))) {
    if (state.q.trim()) { state.q = ""; $("q").value = ""; }
    state.tip = null;
    state.cat = el.getAttribute("data-catgo"); state.view = "cat"; render(); $("main").scrollTop = 0; return;
  }
  if ((el = tg.closest("[data-depgo]"))) { state.dep = el.getAttribute("data-depgo"); state.commune = null; state.dcat = "all"; render(); $("main").scrollTop = 0; return; }
  if ((el = tg.closest("[data-back]"))) {
    if (el.getAttribute("data-back") === "cat") { state.cat = null; state.tip = null; } else { state.dep = null; state.commune = null; state.dcat = "all"; }
    render(); return;
  }
  if ((el = tg.closest("[data-commune]"))) { state.commune = el.getAttribute("data-commune"); renderDep(); return; }
  if ((el = tg.closest("[data-dcat]"))) { state.dcat = el.getAttribute("data-dcat"); renderDep(); return; }
  if (tg.closest("#gpsBtn")) { locate(); return; }
  if (tg.closest("#brandBtn")) { state.view = "home"; render(); return; }
  if (tg.closest("#f_gps")) {
    if (!navigator.geolocation) { setMsg("f_msg", "Aparèy sa a pa gen GPS.", true); return; }
    setMsg("f_msg", "Y ap chèche pozisyon...", false);
    navigator.geolocation.getCurrentPosition((r) => {
      $("f_lat").value = r.coords.latitude.toFixed(6); $("f_lng").value = r.coords.longitude.toFixed(6); setMsg("f_msg", "Pozisyon ajoute.", false);
    }, () => setMsg("f_msg", "GPS la pa disponib. Tape pozisyon an ak men.", true), { enableHighAccuracy: true, timeout: 10000 });
    return;
  }
  if (tg.closest("[data-install]")) { doInstall(); return; }
  if (tg.closest("#bellBtn")) { openOv("news"); return; }
  if (tg.closest("[data-ovclose]")) { closeOv(); return; }
  if ((el = tg.closest("[data-fbopen]"))) { openOv("fb"); state.fb.type = el.getAttribute("data-fbopen"); renderOv(); return; }
  if ((el = tg.closest("[data-fbtype]"))) { state.fb.type = el.getAttribute("data-fbtype"); renderOv(); return; }
  if (tg.closest("[data-fbsend]")) { sendFb(); return; }
  if (tg.closest("#an_save")) { saveAnno($("an_text").value.trim()); return; }
  if (tg.closest("#an_clear")) { $("an_text").value = ""; saveAnno(""); return; }
  if (tg.closest("#nw_send")) { sendNews(); return; }
  if ((el = tg.closest("[data-ndel]"))) { deleteDoc(doc(db, "news", el.getAttribute("data-ndel"))).catch(() => {}); return; }
  if ((el = tg.closest("[data-fdel]"))) { deleteDoc(doc(db, "feedback", el.getAttribute("data-fdel"))).catch(() => {}); return; }
  if ((el = tg.closest("[data-pgeo]"))) { geoPlace(el.getAttribute("data-pgeo")); return; }
  if (tg.closest("[data-regopen]")) { openReg(); return; }
  if (tg.closest("[data-regclose]")) { closeReg(); return; }
  if ((el = tg.closest("[data-regcat]"))) { state.reg.cat = el.getAttribute("data-regcat"); state.reg.step = 1; renderReg(); return; }
  if ((el = tg.closest("[data-regstep]"))) { state.reg.step = Number(el.getAttribute("data-regstep")); state.reg.msg = ""; renderReg(); return; }
  if (tg.closest("[data-regnext]")) { if (state.reg.dep && state.reg.commune) { state.reg.step = 2; renderReg(); } return; }
  if ((el = tg.closest("[data-regtip]"))) { state.reg.tip = el.getAttribute("data-regtip"); renderReg(); return; }
  if ((el = tg.closest("[data-regsub]"))) { state.reg.sub = el.getAttribute("data-regsub"); renderReg(); return; }
  if (tg.closest("[data-regreview]")) {
    const r = state.reg;
    if (!r.name.trim() || !r.adr.trim() || !r.resp.trim() || ((r.cat === "lek" || r.cat === "uni") && !r.tip) || (r.cat === "res" && !r.sub)) { r.msg = t("reg_need"); r.bad = true; renderReg(); return; }
    r.msg = ""; r.step = 3; renderReg(); return;
  }
  if (tg.closest("[data-regsubmit]")) { submitReg(); return; }
  if ((el = tg.closest("[data-sapprove]"))) { approveSub(el.getAttribute("data-sapprove")); return; }
  if ((el = tg.closest("[data-sreject]"))) { rejectSub(el.getAttribute("data-sreject")); return; }
  if ((el = tg.closest("[data-ureset]"))) { updateDoc(doc(db, "users", el.getAttribute("data-ureset")), { subCount: 0 }).catch(() => {}); return; }
  if (tg.closest("#osmGo")) { osmSearch(); return; }
  if (tg.closest("#natGo")) { natSearch(); return; }
  if (tg.closest("#osmSave")) { osmSave(); return; }
  if (tg.closest("#chatFab")) { openChat(); return; }
  if (tg.closest("[data-chatclose]")) { closeChat(); return; }
  if ((el = tg.closest("[data-chat]"))) { chatSend(el.getAttribute("data-chat")); return; }
  if (tg.closest("#f_geo")) { geoForm(); return; }
  if (tg.closest("#f_cancel")) { resetForm(false); return; }
  if (tg.closest("#impBtn")) { runImport(); return; }
});
document.addEventListener("submit", (e) => {
  if (e.target.id === "chatForm") { e.preventDefault(); chatSend($("chatIn").value); return; } if (e.target.id === "plForm") { e.preventDefault(); savePlace(); } });
document.addEventListener("change", (e) => {
  if (e.target.id === "citySel" && e.target.value) { setCity(e.target.value); state.locMsg = ""; render(); }
  if (e.target.id === "lc_dep" && e.target.value) { setCity(e.target.value); state.locMsg = ""; render(); }
  if (e.target.id === "lc_com" && e.target.value && state.pos.id) { setCommunePos(state.pos.id, e.target.value); state.locMsg = ""; render(); }
  if (state.mk && e.target.dataset) {
    const d = e.target.dataset, m = state.mk;
    if (d.mkfs) { m.f[d.mkfs] = e.target.value; if (d.mkfs === "dep") m.f.commune = ""; renderMk(); }
    if (d.mkrs) { m.rq[d.mkrs] = e.target.value; if (d.mkrs === "dep") m.rq.commune = ""; renderMk(); }
    if (d.mkdep) { m.dep = e.target.value; renderMk(); }
  }
  if (e.target.id === "mk_ph" && state.mk && e.target.files) {
    const files = Array.prototype.slice.call(e.target.files, 0, 5 - state.mk.f.photos.length), m = state.mk;
    let i = 0; const next = () => { if (i >= files.length) { renderMk(); return; } fileShrink(files[i++], 800, 0.72, 110000, (d) => { if (d && m.f.photos.length < 5) m.f.photos.push(d); next(); }); }; next();
  }
  if (e.target.id === "rq_ph" && state.mk && e.target.files && e.target.files[0]) fileShrink(e.target.files[0], 800, 0.72, 110000, (d) => { state.mk.rq.photo = d; renderMk(); });
  if (e.target.id === "f_dep") fillCommune(e.target.value);
  if (e.target.id === "o_dep") fillOsmCom(e.target.value);
  if (e.target.dataset && e.target.dataset.osmcat && state.osm) { state.osm.on[e.target.dataset.osmcat] = e.target.checked; renderOsm(); }
  if (e.target.dataset && e.target.dataset.reg && e.target.tagName === "SELECT" && state.reg) { state.reg[e.target.dataset.reg] = e.target.value; if (e.target.dataset.reg === "dep") state.reg.commune = ""; renderReg(); }
  if (e.target.id === "rg_photo" && state.reg && e.target.files && e.target.files[0]) {
    compressImage(e.target.files[0], (d) => { state.reg.photo = d; state.reg.msg = d ? "" : t("reg_need"); state.reg.bad = !d; renderReg(); });
  }
});
document.addEventListener("input", (e) => {
  if (e.target.id === "q") { state.q = e.target.value; render(); queueLiveSearch(); }
  if (e.target.dataset && e.target.dataset.rf) state.refUi[e.target.dataset.rf] = e.target.value;
  if (state.mk && e.target.dataset) { const d = e.target.dataset; if (d.mkf) state.mk.f[d.mkf] = e.target.value; if (d.mkr) state.mk.rq[d.mkr] = e.target.value; if (d.mkt) state.mk.t[d.mkt] = e.target.value; }
  if (e.target.dataset && e.target.dataset.fb === "text" && state.fb) state.fb.text = e.target.value;
  if (e.target.dataset && e.target.dataset.reg && e.target.tagName === "INPUT" && state.reg) state.reg[e.target.dataset.reg] = e.target.value;
  if (e.target.id === "lq") {
    state.lq = e.target.value; const pos = e.target.selectionStart; renderLoc();
    const n = $("lq"); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (err) {} }
  }
});
document.addEventListener("toggle", (e) => { if (e.target && e.target.id === "refDet") state.refUi.open = e.target.open; }, true);
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && state.open !== null) { state.open = null; render(); } });
$("searchBtn").addEventListener("click", function () {
  const open = $("searchRow").hidden;
  $("searchRow").hidden = !open;
  this.setAttribute("aria-expanded", String(open));
  if (open) $("q").focus(); else { state.q = ""; $("q").value = ""; render(); }
});
window.addEventListener("online", () => { state.online = true; route(); });
window.addEventListener("offline", () => { state.online = false; route(); });

/* Enstalasyon san entènèt: sèlman lè paj la sou pwòp sit ou. */
try {
  if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register("sw.js").catch(() => {});
} catch (e) {}

state.lang = load("dg-lang") || "ht";
{ const sv = load("dg-city") || "ouest"; if (sv.indexOf("|") > 0) { const pr = sv.split("|"); setCommunePos(pr[0], pr[1]); } else setCity(sv); }
showSplash(0);
