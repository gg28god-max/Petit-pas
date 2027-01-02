import { decks } from './generated/decks';
import type { DeckId, Role, T } from './types';

/**
 * Curated bilingual role catalog (SDD / role-input research).
 * Extends the 34 deck starter roles with ~110 everyday roles across all major sectors,
 * each with plain-language glosses, everyday EN/FR aliases (including NOC 2021 & ROME 4.0
 * synonyms), and skill signals for zero-AI task-to-role matching.
 */
export type CatalogRole = Role & {
  /** Short 3-6 word plain-language hint explaining what the role means. */
  gloss: T;
  /** Hidden everyday wording, verbs, slang, and NOC/ROME synonyms for client-side search. */
  aliases: { en: string[]; fr: string[] };
  /** Related Petit Pas worlds (used for contextual ranking). */
  decks: DeckId[];
  /** Skill IDs from Petit Pas's skill catalog that strongly point to this role. */
  skills: string[];
  /** Optional experience kind affinity (helps rank suggestions). */
  kindHint?: 'paid' | 'volunteer' | 'other';
};

type RoleMeta = Pick<CatalogRole, 'gloss' | 'aliases' | 'decks' | 'skills' | 'kindHint'>;

// Metadata for the 34 starter roles that live in docs/03-content-bible.md (generated into decks.ts).
// Note: `volunteer` appears in both `school` ("Volunteer") and `caring` ("Community volunteer");
// we keep the canonical deck role for each deck and enrich both cleanly.
const DECK_ROLE_META: Record<string, RoleMeta> = {
  cashier: {
    gloss: { en: 'Take payments and greet customers', fr: 'Encaisser les paiements et accueillir' },
    aliases: {
      en: ['cash', 'register', 'checkout', 'till', 'pos', 'cash girl', 'cash boy', 'ring up', 'dollarama', 'dollar store', 'dollar tree', 'walmart', 'costco', 'canadian tire', 'giant tiger', 'winners', 'depanneur', 'convenience store', 'corner store'],
      fr: ['caisse', 'encaissement', 'comptoir', 'hotesse de caisse', 'hote de caisse', 'dollarama', 'magasin a un dollar', 'walmart', 'costco', 'canadian tire', 'tigre geant', 'winners', 'depanneur', 'epicerie'],
    },
    decks: ['shops'],
    skills: ['h.cash-handling', 'h.pos', 'h.payment-processing', 'h.cash-reconciliation', 's.customer-service'],
    kindHint: 'paid',
  },
  sales: {
    gloss: { en: 'Help shoppers and keep shelves neat', fr: 'Conseiller les clients en magasin' },
    aliases: {
      en: ['retail', 'shop worker', 'salesperson', 'clothing store', 'floor staff', 'helped customers', 'dollarama', 'dollar store', 'dollar tree', 'walmart', 'costco', 'canadian tire', 'giant tiger', 'winners', 'convenience store', 'clothes shop'],
      fr: ['vendeuse', 'vendeur', 'vente', 'magasin', 'boutique', 'service clientele', 'dollarama', 'magasin a un dollar', 'walmart', 'costco', 'canadian tire', 'tigre geant', 'winners'],
    },
    decks: ['shops'],
    skills: ['s.customer-service', 's.communication', 'h.merchandising', 'h.stocking', 'h.pos'],
    kindHint: 'paid',
  },
  server: {
    gloss: { en: 'Take food orders and serve tables', fr: 'Prendre les commandes et servir aux tables' },
    aliases: {
      en: ['waiter', 'waitress', 'waitstaff', 'dining room', 'restaurant staff', 'food server'],
      fr: ['service aux tables', 'restaurant', 'garcon de cafe', 'serveuse de restaurant', 'serveur de restaurant'],
    },
    decks: ['shops'],
    skills: ['h.table-service', 'h.order-taking', 's.customer-service', 's.multitasking', 's.calm-under-pressure'],
    kindHint: 'paid',
  },
  barista: {
    gloss: { en: 'Make coffees and serve café guests', fr: 'Préparer les cafés et servir au comptoir' },
    aliases: {
      en: ['coffee shop', 'cafe', 'espresso', 'drinks', 'coffee maker', 'tim hortons', 'starbucks'],
      fr: ['cafe', 'comptoir cafe', 'espresso', 'boissons', 'prepose au cafe'],
    },
    decks: ['shops'],
    skills: ['h.barista', 'h.order-taking', 'h.pos', 'h.food-safety', 's.customer-service'],
    kindHint: 'paid',
  },
  cook: {
    gloss: { en: 'Cook meals and run a kitchen station', fr: 'Préparer et cuire les plats en cuisine' },
    aliases: {
      en: ['chef', 'head chef', 'sous chef', 'line cook', 'grill', 'frying', 'cooking', 'fast food cook', 'kitchen', 'mcdonalds', 'pizza cook', 'pizza'],
      fr: ['cuisine', 'chef', 'cuisson', 'plaque', 'cuisine rapide', 'mcdonalds', 'pizza', 'pizzaiolo'],
    },
    decks: ['shops'],
    skills: ['h.food-prep', 'h.food-safety', 'h.cleaning-standards', 's.time-management', 's.calm-under-pressure'],
    kindHint: 'paid',
  },
  kitchen: {
    gloss: { en: 'Prep ingredients, wash dishes, assist cooks', fr: 'Aider en cuisine, préparer et nettoyer' },
    aliases: {
      en: ['kitchen hand', 'prep', 'back of house', 'kitchen staff', 'food prep', 'helped in kitchen'],
      fr: ['plonge', 'aide cuisine', 'commis cuisine', 'preparation alimentaire', 'arriere cuisine'],
    },
    decks: ['shops'],
    skills: ['h.food-prep', 'h.food-safety', 'h.cleaning-standards', 's.teamwork', 's.reliability'],
    kindHint: 'paid',
  },
  host: {
    gloss: { en: 'Welcome guests and manage seating', fr: 'Accueillir les clients et placer aux tables' },
    aliases: {
      en: ['hostess', 'greeter', 'seating', 'reservations', 'front door', 'restaurant welcome'],
      fr: ['accueil', 'reservations', 'placer les clients', 'accueil restaurant'],
    },
    decks: ['shops'],
    skills: ['s.customer-service', 's.communication', 'h.scheduling', 's.calm-under-pressure'],
    kindHint: 'paid',
  },
  stock: {
    gloss: { en: 'Restock shelves and receive deliveries', fr: 'Remplir les rayons et recevoir les livraisons' },
    aliases: {
      en: ['stocker', 'shelving', 'restocking', 'grocery', 'merchandising', 'backroom', 'inventory', 'dollarama', 'dollar store', 'dollar tree', 'walmart', 'costco', 'canadian tire', 'giant tiger', 'winners', 'shelf stocker', 'stocked shelves', 'night crew'],
      fr: ['tablettes', 'rayons', 'marchandise', 'inventaire', 'epicerie', 'mise en rayon', 'commis epicerie', 'dollarama', 'magasin a un dollar', 'walmart', 'costco', 'canadian tire', 'tigre geant', 'winners', 'tabletteuse', 'tabletteur'],
    },
    decks: ['shops'],
    skills: ['h.stocking', 'h.receiving', 'h.inventory', 'h.merchandising', 's.organization'],
    kindHint: 'paid',
  },
  receptionist: {
    gloss: { en: 'Greet visitors, answer phones and book times', fr: 'Accueillir, répondre au téléphone et fixer les rendez-vous' },
    aliases: {
      en: ['front desk', 'switchboard', 'phones', 'welcoming visitors', 'clinic desk', 'secretary'],
      fr: ['accueil', 'telephone', 'standardiste', 'secretaire accueil', 'rendez-vous', 'hotesse accueil'],
    },
    decks: ['office'],
    skills: ['h.phone-reception', 'h.scheduling', 's.customer-service', 's.communication', 's.organization'],
    kindHint: 'paid',
  },
  admin: {
    gloss: { en: 'Handle emails, schedules, files and office tasks', fr: 'Gérer courriels, agendas, dossiers et suivi' },
    aliases: {
      en: ['admin', 'secretary', 'office assistant', 'executive assistant', 'paperwork', 'emails', 'office support'],
      fr: ['secretaire', 'administration', 'bureau', 'courriels', 'paperasse', 'soutien administratif', 'assistante de bureau'],
    },
    decks: ['office'],
    skills: ['h.ms-outlook', 'h.ms-word', 'h.scheduling', 'h.filing', 's.organization', 's.attention-to-detail'],
    kindHint: 'paid',
  },
  clerk: {
    gloss: { en: 'Sort mail, file documents and keep records', fr: 'Classer des dossiers, traiter le courrier et saisir des infos' },
    aliases: {
      en: ['office worker', 'filing', 'clerical', 'general office', 'paperwork', 'records'],
      fr: ['classement', 'dossiers', 'bureau', 'agent administratif', 'agente administrative', 'commis'],
    },
    decks: ['office'],
    skills: ['h.filing', 'h.data-entry', 'h.ms-word', 's.organization', 's.attention-to-detail'],
    kindHint: 'paid',
  },
  data: {
    gloss: { en: 'Type, check and update records in spreadsheets', fr: 'Saisir et vérifier des données dans des fichiers' },
    aliases: {
      en: ['typing', 'spreadsheets', 'excel', 'database', 'entering numbers', 'data clerk'],
      fr: ['saisie', 'excel', 'tableaux', 'base de donnees', 'entree de donnees', 'encodage'],
    },
    decks: ['office'],
    skills: ['h.data-entry', 'h.ms-excel', 's.attention-to-detail', 's.reliability'],
    kindHint: 'paid',
  },
  csr: {
    gloss: { en: 'Answer questions and solve problems for clients', fr: 'Répondre aux clients par téléphone, clavardage ou courriel' },
    aliases: {
      en: ['customer support', 'call center', 'call centre', 'client service', 'helpdesk', 'support rep', 'phone support', 'chat support', 'call center', 'phone agent'],
      fr: ['service clientele', 'centre appels', 'support client', 'teleconseiller', 'teleconseillere', 'clavardage', 'reclamations', 'centre d appels'],
    },
    decks: ['office'],
    skills: ['s.customer-service', 'h.phone-reception', 'h.crm', 's.problem-solving', 's.conflict-resolution', 's.active-listening'],
    kindHint: 'paid',
  },
  intern: {
    gloss: { en: 'Learn and help an office team during a placement', fr: 'Aider une équipe de bureau pendant un stage' },
    aliases: {
      en: ['internship', 'stage', 'trainee', 'co-op', 'student placement', 'office trainee'],
      fr: ['stage', 'stagiaire', 'stage bureau', 'stage administratif'],
    },
    decks: ['office', 'school'],
    skills: ['h.ms-word', 'h.ms-excel', 'h.filing', 's.learning-agility', 's.teamwork'],
    kindHint: 'paid',
  },
  social: {
    gloss: { en: 'Write posts, reply to comments and grow pages', fr: 'Publier sur les réseaux et répondre à la communauté' },
    aliases: {
      en: ['instagram', 'tiktok', 'facebook', 'linkedin', 'social media', 'community manager', 'posting'],
      fr: ['reseaux sociaux', 'instagram', 'tiktok', 'facebook', 'animation de communaute', 'publications'],
    },
    decks: ['digital'],
    skills: ['h.social-media', 'h.community-management', 'h.content-creation', 'h.copywriting', 's.creativity'],
    kindHint: 'paid',
  },
  creator: {
    gloss: { en: 'Make posts, short videos, photos or articles', fr: 'Produire des textes, photos ou vidéos en ligne' },
    aliases: {
      en: ['youtube', 'tiktok', 'blogger', 'influencer', 'ugc', 'content', 'podcasts', 'streaming'],
      fr: ['youtube', 'tiktok', 'blog', 'contenu', 'videos courtes', 'photos', 'creation numerique'],
    },
    decks: ['digital'],
    skills: ['h.content-creation', 'h.copywriting', 'h.video-editing', 'h.social-media', 's.creativity'],
    kindHint: 'other',
  },
  designer: {
    gloss: { en: 'Design posters, logos, layouts and visuals', fr: 'Créer des visuels, affiches, logos et mises en page' },
    aliases: {
      en: ['canva', 'photoshop', 'illustrator', 'posters', 'flyer design', 'logos', 'visual design', 'branding'],
      fr: ['design graphique', 'canva', 'photoshop', 'affiches', 'logos', 'infographiste', 'visuels'],
    },
    decks: ['digital'],
    skills: ['h.graphic-design', 'h.canva', 'h.photoshop', 'h.figma', 's.creativity', 's.attention-to-detail'],
    kindHint: 'paid',
  },
  video: {
    gloss: { en: 'Cut, edit and add sound or captions to videos', fr: 'Monter, couper et sous-titrer des vidéos' },
    aliases: {
      en: ['editing', 'premiere', 'capcut', 'davinci', 'youtube editor', 'reels', 'filmmaker'],
      fr: ['montage', 'video', 'capcut', 'premiere', 'reels', 'audiovisuel'],
    },
    decks: ['digital'],
    skills: ['h.video-editing', 'h.content-creation', 's.creativity', 's.attention-to-detail'],
    kindHint: 'paid',
  },
  support: {
    gloss: { en: 'Fix computers, set up accounts and help users', fr: 'Dépanner les ordinateurs et aider les utilisateurs' },
    aliases: {
      en: ['it', 'tech support', 'help desk', 'computer repair', 'troubleshooting', 'geek squad', 'fixing computers'],
      fr: ['informatique', 'depannage', 'aide informatique', 'technicien it', 'support technique', 'ordinateurs'],
    },
    decks: ['digital'],
    skills: ['h.tech-support', 'h.computer-setup', 's.problem-solving', 's.patience', 's.communication'],
    kindHint: 'paid',
  },
  webdev: {
    gloss: { en: 'Build and update websites or web apps', fr: 'Créer et mettre à jour des sites ou applications Web' },
    aliases: {
      en: ['coder', 'programmer', 'frontend', 'html', 'css', 'javascript', 'react', 'wordpress', 'website builder'],
      fr: ['programmeur', 'programmeuse', 'code', 'site web', 'developpement web', 'frontend', 'wordpress'],
    },
    decks: ['digital'],
    skills: ['h.software-dev', 'h.html-css', 'h.javascript', 'h.version-control', 'h.website-cms', 'h.software-testing', 's.problem-solving'],
    kindHint: 'paid',
  },
  freelance: {
    gloss: { en: 'Work independently for your own clients', fr: 'Offrir vos services à votre compte' },
    aliases: {
      en: ['self-employed', 'contractor', 'independent', 'own business', 'side hustle', 'gig work'],
      fr: ['independant', 'independante', 'a mon compte', 'micro-entreprise', 'auto-entrepreneur', 'pigiste'],
    },
    decks: ['digital', 'office'],
    skills: ['s.initiative', 's.time-management', 's.communication', 'h.budgeting'],
    kindHint: 'paid',
  },
  project: {
    gloss: { en: 'Something you built, ran or finished on your own', fr: 'Un projet conçu et mené par vous-même' },
    aliases: {
      en: ['side project', 'portfolio project', 'diy', 'passion project', 'app', 'blog', 'club project'],
      fr: ['projet', 'projet perso', 'initiative', 'portfolio', 'creation personnelle'],
    },
    decks: ['digital', 'school'],
    skills: ['s.initiative', 's.planning', 's.problem-solving', 's.creativity'],
    kindHint: 'other',
  },
  student: {
    gloss: { en: 'Class projects, group work and presentations', fr: 'Travaux d’équipe, exposés et projets scolaires' },
    aliases: {
      en: ['school', 'high school', 'college', 'cegep', 'university', 'class project', 'no job yet'],
      fr: ['ecole', 'cegep', 'universite', 'lycee', 'eleve', 'travaux scolaires'],
    },
    decks: ['school'],
    skills: ['h.research', 'h.slides', 'h.public-speaking', 's.teamwork', 's.time-management'],
    kindHint: 'other',
  },
  team: {
    gloss: { en: 'Train, play and work together on a team', fr: 'S’entraîner et jouer dans une équipe sportive' },
    aliases: {
      en: ['sports', 'basketball', 'soccer', 'hockey', 'athlete', 'captain', 'club sport'],
      fr: ['sport', 'basketball', 'soccer', 'football', 'hockey', 'equipe', 'capitaine'],
    },
    decks: ['school'],
    skills: ['s.teamwork', 's.reliability', 's.time-management', 's.leadership'],
    kindHint: 'other',
  },
  committee: {
    gloss: { en: 'Help organize school, club or local events', fr: 'Organiser des activités dans un comité ou club' },
    aliases: {
      en: ['student council', 'club', 'association', 'board member', 'organizer', 'school event'],
      fr: ['conseil etudiant', 'association', 'club', 'comite', 'bde', 'organisation'],
    },
    decks: ['school'],
    skills: ['h.event-planning', 'h.minutes', 's.organization', 's.teamwork', 's.leadership'],
    kindHint: 'volunteer',
  },
  volunteer: {
    gloss: { en: 'Give time to help a group, event or cause', fr: 'Donner de son temps pour un organisme ou un événement' },
    aliases: {
      en: ['volunteering', 'charity', 'nonprofit', 'community helper', 'helping out', 'unpaid help'],
      fr: ['benevolat', 'organisme', 'association', 'entraide', 'coup de main', 'communautaire'],
    },
    decks: ['school', 'caring'],
    skills: ['s.teamwork', 's.empathy', 's.reliability', 'h.event-planning'],
    kindHint: 'volunteer',
  },
  camp: {
    gloss: { en: 'Lead games and watch over kids at camp', fr: 'Animer des jeux et encadrer des jeunes en camp' },
    aliases: {
      en: ['summer camp', 'day camp', 'youth leader', 'kids camp', 'recreation leader', 'monitor'],
      fr: ['camp de jour', 'camp ete', 'colonie', 'moniteur', 'monitrice', 'animation jeunesse', 'bafa'],
    },
    decks: ['school', 'caring'],
    skills: ['h.youth-activities', 'h.childcare', 'h.first-aid', 's.leadership', 's.patience'],
    kindHint: 'paid',
  },
  tutor: {
    gloss: { en: 'Explain lessons and help someone with homework', fr: 'Aider aux devoirs et expliquer la matière' },
    aliases: {
      en: ['homework help', 'teaching', 'math tutor', 'french tutor', 'english tutor', 'study help', 'mentoring'],
      fr: ['aide aux devoirs', 'cours particuliers', 'soutien scolaire', 'tutorat', 'mentorat'],
    },
    decks: ['school'],
    skills: ['h.homework-help', 's.patience', 's.communication', 's.mentoring'],
    kindHint: 'paid',
  },
  seasonal: {
    gloss: { en: 'Short-term work during summer, holidays or harvest', fr: 'Emploi d’été, des Fêtes ou saisonnier' },
    aliases: {
      en: ['summer job', 'holiday job', 'temp worker', 'temporary', 'festival', 'snow removal', 'lawn'],
      fr: ['emploi ete', 'saisonnier', 'temporaire', 'temps des fetes', 'job ete', 'deneigement'],
    },
    decks: ['school', 'shops'],
    skills: ['s.adaptability', 's.reliability', 's.teamwork'],
    kindHint: 'paid',
  },
  babysitter: {
    gloss: { en: 'Look after children safely at home', fr: 'Veiller sur des enfants à la maison' },
    aliases: {
      en: ['nanny', 'childcare', 'watched kids', 'looking after kids', 'au pair', 'child minder'],
      fr: ['garder des enfants', 'garde enfants', 'nounou', 'baby sitting', 'gardiennage'],
    },
    decks: ['caring'],
    skills: ['h.childcare', 'h.meal-planning', 'h.homework-help', 's.responsibility', 's.patience'],
    kindHint: 'paid',
  },
  caregiver: {
    gloss: { en: 'Care for a relative and manage daily routines', fr: 'Accompagner un proche et gérer le quotidien' },
    aliases: {
      en: ['caring for parent', 'elder care', 'family care', 'home care', 'took care of mom', 'took care of dad', 'carer'],
      fr: ['soins famille', 'occuper parent', 'proche', 'aidant', 'aidante', 'accompagnement', 'personne agee'],
    },
    decks: ['caring'],
    skills: ['h.elder-support', 'h.meal-planning', 'h.scheduling', 's.empathy', 's.patience', 's.organization'],
    kindHint: 'other',
  },
  careerbreak: {
    gloss: { en: 'Time away from paid work to care for family', fr: 'Période consacrée à votre famille' },
    aliases: {
      en: ['stay at home', 'parental leave', 'maternity', 'paternity', 'homemaker', 'gap', 'family break', 'raising kids'],
      fr: ['conge parental', 'maternite', 'paternite', 'mere au foyer', 'pere au foyer', 'pause famille', 'arret travail'],
    },
    decks: ['caring'],
    skills: ['h.childcare', 'h.meal-planning', 'h.budgeting', 's.organization', 's.multitasking'],
    kindHint: 'other',
  },
  petsitter: {
    gloss: { en: 'Walk dogs, feed pets and look after animals', fr: 'Promener, nourrir et garder des animaux' },
    aliases: {
      en: ['dog walker', 'cat sitter', 'pet care', 'animals', 'dog walking', 'kennel'],
      fr: ['promeneur chien', 'garde chien', 'garde chat', 'animaux', 'gardiennage animaux'],
    },
    decks: ['caring'],
    skills: ['h.animal-care', 's.reliability', 's.responsibility', 's.patience'],
    kindHint: 'other',
  },
};

