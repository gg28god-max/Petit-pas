import { pick, pickEn } from '@/content/pick';
import type { Lang, Market, T } from '@/content/types';
import { stageDone } from '@/lib/journey/engine';
import type { StepKind } from '@/lib/journey/steps';
import { frScreen } from '@/lib/typography';
import type { CvState } from '@/store/schema';

export type CoachSketchId = 'lightbulb' | 'map-pin' | 'magnifier' | 'diploma';

export type FolioCoachContent = {
  /** Accessible button label for tapping Folio. */
  triggerLabel: string;
  /** Short accessible title for the tip card ("Folio's tip" / "Astuce de Folio"). */
  title: string;
  /** Hand-drawn 2B pencil sketch supporting this tip. */
  sketch: CoachSketchId;
  /** Concise 1–2 sentence recruiter-backed tip for the current step (zero em dashes). */
  tip: string;
  /** Micro-label for the example ("Example" / "Exemple"). */
  exampleLabel: string;
  /** Optional concrete sample answer or transformation for this step. */
  example?: string;
  /** Dynamic, progress-aware encouragement line based on the user's real CV state. */
  cheer: string;
  closeLabel: string;
};

type TipEntry = {
  sketch: CoachSketchId;
  tip: T;
  example?: T;
};

const TIPS: Record<StepKind, TipEntry> = {
  market: {
    sketch: 'map-pin',
    tip: {
      en: 'Canada, the United States and France use slightly different CV formats (Letter vs A4, date style, and phrasing). Picking your region sets everything up for you.',
      fr: {
        CA: 'Le Canada, les États-Unis et la France ont des habitudes de CV un peu différentes (format Lettre vs A4, formulation). Choisir votre région règle tout automatiquement.',
        FR: 'La France, le Canada et les États-Unis ont des codes de CV un peu différents (format A4 vs Lettre, formulations). Choisir votre région adapte tout automatiquement.',
      },
    },
  },
  cvLang: {
    sketch: 'map-pin',
    tip: {
      en: 'You can answer in one language while Petit Pas writes your CV in another. That is handy when applying in a second language.',
      fr: 'Vous pouvez répondre dans une langue pendant que Petit Pas rédige votre CV dans une autre. C’est très pratique pour postuler dans une autre langue.',
    },
  },
  lesson: {
    sketch: 'lightbulb',
    tip: {
      en: 'Quick tips like this show what recruiters look for in the first few seconds. There is no test score, so tap freely.',
      fr: 'Ces petits repères montrent ce que les recruteurs regardent en premier. Il n’y a aucune note : touchez librement.',
    },
  },
  name: {
    sketch: 'map-pin',
    tip: {
      en: 'Use the name you want employers to call you. No title (Mr/Ms) and no date of birth or photo needed in Canada.',
      fr: {
        CA: 'Utilisez le nom que vous souhaitez voir utilisé en entrevue. Au Canada, pas besoin de titre, de date de naissance ni de photo.',
        FR: 'Utilisez le nom sous lequel vous souhaitez être contacté(e). En France, la photo et l’âge sont facultatifs.',
      },
    },
    example: {
      en: 'Amina Diallo',
      fr: 'Amina Diallo',
    },
  },
  city: {
    sketch: 'map-pin',
    tip: {
      en: 'City alone is enough. Recruiters do not need your full street address, and leaving it off protects your privacy.',
      fr: 'La ville suffit : les recruteurs n’ont pas besoin de votre adresse complète, et cela protège votre vie privée.',
    },
    example: {
      en: 'Montréal, QC',
      fr: { CA: 'Montréal, QC', FR: 'Lyon' },
    },
  },
  phone: {
    sketch: 'map-pin',
    tip: {
      en: 'A phone number where someone can leave a voicemail helps employers reach you fast. You can always skip and add it later.',
      fr: 'Un numéro où l’on peut vous laisser un message vocal aide les employeurs à vous joindre vite. Vous pouvez aussi le rajouter plus tard.',
    },
    example: {
      en: '514-555-0123',
      fr: { CA: '514 555-0123', FR: '06 12 34 56 78' },
    },
  },
  email: {
    sketch: 'map-pin',
    tip: {
      en: 'A clean firstname.lastname address looks great to recruiters, though any email you check regularly works fine.',
      fr: 'Une adresse simple (prenom.nom@…) fait très propre, mais toute adresse que vous consultez régulièrement convient.',
    },
    example: {
      en: 'amina.diallo@example.com',
      fr: 'amina.diallo@example.com',
    },
  },
  workIntro: {
    sketch: 'lightbulb',
    tip: {
      en: 'Paid or not, big or small, it counts. Start with the one you remember best.',
      fr: 'Payée ou non, grande ou petite, elle compte. Commencez par celle dont vous vous souvenez le mieux.',
    },
  },
  skillsIntro: {
    sketch: 'magnifier',
    tip: {
      en: 'Recruiters look for a few clear skills. Pick what you have really used, even once.',
      fr: 'En recrutement, on cherche quelques compétences claires. Choisissez ce que vous avez vraiment utilisé, même une seule fois.',
    },
  },
  kind: {
    sketch: 'lightbulb',
    tip: {
      en: 'A summer job, a temp job or a job in another country is a paid job. Two answers fit? Pick the closest one.',
      fr: 'Un emploi d’été, un contrat temporaire ou un emploi dans un autre pays, c’est un emploi payé. Deux réponses conviennent ? Prenez la plus proche.',
    },
  },
  world: {
    sketch: 'map-pin',
    tip: {
      en: 'Pick the closest one. It helps us show you the right tasks next.',
      fr: 'Choisissez ce qui s’en rapproche le plus. Nous pourrons ensuite vous montrer les bonnes tâches.',
    },
  },
  role: {
    sketch: 'magnifier',
    tip: {
      en: 'Search in everyday words (like "cashier" or "helping customers"), or name your role after sorting what you did.',
      fr: 'Cherchez avec des mots simples (comme « caisse » ou « accueil »), ou nommez votre rôle après avoir trié vos tâches.',
    },
    example: {
      en: 'Barista · Sales Representative · Volunteer Coordinator',
      fr: {
        CA: 'Barista · Représentant(e) des ventes · Bénévole à l’accueil',
        FR: 'Barista · Commercial(e) · Bénévole d’accueil',
      },
    },
  },
  roleFocus: {
    sketch: 'lightbulb',
    tip: {
      en: 'Whether you did a bit of everything, focused on one specialty, or mixed two areas, pick what fits best. We will put the right tools and tasks first.',
      fr: 'Que vous ayez touché un peu à tout, travaillé dans une spécialité ou combiné deux domaines, choisissez ce qui vous ressemble : nous mettrons vos outils et tâches en premier.',
    },
  },
  links: {
    sketch: 'magnifier',
    tip: {
      en: 'One good link is enough. Open it in a private window first, to check that other people can see it.',
      fr: 'Un seul bon lien suffit. Ouvrez-le d’abord en navigation privée, pour vérifier que les autres peuvent le voir.',
    },
  },
  roleAfter: {
    sketch: 'magnifier',
    tip: {
      en: 'Now that you picked what you actually did, choose the title that sounds closest. You can type your own wording anytime.',
      fr: 'Maintenant que vous avez choisi ce que vous faisiez, prenez le titre le plus proche. Vous pouvez aussi écrire le vôtre.',
    },
  },
  placeDates: {
    sketch: 'map-pin',
    tip: {
      en: 'Rough dates, even just the year, are completely fine. Recruiters look for the big picture, not exact days.',
      fr: 'Des dates approximatives, même juste l’année, suffisent largement. Les recruteurs cherchent surtout la vue d’ensemble.',
    },
    example: {
      en: 'Café du Coin, Montréal · June 2024 to Present',
      fr: { CA: 'Café du Coin, Montréal · Depuis juin 2024', FR: 'Café du Coin, Lyon · Depuis juin 2024' },
    },
  },
  sort: {
    sketch: 'magnifier',
    tip: {
      en: 'Go with your gut! "Did this a lot!" moves your strongest points to the top. Tapping "Not me" is completely normal.',
      fr: 'Fiez-vous à votre instinct ! « Fait souvent ! » place vos meilleurs points en haut. Passer des cartes avec « Pas moi » est tout à fait normal.',
    },
    example: {
      en: '“You took orders and got them right.” → “Take customer orders accurately”',
      fr: '« Vous avez pris des commandes sans erreur. » → « Prise de commandes avec précision »',
    },
  },
  levelUp: {
    sketch: 'lightbulb',
    tip: {
      en: 'Adding one concrete detail (a number, how often, or how you did it) helps a recruiter picture you on the job in 6 seconds.',
      fr: 'Un seul détail concret (un chiffre, la fréquence ou la façon de faire) aide un recruteur à vous imaginer en poste en quelques secondes.',
    },
    example: {
      en: 'Serve 50 to 100 customers a day in English and French',
      fr: 'Accueil et service de 50 à 100 personnes par jour',
    },
  },
  flip: {
    sketch: 'magnifier',
    tip: {
      en: 'Recruiters search CVs for these exact skill words. Only add the ones that feel genuinely true for you.',
      fr: 'Les recruteurs repèrent ces mots-clés en un coup d’œil. Ajoutez uniquement ceux qui vous ressemblent vraiment.',
    },
  },
  another: {
    sketch: 'lightbulb',
    tip: {
      en: 'One or two solid experiences are plenty for a great first CV. Adding a volunteer role or project can also show range.',
      fr: 'Une ou deux expériences bien décrites suffisent pour un excellent CV. Un bénévolat ou un projet peut aussi faire la différence.',
    },
  },
  pickTools: {
    sketch: 'lightbulb',
    tip: {
      en: 'Count tools you used at work, in class, or on personal projects. You do not need to be an expert to list a tool.',
      fr: 'Comptez les outils utilisés au travail, en cours ou dans vos projets. Pas besoin d’être expert pour les mentionner.',
    },
  },
  pickTopics: {
    sketch: 'lightbulb',
    tip: {
      en: 'Pick areas you have actually practiced, even a little. They help show employers what you already know.',
      fr: 'Choisissez les sujets que vous avez réellement pratiqués, même un peu : ils montrent ce que vous connaissez déjà.',
    },
  },
  bestTools: {
    sketch: 'magnifier',
    tip: {
      en: 'A short, focused list of your top tools reads much stronger on a CV than a huge wall of software names.',
      fr: 'Une liste courte de vos meilleurs outils a beaucoup plus d’impact sur un CV qu’une longue liste de logiciels.',
    },
  },
  bestTopics: {
    sketch: 'magnifier',
    tip: {
      en: 'Highlight the areas you want to be hired for next. Keeping your Skills section sharp makes it easy to scan.',
      fr: 'Mettez en avant les sujets sur lesquels vous voulez travailler ensuite : une rubrique Compétences ciblée se lit beaucoup mieux.',
    },
  },
  pickCan: {
    sketch: 'lightbulb',
    tip: {
      en: 'Tap anything you feel comfortable doing. We will use your picks to bring up matching real-world examples next.',
      fr: 'Touchez ce que vous savez faire à l’aise : vos choix serviront à vous proposer des exemples concrets juste après.',
    },
  },
  pickStrong: {
    sketch: 'lightbulb',
    tip: {
      en: 'Think about what teammates, friends, or teachers naturally count on you for. Two or three honest strengths are ideal.',
      fr: 'Pensez à ce pour quoi vos collègues, amis ou professeurs comptent sur vous : deux ou trois atouts sincères suffisent.',
    },
  },
  scenario: {
    sketch: 'lightbulb',
    tip: {
      en: 'There is no trick question here. Pick what sounds most like how you actually react, and we will turn it into CV strengths.',
      fr: 'Il n’y a aucun piège ici : choisissez ce qui correspond le plus à votre façon naturelle de réagir.',
    },
  },
  toolGrid: {
    sketch: 'lightbulb',
    tip: {
      en: 'Include everyday tools too (cash registers, spreadsheets, messaging apps, kitchen or warehouse gear). Employers look for them.',
      fr: 'Pensez aussi aux outils du quotidien (caisse, tableur, outils de messagerie, équipement d’atelier) : les employeurs les recherchent.',
    },
  },
  toolLadder: {
    sketch: 'lightbulb',
    tip: {
      en: 'Be honest about your comfort level. It helps you feel confident if an interviewer asks about a tool.',
      fr: 'Restez sincère sur votre niveau d’aisance : vous serez beaucoup plus confiant(e) si on vous pose la question en entretien.',
    },
  },
  knowledge: {
    sketch: 'magnifier',
    tip: {
      en: 'Choose the topics you have real hands-on experience with. They round out your Skills section neatly.',
      fr: 'Sélectionnez les domaines dans lesquels vous avez une vraie pratique : ils complètent bien vos compétences.',
    },
  },
  skillList: {
    sketch: 'magnifier',
    tip: {
      en: 'Aim for a clean, focused set of skills you can talk about in an interview. You can turn any item on or off anytime.',
      fr: 'Visez une sélection claire de compétences dont vous pouvez parler en entrevue. Vous pouvez tout ajuster à tout moment.',
    },
  },
  eduLevel: {
    sketch: 'diploma',
    tip: {
      en: 'Diplomas from another country, unfinished programs, and short training courses all count on your CV.',
      fr: 'Diplômes obtenus à l’étranger, études en cours ou formations courtes : tout compte sur un CV.',
    },
  },
  eduSchool: {
    sketch: 'diploma',
    tip: {
      en: 'The school name and program are plenty. There is no need to list grades unless you want to.',
      fr: 'Le nom de l’établissement et du programme suffit : pas besoin d’ajouter vos notes.',
    },
    example: {
      en: 'Cégep du Vieux Montréal · Social Science',
      fr: { CA: 'Cégep du Vieux Montréal · Sciences humaines', FR: 'Université Lyon 2 · Sciences humaines' },
    },
  },
  eduStatus: {
    sketch: 'diploma',
    tip: {
      en: 'If you are still studying, listing your expected year shows employers you are actively building your skills.',
      fr: 'Si vous étudiez encore, indiquer l’année prévue montre que vous continuez activement à vous former.',
    },
  },
  eduAnother: {
    sketch: 'diploma',
    tip: {
      en: 'Your highest or most relevant diploma is usually enough. Add another only if it supports the jobs you want.',
      fr: 'Votre diplôme le plus élevé ou le plus pertinent suffit souvent : ajoutez-en un autre seulement s’il appuie votre objectif.',
    },
  },
  languages: {
    sketch: 'map-pin',
    tip: {
      en: 'Speaking two or more languages is a big advantage. If you only speak one language, it stays off the CV automatically.',
      fr: 'Parler deux langues ou plus est un vrai atout. Si vous n’en parlez qu’une, la rubrique reste discrètement masquée.',
    },
  },
  languageLadder: {
    sketch: 'map-pin',
    tip: {
      en: 'Pick the level that matches how comfortable you are at work. Honesty prevents awkward surprises in interviews.',
      fr: 'Choisissez le niveau où vous êtes vraiment à l’aise au travail : l’honnêteté évite toute mauvaise surprise en entretien.',
    },
  },
  certificates: {
    sketch: 'diploma',
    tip: {
      en: 'First aid, food safety, WHMIS/SIMDUT, driver’s licence, or short online certificates can tip the scales in your favour.',
      fr: {
        CA: 'Secourisme, MAPAQ, SIMDUT, permis de conduire ou certificats en ligne : ces petits plus font souvent la différence.',
        FR: 'PSC1, hygiène alimentaire, permis de conduire ou certificats en ligne : ces petits plus font souvent la différence.',
      },
    },
  },
  intro1: {
    sketch: 'lightbulb',
    tip: {
      en: 'Your intro is a few short sentences at the top of your CV, so a recruiter understands your background right away.',
      fr: 'Votre profil tient en quelques phrases courtes en haut du CV, pour que votre parcours se comprenne vite.',
    },
    example: {
      en: 'Barista with 1 to 2 years of experience in shops, cafés and restaurants.',
      fr: 'Barista avec 1 à 2 ans d’expérience dans le commerce et la restauration.',
    },
  },
  intro2: {
    sketch: 'lightbulb',
    tip: {
      en: 'One real example says more than “hard-working”. Pick the one you would like to talk about in an interview.',
      fr: 'Un vrai exemple en dit plus que « motivé ». Choisissez celui dont vous aimeriez parler en entrevue.',
    },
  },
  introReview: {
    sketch: 'magnifier',
    tip: {
      en: 'Read it out loud once. If it sounds natural and honest to you, it is ready for your CV.',
      fr: 'Relisez-le une fois à voix haute : s’il vous paraît naturel et fidèle à qui vous êtes, il est prêt.',
    },
  },
  checklist: {
    sketch: 'magnifier',
    tip: {
      en: 'One clean, airy page beats two crowded ones. Tap any item to polish it, or head straight to download.',
      fr: 'Une page claire et aérée vaut mieux que deux pages chargées. Touchez un élément pour le peaufiner, ou passez au téléchargement.',
    },
  },
  download: {
    sketch: 'diploma',
    tip: {
      en: 'Everything stays on your device. Download your PDF anytime, and save a private backup file if you want to edit later.',
      fr: 'Tout reste sur votre appareil : téléchargez votre PDF quand vous voulez, et gardez une copie privée pour le modifier plus tard.',
    },
  },
};

