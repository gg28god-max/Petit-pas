import type { Lesson, T } from './types';

// Lessons L1 to L8, copied from the content bible, section 5 (R-15, R-16).
// Written with ordinary spaces: French screen typography is applied when shown.

const keep: T = { en: 'Keep', fr: 'On garde' };
const cut: T = { en: 'Cut', fr: 'On enlève' };
const skill: T = { en: 'Skill', fr: 'Compétence' };
const empty: T = { en: 'Empty word', fr: 'Mot vide' };

export const lessons: Lesson[] = [
  {
    id: 'L1',
    title: { en: 'What a CV is really for', fr: 'À quoi sert vraiment un CV' },
    items: [
      {
        type: 'reveal',
        front: { en: 'A CV has one job.', fr: 'Un CV a une seule mission.' },
        back: {
          en: 'To get you an interview. Not to tell your whole life.',
          fr: {
            CA: 'Vous obtenir une entrevue. Pas raconter toute votre vie.',
            FR: 'Vous obtenir un entretien. Pas raconter toute votre vie.',
          },
        },
      },
      {
        type: 'reveal',
        front: { en: 'The first look is quick.', fr: 'Le premier coup d’œil est rapide.' },
        back: {
          en: 'So clear, short lines win. We’ll write them together.',
          fr: 'Des lignes claires et courtes font la différence. On les écrit ensemble.',
        },
      },
      {
        type: 'reveal',
        front: { en: 'Your everyday life counts.', fr: 'Votre quotidien compte.' },
        back: {
          en: 'Jobs, school, clubs, helping family: they all show skills.',
          fr: 'Emplois, école, clubs, aide à la famille : tout ça montre des compétences.',
        },
      },
    ],
    outro: { en: 'That’s it. Let’s start with the easy part.', fr: 'C’est tout. On commence par le plus facile.' },
  },
  {
    id: 'L2',
    title: { en: 'Keep or cut?', fr: 'On garde ou on enlève ?' },
    items: [
      {
        type: 'sort2',
        text: { en: 'Your city', fr: 'Votre ville' },
        buttons: [keep, cut],
        answer: 0,
        reason: {
          en: 'Recruiters like to know where you are. City is enough.',
          fr: 'On aime savoir où vous êtes. La ville suffit.',
        },
      },
      {
        type: 'sort2',
        text: { en: 'Your photo', fr: 'Votre photo' },
        buttons: [keep, cut],
        answer: 1,
        reason: {
          en: 'Photos aren’t expected here, and they can invite bias.',
          fr: 'Ce n’est pas l’usage ici, et cela peut créer des biais.',
        },
        reasonElsewhere: {
          en: 'It’s optional. We leave it out to keep things fair and simple.',
          fr: 'C’est facultatif. On la laisse de côté pour rester simple et équitable.',
        },
      },
      {
        type: 'sort2',
        text: {
          en: 'Your social insurance number',
          fr: { CA: 'Votre numéro d’assurance sociale', FR: 'Votre numéro de sécurité sociale' },
          us: { en: 'Your Social Security number', fr: 'Votre numéro de sécurité sociale' },
        },
        buttons: [keep, cut],
        answer: 1,
        reason: { en: 'Never on a CV. Keep it private.', fr: 'Jamais sur un CV. Gardez-le pour vous.' },
      },
    ],
    outro: {
      en: 'You just sorted like a recruiter.',
      fr: 'Vous venez de trier comme une recruteuse ou un recruteur.',
    },
  },
  {
    id: 'L3',
    title: { en: 'Your life counts', fr: 'Votre vécu compte' },
    items: [
      {
        type: 'trueFalse',
        text: { en: 'Only paid jobs count on a CV.', fr: 'Seuls les emplois payés comptent sur un CV.' },
        answer: false,
        reason: {
          en: 'Volunteering, school projects and helping family show real skills too.',
          fr: 'Le bénévolat, les projets scolaires et l’aide à la famille montrent aussi de vraies compétences.',
        },
      },
      {
        type: 'trueFalse',
        text: {
          en: 'Looking after your siblings every week can show responsibility.',
          fr: 'Garder vos frères et sœurs chaque semaine peut montrer votre sens des responsabilités.',
        },
        answer: true,
        reason: {
          en: 'It takes reliability and planning. Recruiters know that.',
          fr: 'Cela demande de la fiabilité et de l’organisation. En recrutement, on le sait.',
        },
      },
      {
        type: 'trueFalse',
        text: {
          en: 'If it had no job title, it wasn’t real work.',
          fr: 'Sans titre de poste, ce n’était pas du vrai travail.',
        },
        answer: false,
        reason: {
          en: 'What you did matters more than what it was called.',
          fr: 'Ce que vous avez fait compte plus que le nom qu’on lui donnait.',
        },
      },
    ],
    outro: { en: 'So let’s find what you’ve done.', fr: 'Alors, voyons ce que vous avez fait.' },
  },
  {
    id: 'L4',
    title: { en: 'Spot the better bullet', fr: 'Trouvez la meilleure phrase' },
    items: [
      {
        type: 'ab',
        a: { en: 'Responsible for customers', fr: 'Responsable de la clientèle' },
        b: {
          en: 'Served 40 to 60 customers a day in a busy café',
          fr: 'Accueil et service de 40 à 60 personnes par jour dans un café animé',
        },
        answer: 'b',
        reason: {
          en: 'We can picture it. Numbers and places do that.',
          fr: 'On peut l’imaginer. Les chiffres et les lieux servent à ça.',
        },
        notQuite: {
          en: 'Good eye for short lines! But {answer} wins because we can picture it.',
          fr: 'C’est vrai que l’autre est plus courte ! Mais {answer} l’emporte, parce qu’on peut l’imaginer.',
        },
      },
      {
        type: 'ab',
        a: { en: 'Responsible for social media', fr: 'Responsable des réseaux sociaux' },
        b: {
          en: 'Posted 3 times a week for a student club and grew it from 50 to 200 followers',
          fr: 'Publication de 3 messages par semaine pour une association étudiante : passage de 50 à 200 abonnés',
        },
        answer: 'b',
        reason: {
          en: 'It shows what you did and what changed.',
          fr: 'On voit ce que vous avez fait et ce qui a changé.',
        },
        notQuite: {
          en: 'Good eye for short lines! But {answer} wins because we can picture it.',
          fr: 'C’est vrai que l’autre est plus courte ! Mais {answer} l’emporte, parce qu’on peut l’imaginer.',
        },
      },
      {
        type: 'ab',
        a: {
          en: 'Trained 3 new team members on the cash register',
          fr: 'Formation de 3 nouvelles recrues à la caisse',
        },
        b: { en: 'Helped with training', fr: 'Aide pour la formation' },
        answer: 'a',
        reason: {
          en: 'A clear action, and we know who and how many.',
          fr: 'Une action claire, et on sait qui et combien.',
        },
      },
    ],
    outro: {
      en: 'Clear and concrete wins. Yours will be too.',
      fr: 'Clair et concret, ça gagne. Les vôtres le seront aussi.',
    },
  },
  {
    id: 'L5',
    title: { en: 'Numbers make it real', fr: 'Un chiffre, et tout change' },
    items: [
      {
        type: 'fillGap',
        before: { en: 'Served', fr: 'Accueil de' },
        after: { en: 'customers a day', fr: 'personnes par jour' },
        chips: [
          { en: 'lots of', fr: 'beaucoup de' },
          { en: 'about 50', fr: 'environ 50' },
        ],
        answer: 1,
        reason: {
          en: '“About” is honest and specific. “Lots” is vague.',
          fr: '« Environ » est honnête et précis. « Beaucoup » reste flou.',
        },
        dontKnow: {
          en: 'That’s fine. The line still works without a number.',
          fr: 'Pas de souci. La ligne fonctionne aussi sans chiffre.',
        },
      },
      {
        type: 'fillGap',
        before: { en: 'Trained', fr: 'Formation de' },
        after: { en: 'new coworkers', fr: 'nouvelles recrues' },
        chips: [
          { en: 'some', fr: 'quelques' },
          { en: '3', fr: '3' },
        ],
        answer: 1,
        reason: {
          en: 'Even a small number helps people picture it.',
          fr: 'Même un petit chiffre aide à imaginer.',
        },
        dontKnow: {
          en: 'That’s fine. The line still works without a number.',
          fr: 'Pas de souci. La ligne fonctionne aussi sans chiffre.',
        },
      },
      {
        type: 'fillGap',
        before: { en: 'Answered calls', fr: 'Réponse aux appels' },
        chips: [
          { en: 'sometimes', fr: 'parfois' },
          { en: 'every day', fr: 'tous les jours' },
        ],
        answer: 1,
        reason: {
          en: 'How often shows reliability. No sales figures needed.',
          fr: 'La fréquence montre la fiabilité. Pas besoin de chiffres de vente.',
        },
        dontKnow: {
          en: 'That’s fine. The line still works without a number.',
          fr: 'Pas de souci. La ligne fonctionne aussi sans chiffre.',
        },
      },
    ],
    outro: {
      en: 'Ranges and “about” work well. Let’s add yours.',
      fr: 'Une fourchette ou un « environ », ça marche très bien. Ajoutons les vôtres.',
    },
  },
  {
    id: 'L6',
    title: { en: 'Skill or empty word?', fr: 'Compétence ou mot vide ?' },
    items: [
      {
        type: 'sort2',
        text: { en: 'Hard-working', fr: 'Dynamique' },
        buttons: [skill, empty],
        answer: 1,
        reason: {
          en: 'Everyone says it. A line that shows it works better.',
          fr: 'Tout le monde le dit. Une ligne qui le montre fonctionne mieux.',
        },
      },
      {
        type: 'sort2',
        text: { en: 'Conflict resolution', fr: 'Résolution de conflits' },
        buttons: [skill, empty],
        answer: 0,
        reason: { en: 'It names something you can do.', fr: 'Cela nomme quelque chose que vous savez faire.' },
      },
      {
        type: 'sort2',
        text: { en: 'Microsoft Excel', fr: 'Microsoft Excel' },
        buttons: [skill, empty],
        answer: 0,
        reason: {
          en: 'Recruiters search for tools by name.',
          fr: 'En recrutement, on cherche les outils par leur nom.',
        },
      },
    ],
    outro: {
      en: 'Skills are things you can show. Let’s find yours.',
      fr: 'Une compétence, ça se montre. Trouvons les vôtres.',
    },
  },
  {
    id: 'L7',
    title: { en: 'What the software sees', fr: 'Ce que voit le logiciel' },
    items: [
      {
        type: 'spot',
        picture: 'columns',
        areas: [
          { en: 'The name at the top', fr: 'Le nom en haut' },
          { en: 'The side column', fr: 'La colonne de côté' },
          { en: 'The main column', fr: 'La colonne principale' },
        ],
        answer: 1,
        reason: {
          en: 'Some software reads straight across and mixes columns. One column is safest.',
          fr: 'Certains logiciels lisent d’un bord à l’autre et mélangent les colonnes. Une seule colonne, c’est plus sûr.',
        },
      },
      {
        type: 'spot',
        picture: 'header',
        areas: [
          { en: 'The page header', fr: 'L’en-tête de page' },
          { en: 'The work experience', fr: 'L’expérience' },
          { en: 'The skills', fr: 'Les compétences' },
        ],
        answer: 0,
        reason: {
          en: 'Some software skips headers. Contact details go in the page itself.',
          fr: 'Certains logiciels ignorent l’en-tête. Les coordonnées vont dans la page.',
        },
      },
      {
        type: 'spot',
        picture: 'stars',
        areas: [
          { en: 'The job title', fr: 'Le titre du poste' },
          { en: 'The dates', fr: 'Les dates' },
          { en: 'The stars', fr: 'Les étoiles' },
        ],
        answer: 2,
        reason: {
          en: 'Software can’t read stars. It can search for the word “Excel”.',
          fr: 'Un logiciel ne lit pas les étoiles. Il peut chercher le mot « Excel ».',
        },
      },
    ],
    outro: {
      en: 'Good news: your CV already avoids all three.',
      fr: 'Bonne nouvelle : votre CV évite déjà ces trois pièges.',
    },
  },
  {
    id: 'L8',
    title: { en: 'An intro that shows your work', fr: 'Un profil qui montre votre travail' },
    items: [
      {
        type: 'order',
        parts: [
          {
            en: 'Barista with 1 to 2 years of experience in cafés',
            fr: 'Barista avec 1 à 2 ans d’expérience dans des cafés',
          },
          { en: 'Trained new staff on the espresso machine', fr: 'Exemple : formation de l’équipe à la machine à espresso' },
          {
            en: 'Skilled in cash handling and food safety',
            fr: 'Compétences clés : gestion de la caisse et hygiène alimentaire',
          },
        ],
        reason: {
          en: 'Who you are, then an example, then your skills.',
          fr: 'Qui vous êtes, puis un exemple, puis vos compétences.',
        },
      },
      {
        type: 'ab',
        a: {
          en: 'I am a hard-working person who loves people.',
          fr: {
            CA: 'Je suis une personne travaillante qui aime les gens.',
            FR: 'Je suis une personne motivée qui aime le contact.',
          },
        },
        b: {
          en: 'Barista with 1 to 2 years of experience in cafés. Trained new staff on the espresso machine.',
          fr: 'Barista avec 1 à 2 ans d’expérience dans des cafés. Exemple : formation de l’équipe à la machine à espresso.',
        },
        answer: 'b',
        reason: { en: 'B shows; A only claims.', fr: 'B montre ; A affirme seulement.' },
      },
      {
        type: 'trueFalse',
        text: { en: 'Your intro should be long.', fr: 'Votre profil doit être long.' },
        answer: false,
        reason: { en: 'A few short sentences are plenty.', fr: 'Quelques phrases courtes suffisent.' },
      },
    ],
    outro: {
      en: 'Now let’s write yours. I’ve already got ideas from your answers.',
      fr: 'À vous maintenant. J’ai déjà des idées grâce à vos réponses.',
    },
  },
];

export const lessonById = Object.fromEntries(lessons.map((l) => [l.id, l])) as Record<Lesson['id'], Lesson>;