// Additional ~105 curated everyday bilingual roles across all major sectors (NOC 2021 + ROME 4.0 inspired).
const EXTRA_ROLES: CatalogRole[] = [
  // --- Food, cafés & hospitality ---
  {
    id: 'dishwasher',
    en: 'Dishwasher',
    fr: { f: 'Plongeuse', m: 'Plongeur' },
    gloss: { en: 'Wash dishes and keep the kitchen clean', fr: 'Laver la vaisselle et garder la cuisine propre' },
    aliases: {
      en: ['washed dishes', 'dishes', 'kitchen cleaner', 'dish pit', 'steward', 'pot wash'],
      fr: ['plonge', 'vaisselle', 'laver la vaisselle', 'cuisine', 'nettoyage cuisine'],
    },
    decks: ['shops'],
    skills: ['h.cleaning-standards', 'h.food-safety', 's.reliability', 's.time-management'],
    kindHint: 'paid',
  },
  {
    id: 'busser',
    en: 'Busser',
    fr: {
      f: { CA: 'Aide-serveuse', FR: 'Commis de salle' },
      m: { CA: 'Aide-serveur', FR: 'Commis de salle' },
    },
    gloss: { en: 'Clear tables, refill water and support servers', fr: 'Débarrasser les tables et aider au service' },
    aliases: {
      en: ['busboy', 'busgirl', 'table clearer', 'runner', 'food runner', 'restaurant helper'],
      fr: ['debarrasser tables', 'runner', 'salle', 'service', 'aide salle'],
    },
    decks: ['shops'],
    skills: ['h.table-service', 'h.cleaning-standards', 's.teamwork', 's.multitasking'],
    kindHint: 'paid',
  },
  {
    id: 'prepcook',
    en: 'Prep cook',
    fr: {
      f: { CA: 'Préparatrice en cuisine', FR: 'Commis de cuisine' },
      m: { CA: 'Préparateur en cuisine', FR: 'Commis de cuisine' },
    },
    gloss: { en: 'Chop, portion and prepare food before service', fr: 'Couper, peser et préparer les ingrédients' },
    aliases: {
      en: ['food prep', 'chopping', 'kitchen prep', 'sandwich maker', 'salad prep'],
      fr: ['preparation', 'couper legumes', 'sandwichs', 'cuisine', 'traiteur'],
    },
    decks: ['shops'],
    skills: ['h.food-prep', 'h.food-safety', 'h.cleaning-standards', 's.organization'],
    kindHint: 'paid',
  },
  {
    id: 'baker',
    en: 'Baker',
    fr: { f: 'Boulangère', m: 'Boulanger' },
    gloss: { en: 'Bake bread, pastries or cakes', fr: 'Préparer et cuire pains et viennoiseries' },
    aliases: {
      en: ['pastry chef', 'pastry cook', 'pastry', 'bakery', 'bread', 'cakes', 'patisserie', 'dough'],
      fr: ['boulangerie', 'patisserie', 'patissiere', 'patissier', 'chef patissier', 'cheffe patissiere', 'pain', 'gateaux'],
    },
    decks: ['shops'],
    skills: ['h.food-prep', 'h.food-safety', 's.attention-to-detail', 's.time-management'],
    kindHint: 'paid',
  },
  {
    id: 'counter-clerk',
    en: 'Food counter attendant',
    fr: {
      f: { CA: 'Préposée au comptoir alimentaire', FR: 'Équipière polyvalente' },
      m: { CA: 'Préposé au comptoir alimentaire', FR: 'Équipier polyvalent' },
    },
    gloss: { en: 'Take orders and serve food at a counter', fr: 'Prendre les commandes et servir au comptoir' },
    aliases: {
      en: ['fast food', 'counter', 'mcdonalds', 'subway', 'takeout', 'drive thru', 'crew member', 'deli', 'mcdonald', 'mcdonald s', 'mcdonalds crew', 'burger king', 'a&w', 'wendys', 'kfc', 'dairy queen', 'harveys', 'pizza', 'pizzeria', 'ice cream shop', 'ice cream'],
      fr: ['restauration rapide', 'comptoir', 'fast food', 'mcdo', 'equipier', 'polyvalente', 'charcuterie', 'mcdonald', 'mcdonalds', 'burger king', 'a&w', 'valentine', 'quick', 'pizza', 'pizzeria', 'cremerie', 'creme glacee', 'glacier', 'equipiere'],
    },
    decks: ['shops'],
    skills: ['h.order-taking', 'h.pos', 'h.food-safety', 's.customer-service', 's.calm-under-pressure'],
    kindHint: 'paid',
  },
  {
    id: 'bartender',
    en: 'Bartender',
    fr: { f: 'Barmaid', m: 'Barman' },
    gloss: { en: 'Mix drinks and serve guests at the bar', fr: 'Préparer les boissons et servir au bar' },
    aliases: {
      en: ['bar', 'drinks', 'cocktails', 'pub', 'barback', 'mixologist'],
      fr: ['bar', 'cocktails', 'boissons', 'service bar', 'serveur bar'],
    },
    decks: ['shops'],
    skills: ['h.order-taking', 'h.cash-handling', 's.customer-service', 's.calm-under-pressure', 's.multitasking'],
    kindHint: 'paid',
  },
  {
    id: 'grocery-clerk',
    en: 'Grocery clerk',
    fr: {
      f: { CA: 'Commis d’épicerie', FR: 'Employée de rayon' },
      m: { CA: 'Commis d’épicerie', FR: 'Employé de rayon' },
    },
    gloss: { en: 'Stock aisles, bag groceries and help shoppers', fr: 'Remplir les allées et aider la clientèle en épicerie' },
    aliases: {
      en: ['supermarket', 'bagger', 'produce clerk', 'iga', 'metro', 'maxi', 'grocery store', 'aisles', 'grocery bagger', 'bagged groceries', 'supermarket clerk', 'loblaws', 'no frills', 'sobeys', 'safeway', 'food basics', 'provigo', 'super c'],
      fr: ['epicerie', 'supermarche', 'emballeur', 'emballeuse', 'fruits et legumes', 'rayons', 'metro', 'iga', 'provigo', 'super c', 'loblaws', 'emballeuse epicerie', 'carrefour', 'leclerc', 'auchan', 'lidl'],
    },
    decks: ['shops'],
    skills: ['h.stocking', 'h.merchandising', 's.customer-service', 's.reliability'],
    kindHint: 'paid',
  },
  {
    id: 'shift-lead',
    en: 'Shift supervisor',
    fr: {
      f: { CA: 'Superviseure de quart', FR: 'Chef d’équipe' },
      m: { CA: 'Superviseur de quart', FR: 'Chef d’équipe' },
    },
    gloss: { en: 'Guide the team, open or close and solve issues', fr: 'Encadrer l’équipe, ouvrir ou fermer et gérer les imprévus' },
    aliases: {
      en: ['team lead', 'keyholder', 'supervisor', 'assistant manager', 'floor lead', 'manager', 'in charge'],
      fr: ['responsable', 'superviseur', 'gérant', 'gerante', 'adjoint gerant', 'fermeture', 'ouverture', 'chef equipe'],
    },
    decks: ['shops', 'office'],
    skills: ['h.opening-closing', 'h.cash-reconciliation', 's.leadership', 's.problem-solving', 's.conflict-resolution'],
    kindHint: 'paid',
  },
  {
    id: 'hotel-desk',
    en: 'Hotel front desk agent',
    fr: { f: 'Réceptionniste d’hôtel', m: 'Réceptionniste d’hôtel' },
    gloss: { en: 'Check guests in and out and handle bookings', fr: 'Accueillir les voyageurs et gérer les réservations' },
    aliases: {
      en: ['hotel', 'night auditor', 'check in', 'concierge', 'hospitality', 'inn', 'motel'],
      fr: ['hotel', 'auditeur nuit', 'reservations', 'hotellerie', 'accueil hotel', 'conciergerie'],
    },
    decks: ['shops', 'office'],
    skills: ['h.phone-reception', 'h.scheduling', 'h.payment-processing', 's.customer-service', 's.intercultural'],
    kindHint: 'paid',
  },
  {
    id: 'housekeeper',
    en: 'Housekeeper',
    fr: {
      f: { CA: 'Préposée aux chambres', FR: 'Femme de chambre' },
      m: { CA: 'Préposé aux chambres', FR: 'Valet de chambre' },
    },
    gloss: { en: 'Clean hotel rooms, change linens and restock', fr: 'Nettoyer les chambres et préparer la literie' },
    aliases: {
      en: ['hotel cleaning', 'room attendant', 'maid', 'chambermaid', 'linens', 'housekeeping'],
      fr: ['chambres', 'menage hotel', 'entretien hotel', 'literie', 'femme de menage'],
    },
    decks: ['shops'],
    skills: ['h.cleaning-standards', 's.attention-to-detail', 's.time-management', 's.reliability'],
    kindHint: 'paid',
  },

  // --- Warehouse, driving & delivery ---
  {
    id: 'warehouse-clerk',
    en: 'Warehouse clerk',
    fr: {
      f: { CA: 'Commis d’entrepôt', FR: 'Agente logistique' },
      m: { CA: 'Commis d’entrepôt', FR: 'Agent logistique' },
    },
    gloss: { en: 'Sort, pack, move and track stock in a warehouse', fr: 'Trier, déplacer et suivre la marchandise en entrepôt' },
    aliases: {
      en: ['warehouse', 'amazon', 'fulfillment', 'logistics', 'boxes', 'loading', 'unloading', 'material handler'],
      fr: ['entrepot', 'manutention', 'manutentionnaire', 'logistique', 'boites', 'colis', 'magasinier', 'magasiniere'],
    },
    decks: ['shops'],
    skills: ['h.packing', 'h.receiving', 'h.stocking', 'h.inventory', 's.organization', 's.reliability'],
    kindHint: 'paid',
  },
  {
    id: 'order-picker',
    en: 'Order picker',
    fr: { f: 'Préparatrice de commandes', m: 'Préparateur de commandes' },
    gloss: { en: 'Find items and pack customer orders accurately', fr: 'Rassembler et emballer les commandes clients' },
    aliases: {
      en: ['picker', 'packer', 'order filler', 'picking', 'packing', 'scanner', 'e-commerce warehouse'],
      fr: ['commandes', 'emballage', 'emballeur', 'emballeuse', 'colis', 'scanneur', 'entrepot'],
    },
    decks: ['shops'],
    skills: ['h.packing', 'h.inventory', 'h.stocking', 's.attention-to-detail', 's.time-management'],
    kindHint: 'paid',
  },
  {
    id: 'shipping-clerk',
    en: 'Shipping and receiving clerk',
    fr: {
      f: { CA: 'Commis à l’expédition et réception', FR: 'Agente de quai' },
      m: { CA: 'Commis à l’expédition et réception', FR: 'Agent de quai' },
    },
    gloss: { en: 'Check incoming deliveries and prepare shipments', fr: 'Vérifier les colis reçus et préparer les envois' },
    aliases: {
      en: ['shipping', 'receiving', 'dock', 'freight', 'packages', 'labels', 'waybills'],
      fr: ['expedition', 'reception', 'quai', 'livraisons', 'colis', 'bons de livraison'],
    },
    decks: ['shops', 'office'],
    skills: ['h.packing', 'h.receiving', 'h.inventory', 'h.data-entry', 's.organization', 's.attention-to-detail'],
    kindHint: 'paid',
  },
  {
    id: 'forklift',
    en: 'Forklift operator',
    fr: { f: 'Cariste', m: 'Cariste' },
    gloss: { en: 'Move pallets safely with a lift truck', fr: 'Déplacer des palettes avec un chariot élévateur' },
    aliases: {
      en: ['lift', 'pallet jack', 'reach truck', 'pallets', 'warehouse driver'],
      fr: ['chariot elevateur', 'lift', 'palettes', 'transpalette', 'entrepot'],
    },
    decks: ['shops'],
    skills: ['h.forklift', 'h.receiving', 'h.stocking', 's.responsibility', 's.attention-to-detail'],
    kindHint: 'paid',
  },
  {
    id: 'delivery-driver',
    en: 'Delivery driver',
    fr: {
      f: { CA: 'Livreuse', FR: 'Chauffeuse-livreuse' },
      m: { CA: 'Livreur', FR: 'Chauffeur-livreur' },
    },
    gloss: { en: 'Deliver orders or parcels safely on time', fr: 'Livrer des colis ou commandes dans les délais' },
    aliases: {
      en: ['driver', 'drove a van', 'courier', 'uber eats', 'doordash', 'food delivery', 'parcel', 'route driver', 'bike courier', 'pizza delivery', 'skip the dishes'],
      fr: ['livraison', 'chauffeur', 'camionnette', 'uber eats', 'coursier', 'coursiere', 'colis', 'velo', 'conduire', 'livraison pizza'],
    },
    decks: ['shops'],
    skills: ['h.deliveries', 'h.driving', 's.time-management', 's.reliability', 's.customer-service', 's.organization'],
    kindHint: 'paid',
  },
  {
    id: 'truck-driver',
    en: 'Truck driver',
    fr: {
      f: { CA: 'Camionneuse', FR: 'Conductrice routière' },
      m: { CA: 'Camionneur', FR: 'Conducteur routier' },
    },
    gloss: { en: 'Transport goods by truck on local or long routes', fr: 'Transporter des marchandises par camion' },
    aliases: {
      en: ['trucker', 'class 1', 'class 3', 'heavy vehicle', 'transport', 'hauling', 'commercial driver'],
      fr: ['chauffeur poids lourd', 'classe 1', 'classe 3', 'transport', 'routier', 'camion'],
    },
    decks: ['shops'],
    skills: ['h.driving', 'h.deliveries', 's.reliability', 's.responsibility', 's.time-management', 's.planning'],
    kindHint: 'paid',
  },
  {
    id: 'mover',
    en: 'Mover',
    fr: { f: 'Déménageuse', m: 'Déménageur' },
    gloss: { en: 'Pack, carry and transport furniture with care', fr: 'Emballer, transporter et installer des meubles' },
    aliases: {
      en: ['moving', 'furniture', 'hauling', 'lifting', 'relocation', 'helper'],
      fr: ['demenagement', 'meubles', 'transport', 'manutention'],
    },
    decks: ['shops'],
    skills: ['s.teamwork', 's.reliability', 's.customer-service', 's.problem-solving'],
    kindHint: 'paid',
  },
  {
    id: 'dispatcher',
    en: 'Dispatcher',
    fr: { f: 'Répartitrice', m: 'Répartiteur' },
    gloss: { en: 'Coordinate drivers, routes and service calls', fr: 'Coordonner les trajets, chauffeurs et appels' },
    aliases: {
      en: ['dispatch', 'routing', 'fleet', 'scheduling drivers', 'logistics coordinator'],
      fr: ['repartition', 'trajets', 'flotte', 'camions', 'appels', 'logistique'],
    },
    decks: ['office'],
    skills: ['h.scheduling', 'h.phone-reception', 's.calm-under-pressure', 's.organization', 's.problem-solving'],
    kindHint: 'paid',
  },

  // --- Office, finance, HR & sales ---
  {
    id: 'bookkeeper',
    en: 'Bookkeeper',
    fr: {
      f: { CA: 'Commis à la comptabilité', FR: 'Aide-comptable' },
      m: { CA: 'Commis à la comptabilité', FR: 'Aide-comptable' },
    },
    gloss: { en: 'Track invoices, payments and daily accounts', fr: 'Suivre les factures, paiements et comptes' },
    aliases: {
      en: ['accounting', 'accounts payable', 'accounts receivable', 'invoices', 'quickbooks', 'sage', 'billing', 'ledger'],
      fr: ['comptabilite', 'comptable', 'factures', 'facturation', 'paie', 'quickbooks', 'acomba', 'tenue de livres'],
    },
    decks: ['office'],
    skills: ['h.bookkeeping-basics', 'h.budgeting', 'h.ms-excel', 'h.data-entry', 's.attention-to-detail'],
    kindHint: 'paid',
  },
  {
    id: 'payroll-clerk',
    en: 'Payroll clerk',
    fr: {
      f: { CA: 'Commis à la paie', FR: 'Gestionnaire de paie' },
      m: { CA: 'Commis à la paie', FR: 'Gestionnaire de paie' },
    },
    gloss: { en: 'Check timesheets and prepare staff pay', fr: 'Vérifier les feuilles de temps et préparer la paie' },
    aliases: {
      en: ['payroll', 'timesheets', 'wages', 'paychecks', 'hr payroll'],
      fr: ['paie', 'feuilles de temps', 'salaires', 'remuneration'],
    },
    decks: ['office'],
    skills: ['h.bookkeeping-basics', 'h.ms-excel', 'h.data-entry', 's.discretion', 's.attention-to-detail'],
    kindHint: 'paid',
  },
  {
    id: 'hr-assistant',
    en: 'Human resources assistant',
    fr: {
      f: { CA: 'Adjointe aux ressources humaines', FR: 'Assistante ressources humaines' },
      m: { CA: 'Adjoint aux ressources humaines', FR: 'Assistant ressources humaines' },
    },
    gloss: { en: 'Support hiring, interviews and staff records', fr: 'Appuyer le recrutement, les entrevues et les dossiers' },
    aliases: {
      en: ['hr', 'recruiting', 'recruiter', 'onboarding', 'hiring', 'staffing', 'talent'],
      fr: ['rh', 'ressources humaines', 'recrutement', 'entrevues', 'accueil employes'],
    },
    decks: ['office'],
    skills: ['h.scheduling', 'h.filing', 's.discretion', 's.communication', 's.organization'],
    kindHint: 'paid',
  },
  {
    id: 'project-coordinator',
    en: 'Project coordinator',
    fr: {
      f: { CA: 'Coordonnatrice de projet', FR: 'Coordinatrice de projet' },
      m: { CA: 'Coordonnateur de projet', FR: 'Coordinateur de projet' },
    },
    gloss: { en: 'Track timelines, meetings and team tasks', fr: 'Suivre les échéanciers, réunions et étapes d’un projet' },
    aliases: {
      en: ['coordinator', 'project assistant', 'project manager', 'operations', 'planner', 'organizer'],
      fr: ['coordination', 'chargee de projet', 'charge de projet', 'suivi', 'planification', 'gestion projet'],
    },
    decks: ['office', 'digital'],
    skills: ['h.project-tracking', 'h.requirements', 's.planning', 's.organization', 'h.scheduling', 'h.minutes', 's.communication'],
    kindHint: 'paid',
  },
  {
    id: 'medical-secretary',
    en: 'Medical receptionist',
    fr: { f: 'Secrétaire médicale', m: 'Secrétaire médical' },
    gloss: { en: 'Book patient visits and manage clinic files', fr: 'Accueillir les patients et gérer les dossiers en clinique' },
    aliases: {
      en: ['clinic', 'medical office', 'doctor office', 'hospital clerk', 'unit clerk', 'dental receptionist'],
      fr: ['clinique', 'hopital', 'commis medical', 'bureau medecin', 'dentiste', 'dossiers patients'],
    },
    decks: ['office', 'caring'],
    skills: ['h.phone-reception', 'h.scheduling', 'h.filing', 's.discretion', 's.empathy'],
    kindHint: 'paid',
  },
  {
    id: 'legal-assistant',
    en: 'Legal assistant',
    fr: {
      f: { CA: 'Adjointe juridique', FR: 'Assistante juridique' },
      m: { CA: 'Adjoint juridique', FR: 'Assistant juridique' },
    },
    gloss: { en: 'Prepare documents and files for a legal team', fr: 'Préparer les documents et dossiers juridiques' },
    aliases: {
      en: ['paralegal', 'law office', 'legal secretary', 'notary assistant', 'law clerk'],
      fr: ['droit', 'avocat', 'notaire', 'secretaire juridique', 'technicienne juridique'],
    },
    decks: ['office'],
    skills: ['h.ms-word', 'h.filing', 's.discretion', 's.attention-to-detail', 's.organization'],
    kindHint: 'paid',
  },
  {
    id: 'bank-teller',
    en: 'Bank teller',
    fr: {
      f: { CA: 'Caissière en institution financière', FR: 'Conseillère accueil bancaire' },
      m: { CA: 'Caissier en institution financière', FR: 'Conseiller accueil bancaire' },
    },
    gloss: { en: 'Help bank clients with everyday transactions', fr: 'Accompagner les clients pour leurs opérations bancaires' },
    aliases: {
      en: ['bank', 'teller', 'credit union', 'desjardins', 'financial services', 'branch'],
      fr: ['banque', 'caisse populaire', 'desjardins', 'guichet', 'services financiers'],
    },
    decks: ['office', 'shops'],
    skills: ['h.cash-handling', 'h.payment-processing', 's.customer-service', 's.discretion', 's.attention-to-detail'],
    kindHint: 'paid',
  },
  {
    id: 'sales-rep',
    en: 'Sales representative',
    fr: {
      f: { CA: 'Représentante aux ventes', FR: 'Commerciale' },
      m: { CA: 'Représentant aux ventes', FR: 'Commercial' },
    },
    gloss: { en: 'Meet clients, explain products and close sales', fr: 'Rencontrer les clients, présenter l’offre et conclure les ventes' },
    aliases: {
      en: ['sales rep', 'account executive', 'account manager', 'b2b', 'sales', 'business development', 'sales development', 'sdr', 'bdr', 'inside sales', 'outside sales', 'field sales', 'door to door', 'telemarketing'],
      fr: ['ventes', 'vendeur', 'vendeuse', 'representante des ventes', 'representant des ventes', 'representation', 'developpement des affaires', 'prospection', 'commerciale', 'commercial', 'chargee de compte', 'charge de compte', 'televente'],
    },
    decks: ['office', 'shops'],
    skills: ['h.prospecting', 'h.client-needs', 'h.sales-presentations', 'h.negotiation', 'h.account-management', 'h.crm', 's.communication', 's.customer-service', 's.initiative'],
    kindHint: 'paid',
  },
  {
    id: 'library-clerk',
    en: 'Library assistant',
    fr: {
      f: { CA: 'Commis de bibliothèque', FR: 'Agente de bibliothèque' },
      m: { CA: 'Commis de bibliothèque', FR: 'Agent de bibliothèque' },
    },
    gloss: { en: 'Check books in and out and help visitors find info', fr: 'Gérer les prêts de livres et orienter le public' },
    aliases: {
      en: ['library', 'books', 'shelving books', 'archives', 'school library'],
      fr: ['bibliotheque', 'livres', 'prets', 'archives', 'mediatheque'],
    },
    decks: ['office', 'school'],
    skills: ['h.filing', 'h.research', 's.organization', 's.customer-service'],
    kindHint: 'paid',
  },

  // --- Digital, tech & creative ---
  {
    id: 'ux-designer',
    en: 'UX / UI designer',
    fr: { f: 'Designer UX/UI', m: 'Designer UX/UI' },
    gloss: { en: 'Design easy-to-use screens and user flows', fr: 'Concevoir des interfaces claires et parcours utilisateurs' },
    aliases: {
      en: ['product designer', 'ui designer', 'ux researcher', 'wireframes', 'figma', 'web designer', 'app design', 'interaction designer'],
      fr: ['design produit', 'ergonome', 'interface', 'figma', 'maquettes', 'webdesigner', 'experience utilisateur'],
    },
    decks: ['digital'],
    skills: ['h.figma', 'h.prototyping', 'h.user-research', 'h.graphic-design', 'h.research', 's.creativity', 's.empathy', 's.problem-solving'],
    kindHint: 'paid',
  },
  {
    id: 'software-dev',
    en: 'Software developer',
    fr: { f: 'Développeuse logiciel', m: 'Développeur logiciel' },
    gloss: { en: 'Write, test and maintain code for apps or systems', fr: 'Écrire, tester et maintenir du code informatique' },
    aliases: {
      en: ['programmer', 'software engineer', 'coder', 'python', 'javascript', 'full stack', 'backend', 'mobile dev', 'app developer', 'machine learning', 'ai', 'devops', 'embedded'],
      fr: ['programmeuse', 'programmeur', 'developpement', 'code', 'logiciel', 'ingenieur logiciel', 'python', 'fullstack', 'apprentissage automatique', 'ingenieur ia', 'ingenieure ia'],
    },
    decks: ['digital'],
    skills: ['h.software-dev', 'h.javascript', 'h.python', 'h.html-css', 'h.version-control', 'h.software-testing', 's.problem-solving'],
    kindHint: 'paid',
  },
  {
    id: 'qa-tester',
    en: 'Software tester',
    fr: {
      f: { CA: 'Testeuse logiciel', FR: 'Testeuse QA' },
      m: { CA: 'Testeur logiciel', FR: 'Testeur QA' },
    },
    gloss: { en: 'Test apps, spot bugs and report clear steps', fr: 'Tester des logiciels ou jeux et signaler les bogues' },
    aliases: {
      en: ['qa', 'quality assurance', 'game tester', 'bug tester', 'video game testing', 'tester'],
      fr: ['assurance qualite', 'testeur jeux video', 'bogues', 'bugs', 'qa', 'test logiciel'],
    },
    decks: ['digital'],
    skills: ['h.software-testing', 'h.bug-tracking', 'h.test-planning', 's.attention-to-detail', 's.problem-solving', 's.communication'],
    kindHint: 'paid',
  },
  {
    id: 'data-analyst',
    en: 'Data analyst',
    fr: { f: 'Analyste de données', m: 'Analyste de données' },
    gloss: { en: 'Clean data, build charts and spot trends', fr: 'Analyser des chiffres et préparer des tableaux de bord' },
    aliases: {
      en: ['analytics', 'excel', 'sql', 'power bi', 'reporting', 'statistics', 'business analyst'],
      fr: ['donnees', 'statistiques', 'excel', 'rapports', 'bi', 'analyse'],
    },
    decks: ['digital', 'office'],
    skills: ['h.data-analysis', 'h.data-viz', 'h.data-entry', 'h.ms-excel', 'h.python', 'h.research', 's.attention-to-detail', 's.problem-solving'],
    kindHint: 'paid',
  },
  {
    id: 'marketing-assistant',
    en: 'Marketing assistant',
    fr: {
      f: { CA: 'Adjointe marketing', FR: 'Assistante marketing' },
      m: { CA: 'Adjoint marketing', FR: 'Assistant marketing' },
    },
    gloss: { en: 'Help run campaigns, newsletters and promos', fr: 'Appuyer les campagnes, infolettres et promotions' },
    aliases: {
      en: ['marketing', 'digital marketing', 'newsletter', 'mailchimp', 'ads', 'promotions', 'communications'],
      fr: ['communications', 'infolettre', 'publicite', 'campagnes', 'marketing numerique'],
    },
    decks: ['digital', 'office'],
    skills: ['h.email-marketing', 'h.social-media', 'h.copywriting', 'h.canva', 's.creativity'],
    kindHint: 'paid',
  },
  {
    id: 'copywriter',
    en: 'Writer and editor',
    fr: { f: 'Rédactrice', m: 'Rédacteur' },
    gloss: { en: 'Write and proofread clear web or print text', fr: 'Rédiger et réviser des textes clairs' },
    aliases: {
      en: ['copywriter', 'content writer', 'proofreader', 'journalist', 'articles', 'writing', 'blogging'],
      fr: ['redaction', 'revision', 'articles', 'journaliste', 'textes', 'correction'],
    },
    decks: ['digital'],
    skills: ['h.copywriting', 'h.content-creation', 'h.research', 's.attention-to-detail', 's.communication'],
    kindHint: 'paid',
  },
  {
    id: 'translator',
    en: 'Translator',
    fr: { f: 'Traductrice', m: 'Traducteur' },
    gloss: { en: 'Translate documents or interpret between languages', fr: 'Traduire des textes ou interpréter entre deux langues' },
    aliases: {
      en: ['translation', 'interpreter', 'bilingual', 'localization', 'subtitling'],
      fr: ['traduction', 'interprete', 'bilingue', 'sous-titrage', 'adaptation'],
    },
    decks: ['digital', 'office'],
    skills: ['h.translation', 'h.copywriting', 's.intercultural', 's.attention-to-detail'],
    kindHint: 'paid',
  },
  {
    id: 'photographer',
    en: 'Photographer',
    fr: { f: 'Photographe', m: 'Photographe' },
    gloss: { en: 'Shoot and edit photos for events or products', fr: 'Prendre et retoucher des photos' },
    aliases: {
      en: ['photos', 'camera', 'portraits', 'lightroom', 'photo editing', 'event photography'],
      fr: ['photo', 'appareil photo', 'portraits', 'retouche photo', 'evenements'],
    },
    decks: ['digital'],
    skills: ['h.photography', 'h.photo-editing', 'h.photoshop', 's.creativity', 's.attention-to-detail'],
    kindHint: 'paid',
  },
  {
    id: 'ecommerce',
    en: 'E-commerce assistant',
    fr: {
      f: { CA: 'Adjointe en commerce électronique', FR: 'Assistante e-commerce' },
      m: { CA: 'Adjoint en commerce électronique', FR: 'Assistant e-commerce' },
    },
    gloss: { en: 'List products online and follow up on web orders', fr: 'Mettre les produits en ligne et suivre les commandes Web' },
    aliases: {
      en: ['online store', 'shopify', 'etsy', 'amazon seller', 'web store', 'online orders'],
      fr: ['boutique en ligne', 'shopify', 'etsy', 'fiches produits', 'commandes web'],
    },
    decks: ['digital', 'shops'],
    skills: ['h.website-cms', 'h.inventory', 's.customer-service', 's.organization'],
    kindHint: 'paid',
  },

  // --- Health, personal support & social care ---
  {
    id: 'psw',
    en: 'Personal support worker',
    fr: {
      f: { CA: 'Préposée aux bénéficiaires', FR: 'Aide-soignante' },
      m: { CA: 'Préposé aux bénéficiaires', FR: 'Aide-soignant' },
    },
    gloss: { en: 'Help seniors or patients with daily care and comfort', fr: 'Aider les aînés ou patients dans les soins quotidiens' },
    aliases: {
      en: ['pab', 'orderly', 'care aide', 'nursing home', 'senior care', 'chsld', 'patient care', 'health care aide'],
      fr: ['pab', 'beneficiaires', 'chsld', 'residence aines', 'soins', 'aide soignante', 'aide soignant', 'hopital'],
    },
    decks: ['caring'],
    skills: ['h.elder-support', 'h.first-aid', 's.empathy', 's.patience', 's.reliability'],
    kindHint: 'paid',
  },
  {
    id: 'home-aide',
    en: 'Home support worker',
    fr: {
      f: { CA: 'Auxiliaire aux services de santé et sociaux', FR: 'Auxiliaire de vie' },
      m: { CA: 'Auxiliaire aux services de santé et sociaux', FR: 'Auxiliaire de vie' },
    },
    gloss: { en: 'Assist people at home with meals, errands and care', fr: 'Accompagner des personnes à domicile au quotidien' },
    aliases: {
      en: ['home care', 'companion', 'senior helper', 'in-home care', 'domestic helper'],
      fr: ['aide a domicile', 'maintien a domicile', 'accompagnement', 'personnes agees', 'repas'],
    },
    decks: ['caring'],
    skills: ['h.elder-support', 'h.meal-planning', 'h.cleaning-standards', 's.empathy', 's.patience'],
    kindHint: 'paid',
  },
  {
    id: 'pharmacy-tech',
    en: 'Pharmacy assistant',
    fr: {
      f: { CA: 'Assistante technique en pharmacie', FR: 'Préparatrice en pharmacie' },
      m: { CA: 'Assistant technique en pharmacie', FR: 'Préparateur en pharmacie' },
    },
    gloss: { en: 'Prepare prescriptions and help pharmacy patients', fr: 'Préparer les ordonnances et accueillir au laboratoire' },
    aliases: {
      en: ['pharmacy', 'atp', 'drugstore', 'prescriptions', 'jean coutu', 'pharmaprix'],
      fr: ['pharmacie', 'atp', 'ordonnances', 'medicaments', 'jean coutu', 'laboratoire'],
    },
    decks: ['caring', 'office'],
    skills: ['s.attention-to-detail', 's.discretion', 's.customer-service', 'h.inventory', 'h.data-entry'],
    kindHint: 'paid',
  },
  {
    id: 'dental-assistant',
    en: 'Dental assistant',
    fr: { f: 'Assistante dentaire', m: 'Assistant dentaire' },
    gloss: { en: 'Prepare rooms, sterilize tools and assist dentists', fr: 'Préparer les salles et assister lors des soins dentaires' },
    aliases: {
      en: ['dentist', 'dental clinic', 'orthodontist', 'sterilization'],
      fr: ['dentiste', 'clinique dentaire', 'sterilisation', 'soins dentaires'],
    },
    decks: ['caring', 'office'],
    skills: ['h.cleaning-standards', 'h.scheduling', 's.attention-to-detail', 's.empathy'],
    kindHint: 'paid',
  },
  {
    id: 'nurse',
    en: 'Nurse',
    fr: { f: 'Infirmière', m: 'Infirmier' },
    gloss: { en: 'Provide clinical care and monitor patients', fr: 'Prodiguer des soins infirmiers et suivre les patients' },
    aliases: {
      en: ['rn', 'lpn', 'nursing', 'hospital', 'clinic nurse', 'practical nurse', 'healthcare'],
      fr: ['soins infirmiers', 'infirmiere auxiliaire', 'hopital', 'clinique', 'sante'],
    },
    decks: ['caring'],
    skills: ['h.first-aid', 'h.elder-support', 's.calm-under-pressure', 's.empathy', 's.responsibility'],
    kindHint: 'paid',
  },
  {
    id: 'daycare-educator',
    en: 'Early childhood educator',
    fr: {
      f: { CA: 'Éducatrice à l’enfance', FR: 'Éducatrice de jeunes enfants' },
      m: { CA: 'Éducateur à l’enfance', FR: 'Éducateur de jeunes enfants' },
    },
    gloss: { en: 'Plan activities and care for young children in daycare', fr: 'Accompagner et animer des tout-petits en garderie' },
    aliases: {
      en: ['daycare', 'cpe', 'preschool', 'early childcare', 'kindergarten', 'nursery', 'ece'],
      fr: ['garderie', 'cpe', 'creche', 'petite enfance', 'enfants'],
    },
    decks: ['caring', 'school'],
    skills: ['h.childcare', 'h.youth-activities', 'h.first-aid', 's.patience', 's.creativity'],
    kindHint: 'paid',
  },
  {
    id: 'youth-worker',
    en: 'Youth worker',
    fr: {
      f: { CA: 'Intervenante jeunesse', FR: 'Animatrice jeunesse' },
      m: { CA: 'Intervenant jeunesse', FR: 'Animateur jeunesse' },
    },
    gloss: { en: 'Support teens and run safe youth activities', fr: 'Accompagner les jeunes et animer des activités' },
    aliases: {
      en: ['after school', 'youth center', 'maison des jeunes', 'recreation', 'teen mentor'],
      fr: ['maison des jeunes', 'service de garde', 'parascolaire', 'intervention', 'ados'],
    },
    decks: ['caring', 'school'],
    skills: ['h.youth-activities', 's.active-listening', 's.empathy', 's.conflict-resolution', 's.leadership'],
    kindHint: 'paid',
  },
  {
    id: 'community-worker',
    en: 'Community support worker',
    fr: {
      f: { CA: 'Intervenante communautaire', FR: 'Intervenante sociale' },
      m: { CA: 'Intervenant communautaire', FR: 'Intervenant social' },
    },
    gloss: { en: 'Help people access services and local support', fr: 'Soutenir les personnes et orienter vers les ressources' },
    aliases: {
      en: ['social services', 'shelter', 'outreach', 'nonprofit', 'caseworker', 'settlement worker', 'newcomers'],
      fr: ['communautaire', 'accueil immigrants', 'refuge', 'organisme', 'soutien', 'relation aide'],
    },
    decks: ['caring', 'office'],
    skills: ['s.empathy', 's.active-listening', 's.intercultural', 's.problem-solving', 's.discretion'],
    kindHint: 'paid',
  },
  {
    id: 'vet-assistant',
    en: 'Veterinary assistant',
    fr: {
      f: { CA: 'Aide-vétérinaire', FR: 'Auxiliaire vétérinaire' },
      m: { CA: 'Aide-vétérinaire', FR: 'Auxiliaire vétérinaire' },
    },
    gloss: { en: 'Care for animals and help at a vet clinic', fr: 'Prendre soin des animaux et aider en clinique vétérinaire' },
    aliases: {
      en: ['vet', 'animal clinic', 'groomer', 'kennel attendant', 'animals', 'spca'],
      fr: ['veterinaire', 'animaux', 'toilettage', 'spca', 'clinique animaux'],
    },
    decks: ['caring'],
    skills: ['h.animal-care', 'h.cleaning-standards', 's.empathy', 's.patience', 's.attention-to-detail'],
    kindHint: 'paid',
  },

  // --- Cleaning, maintenance, trades, manufacturing & security ---
  {
    id: 'cleaner',
    en: 'Cleaner',
    fr: {
      f: { CA: 'Préposée à l’entretien ménager', FR: 'Agente d’entretien' },
      m: { CA: 'Préposé à l’entretien ménager', FR: 'Agent d’entretien' },
    },
    gloss: { en: 'Clean offices, homes or public spaces', fr: 'Nettoyer des bureaux, commerces ou logements' },
    aliases: {
      en: ['cleaning', 'custodian', 'house cleaning', 'office cleaner', 'sanitation', 'mopping'],
      fr: ['menage', 'nettoyage', 'entretien', 'femme de menage', 'salubrite'],
    },
    decks: ['shops', 'caring'],
    skills: ['h.cleaning-standards', 's.reliability', 's.attention-to-detail', 's.time-management'],
    kindHint: 'paid',
  },
  {
    id: 'janitor',
    en: 'Janitor',
    fr: { f: 'Concierge', m: 'Concierge' },
    gloss: { en: 'Keep a building clean, safe and in working order', fr: 'Assurer la propreté et le petit entretien d’un immeuble' },
    aliases: {
      en: ['caretaker', 'custodian', 'building maintenance', 'superintendent', 'school janitor'],
      fr: ['conciergerie', 'immeuble', 'entretien batiment', 'gardien immeuble'],
    },
    decks: ['shops'],
    skills: ['h.cleaning-standards', 'h.opening-closing', 's.reliability', 's.problem-solving'],
    kindHint: 'paid',
  },
  {
    id: 'maintenance',
    en: 'Maintenance worker',
    fr: {
      f: { CA: 'Ouvrière d’entretien', FR: 'Agente de maintenance' },
      m: { CA: 'Ouvrier d’entretien', FR: 'Agent de maintenance' },
    },
    gloss: { en: 'Handle repairs, painting and building upkeep', fr: 'Effectuer des réparations et l’entretien général' },
    aliases: {
      en: ['handyman', 'handyperson', 'repairs', 'fix things', 'facilities', 'technician'],
      fr: ['reparations', 'bricolage', 'entretien general', 'maintenance', 'batiment'],
    },
    decks: ['shops'],
    skills: ['h.hand-tools', 's.problem-solving', 's.reliability', 's.attention-to-detail', 's.initiative'],
    kindHint: 'paid',
  },
  {
    id: 'labourer',
    en: 'General labourer',
    fr: {
      f: { CA: 'Manœuvre', FR: 'Manutentionnaire' },
      m: { CA: 'Manœuvre', FR: 'Manutentionnaire' },
    },
    gloss: { en: 'Support crews with physical tasks, tools and materials', fr: 'Appuyer les équipes pour les tâches manuelles et matériaux' },
    aliases: {
      en: ['laborer', 'manual work', 'helper', 'site helper', 'yard worker', 'general helper'],
      fr: ['journalier', 'journaliere', 'travail manuel', 'chantier', 'aide general'],
    },
    decks: ['shops'],
    skills: ['s.reliability', 's.teamwork', 's.adaptability', 'h.receiving'],
    kindHint: 'paid',
  },
  {
    id: 'construction',
    en: 'Construction worker',
    fr: {
      f: { CA: 'Travailleuse de la construction', FR: 'Ouvrière du bâtiment' },
      m: { CA: 'Travailleur de la construction', FR: 'Ouvrier du bâtiment' },
    },
    gloss: { en: 'Build, renovate or prep job sites safely', fr: 'Travailler sur des chantiers de construction ou rénovation' },
    aliases: {
      en: ['renovation', 'carpenter', 'roofer', 'drywall', 'framer', 'builder', 'job site', 'contractor'],
      fr: ['chantier', 'renovation', 'charpentier', 'menuisier', 'batiment', 'couvreur', 'macon'],
    },
    decks: ['shops'],
    skills: ['h.hand-tools', 's.teamwork', 's.reliability', 's.attention-to-detail', 's.problem-solving'],
    kindHint: 'paid',
  },
  {
    id: 'painter',
    en: 'Painter',
    fr: { f: 'Peintre en bâtiment', m: 'Peintre en bâtiment' },
    gloss: { en: 'Prep walls and paint indoor or outdoor spaces', fr: 'Préparer les surfaces et peindre murs ou boiseries' },
    aliases: {
      en: ['house painter', 'painting', 'interior painting', 'plastering'],
      fr: ['peinture', 'peintre', 'murs', 'platre', 'renovation'],
    },
    decks: ['shops'],
    skills: ['h.hand-tools', 's.attention-to-detail', 's.time-management', 's.reliability'],
    kindHint: 'paid',
  },
  {
    id: 'electrician-apprentice',
    en: 'Electrician apprentice',
    fr: { f: 'Apprentie électricienne', m: 'Apprenti électricien' },
    gloss: { en: 'Assist with wiring, panels and electrical installs', fr: 'Assister pour l’installation et le câblage électrique' },
    aliases: {
      en: ['electrician', 'wiring', 'electrical', 'trades'],
      fr: ['electricite', 'electricien', 'electricienne', 'cablage', 'dep'],
    },
    decks: ['shops'],
    skills: ['h.hand-tools', 's.attention-to-detail', 's.problem-solving', 's.learning-agility', 's.responsibility'],
    kindHint: 'paid',
  },
  {
    id: 'plumber-apprentice',
    en: 'Plumber apprentice',
    fr: { f: 'Apprentie plombière', m: 'Apprenti plombier' },
    gloss: { en: 'Assist with pipes, fixtures and plumbing repairs', fr: 'Assister pour la pose et la réparation de plomberie' },
    aliases: {
      en: ['plumber', 'plumbing', 'pipes', 'heating', 'hvac'],
      fr: ['plomberie', 'plombier', 'tuyauterie', 'chauffage'],
    },
    decks: ['shops'],
    skills: ['h.hand-tools', 's.problem-solving', 's.learning-agility', 's.reliability'],
    kindHint: 'paid',
  },
  {
    id: 'mechanic-helper',
    en: 'Mechanic helper',
    fr: { f: 'Aide-mécanicienne', m: 'Aide-mécanicien' },
    gloss: { en: 'Change tires, oil and help with vehicle repairs', fr: 'Changer pneus, huiles et aider aux réparations auto' },
    aliases: {
      en: ['mechanic', 'auto', 'garage', 'tire changer', 'oil change', 'car repair', 'bike mechanic'],
      fr: ['mecanique', 'garage', 'pneus', 'auto', 'voiture', 'velo', 'mecanicien'],
    },
    decks: ['shops'],
    skills: ['h.hand-tools', 's.problem-solving', 's.attention-to-detail', 's.reliability'],
    kindHint: 'paid',
  },
  {
    id: 'production-worker',
    en: 'Production worker',
    fr: {
      f: { CA: 'Journalière de production', FR: 'Opératrice de production' },
      m: { CA: 'Journalier de production', FR: 'Opérateur de production' },
    },
    gloss: { en: 'Assemble, inspect or pack items on a factory line', fr: 'Assembler, vérifier ou emballer sur une ligne de production' },
    aliases: {
      en: ['factory', 'assembly', 'manufacturing', 'machine operator', 'plant', 'packaging', 'line worker'],
      fr: ['usine', 'assemblage', 'fabrication', 'operateur', 'operatrice', 'machine', 'emballage'],
    },
    decks: ['shops'],
    skills: ['s.attention-to-detail', 's.reliability', 's.time-management', 's.teamwork'],
    kindHint: 'paid',
  },
  {
    id: 'landscaper',
    en: 'Landscaper',
    fr: { f: 'Paysagiste', m: 'Paysagiste' },
    gloss: { en: 'Care for lawns, gardens, trees and outdoor grounds', fr: 'Entretenir les pelouses, jardins et espaces verts' },
    aliases: {
      en: ['gardener', 'lawn care', 'mowing', 'groundskeeping', 'snow shoveling', 'horticulture', 'nursery', 'lawn mowing', 'mowed lawns', 'cut grass'],
      fr: ['jardinier', 'jardiniere', 'pelouse', 'espaces verts', 'horticulture', 'deneigement', 'gazon', 'tonte de pelouse', 'gazon'],
    },
    decks: ['shops'],
    skills: ['h.gardening', 's.reliability', 's.teamwork', 's.time-management', 's.attention-to-detail'],
    kindHint: 'paid',
  },
  {
    id: 'farm-worker',
    en: 'Farm worker',
    fr: {
      f: { CA: 'Travailleuse agricole', FR: 'Ouvrière agricole' },
      m: { CA: 'Travailleur agricole', FR: 'Ouvrier agricole' },
    },
    gloss: { en: 'Plant, harvest and care for crops or greenhouses', fr: 'Planter, récolter et entretenir les cultures ou serres' },
    aliases: {
      en: ['agriculture', 'harvest', 'greenhouse', 'picking fruit', 'orchard', 'farm'],
      fr: ['ferme', 'recolte', 'serre', 'agriculture', 'cueillette', 'maraicher'],
    },
    decks: ['shops'],
    skills: ['h.gardening', 's.reliability', 's.teamwork', 's.adaptability'],
    kindHint: 'paid',
  },
  {
    id: 'security-guard',
    en: 'Security guard',
    fr: { f: 'Agente de sécurité', m: 'Agent de sécurité' },
    gloss: { en: 'Watch over people, doors and buildings calmly', fr: 'Veiller à la sécurité des lieux, entrées et personnes' },
    aliases: {
      en: ['security', 'guard', 'bouncer', 'patrol', 'night watch', 'bsp', 'loss prevention'],
      fr: ['securite', 'gardien', 'gardienne', 'surveillance', 'patrouille', 'bsp', 'portier'],
    },
    decks: ['shops', 'office'],
    skills: ['h.security-monitoring', 's.calm-under-pressure', 's.conflict-resolution', 's.reliability', 's.responsibility'],
    kindHint: 'paid',
  },
  {
    id: 'salon-assistant',
    en: 'Salon assistant',
    fr: { f: 'Assistante en coiffure', m: 'Assistant en coiffure' },
    gloss: { en: 'Greet clients, wash hair and keep stations ready', fr: 'Accueillir les clients, faire les shampoings et préparer les postes' },
    aliases: {
      en: ['hairdresser', 'barber', 'hair salon', 'esthetician', 'beauty', 'spa', 'nail tech'],
      fr: ['coiffure', 'coiffeuse', 'coiffeur', 'barbier', 'esthetique', 'salon', 'spa'],
    },
    decks: ['shops'],
    skills: ['h.beauty-care', 's.customer-service', 'h.cleaning-standards', 'h.scheduling', 's.communication'],
    kindHint: 'paid',
  },
  {
    id: 'seamstress',
    en: 'Seamstress / Tailor',
    fr: { f: 'Couturière', m: 'Couturier' },
    gloss: { en: 'Sew, mend or alter clothes and fabrics', fr: 'Coudre, réparer ou retoucher des vêtements' },
    aliases: {
      en: ['sewing', 'alterations', 'tailor', 'clothing repair', 'textiles'],
      fr: ['couture', 'retouches', 'vetements', 'machine a coudre', 'textile'],
    },
    decks: ['digital', 'shops'],
    skills: ['s.attention-to-detail', 's.creativity', 's.time-management'],
    kindHint: 'paid',
  },

  // --- Urban planning and environment (role kit "city") ---
  // "Urbaniste", "town planner" and "city planner" are reserved titles in Québec: people can search for them, never pick them.
  {
    id: 'urban-planning-assistant',
    en: 'Urban planning assistant',
    fr: {
      f: 'Assistante en urbanisme',
      m: 'Assistant en urbanisme',
    },
    gloss: { en: 'Help plan streets, parks and neighbourhoods', fr: 'Aider à planifier rues, parcs et quartiers' },
    aliases: {
      en: ['urban planner', 'city planner', 'town planner', 'urban planning', 'urban studies', 'human environment', 'urbanization', 'land use', 'zoning', 'municipality', 'city hall'],
      fr: ['urbaniste', 'urbanisme', 'etudes urbaines', 'urbanisation', 'amenagement', 'zonage', 'municipalite', 'ville', 'permis'],
    },
    decks: ['office'],
    skills: ['h.map-making', 'h.public-consultation', 'h.report-writing', 'h.field-work', 's.organization', 's.communication'],
    kindHint: 'paid',
  },
  {
    id: 'gis-technician',
    en: 'GIS technician',
    fr: {
      f: { CA: 'Technicienne en géomatique', FR: 'Technicienne SIG' },
      m: { CA: 'Technicien en géomatique', FR: 'Technicien SIG' },
    },
    gloss: { en: 'Make digital maps and manage location data', fr: 'Créer des cartes numériques et gérer des données de lieux' },
    aliases: {
      en: ['gis', 'mapping', 'maps', 'cartography', 'geomatics', 'geography', 'arcgis', 'qgis', 'spatial data', 'urban studies', 'human environment'],
      fr: ['sig', 'cartographie', 'cartes', 'cartographe', 'geomatique', 'geomaticien', 'geomaticienne', 'geographie'],
    },
    decks: ['office'],
    skills: ['h.map-making', 'h.arcgis', 'h.qgis', 's.attention-to-detail', 's.problem-solving'],
    kindHint: 'paid',
  },
  {
    id: 'environmental-assistant',
    en: 'Environmental project assistant',
    fr: {
      f: 'Assistante de projet en environnement',
      m: 'Assistant de projet en environnement',
    },
    gloss: { en: 'Help with field visits, data and green projects', fr: 'Aider aux visites de terrain, aux données et aux projets verts' },
    aliases: {
      en: ['environment', 'environmental technician', 'environmental consultant', 'human environment', 'ecology', 'conservation', 'field work', 'nature', 'impact assessment'],
      fr: ['environnement', 'ecologie', 'conservation', 'terrain', 'nature', 'milieux naturels', 'biodiversite'],
    },
    decks: ['office'],
    skills: ['h.field-work', 'h.report-writing', 'h.environmental-outreach', 's.attention-to-detail', 's.organization'],
    kindHint: 'paid',
  },
  {
    id: 'sustainability-assistant',
    en: 'Sustainability assistant',
    fr: {
      f: 'Assistante en développement durable',
      m: 'Assistant en développement durable',
    },
    gloss: { en: 'Help an organization become greener', fr: 'Aider une organisation à devenir plus verte' },
    aliases: {
      en: ['sustainability', 'sustainable development', 'climate', 'green office', 'zero waste', 'human environment', 'esg', 'carbon'],
      fr: ['developpement durable', 'climat', 'zero dechet', 'carbone', 'ecoresponsable', 'transition ecologique', 'rse'],
    },
    decks: ['office'],
    skills: ['h.environmental-outreach', 'h.report-writing', 's.initiative', 's.communication', 's.organization'],
    kindHint: 'paid',
  },
  {
    id: 'environmental-research',
    en: 'Environmental research assistant',
    fr: {
      f: { CA: 'Auxiliaire de recherche en environnement', FR: 'Assistante de recherche en environnement' },
      m: { CA: 'Auxiliaire de recherche en environnement', FR: 'Assistant de recherche en environnement' },
    },
    gloss: { en: 'Read, collect data and write for a study', fr: 'Lire, collecter des données et rédiger pour une étude' },
    aliases: {
      en: ['research assistant', 'urban research', 'university research', 'lab assistant', 'human environment', 'urban studies', 'interviews', 'field research'],
      fr: ['assistante de recherche', 'assistant de recherche', 'recherche universitaire', 'etude', 'entrevues', 'laboratoire'],
    },
    decks: ['office'],
    skills: ['h.field-work', 'h.report-writing', 'h.map-making', 's.attention-to-detail', 's.organization'],
    kindHint: 'paid',
  },
  {
    id: 'community-engagement',
    en: 'Community engagement assistant',
    fr: {
      f: { CA: 'Assistante en participation publique', FR: 'Assistante de concertation' },
      m: { CA: 'Assistant en participation publique', FR: 'Assistant de concertation' },
    },
    gloss: { en: 'Help residents have a say in local projects', fr: 'Aider les gens à donner leur avis sur des projets locaux' },
    aliases: {
      en: ['public consultation', 'engagement', 'community outreach', 'community planning', 'resident', 'town hall', 'urban studies'],
      fr: ['consultation publique', 'participation citoyenne', 'mobilisation', 'concertation', 'citoyens', 'table de quartier'],
    },
    decks: ['office', 'caring'],
    skills: ['h.public-consultation', 'h.environmental-outreach', 's.active-listening', 's.communication', 's.empathy'],
    kindHint: 'paid',
  },
  {
    id: 'environmental-educator',
    en: 'Environmental educator',
    fr: {
      f: { CA: 'Agente de sensibilisation environnementale', FR: 'Animatrice nature et environnement' },
      m: { CA: 'Agent de sensibilisation environnementale', FR: 'Animateur nature et environnement' },
    },
    gloss: { en: 'Teach people about nature, recycling and the city', fr: 'Parler de nature, de recyclage et de la ville' },
    aliases: {
      en: ['environment', 'green patrol', 'eco-quartier', 'recycling', 'compost', 'nature guide', 'community garden', 'urban agriculture', 'outreach'],
      fr: ['environnement', 'patrouille verte', 'eco-quartier', 'recyclage', 'compostage', 'jardin communautaire', 'agriculture urbaine', 'animation nature'],
    },
    decks: ['school', 'office'],
    skills: ['h.environmental-outreach', 'h.public-consultation', 's.communication', 's.initiative', 's.patience'],
    kindHint: 'paid',
  },
  {
    id: 'transportation-assistant',
    en: 'Transportation planning assistant',
    fr: {
      f: 'Assistante en planification des transports',
      m: 'Assistant en planification des transports',
    },
    gloss: { en: 'Help people walk, bike and take transit', fr: 'Faciliter la marche, le vélo et le transport collectif' },
    aliases: {
      en: ['transportation planner', 'transit', 'mobility', 'cycling', 'bike lanes', 'traffic count', 'traffic', 'urban studies', 'sustainable transportation'],
      fr: ['transport', 'mobilite', 'mobilite durable', 'velo', 'piste cyclable', 'comptage', 'circulation', 'transport collectif'],
    },
    decks: ['office'],
    skills: ['h.field-work', 'h.map-making', 'h.report-writing', 's.attention-to-detail', 's.problem-solving'],
    kindHint: 'paid',
  },

  // --- Education, sports, events & community ---
  {
    id: 'teachers-aide',
    en: 'Teacher’s aide',
    fr: {
      f: { CA: 'Aide-enseignante', FR: 'Assistante pédagogique' },
      m: { CA: 'Aide-enseignant', FR: 'Assistant pédagogique' },
    },
    gloss: { en: 'Help students in class and support the teacher', fr: 'Aider les élèves en classe et appuyer l’enseignant' },
    aliases: {
      en: ['teaching assistant', 'classroom aide', 'school aide', 'special education', 'homework club', 'ta'],
      fr: ['aide classe', 'ecole', 'aesh', 'avs', 'service de garde scolaire', 'surveillante', 'surveillant'],
    },
    decks: ['school', 'caring'],
    skills: ['h.homework-help', 'h.childcare', 's.patience', 's.communication', 's.empathy'],
    kindHint: 'paid',
  },
  {
    id: 'coach',
    en: 'Sports coach',
    fr: { f: 'Entraîneuse sportive', m: 'Entraîneur sportif' },
    gloss: { en: 'Lead practices, teach skills and encourage players', fr: 'Diriger les entraînements et encourager les joueurs' },
    aliases: {
      en: ['coach', 'soccer coach', 'basketball coach', 'fitness', 'gym trainer', 'dance teacher', 'ski instructor', 'skating instructor'],
      fr: ['coach', 'entraineur', 'entraineuse', 'sport', 'prof de danse', 'mise en forme', 'monitrice de ski', 'moniteur de ski', 'patinage'],
    },
    decks: ['school'],
    skills: ['s.leadership', 's.mentoring', 's.communication', 'h.youth-activities', 's.planning'],
    kindHint: 'paid',
  },
  {
    id: 'lifeguard',
    en: 'Lifeguard',
    fr: {
      f: { CA: 'Sauveteuse', FR: 'Maître-nageuse' },
      m: { CA: 'Sauveteur', FR: 'Maître-nageur' },
    },
    gloss: { en: 'Watch swimmers, enforce safety and give first aid', fr: 'Surveiller la piscine et assurer la sécurité des baigneurs' },
    aliases: {
      en: ['pool', 'swimming', 'beach', 'aquatics', 'first aid'],
      fr: ['piscine', 'natation', 'plage', 'surveillance baignade', 'premiers soins'],
    },
    decks: ['school', 'caring'],
    skills: ['h.first-aid', 's.responsibility', 's.calm-under-pressure', 's.attention-to-detail'],
    kindHint: 'paid',
  },
  {
    id: 'referee',
    en: 'Referee',
    fr: { f: 'Arbitre', m: 'Arbitre' },
    gloss: { en: 'Keep games fair and make quick calls calmly', fr: 'Faire respecter les règles du jeu avec calme' },
    aliases: {
      en: ['umpire', 'official', 'sports ref', 'scorekeeper', 'timekeeper'],
      fr: ['arbitrage', 'marqueur', 'marqueuse', 'officiel', 'sport'],
    },
    decks: ['school'],
    skills: ['s.calm-under-pressure', 's.conflict-resolution', 's.communication', 's.responsibility'],
    kindHint: 'paid',
  },
  // Asked for on 2 Jan 2027 (R-131).
  {
    id: 'social-worker',
    en: 'Social worker',
    fr: { f: 'Travailleuse sociale', m: 'Travailleur social' },
    gloss: { en: 'Assess needs and help people through hard times', fr: 'Évaluer les besoins et accompagner les personnes en difficulté' },
    aliases: {
      en: ['social work', 'case management', 'case manager', 'child protection', 'family services', 'clsc'],
      fr: ['travail social', 'service social', 'assistante sociale', 'assistant social', 'protection de la jeunesse', 'dpj', 'clsc'],
    },
    decks: ['caring', 'office'],
    skills: ['s.empathy', 's.active-listening', 's.discretion', 's.conflict-resolution', 'h.report-writing'],
    kindHint: 'paid',
  },
  {
    id: 'childcare-worker',
    en: 'Childcare worker',
    fr: {
      f: { CA: 'Aide-éducatrice', FR: 'Auxiliaire petite enfance' },
      m: { CA: 'Aide-éducateur', FR: 'Auxiliaire petite enfance' },
    },
    gloss: { en: 'Care for young children: play, meals and naps', fr: 'S’occuper de tout-petits : jeux, repas et siestes' },
    aliases: {
      en: ['daycare', 'daycare worker', 'daycare assistant', 'early child care', 'early childcare', 'child care', 'childcare assistant', 'nursery assistant', 'ece assistant'],
      fr: ['garderie', 'aide en garderie', 'aide educatrice', 'aide educateur', 'creche', 'petite enfance', 'cpe', 'service de garde'],
    },
    decks: ['caring', 'school'],
    skills: ['h.childcare', 'h.first-aid', 's.patience', 's.responsibility', 's.attention-to-detail'],
    kindHint: 'paid',
  },
  {
    id: 'store-clerk',
    en: 'Store clerk',
    fr: {
      f: { CA: 'Commis de magasin', FR: 'Employée polyvalente de magasin' },
      m: { CA: 'Commis de magasin', FR: 'Employé polyvalent de magasin' },
    },
    gloss: { en: 'A bit of everything: cash, shelves and customers', fr: { CA: 'Un peu de tout : caisse, tablettes et clientèle', FR: 'Un peu de tout : caisse, rayons et clientèle' } },
    aliases: {
      en: ['store associate', 'store worker', 'store employee', 'dollarama', 'dollar store', 'dollar tree', 'walmart', 'costco', 'canadian tire', 'giant tiger', 'winners', 'convenience store', 'corner store'],
      fr: ['employe de magasin', 'employee de magasin', 'associe de magasin', 'dollarama', 'magasin a un dollar', 'walmart', 'costco', 'canadian tire', 'tigre geant', 'winners', 'depanneur'],
    },
    decks: ['shops'],
    skills: ['h.cash-handling', 'h.pos', 'h.stocking', 's.customer-service', 's.reliability'],
    kindHint: 'paid',
  },
  // Common student jobs (R-130).
  {
    id: 'cinema-attendant',
    en: 'Movie theatre attendant',
    fr: { f: { CA: 'Préposée de cinéma', FR: 'Agente d’accueil de cinéma' }, m: { CA: 'Préposé de cinéma', FR: 'Agent d’accueil de cinéma' } },
    gloss: { en: 'Check tickets, sell snacks and clean theatres', fr: 'Vérifier les billets, vendre des collations et nettoyer les salles' },
    aliases: {
      en: ['cinema', 'movies', 'movie theater', 'movie theatre', 'cineplex', 'popcorn', 'concession stand', 'ticket seller', 'ticket checker', 'usher'],
      fr: ['cinema', 'cineplex', 'guzzo', 'pathe', 'ugc', 'mais souffle', 'pop corn', 'billets', 'ouvreuse', 'ouvreur'],
    },
    decks: ['school', 'shops'],
    skills: ['s.customer-service', 'h.cash-handling', 'h.cleaning-standards', 's.attention-to-detail', 's.teamwork'],
    kindHint: 'paid',
  },
  {
    id: 'park-attendant',
    en: 'Amusement park attendant',
    fr: { f: { CA: 'Préposée aux manèges', FR: 'Opératrice de manèges' }, m: { CA: 'Préposé aux manèges', FR: 'Opérateur de manèges' } },
    gloss: { en: 'Run rides and games, and keep visitors safe', fr: 'Faire fonctionner les manèges et veiller à la sécurité' },
    aliases: {
      en: ['amusement park', 'theme park', 'rides', 'ride operator', 'la ronde', 'canada s wonderland', 'water park', 'arcade', 'fair'],
      fr: ['parc d attractions', 'parc d amusement', 'manege', 'maneges', 'la ronde', 'glissades d eau', 'parc aquatique', 'arcade', 'fete foraine'],
    },
    decks: ['school', 'shops'],
    skills: ['s.customer-service', 's.responsibility', 's.attention-to-detail', 's.calm-under-pressure', 's.teamwork'],
    kindHint: 'paid',
  },
  {
    id: 'gas-attendant',
    en: 'Gas station attendant',
    fr: { f: 'Pompiste', m: 'Pompiste' },
    gloss: { en: 'Serve drivers, take payments and keep the station clean', fr: 'Servir les automobilistes, encaisser et garder les lieux propres' },
    aliases: {
      en: ['gas station', 'gas bar', 'petrol station', 'pumped gas', 'esso', 'shell', 'petro canada', 'ultramar'],
      fr: ['station service', 'station essence', 'essence', 'esso', 'shell', 'petro canada', 'ultramar', 'couche tard'],
    },
    decks: ['shops'],
    skills: ['h.cash-handling', 'h.payment-processing', 'h.cleaning-standards', 's.customer-service', 's.reliability'],
    kindHint: 'paid',
  },
  {
    id: 'car-washer',
    en: 'Car wash attendant',
    fr: { f: { CA: 'Préposée au lave-auto', FR: 'Laveuse de véhicules' }, m: { CA: 'Préposé au lave-auto', FR: 'Laveur de véhicules' } },
    gloss: { en: 'Wash and dry cars, inside and out', fr: 'Laver et sécher des véhicules, à l’intérieur et à l’extérieur' },
    aliases: {
      en: ['car wash', 'washed cars', 'car detailing', 'auto detailing'],
      fr: ['lave auto', 'lavage auto', 'lavage de voitures', 'esthetique automobile'],
    },
    decks: ['universal'],
    skills: ['h.cleaning-standards', 's.attention-to-detail', 's.customer-service', 's.reliability'],
    kindHint: 'paid',
  },
  {
    id: 'newspaper-carrier',
    en: 'Newspaper carrier',
    fr: { f: { CA: 'Camelot', FR: 'Porteuse de journaux' }, m: { CA: 'Camelot', FR: 'Porteur de journaux' } },
    gloss: { en: 'Deliver newspapers or flyers door to door', fr: 'Livrer des journaux ou des dépliants de porte en porte' },
    aliases: {
      en: ['paper route', 'paper boy', 'paper girl', 'newspaper', 'newspapers', 'newspaper delivery', 'delivered newspapers', 'flyers', 'flyer delivery', 'publisac'],
      fr: ['journaux', 'journal', 'livraison de journaux', 'circulaires', 'publisac', 'depliants', 'prospectus'],
    },
    decks: ['universal'],
    skills: ['h.deliveries', 's.reliability', 's.time-management', 's.organization'],
    kindHint: 'paid',
  },
  {
    id: 'telemarketer',
    en: 'Telemarketer',
    fr: { f: { CA: 'Agente de télémarketing', FR: 'Téléprospectrice' }, m: { CA: 'Agent de télémarketing', FR: 'Téléprospecteur' } },
    gloss: { en: 'Call people to offer a product or ask questions', fr: 'Appeler des gens pour offrir un produit ou poser des questions' },
    aliases: {
      en: ['telemarketing', 'phone sales', 'sold by phone', 'phone surveys', 'survey calls', 'cold calls'],
      fr: ['telemarketing', 'televente', 'vente par telephone', 'sondages telephoniques', 'sondage', 'teleprospection'],
    },
    decks: ['office'],
    skills: ['s.communication', 's.active-listening', 's.customer-service', 'h.data-entry', 's.calm-under-pressure'],
    kindHint: 'paid',
  },
  {
    id: 'brand-ambassador',
    en: 'Brand ambassador',
    fr: { f: 'Ambassadrice de marque', m: 'Ambassadeur de marque' },
    gloss: { en: 'Present a product and hand out samples', fr: 'Présenter un produit et offrir des échantillons' },
    aliases: {
      en: ['promoter', 'product demonstrator', 'food samples', 'handed out samples', 'street team', 'mascot'],
      fr: ['promotion', 'demonstratrice', 'demonstrateur', 'degustation', 'echantillons', 'mascotte'],
    },
    decks: ['shops', 'school'],
    skills: ['s.communication', 's.customer-service', 'h.public-speaking', 's.adaptability'],
    kindHint: 'paid',
  },
  {
    id: 'swim-instructor',
    en: 'Swimming instructor',
    fr: { f: 'Monitrice de natation', m: 'Moniteur de natation' },
    gloss: { en: 'Teach swimming and keep swimmers safe', fr: 'Enseigner la natation et veiller à la sécurité' },
    aliases: {
      en: ['swim instructor', 'swim teacher', 'swimming lessons', 'swimming teacher', 'taught swimming'],
      fr: ['cours de natation', 'prof de natation', 'professeure de natation', 'moniteur natation'],
    },
    decks: ['school', 'caring'],
    skills: ['s.communication', 's.patience', 's.responsibility', 'h.youth-activities', 'h.first-aid'],
    kindHint: 'paid',
  },
  {
    id: 'event-staff',
    en: 'Event staff',
    fr: {
      f: { CA: 'Préposée aux événements', FR: 'Hôtesse événementielle' },
      m: { CA: 'Préposé aux événements', FR: 'Hôte événementiel' },
    },
    gloss: { en: 'Set up venues, scan tickets and guide guests', fr: 'Installer les lieux, scanner les billets et guider le public' },
    aliases: {
      en: ['festival', 'concert', 'usher', 'ticket taker', 'box office', 'stagehand', 'event helper', 'catering', 'arena', 'stadium', 'coat check'],
      fr: ['festival', 'spectacle', 'billetterie', 'placard', 'placeur', 'placeuse', 'evenement', 'traiteur', 'arena', 'stade', 'vestiaire'],
    },
    decks: ['school', 'shops'],
    skills: ['h.event-planning', 's.customer-service', 's.teamwork', 's.adaptability'],
    kindHint: 'paid',
  },
  {
    id: 'event-organizer',
    en: 'Event organizer',
    fr: { f: 'Organisatrice d’événements', m: 'Organisateur d’événements' },
    gloss: { en: 'Plan schedules, guests and logistics for events', fr: 'Planifier la logistique et le déroulement d’événements' },
    aliases: {
      en: ['event planner', 'party planner', 'show organizer', 'conference', 'community event'],
      fr: ['evenementiel', 'organisation', 'planification', 'spectacles', 'soirees'],
    },
    decks: ['school', 'office'],
    skills: ['h.event-planning', 'h.budgeting', 's.planning', 's.organization', 's.communication'],
    kindHint: 'other',
  },
  {
    id: 'tour-guide',
    en: 'Tour guide',
    fr: { f: 'Guide touristique', m: 'Guide touristique' },
    gloss: { en: 'Lead groups and share stories about a place', fr: 'Accompagner des groupes et présenter des lieux' },
    aliases: {
      en: ['museum guide', 'visitor guide', 'tourism', 'cultural mediator', 'heritage'],
      fr: ['musee', 'tourisme', 'visites guidees', 'mediatrice culturelle', 'mediateur culturel'],
    },
    decks: ['school', 'shops'],
    skills: ['h.public-speaking', 's.communication', 's.intercultural', 's.customer-service'],
    kindHint: 'paid',
  },
  {
    id: 'food-bank',
    en: 'Food bank volunteer',
    fr: { f: 'Bénévole en banque alimentaire', m: 'Bénévole en banque alimentaire' },
    gloss: { en: 'Sort food donations and hand out baskets', fr: 'Trier les denrées et distribuer des paniers alimentaires' },
    aliases: {
      en: ['food pantry', 'soup kitchen', 'meal distribution', 'community kitchen', 'moisson'],
      fr: ['banque alimentaire', 'paniers', 'soupe populaire', 'cuisine collective', 'moisson', 'entraide'],
    },
    decks: ['caring', 'school'],
    skills: ['h.stocking', 'h.food-safety', 's.empathy', 's.teamwork', 's.organization'],
    kindHint: 'volunteer',
  },
  {
    id: 'fundraiser',
    en: 'Fundraising volunteer',
    fr: { f: 'Bénévole en collecte de fonds', m: 'Bénévole en collecte de fonds' },
    aliases: {
      en: ['fundraising', 'charity drive', 'donations', 'bake sale', 'campaign'],
      fr: ['collecte', 'dons', 'campagne financement', 'levée de fonds'],
    },
    gloss: { en: 'Run drives and gather support for a cause', fr: 'Organiser des collectes pour soutenir une cause' },
    decks: ['school', 'caring'],
    skills: ['h.fundraising', 'h.event-planning', 's.communication', 's.initiative'],
    kindHint: 'volunteer',
  },
  {
    id: 'peer-mentor',
    en: 'Peer mentor',
    fr: { f: 'Mentore', m: 'Mentor' },
    gloss: { en: 'Welcome newcomers or younger students and guide them', fr: 'Accueillir et guider des nouveaux élèves ou pairs' },
    aliases: {
      en: ['buddy', 'mentor', 'orientation leader', 'big brother', 'big sister', 'peer helper'],
      fr: ['parrainage', 'marraine', 'parrain', 'accueil nouveaux', 'pair aidant'],
    },
    decks: ['school', 'caring'],
    skills: ['s.mentoring', 's.active-listening', 's.empathy', 's.leadership'],
    kindHint: 'volunteer',
  },
  {
    id: 'shelter-volunteer',
    en: 'Animal shelter volunteer',
    fr: { f: 'Bénévole en refuge animalier', m: 'Bénévole en refuge animalier' },
    gloss: { en: 'Feed, walk and socialize shelter animals', fr: 'Nourrir, promener et soigner des animaux en refuge' },
    aliases: {
      en: ['spca', 'animal rescue', 'dogs', 'cats', 'shelter'],
      fr: ['spca', 'refuge', 'chiens', 'chats', 'animaux'],
    },
    decks: ['caring'],
    skills: ['h.animal-care', 'h.cleaning-standards', 's.empathy', 's.reliability', 's.patience'],
    kindHint: 'volunteer',
  },
  {
    id: 'family-helper',
    en: 'Family shop helper',
    fr: { f: 'Aide en commerce familial', m: 'Aide en commerce familial' },
    gloss: { en: 'Help out at a family store, café or business', fr: 'Aider dans le commerce ou l’entreprise familiale' },
    aliases: {
      en: ['family business', 'helped parents', 'uncle shop', 'family restaurant', 'family store', 'helped at shop'],
      fr: ['entreprise familiale', 'magasin famille', 'restaurant familial', 'aider mes parents', 'depanneur familial'],
    },
    decks: ['shops', 'caring'],
    skills: ['s.customer-service', 'h.cash-handling', 'h.stocking', 's.adaptability', 's.reliability'],
    kindHint: 'other',
  },
  {
    id: 'household-manager',
    en: 'Household manager',
    fr: { f: 'Gestionnaire du foyer', m: 'Gestionnaire du foyer' },
    gloss: { en: 'Manage family budget, meals, errands and schedules', fr: 'Gérer le budget, les repas, les achats et l’horaire familial' },
    aliases: {
      en: ['homemaker', 'running the house', 'family budget', 'parent', 'mom', 'dad', 'home organizer'],
      fr: ['foyer', 'maison', 'budget familial', 'gestion maison', 'parent au foyer', 'organisation familiale'],
    },
    decks: ['caring'],
    skills: ['h.budgeting', 'h.meal-planning', 'h.scheduling', 's.organization', 's.multitasking'],
    kindHint: 'other',
  },
  {
    id: 'community-volunteer',
    en: 'Community volunteer',
    fr: { f: 'Bénévole communautaire', m: 'Bénévole communautaire' },
    gloss: { en: 'Support neighbours, local groups or events', fr: 'Aider des voisins, organismes ou activités locales' },
    aliases: {
      en: ['neighbourhood', 'neighborhood', 'local charity', 'church', 'mosque', 'community center', 'helping neighbours'],
      fr: ['quartier', 'centre communautaire', 'entraide locale', 'voisins', 'organisme local'],
    },
    decks: ['caring', 'school'],
    skills: ['s.empathy', 's.intercultural', 's.teamwork', 's.reliability'],
    kindHint: 'volunteer',
  },
];