function pickText(t: T, ui: Lang, market: Market): string {
  return ui === 'en' ? pick(t, 'en', market) : frScreen(pick(t, 'fr', market));
}

function buildCheer(state: CvState, ui: Lang, market: Market): string {
  const bullets = state.experiences.reduce((n, e) => n + e.cards.filter((c) => c.sort !== 'not' && !c.hidden).length, 0);
  const skills = state.skills.filter((s) => s.status === 'added').length;
  const doneStages = [1, 2, 3, 4, 5, 6].filter((s) => stageDone(state, s as 1)).length;

  if (bullets >= 2) {
    return ui === 'en'
      ? pickEn(`You already built ${bullets} solid CV lines. You’re doing great.`, market)
      : frScreen(`Vous avez déjà ${bullets} belles lignes sur votre CV. Bravo !`);
  }
  if (skills >= 3) {
    return ui === 'en'
      ? pickEn(`${skills} skills ready for your CV already. Keep going at your own pace.`, market)
      : frScreen(`Déjà ${skills} compétences prêtes pour votre CV. Avancez à votre rythme.`);
  }
  if (doneStages >= 2) {
    return ui === 'en'
      ? `${doneStages} sections done already, and you can tweak anything later.`
      : frScreen(`Déjà ${doneStages} sections terminées, et vous pourrez tout ajuster plus tard.`);
  }
  return pickText(
    {
      en: 'No wrong answers here. You can skip or edit anything anytime.',
      fr: 'Aucune mauvaise réponse ici : vous pouvez passer ou modifier chaque étape plus tard.',
    },
    ui,
    market,
  );
}

/**
 * Returns localized, step-aware coaching content when the user taps Folio in `StepFrame`.
 * 100% offline, zero AI, market-aware (EN, FR-CA, FR-FR).
 */
export function getFolioCoach(kind: StepKind, state: CvState, ui: Lang, market: Market): FolioCoachContent {
  const entry = TIPS[kind];
  return {
    triggerLabel: ui === 'en' ? 'Tap Folio for a tip and example' : 'Touchez Folio pour une astuce et un exemple',
    title: ui === 'en' ? 'Folio’s tip' : 'Astuce de Folio',
    sketch: entry.sketch,
    tip: pickText(entry.tip, ui, market),
    exampleLabel: ui === 'en' ? 'Example' : 'Exemple',
    example: entry.example ? pickText(entry.example, ui, market) : undefined,
    cheer: buildCheer(state, ui, market),
    closeLabel: ui === 'en' ? 'Close tip' : 'Fermer l’astuce',
  };
}