// Build the unified catalog: every starter role from decks.ts (preserving exact bible wording) + EXTRA_ROLES.
const seen = new Set<string>();
const fromDecks: CatalogRole[] = [];
for (const deck of decks) {
  for (const r of deck.roles) {
    if (seen.has(r.id)) continue;
    seen.add(r.id);
    const meta = DECK_ROLE_META[r.id];
    fromDecks.push({
      ...r,
      gloss: meta?.gloss ?? { en: r.en, fr: r.fr.f },
      aliases: meta?.aliases ?? { en: [], fr: [] },
      decks: meta?.decks ?? [deck.id],
      skills: meta?.skills ?? [],
      kindHint: meta?.kindHint,
    });
  }
}

export const roleCatalog: CatalogRole[] = [...fromDecks, ...EXTRA_ROLES.filter((r) => !seen.has(r.id))];

const catalogMap = new Map<string, CatalogRole>(roleCatalog.map((r) => [r.id, r]));

/** Find any role (starter deck role or expanded catalog role) by ID. */
export function roleById(id: string | undefined, preferredDecks?: DeckId[]): Role | undefined {
  if (!id) return undefined;
  // Prefer the exact deck role when the user's deck has it (e.g. `volunteer` in `caring` vs `school`).
  if (preferredDecks?.length) {
    for (const deckId of preferredDecks) {
      const found = decks.find((d) => d.id === deckId)?.roles.find((r) => r.id === id);
      if (found) return found;
    }
  }
  for (const deck of decks) {
    const found = deck.roles.find((r) => r.id === id);
    if (found) return found;
  }
  return catalogMap.get(id);
}

/** Find full catalog metadata (gloss, aliases, skills) for a role ID. */
export function catalogRoleById(id: string | undefined): CatalogRole | undefined {
  return id ? catalogMap.get(id) : undefined;
}

/** Starter role IDs to show when the user picked "I'm not sure" on S2.2 (universal deck). */
export const UNIVERSAL_STARTERS: Record<'paid' | 'volunteer' | 'other', string[]> = {
  paid: ['csr', 'sales', 'admin', 'warehouse-clerk', 'delivery-driver', 'cleaner'],
  volunteer: ['volunteer', 'community-volunteer', 'event-staff', 'food-bank', 'tutor', 'committee'],
  other: ['student', 'caregiver', 'freelance', 'project', 'team', 'family-helper'],
};
