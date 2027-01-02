# Checkpoint 2b: Content Bible

**Status:** first draft for your review, and later for a native French reader. **Date:** 21 December 2026.
**Read with:** [02 PRD](02-PRD.md) for the rules (`R-xx`) · [04 SDD](04-SDD.md) section 7 for how lines are built.

This file holds every word the app shows or writes, in English and French. Code never invents user-facing text: it copies it from here (R-34). The walkthrough lines in section 8.9 of the research report were illustrations. **This file is now the source of truth.**

---

## 0. How to read this file

### 0.1 Language and market marks

- French text is Québec French by default. Where France says it differently, the France version follows: « tablettes » · *France:* « rayons ». "Somewhere else" uses the France version, and the United States uses the Québec version (R-37).
- English is the same everywhere, with Canadian spelling. For the United States, the words of section 0.4 are swapped for the American ones, on the screen and on the CV (R-105).
- A few texts change more than one word in the United States. The American version follows, in either language: "514-555-0123" · *United States:* "312-555-0123".
- `Fr` means the French version. `En` means the English version.

### 0.2 How a CV line is written

Each task card has a line pattern in each language. When the user taps chips, the app fills the gaps.

| Mark | Meaning | Example |
|---|---|---|
| `{often}` | The chosen chip from the row `often` | `{often}` → "every week" |
| `{who@avec}` | A named form of the chip | « avec la clientèle » |
| `{what\|products}` | Use "products" if no chip was chosen | "products" |
| `[ … ]` | Optional part. Removed if a gap inside it has no chip | `[ {often}]` |

**English lines** have a verb part and the rest. The verb has a past form (finished jobs) and a present form (current jobs): **Calmed / Calm** · tense situations… English chips that contain a verb also have a present form, marked "now:".

**French lines** start with a noun of action (« Accueil », « Gestion »), so they have no tense and no gender agreement (R-36).

**Three writing rules that tests check**

1. **Every line reads well with no chip at all.** So "I don't know" always works (R-22).
2. **French patterns never put « de » or « à » right before a gap.** These words change with what follows (« de le » becomes « du »). So they go inside the chip text, written whole: « de la clientèle », « aux tâches quotidiennes ».
3. **A chip's button label is its CV text with a capital letter**, unless a label is written. Example: CV text "every week" → button "Every week".

### 0.3 IDs

Decks: `universal`, `shops`, `office`, `digital`, `school`, `caring`. Cards: `U01`, `R01` (shops), `O01`, `D01`, `S01`, `C01`. Role kits (section 8.7): `it`, with cards `IT1`, and `T01` for cards several kits share. Soft skills start with `s.`, hard skills with `h.`, knowledge with `k.`. Steps are `S0.1` and so on (PRD section 5.2). Lessons are `L1` to `L8`.

### 0.4 American words (R-105)

Used in English when the person is applying in the United States. Whole words only, capitals kept; "CV" becomes "Resume" at the start of a sentence and "resume" elsewhere. Only our own words: what the person typed is never changed. The generated messages get their American version from this table, so nothing needs to be written twice. The title in the browser tab keeps "CV": it is written before we know the country.

| Here | United States |
|---|---|
| CV | resume |
| CVs | resumes |
| behaviour | behavior |
| centre | center |
| colour | color |
| colours | colors |
| counsellor | counselor |
| labourer | laborer |
| licence | license |
| licences | licenses |
| modelling | modeling |
| neighbour | neighbor |
| neighbours | neighbors |
| theatre | theater |
| theatres | theaters |
| neighbourhood | neighborhood |
| neighbourhoods | neighborhoods |
| parcels | packages |
| practising | practicing |
| tills | registers |
| washrooms | restrooms |

---

## 1. Voice

| Do | Don't |
|---|---|
| Short sentences. One idea each | Long, clever sentences |
| Warm, light, adult: "Nice. That one counts." | Baby talk: "Yay!! Super job, champ!" |
| Say what is left in small numbers: "2 quick taps left" | "Step 14 of 35" |
| "Not quite" with a reason | "Wrong", "Incorrect", red |
| "Good for now" | "Perfect your CV" |
| French: « vous », natural and friendly | « tu », or stiff office French |
| French: gender-neutral wording (« la clientèle », « l'équipe », « les personnes ») | « les clients » when « la clientèle » works |

---

## 2. Folio, the mascot

| Moment | Mood | English | Français |
|---|---|---|---|
| First hello | hello | Hi, I'm Folio. I used to be a scary blank page. Let's fix that. | Bonjour, moi c'est Folio. Avant, j'étais une page blanche. On change ça ? |
| Welcome back | hello | Good to see you. Everything is where you left it. | Content de vous revoir. Tout est resté en place. |
| Return recap | thinking | Last time: {lastDone}. Next: {next}. | La dernière fois : {lastDone}. Ensuite : {next}. |
| Stage 1 start | hello | Let's start easy: who you are and how to reach you. | On commence en douceur : qui vous êtes et comment vous joindre. |
| Stage 2 start | thinking | Now the fun part: what you've actually done. | Maintenant, la partie amusante : ce que vous avez vraiment fait. |
| Stage 3 start | thinking | You've already found some skills. Let's find a few more. | Vous avez déjà trouvé des compétences. On en cherche quelques autres. |
| Stage 4 start | cosy | A quick one: what you've studied. | Une étape rapide : vos études. |
| Stage 5 start | happy | Little extras that can make a big difference. | Des petits plus qui peuvent tout changer. |
| Stage 6 start | thinking | A few short sentences to introduce you. I'll write them from your answers. | Quelques phrases courtes pour vous présenter. Je les écris avec vos réponses. |
| Stage 7 start | proud | Look at you. Let's check it and send it off. | Regardez-moi ça. On vérifie, puis on l'envoie. |
| Deck intro, shops | thinking | Picture a busy Saturday at the counter. | Imaginez un samedi achalandé au comptoir. · *France:* Imaginez un samedi chargé au comptoir. |
| Deck intro, office | thinking | Picture a Monday morning at your desk. | Imaginez un lundi matin à votre bureau. |
| Deck intro, digital | thinking | Picture your screen on a busy project day. | Imaginez votre écran un jour de projet chargé. |
| Deck intro, school | thinking | Picture a week of classes, practice and plans. | Imaginez une semaine de cours, d'entraînements et de projets. |
| Deck intro, caring | thinking | Picture a full day of looking after people. | Imaginez une journée bien remplie à prendre soin des autres. |
| Deck intro, universal | thinking | These happen almost everywhere. Tap what's true for you. | Ça arrive presque partout. Touchez ce qui est vrai pour vous. |
| Level up start | thinking | Add one or two details. Watch what happens. | Ajoutez un ou deux détails. Regardez ce qui se passe. |
| Line upgraded | happy | Look at that line. That's you. | Regardez cette ligne. C'est vous, ça. |
| Not quite (lessons) | thinking | Close! Here's the trick. | Presque ! Voici l'astuce. |
| Stopping | cosy | That's plenty for today. All saved. | C'est très bien pour aujourd'hui. Tout est enregistré. |
| Calm mode on | cosy | Calm mode is on. Same steps, less noise. | Mode calme activé. Mêmes étapes, moins de bruit. |

Folio never addresses the user with an adjective.

---

## 3. Core interface words

| Key | English | Français |
|---|---|---|
| continue | Continue | Continuer |
| good_for_now | Good for now | C'est bon pour l'instant |
| back | Back | Retour |
| skip_for_now | Skip for now | Passer pour l'instant |
| more_below | More below | Voir plus bas |
| none_of_these | None of these | Aucune de ces réponses |
| not_sure | I'm not sure | Je ne sais pas trop |
| dont_know | I don't know | Je ne sais pas |
| show_more | Show me more | Montrez-m'en plus |
| undo | Undo last card | Annuler la dernière carte |
| sort_not_me | Not me | Pas moi |
| sort_did | Did this | Je l'ai fait |
| sort_lots | Did this a lot! | Souvent ! |
| add_to_cv | Add to my CV | Ajouter à mon CV |
| not_now | Not now | Pas maintenant |
| flip | Flip the card | Retourner la carte |
| im_stuck | I'm stuck | Je bloque |
| know_this | I know this, skip | Je connais, je passe |
| try_again | Try again | Réessayer |
| see_answer | See answer | Voir la réponse |
| why | Why? | Pourquoi ? |
| left_small | {n, plural, one {1 quick tap left} other {# quick taps left}} | {n, plural, one {Plus qu'un petit geste} other {Plus que # petits gestes}} |
| your_cv | Your CV | Votre CV |
| download_pdf | Download PDF | Télécharger le PDF |
| copy_text | Copy as plain text | Copier en texte brut |
| copied | Copied. Paste it into any job form. | Copié. Collez-le dans n'importe quel formulaire. |
| save_copy | Save a copy | Enregistrer une copie |
| open_copy | Open a copy | Ouvrir une copie |
| erase | Erase everything on this device | Tout effacer sur cet appareil |
| sound_on | Sound on | Son activé |
| sound_off | Sound off | Son désactivé |
| calm_mode | Calm mode | Mode calme |
| reduce_motion | Reduce motion | Réduire les animations |
| app_language | App language | Langue de l'application |
| cv_language | CV language | Langue du CV |
| hide_line | Hide this line | Masquer cette ligne |
| move_up | Move up | Monter |
| move_down | Move down | Descendre |
| another_wording | Try another wording | Essayer une autre formulation |
| in_app_language | In English: {text} | En français : {text} |
| xp | +{n} XP | +{n} XP |
| streak | {n} in a row! | {n} d'affilée ! |
| days | {n, plural, one {You've shown up on 1 day} other {You've shown up on # days}} | {n, plural, one {Vous êtes venu 1 jour} other {Vous êtes venu # jours}} |
| all_saved | All saved. See you soon! | Tout est enregistré. À bientôt ! |
| privacy_line | Your CV stays on this device. No account, no tracking. | Votre CV reste sur cet appareil. Pas de compte, pas de suivi. |

"Vous êtes venu" agrees in the masculine. A French reader should choose between this and a neutral rewrite such as « Jours de présence : {n} ». **Recommended:** the neutral rewrite.

**Notices**

| Key | English | Français |
|---|---|---|
| notice_private | Your browser isn't letting us save right now (maybe private browsing). Use "Save a copy" so you don't lose your work. | Votre navigateur ne nous laisse pas enregistrer pour le moment (navigation privée ?). Utilisez « Enregistrer une copie » pour ne rien perdre. |
| notice_full | This device is out of space for saving. "Save a copy" keeps your work safe. | Cet appareil manque d'espace pour enregistrer. « Enregistrer une copie » protège votre travail. |
| notice_other_tab | Updated from your other tab. | Mis à jour depuis votre autre onglet. |
| notice_broken | We couldn't read your saved CV, so we kept it aside and started fresh. You can open a saved copy anytime. | Nous n'avons pas pu lire votre CV enregistré. Nous l'avons mis de côté et repris à zéro. Vous pouvez ouvrir une copie à tout moment. |
| notice_safari | Tip: some browsers clear saved data after a week without a visit. "Save a copy" keeps your work. | Astuce : certains navigateurs effacent les données après une semaine sans visite. « Enregistrer une copie » garde votre travail. |
| erase_confirm | This erases your CV and progress from this device. It can't be undone. Save a copy first? | Cela efface votre CV et votre progression sur cet appareil. C'est définitif. Enregistrer une copie d'abord ? |
| erase_yes | Erase everything | Tout effacer |
| open_replace | This replaces what's on this device with the copy. Continue? | La copie va remplacer ce qui est sur cet appareil. Continuer ? |
| sin_warning | This looks like a social insurance number. Never put it on a CV. · *United States:* This looks like a Social Security number. Never put it on a CV. | Cela ressemble à un numéro d'assurance sociale. Ne le mettez jamais sur un CV. · *France:* Cela ressemble à un numéro de sécurité sociale. Ne le mettez jamais sur un CV. · *United States:* Cela ressemble à un numéro de sécurité sociale. Ne le mettez jamais sur un CV. |
| typed_other_lang | Written in {lang}. Add a {cvLang} version? | Écrit en {lang}. Ajouter une version en {cvLang} ? |
| page_count_over | Your CV is {n} pages. One page is easier to read. Try hiding a line or two. | Votre CV fait {n} pages. Une page se lit plus facilement. Essayez de masquer une ligne ou deux. |

**Page titles and app frame**

| Key | English | Français |
|---|---|---|
| meta_title | Petit Pas – Build your CV one small step at a time | Petit Pas – Votre CV, un petit pas à la fois |
| meta_description | A playful way to build a clear CV, in English or French. No account, nothing to install. | Une façon ludique de créer un CV clair, en français ou en anglais. Sans compte, rien à installer. |
| start | Let's start | On commence |
| tagline | Build your CV, one small step at a time | Votre CV, un petit pas à la fois |
| resume | Continue where I left off | Reprendre où j'en étais |
| choose_language | Choose your language | Choisissez votre langue |
| menu | Menu | Menu |
| menu_fold | Make the menu smaller | Réduire le menu |
| menu_unfold | Make the menu bigger | Agrandir le menu |
| cv_fold | Hide your CV | Masquer votre CV |
| cv_unfold | Show your CV | Afficher votre CV |
| close | Close | Fermer |
| sound | Sound | Son |
| volume | Volume | Volume |
| skip_to_step | Skip to the step | Aller à l'étape |
| your_path | Your path | Votre parcours |
| questions | Questions | Questions |
| your_cv | Your CV | Votre CV |
| settings | Settings | Réglages |
| menu_market | Where you're applying | Où vous postulez |
| menu_market_hint | Sets the paper size, dates and wording. | Définit le format de papier, les dates et le vocabulaire. |
| menu_copy | Keep a copy | Garder une copie |
| menu_copy_hint | It's one small file. Open it on another phone or computer to carry on there. | C'est un petit fichier. Ouvrez-le sur un autre téléphone ou ordinateur pour continuer. |
| menu_app | This app | Cette application |
| menu_app_more | Language, sound, calm mode | Langue, son, mode calme |
| menu_language | Language | Langue |
| calm_hint | Same steps, without points or confetti. | Mêmes étapes, sans points ni confettis. |
| motion_device | Your device already asks for this. | Votre appareil le demande déjà. |
| not_found | This page doesn't exist. | Cette page n'existe pas. |
| back_home | Back to the start | Retour à l'accueil |

**Journey words** (added at CP4 for review: small screen words the sections below did not name. Rows marked † copy answers already written in sections 4, 6, 9 and 15.)

The `stage_` and `part_` names are the CV's own headings (section 17), so the app and the CV always use the same words (R-79).

| Key | English | Français |
|---|---|---|
| stage_0 | Start | Début |
| stage_1 | Name and contact | Nom et coordonnées |
| stage_2 | Work Experience | Expérience professionnelle |
| stage_3 | Skills | Compétences |
| stage_4 | Education | Formation |
| stage_5 | Languages and Certifications | Langues et certifications |
| stage_6 | Profile | Profil |
| stage_7 | Download | Téléchargement |
| path_next | Next step | Prochaine étape |
| path_done | Done | Fait |
| path_later | Later | Plus tard |
| path_count | Step {n} of 8 | Étape {n} sur 8 |
| back_title | Good to see you | Content de vous revoir |
| next_only | Next: {next}. | Ensuite : {next}. |
| path_again | Look again | Revoir |
| path_open | Open this step | Ouvrir cette étape |
| about_0 | Two quick questions, then we're off. | Deux petites questions, puis c'est parti. |
| about_1 | Your name and how to reach you. | Votre nom et comment vous joindre. |
| about_2 | Jobs, volunteering, projects: it all counts. | Emplois, bénévolat, projets : tout compte. |
| about_3 | Find the skills you already have. | Trouvez les compétences que vous avez déjà. |
| about_4 | School and courses. | Études et formations. |
| about_5 | Languages and certificates. | Langues et certificats. |
| about_6 | A few sentences for the top of your CV. We write them last. | Quelques phrases pour le haut de votre CV. On les écrit à la fin. |
| about_7 | A last check, then download your CV. | Une dernière vérification, puis téléchargez votre CV. |
| on_cv | On your CV | Sur votre CV |
| on_cv_part | On your CV: {part} | Sur votre CV : {part} |
| steps_left | {n, plural, one {Last small step} other {# small steps left}} | {n, plural, one {Dernier petit pas} other {Encore # petits pas}} |
| next_up | Next: {name} | Ensuite : {name} |
| intro_work | Here's an example. | Voici un exemple. |
| intro_skills | There are three kinds of skills. | Il y a trois types de compétences. |
| kind_hint | Paid or not, it counts. | Payée ou non, chaque expérience compte. |
| world_hint | Pick the closest one, or two. | Choisissez le plus proche, ou deux. |
| more_tasks_hint | Tap what you did. If nothing fits, just continue. | Touchez ce que vous avez fait. Si rien ne correspond, continuez. |
| lines_full | Your CV shows 4 tasks here. We keep the others, and you can swap them later. | Votre CV montre 4 tâches ici. Nous gardons les autres, et vous pourrez les échanger plus tard. |
| panel_job | This job | Cet emploi |
| panel_exp | This experience | Cette expérience |
| panel_full | Full CV | CV complet |
| panel_pick | Your pick goes here | Votre choix ira ici |
| panel_title | Your job title goes here | Votre titre de poste ira ici |
| panel_role | Your role goes here | Votre rôle ira ici |
| panel_then | Then where and when | Puis le lieu et les dates |
| panel_where | Where and when | Lieu et dates |
| panel_leads | This leads to tasks like | Cela mène à des tâches comme |
| panel_choose | You choose what goes on your CV. | Vous choisissez ce qui va sur votre CV. |
| panel_first | Your first task goes here | Votre première tâche ira ici |
| panel_next | Your next task goes here | Votre prochaine tâche ira ici |
| panel_room | Room for {n} more after this | Encore de la place pour {n} après celle-ci |
| panel_tabs | Your experiences | Vos expériences |
| panel_new | New | Nouvelle |
| panel_change | Change | Modifier |
| panel_tasks | Your tasks | Vos tâches |
| save_return | Save and go back | Enregistrer et revenir |
| panel_skills_empty | Your picks go here | Vos choix iront ici |
| panel_places | {n} of {max} places | {n, plural, one {# place} other {# places}} sur {max} |
| panel_places_full | Full: {max} of {max} places | Complet : {max} places sur {max} |
| panel_mix | You picked {n}. This is a mix of {max}. We keep the others. | Vous en avez choisi {n}. Voici un mélange de {max}. Nous gardons les autres. |
| panel_kept | You picked {n}. These are the ones you chose. We keep the others. | Vous en avez choisi {n}. Voici ceux que vous avez retenus. Nous gardons les autres. |
| panel_choose_best | Choose your {max} | Choisir vos {max} |
| panel_may | Next, you say which ones you really did. | Ensuite, vous direz lesquelles vous avez vraiment faites. |
| panel_may_more | And {n} more. | Et {n} de plus. |
| picked_world | This helps us suggest tasks. You choose which ones go on your CV. | Cela nous aide à proposer des tâches. Vous choisirez celles qui iront sur votre CV. |
| picked_can | We'll ask about these tasks first. You choose which ones go on your CV. | Nous commencerons par ces tâches. Vous choisirez celles qui iront sur votre CV. |
| picked_skills | We'll keep these. Later, you choose what goes on your CV. | Nous les gardons. Plus tard, vous choisirez ce qui ira sur votre CV. |
| picked_many | You picked {n}. Your CV has room for {max}. You'll choose your best later. | Vous en avez choisi {n}. Votre CV a de la place pour {max}. Vous choisirez les meilleurs plus tard. |
| both_optional | Both are optional. | Les deux sont facultatifs. |
| links_hint | Add what you have. Recruiters often open these first. | Ajoutez ce que vous avez. En recrutement, on les ouvre souvent en premier. |
| links_ask_sales | Do you have a LinkedIn profile? | Avez-vous un profil LinkedIn ? |
| links_hint_sales | Add it if you have one. Recruiters often look there for sales jobs. | Ajoutez-le si vous en avez un. En vente, on le consulte souvent au recrutement. |
| link_site | Portfolio or website | Portfolio ou site Web · *France:* Portfolio ou site web |
| link_github | GitHub | GitHub |
| link_linkedin | LinkedIn | LinkedIn |
| result_time | About how many hours a week? (optional) | Environ combien d'heures par semaine ? (facultatif) |
| result_tasks | About what percentage finished? (optional) | Environ quel pourcentage a terminé ? (facultatif) |
| result_signups | By about what percentage? (optional) | D'environ quel pourcentage ? (facultatif) |
| result_faster | By about what percentage? (optional) | D'environ quel pourcentage ? (facultatif) |
| result_uptime | Online what percentage of the time? (optional) | En ligne quel pourcentage du temps ? (facultatif) |
| result_deploys | About how many times a week? (optional) | Environ combien de fois par semaine ? (facultatif) |
| result_cost | By about what percentage? (optional) | D'environ quel pourcentage ? (facultatif) |
| result_errors | By about what percentage? (optional) | D'environ quel pourcentage ? (facultatif) |
| result_easier | For about how many people? (optional) | Pour environ combien de personnes ? (facultatif) |
| result_sooner | About how many days sooner? (optional) | Environ combien de jours plus tôt ? (facultatif) |
| result_support | By about what percentage? (optional) | D'environ quel pourcentage ? (facultatif) |
| result_target | About what percentage of the target? (optional) | Environ quel pourcentage de l'objectif ? (facultatif) |
| result_above | Over by about what percentage? 120% of the target is 20. (optional) | Dépassé d'environ quel pourcentage ? 120 % de l'objectif, c'est 20. (facultatif) |
| result_growth | By about what percentage? (optional) | D'environ quel pourcentage ? (facultatif) |
| result_won | About what percentage of your proposals? (optional) | Environ quel pourcentage de vos propositions ? (facultatif) |
| result_clients | About how many new clients a year? (optional) | Environ combien de nouveaux comptes par an ? (facultatif) |
| result_meetings | About how many a month? (optional) | Environ combien par mois ? (facultatif) |
| result_loyal | About what percentage stayed? (optional) | Environ quel pourcentage est resté ? (facultatif) |
| result_more | By about what percentage? (optional) | D'environ quel pourcentage ? (facultatif) |
| result_referrals | About how many a year? (optional) | Environ combien par an ? (facultatif) |
| result_quicker | By about how many days? (optional) | D'environ combien de jours ? (facultatif) |
| result_team | About how many people on the team? (optional) | Environ combien de personnes dans l'équipe ? (facultatif) |
| result_help | Only a number you could explain in an interview. | Seulement un chiffre que vous pourriez expliquer en entrevue. · *France:* Seulement un chiffre que vous pourriez expliquer en entretien. |
| next_skills | Your skills | Vos compétences |
| next_did | What you did there | Ce que vous y avez fait |
| map_here | You are here | Vous êtes ici |
| section_done | Done: {name} | Terminé : {name} |
| map_last | We'll write this last | On l'écrira à la fin |
| map_optional | Optional | Facultatif |
| map_add_later | Add later | À ajouter plus tard |
| map_one_language | With only one language, this section stays off your CV. | Avec une seule langue, cette section n'apparaît pas sur votre CV. |
| part_contact | Name and contact | Nom et coordonnées |
| part_profile | Profile | Profil |
| part_work | Work Experience | Expérience professionnelle |
| part_volunteer | Volunteer Experience | Bénévolat |
| part_other | Other Experience | Autres expériences |
| part_education | Education | Formation |
| part_skills | Skills | Compétences |
| part_languages | Languages | Langues |
| part_certs | Certifications | Certifications |
| part_help_contact | Who you are and how to reach you | Qui vous êtes et comment vous joindre |
| part_help_profile | A few sentences about you | Quelques phrases sur vous |
| part_help_work | Your jobs and what you did there | Vos emplois et ce que vous y avez fait |
| part_help_volunteer | Your volunteer work | Vos activités bénévoles |
| part_help_other | School, clubs, family and projects | École, clubs, famille et projets |
| part_help_education | School and courses | Études et formations |
| part_help_skills | What you can do, what you know, how you work | Ce que vous savez faire, ce que vous connaissez, votre façon de travailler |
| part_help_languages | The languages you speak | Les langues que vous parlez |
| part_help_certs | First aid, licences and more | Secourisme, permis et autres |
| market_ca | Canada † | Canada |
| market_us | United States † | États-Unis |
| market_fr | France † | France |
| market_other | Somewhere else † | Ailleurs |
| example_name | Amina Diallo † | Amina Diallo |
| example_city | Montréal, QC † · *United States:* Chicago, IL | Montréal, QC · *France:* Lyon · *United States:* Chicago, IL |
| city_help | City is enough. No full address needed. † | La ville suffit. Pas besoin d'adresse complète. |
| example_phone | 514-555-0123 † · *United States:* 312-555-0123 | 514-555-0123 · *France:* 06 12 34 56 78 · *United States:* 312-555-0123 |
| example_email | amina.diallo@example.com | amina.diallo@example.com |
| email_tip | Tip: firstname.lastname@… looks more professional. Keep yours if you like it. † | Astuce : prenom.nom@… fait plus professionnel. Gardez la vôtre si elle vous plaît. |
| kind_paid | A paid job † | Un emploi payé |
| kind_volunteer | Volunteering † | Du bénévolat |
| kind_internship | An internship or placement | Un stage |
| kind_odd | Self-employed or odd jobs | Travail autonome ou petits contrats · *France:* Travail indépendant ou petits boulots |
| kind_family | Helping your family | De l'aide à votre famille |
| kind_school | A school project | Un projet scolaire |
| kind_team | A team or a club | Une équipe ou un club |
| kind_project | A personal project | Un projet personnel |
| world_stores | Stores and grocery stores | Magasins et épiceries · *France:* Magasins et supermarchés |
| world_food | Fast food, restaurants and cafés | Restauration rapide, restaurants et cafés |
| world_shops | Shops, cafés and restaurants | Commerces, cafés et restaurants |
| world_hotels | Hotels and tourism | Hôtels et tourisme |
| world_office | Reception, accounting and office work | Accueil, comptabilité et travail de bureau |
| world_tech | Computers and technology | Informatique et technologie |
| world_digital | Art, design and media | Art, design et médias |
| world_teaching | Teaching, camps and tutoring | Enseignement, camps et tutorat · *France:* Enseignement, centres de loisirs et soutien scolaire |
| world_childcare | Childcare | Garde d'enfants |
| world_health | Health and personal care | Santé et services à la personne |
| world_warehouse | Warehouses and factories | Entrepôts et usines |
| world_driving | Driving and delivery | Conduite et livraison |
| world_trades | Trades and construction | Métiers et construction · *France:* Artisanat et bâtiment |
| world_cleaning | Cleaning and maintenance | Nettoyage et entretien |
| world_nature | Farming, gardening and outdoors | Agriculture, jardinage et plein air |
| world_animals | Animal care | Soins aux animaux |
| world_beauty | Hair, beauty and wellness | Coiffure, beauté et bien-être |
| world_security | Security and public safety | Sécurité et protection du public |
| world_events | Movies, events and sports | Cinéma, événements et sport |
| world_events_volunteer | Events, sports and community | Événements, sport et communautaire |
| world_other | Something else | Autre chose |
| role_other | Something else | Autre chose |
| role_typed | Your role, in your own words | Votre rôle, dans vos mots |
| role_search_label | Your role, or what you did | Votre rôle, ou ce que vous faisiez |
| role_search_hint | Not sure? Type what you did. | Vous hésitez ? Écrivez vos tâches. |
| role_search_placeholder | e.g. cashier, washed dishes | ex. vaisselle, livraison |
| role_search_placeholder_stores | e.g. cashier, stocked shelves | ex. caisse, tablettes · *France:* ex. caisse, mise en rayon |
| role_search_placeholder_food | e.g. took orders, barista | ex. comptoir, barista |
| role_search_placeholder_shops | e.g. cashier, barista | ex. caisse, barista |
| role_search_placeholder_hotels | e.g. front desk, housekeeping | ex. réception, ménage |
| role_search_placeholder_office | e.g. receptionist, data entry | ex. réception, classement |
| role_search_placeholder_tech | e.g. web developer, IT support | ex. site Web, informatique · *France:* ex. site web, informatique |
| role_search_placeholder_digital | e.g. UX designer, video editor | ex. design UX, montage vidéo |
| role_search_placeholder_teaching | e.g. tutor, teaching assistant | ex. tutorat, aide aux devoirs |
| role_search_placeholder_childcare | e.g. babysitter, daycare | ex. garde d'enfants, garderie · *France:* ex. garde d'enfants, crèche |
| role_search_placeholder_health | e.g. caregiver, home care | ex. aide à domicile, soins |
| role_search_placeholder_warehouse | e.g. order picker, forklift | ex. cariste, emballage |
| role_search_placeholder_driving | e.g. delivery driver, courier | ex. livraison, conduite |
| role_search_placeholder_trades | e.g. painter, carpenter | ex. peinture, plomberie |
| role_search_placeholder_cleaning | e.g. cleaner, janitor | ex. ménage, entretien |
| role_search_placeholder_nature | e.g. gardener, farm worker | ex. ferme, récolte |
| role_search_placeholder_animals | e.g. dog walker, pet groomer | ex. refuge, toilettage |
| role_search_placeholder_beauty | e.g. hairdresser, salon | ex. coiffure, esthétique |
| role_search_placeholder_security | e.g. security guard, bouncer | ex. sécurité, surveillance |
| role_search_placeholder_events | e.g. movie theatre, coach | ex. cinéma, entraînement |
| role_matches_label | Suggested roles | Rôles suggérés |
| role_on_cv | Your CV will say | Votre CV indiquera |
| role_closest | Which job is closest? | Quel emploi s'en rapproche le plus ? |
| role_closest_hint | It decides which questions you get. | Il décide des questions que nous vous posons. |
| role_none | None of these | Aucun de ceux-là |
| role_swap | Use "{text}" instead | Mettre plutôt « {text} » |
| focus_hint | Pick the all-around option, or choose 1 to 2 specific tracks. | Choisissez l'option polyvalente, ou 1 à 2 spécialités. |
| focus_general | All-around {role} | Généraliste · {role} |
| focus_general_hint | Covers the main parts of this role. You'll pick your exact tasks next. | Couvre les principales facettes de ce rôle. Vous choisirez vos tâches exactes ensuite. |
| focus_general_ux | All-around UX / UI designer | Généraliste en design UX / UI |
| focus_general_ux_hint | Research, flows, visual UI, and handoff. You'll pick your exact tasks next. | Recherche, parcours, design visuel et transfert. Vous choisirez vos tâches exactes ensuite. |
| focus_general_dev | All-around software developer | Généraliste en développement logiciel |
| focus_general_dev_hint | Features, bugs, APIs, databases, and shipping. You'll pick your exact tasks next. | Fonctionnalités, bogues, API, bases de données et mise en ligne. Vous choisirez vos tâches exactes ensuite. · *France:* Fonctionnalités, bugs, API, bases de données et mise en ligne. Vous choisirez vos tâches exactes ensuite. |
| focus_general_webdev | All-around web developer | Généraliste en développement Web · *France:* Généraliste en développement web |
| focus_general_webdev_hint | Pages, styling, back-end links, and testing. You'll pick your exact tasks next. | Pages, mise en page, liens serveur et tests. Vous choisirez vos tâches exactes ensuite. |
| focus_general_sales | All-around sales representative | Généraliste en vente |
| focus_general_sales_hint | Finding clients, presenting, closing and follow-up. You'll pick your exact tasks next. | Prospection, présentation, conclusion et suivi. Vous choisirez vos tâches exactes ensuite. |
| focus_main | Main | Principal |
| focus_second | + Also | + Aussi |
| focus_outside_ux | Did you also work outside design? (optional) | Avez-vous aussi travaillé hors du design ? (facultatif) |
| focus_outside_dev | Did you also work outside coding? (optional) | Avez-vous aussi travaillé hors du code ? (facultatif) |
| focus_outside_hint | Pick up to 2. Adds an extra skill section if you wore another hat. | Choisissez-en jusqu'à 2. Ajoute une section de compétences si vous portiez un autre chapeau. · *France:* Choisissez-en jusqu'à 2. Ajoute une section de compétences si vous aviez une autre casquette. |
| also_ux | UI and UX design | Design UI et UX |
| also_dev | Front-end and coding | Développement et code |
| also_qa | Testing and QA | Tests et assurance qualité |
| also_data | Data and analytics | Données et analytique |
| also_pm | Project coordination | Coordination de projet |
| role_matches_count | {n, plural, =0 {No matching roles yet. You can use your own words.} one {1 matching role.} other {# matching roles.}} | {n, plural, =0 {Aucun rôle trouvé. Vous pouvez garder vos propres mots.} one {1 rôle trouvé.} other {# rôles trouvés.}} |
| role_name_later | Help me name it later | M'aider à le nommer plus tard |
| role_after_question | Based on what you did, which role fits best? | Selon ce que vous avez fait, quel rôle correspond le mieux ? |
| role_after_hint | Pick one, search another, or use your own words. | Choisissez-en un, cherchez-en un autre ou écrivez le vôtre. |
| role_picked_other_lang | Will appear on your CV as typed. You can add the other language on the CV page. | S'affichera tel quel sur votre CV. Vous pourrez ajouter l'autre langue sur la page CV. |
| role_clear_search | Clear search | Effacer la recherche |
| title_form | On your CV: | Sur votre CV : |
| place_label | Place (optional) | Lieu (facultatif) |
| place_example | Café du Coin, Montréal · *United States:* Corner Café, Chicago | Café du Coin, Montréal · *France:* Café du Coin, Lyon · *United States:* Corner Café, Chicago |
| start_label | Started | Début |
| end_label | Ended | Fin |
| month | Month | Mois |
| year | Year | Année |
| year_earlier | Earlier years | Années précédentes |
| year_later | Later years | Années suivantes |
| still_here | I still do this † | J'y suis encore |
| no_month | I don't remember the month † | Je ne me souviens plus du mois |
| another_yes | Yes, another one † | Oui, une autre |
| no_wrong | There's no wrong answer. † | Il n'y a pas de mauvaise réponse. |
| yes | Yes † | Oui |
| tools_none | None of these for now | Aucun pour l'instant |
| edu_done | Finished † | Terminé |
| edu_studying | Still studying † | En cours |
| edu_partial | I took some courses † | J'ai suivi une partie du programme |
| school_label | School | Établissement |
| program_label | Program (optional) | Programme (facultatif) |
| year_finished | Which year? | En quelle année ? |
| year_expected | Which year do you expect to finish? | En quelle année pensez-vous terminer ? |
| other_language | Another language | Une autre langue |
| no_certs | None for now † | Aucun pour l'instant |
| intro_example | Your best example | Votre meilleur exemple |
| intro_skills_pick | Up to 3 skills to show first | Jusqu'à 3 compétences à montrer en premier |
| goal | What you're looking for (optional) | Ce que vous cherchez (facultatif) |
| lt1_note | Less than a year? Leave this empty. Your example says more. | Moins d'un an ? Laissez ce choix vide. Votre exemple en dit plus. |
| another_example | Try another example | Essayer un autre exemple |
| edit_text | Edit the text | Modifier le texte |
| edit_line | Edit this line | Modifier cette ligne |
| edit_label | Your text | Votre texte |
| edit_done | Done | Terminé |
| use_suggestion | Use the suggested text | Reprendre le texte proposé |
| own_note | These are your own words. Your other answers won't change them. | Ce sont vos mots. Vos autres réponses ne les changeront pas. |
| read_edit | Read and edit my CV | Relire et modifier mon CV |
| change_title | Change your CV | Modifier votre CV |
| change_hint | Open a section to change an answer, start it over or delete it. | Ouvrez une section pour modifier une réponse, la recommencer ou la supprimer. |
| change_part | Change: {name} | Modifier : {name} |
| change_or_over | Change or start over | Modifier ou recommencer |
| ask_name | Name | Nom |
| ask_city | City | Ville |
| ask_phone | Phone | Téléphone |
| ask_email | Email | Courriel · *France:* E-mail |
| ask_links | Links | Liens |
| ask_kind | Type of experience | Type d'expérience |
| ask_title | Job title | Titre du poste |
| ask_tasks | Add or remove tasks | Ajouter ou retirer des tâches |
| ask_details | Details of your tasks | Détails de vos tâches |
| ask_tools | Tools | Outils |
| ask_topics | Knowledge | Connaissances |
| ask_skills | Skills on your CV | Compétences sur votre CV |
| ask_diploma | Diploma | Diplôme |
| ask_school | School and program | Établissement et programme |
| ask_status | Status and year | Situation et année |
| ask_languages | Your languages | Vos langues |
| ask_levels | Your levels | Vos niveaux |
| ask_certs | Your certifications | Vos certifications |
| ask_intro_job | Job and years | Emploi et années |
| ask_intro_example | Example and skills | Exemple et compétences |
| add_experience | Add an experience | Ajouter une expérience |
| add_school | Add a school | Ajouter un établissement |
| delete_experience | Delete this experience | Supprimer cette expérience |
| delete_school | Delete this school | Supprimer cet établissement |
| over_title | Start over: {name} | Recommencer : {name} |
| over_body | This clears your answers in this section, then asks you again. The rest of your CV stays. | Vos réponses dans cette section seront effacées, puis nous vous les redemanderons. Le reste de votre CV ne change pas. |
| delete_title | Delete: {name} | Supprimer : {name} |
| delete_body | This takes it off your CV, with your answers about it. The rest of your CV stays. | Cette partie sera retirée de votre CV, avec vos réponses à son sujet. Le reste de votre CV ne change pas. |
| delete_yes | Delete | Supprimer |
| keep_it | Keep it | Garder |
| basics | (basics) † | (notions) |
| lesson | Quick lesson | Petite leçon |
| tap_reveal | Tap the card to see the other side. | Touchez la carte pour voir l'autre côté. |
| tap_order | Tap them in the right order. | Touchez-les dans le bon ordre. |
| start_over | Start over | Recommencer |
| tap_problem | Tap the part that could cause trouble. | Touchez la partie qui pose problème. |
| true | True † | Vrai |
| false | False † | Faux |
| right | That's it. | C'est ça. |
| next_card | Next | Suivant |
| example_line | Your best lines will show up here. | Vos meilleures lignes apparaîtront ici. |
| example_name_line | Your name | Votre nom |
| example_contact | City \| phone \| email | Ville \| téléphone \| courriel · *France:* Ville \| téléphone \| e-mail |
| download_gate | Add your name and one experience line, and you can download. | Ajoutez votre nom et une ligne d'expérience, et vous pourrez télécharger. |
| pages | {n, plural, one {1 page} other {# pages}} | {n, plural, one {1 page} other {# pages}} |
| open_bad_file | This file isn't a Petit Pas copy. Your CV is unchanged. | Ce fichier n'est pas une copie de Petit Pas. Votre CV n'a pas changé. |
| copy_fallback | Copying didn't work here. The text is selected: press Ctrl+C, or ⌘+C on a Mac. | La copie n'a pas fonctionné ici. Le texte est sélectionné : appuyez sur Ctrl+C, ou ⌘+C sur Mac. |
| about | About Petit Pas | À propos de Petit Pas |
| privacy | Privacy | Confidentialité |
| credits | Sources and credits | Sources et mentions |
| full_cv | See the full CV | Voir le CV en entier |
| back_to_path | Back to the path | Retour au parcours |
| spell_title | Quick spelling check | Petite vérification de l'orthographe |
| spell_change | Change to "{word}" | Remplacer par « {word} » |
| spell_keep | Keep it as is | Garder tel quel |
| line_moved | {line}: {n} of {max} | {line} : {n} sur {max} |
| skills_count | {n} of {max} chosen | {n} sur {max} choisies |
| level_line | Your line | Votre ligne |
| no_skill_yet | No skills from this one yet. That's fine. | Pas de compétence pour celle-ci. Aucun souci. |
| skills_from | We found these in your answers. | On les a trouvées dans vos réponses. |
| skills_later | A detail or another card can help. | Un détail ou une autre carte peut aider. |
| know_hint | Tap only what you really used. | Touchez seulement ce que vous avez vraiment utilisé. |
| know_none | None of these | Rien de tout ça |
| pick_search_label | Find a tool | Chercher un outil |
| pick_search_placeholder | e.g. Excel, Canva, Python | ex. Excel, Canva, Python |
| pick_search_count | {n, plural, =0 {No match. You can add your own.} one {1 match.} other {# matches.}} | {n, plural, =0 {Aucun résultat. Vous pouvez ajouter le vôtre.} one {1 résultat.} other {# résultats.}} |
| pick_own | Add "{text}" | Ajouter « {text} » |
| pick_ads | Often in job ads | Souvent dans les offres d'emploi |
| pick_ads_hint | Often in job ads. Pick only what you've really used. | Souvent dans les offres d'emploi. Choisissez seulement ce que vous avez vraiment utilisé. |
| pick_added | You added | Vous avez ajouté |
| pick_count | {n, plural, one {1 picked} other {# picked}} | {n, plural, one {1 choix} other {# choix}} |
| best_hint | Your CV has room for {n}. Pick the ones you could talk about in an interview. | Votre CV a de la place pour {n}. Choisissez ceux dont vous pourriez parler en entrevue. · *France:* Votre CV a de la place pour {n}. Choisissez ceux dont vous pourriez parler en entretien. |
| best_count | {n} of {max} chosen | {n} sur {max} choisis |
| best_suggest | Suggest for me | Aidez-moi |
| best_suggested | A mix from each group. Change anything you like. | Un mélange de chaque groupe. Changez ce que vous voulez. |
| best_suggested_focus | Closest to your job first, then a mix. Change anything you like. | D'abord ce qui se rapproche de votre emploi, puis un mélange. Changez ce que vous voulez. |
| best_suggested_ads | Often in job ads first, then a mix. Change anything you like. | D'abord ce que demandent souvent les offres d'emploi, puis un mélange. Changez ce que vous voulez. |
| best_full | All set. To swap, take one off first. The others stay saved. | C'est complet. Pour changer, retirez-en un d'abord. Les autres restent enregistrés. |
| pick_topics_hint | Pick as many as you like. The basics count. | Choisissez-en autant que vous voulez. Les bases comptent. |
| pick_used_hint | Pick the ones you could talk about. | Choisissez ceux dont vous pourriez parler. |
| pick_can_hint | Tap one to see what recruiters call it. | Touchez une phrase pour voir son nom en recrutement. |
| pick_can_groups_hint | Open a group, then tap what you can do. | Ouvrez un groupe, puis touchez ce que vous savez faire. |
| pick_can_depth | How far have you taken it? (optional) | À quel point l'avez-vous fait ? (facultatif) |
| depth_tried | Tried it in a course or small project | Essayé dans un cours ou un petit projet |
| depth_solo | Did it on my own on a real project | Fait en autonomie sur un vrai projet |
| depth_owned | Owned it or helped others with it | Pris en charge ou aidé d'autres personnes |
| pick_strong_hint | Pick up to 3. Job ads often call these "soft skills". | Choisissez-en jusqu'à 3. Les offres d'emploi parlent souvent de « savoir-être ». |
| pick_strong_proof | Where do people see that most? (optional) | Où est-ce que les gens le remarquent le plus ? (facultatif) |
| one_time | Think of one time you did this. | Pensez à une fois où vous l'avez fait. |
| pick_left | You also picked these | Vous avez aussi choisi |
| pick_left_hint | Add one only if you have an example in mind. | Ajoutez-en seulement si vous avez un exemple en tête. |
| type_practical | Practical skills | Compétences pratiques |
| type_practical_is | What I can do | Ce que je sais faire |
| type_knowledge | Knowledge | Connaissances |
| type_knowledge_is | What I know | Ce que je connais |
| type_personal | Personal skills | Compétences personnelles |
| type_personal_is | How I work | Ma façon de travailler |

**Roadmap details** (the small steps each stop opens, PRD R-91: a drawing and a name, nothing more. `s2_1` is the first step of stage 2. Only the three skill types have a second line, `_more`, because their names are not clear alone)

| Key | English | Français |
|---|---|---|
| s0_1 | Where you'll apply | Où vous postulez |
| s0_2 | The language of your CV | La langue de votre CV |
| s1_1 | Your name | Votre nom |
| s1_2 | Your city | Votre ville |
| s1_3 | Phone and email | Téléphone et courriel · *France:* Téléphone et e-mail |
| s2_1 | Something you've done | Une expérience |
| s2_2 | Where and when | Où et quand |
| s2_3 | What you did there | Ce que vous y avez fait |
| s2_4 | The skills it shows | Les compétences que ça montre |
| s3_1 | Practical skills | Compétences pratiques |
| s3_1_more | What I can do | Ce que je sais faire |
| s3_2 | Knowledge | Connaissances |
| s3_2_more | What I know | Ce que je connais |
| s3_3 | Personal skills | Compétences personnelles |
| s3_3_more | How I work | Ma façon de travailler |
| s3_4 | Your skill list | Votre liste de compétences |
| s4_1 | Your highest level | Votre plus haut niveau |
| s4_2 | Your school | Votre établissement |
| s4_3 | The year | L'année |
| s5_1 | Languages you speak | Les langues que vous parlez |
| s5_2 | How well | Votre niveau |
| s5_3 | Certificates | Vos certificats |
| s6_1 | Your experience | Votre expérience |
| s6_2 | Your best example | Votre meilleur exemple |
| s6_3 | Your skills | Vos compétences |
| s7_1 | A last check | Une dernière vérification |
| s7_2 | Your CV as a PDF | Votre CV en PDF |
| s7_3 | Plain text | Texte brut |

**Roadmap, one level deeper** (opens under a small step, PRD R-92: one example, nothing more. One example person, a babysitter, for every stage. The app asks about knowledge only for some jobs, so s3_2 comes from IT support. The `_cv` words of stages 1 to 6 are exactly what the app writes: `tests/unit/road.test.ts` checks them)

| Key | English | Français |
|---|---|---|
| example | Example | Exemple |
| s0_1_cv | Canada · *United States:* United States | Canada · *France:* France · *United States:* États-Unis |
| s0_2_cv | English | Français |
| s1_1_cv | Amina Diallo | Amina Diallo |
| s1_2_cv | Montréal, QC · *United States:* Chicago, IL | Montréal, QC · *France:* Lyon · *United States:* Chicago, IL |
| s1_3_cv | 514-555-0123 \| amina.diallo@example.com · *United States:* 312-555-0123 \| amina.diallo@example.com | 514-555-0123 \| amina.diallo@example.com · *France:* 06 12 34 56 78 \| amina.diallo@example.com · *United States:* 312-555-0123 \| amina.diallo@example.com |
| s2_1_cv | Babysitter | Gardienne d'enfants ou Gardien d'enfants · *France:* Baby-sitter |
| s2_2_cv | Local family, 2023 – 2025 | Famille du quartier, 2023 à 2025 · *France:* Famille du quartier, 2023 – 2025 |
| s2_3_cv | Cared for 2 or 3 children, including meals and homework | Garde de 2 ou 3 enfants : repas et devoirs |
| s2_4_cv | Childcare | Garde d'enfants |
| s3_1_cv | Homework help | Aide aux devoirs |
| s3_2_cv | Protecting personal information | Protection des renseignements personnels · *France:* Protection des données personnelles |
| s3_3_cv | Calm under pressure | Sang-froid |
| s3_4_cv | Childcare, Homework help | Garde d'enfants, aide aux devoirs |
| s4_1_cv | High school diploma | Diplôme d'études secondaires (DES) · *France:* Baccalauréat · *United States:* Diplôme d'études secondaires |
| s4_2_cv | Maple High School | École des Érables · *France:* Lycée des Tilleuls |
| s4_3_cv | 2023 | 2023 |
| s5_1_cv | English, Spanish | Français, Espagnol |
| s5_2_cv | Spanish: Intermediate | Espagnol : intermédiaire |
| s5_3_cv | Babysitting course · *United States:* Babysitting certification | Cours de gardiens avertis · *France:* PSC1 (prévention et secours civiques) · *United States:* Certification en garde d'enfants |
| s6_1_cv | Babysitter with 1 to 2 years of experience… | Gardienne d'enfants avec 1 à 2 ans d'expérience… · *France:* Baby-sitter avec 1 à 2 ans d'expérience… |
| s6_2_cv | Cared for 2 or 3 children, including meals | Exemple : garde de 2 ou 3 enfants : repas |
| s6_3_cv | Skilled in childcare and homework help | Compétences clés : garde d'enfants et aide aux devoirs |
| s7_1_cv | Your phone number is there | Votre numéro de téléphone est là |
| s7_2_cv | Amina-Diallo-CV-EN.pdf · *United States:* Amina-Diallo-Resume-EN.pdf | Amina-Diallo-CV-FR.pdf |
| s7_3_cv | To paste into an online job form | À coller dans un formulaire en ligne |


---

## 4. Stages 0 and 1: questions

| Step | Folio asks (EN / FR) | Answers |
|---|---|---|
| S0.1 | The first hello (section 2) | Start screen: tagline, "Let's start", buttons "English" / « Français » for the app. Then Folio's hello on its own screen, with the privacy line |
| S0.2 | Where are you applying? / Où allez-vous postuler ? | Canada · United States / États-Unis · France · Somewhere else / Ailleurs |
| S0.3 | Which language for your CV? You can switch later. / Dans quelle langue sera votre CV ? Vous pourrez changer plus tard. | English · Français. The default matches the app language |
| S1.1 | What's your name, as you want it on your CV? / Quel nom voulez-vous sur votre CV ? | Typed. Example: "Amina Diallo" |
| S1.2 | Which city do you live in? / Dans quelle ville habitez-vous ? | Typed. Example: "Montréal, QC" · *France:* « Lyon ». Help: "City is enough. No full address needed." / « La ville suffit. Pas besoin d'adresse complète. » |
| S1.3 | What phone number should recruiters call? / À quel numéro peut-on vous joindre ? | Typed. Example: "514-555-0123" · *France:* « 06 12 34 56 78 » |
| S1.4 | And your email? / Et votre courriel ? · *France:* Et votre adresse e-mail ? | Typed. If it looks playful: "Tip: firstname.lastname@… looks more professional. Keep yours if you like it." / « Astuce : prenom.nom@… fait plus professionnel. Gardez la vôtre si elle vous plaît. » |

---

## 5. Lessons

*Not shown in the app for now (the user's decision, 22 Dec 2026). Kept here so they can come back.*

Each lesson has 3 items (R-15) and ends with an outro line from Folio. Feedback appears after the choice (R-16). "Not quite" uses the amber panel.

### L1. What a CV is really for · À quoi sert vraiment un CV

| # | Type | English | Français |
|---|---|---|---|
| 1 | Tap to reveal | Front: A CV has one job. → Back: To get you an interview. Not to tell your whole life. | Recto : Un CV a une seule mission. → Verso : Vous obtenir une entrevue. Pas raconter toute votre vie. · *France:* Verso : Vous obtenir un entretien. Pas raconter toute votre vie. |
| 2 | Tap to reveal | Front: The first look is quick. → Back: So clear, short lines win. We'll write them together. | Recto : Le premier coup d'œil est rapide. → Verso : Des lignes claires et courtes font la différence. On les écrit ensemble. |
| 3 | Tap to reveal | Front: Your everyday life counts. → Back: Jobs, school, clubs, helping family: they all show skills. | Recto : Votre quotidien compte. → Verso : Emplois, école, clubs, aide à la famille : tout ça montre des compétences. |
| Outro | | That's it. Let's start with the easy part. | C'est tout. On commence par le plus facile. |

### L2. Keep or cut? · On garde ou on enlève ?

Two-way sort. Buttons: Keep / Cut · On garde / On enlève.

| # | Item (EN / FR) | Answer | Reason (EN / FR) |
|---|---|---|---|
| 1 | Your city / Votre ville | Keep | Recruiters like to know where you are. City is enough. / On aime savoir où vous êtes. La ville suffit. |
| 2 | Your photo / Votre photo | Cut | Canada: Photos aren't expected here, and they can invite bias. France: It's optional. We leave it out to keep things fair and simple. / Canada : Ce n'est pas l'usage ici, et cela peut créer des biais. France : C'est facultatif. On la laisse de côté pour rester simple et équitable. |
| 3 | Your social insurance number / Votre numéro d'assurance sociale · *France:* Votre numéro de sécurité sociale · *United States:* Your Social Security number / Votre numéro de sécurité sociale | Cut | Never on a CV. Keep it private. / Jamais sur un CV. Gardez-le pour vous. |
| Outro | | | You just sorted like a recruiter. / Vous venez de trier comme une recruteuse ou un recruteur. |

### L3. Your life counts · Votre vécu compte

True or false. Buttons: True / False · Vrai / Faux.

| # | Statement (EN / FR) | Answer | Reason (EN / FR) |
|---|---|---|---|
| 1 | Only paid jobs count on a CV. / Seuls les emplois payés comptent sur un CV. | False | Volunteering, school projects and helping family show real skills too. / Le bénévolat, les projets scolaires et l'aide à la famille montrent aussi de vraies compétences. |
| 2 | Looking after your siblings every week can show responsibility. / Garder vos frères et sœurs chaque semaine peut montrer votre sens des responsabilités. | True | It takes reliability and planning. Recruiters know that. / Cela demande de la fiabilité et de l'organisation. En recrutement, on le sait. |
| 3 | If it had no job title, it wasn't real work. / Sans titre de poste, ce n'était pas du vrai travail. | False | What you did matters more than what it was called. / Ce que vous avez fait compte plus que le nom qu'on lui donnait. |
| Outro | | | So let's find what you've done. / Alors, voyons ce que vous avez fait. |

### L4. Spot the better bullet · Trouvez la meilleure phrase

A or B. "Not quite" opens with something kind about the other choice.

| # | A | B | Better | Reason |
|---|---|---|---|---|
| 1 | Responsible for customers / Responsable de la clientèle | Served 40 to 60 customers a day in a busy café / Accueil et service de 40 à 60 personnes par jour dans un café animé | B | We can picture it. Numbers and places do that. / On peut l'imaginer. Les chiffres et les lieux servent à ça. |
| 2 | Responsible for social media / Responsable des réseaux sociaux | Posted 3 times a week for a student club and grew it from 50 to 200 followers / Publication de 3 messages par semaine pour une association étudiante : passage de 50 à 200 abonnés | B | It shows what you did and what changed. / On voit ce que vous avez fait et ce qui a changé. |
| 3 | Trained 3 new team members on the cash register / Formation de 3 nouvelles recrues à la caisse | Helped with training / Aide pour la formation | A | A clear action, and we know who and how many. / Une action claire, et on sait qui et combien. |
| Not quite | | | | Good eye for short lines! But {answer} wins because we can picture it. / C'est vrai que l'autre est plus courte ! Mais {answer} l'emporte, parce qu'on peut l'imaginer. |
| Outro | | | | Clear and concrete wins. Yours will be too. / Clair et concret, ça gagne. Les vôtres le seront aussi. *(added at CP4)* |

### L5. Numbers make it real · Un chiffre, et tout change

Fill the gap. Every item accepts "I don't know" as fine.

| # | Sentence (EN / FR) | Chips | Best | Reason |
|---|---|---|---|---|
| 1 | Served ___ customers a day / Accueil de ___ personnes par jour | lots of · about 50 · I don't know / beaucoup de · environ 50 · je ne sais pas | about 50 | "About" is honest and specific. "Lots" is vague. / « Environ » est honnête et précis. « Beaucoup » reste flou. |
| 2 | Trained ___ new coworkers / Formation de ___ nouvelles recrues | some · 3 / quelques · 3 | 3 | Even a small number helps people picture it. / Même un petit chiffre aide à imaginer. |
| 3 | Answered calls ___ / Réponse aux appels ___ | sometimes · every day / parfois · tous les jours | every day | How often shows reliability. No sales figures needed. / La fréquence montre la fiabilité. Pas besoin de chiffres de vente. |
| "I don't know" | | | | That's fine. The line still works without a number. / Pas de souci. La ligne fonctionne aussi sans chiffre. |
| Outro | | | | Ranges and "about" work well. Let's add yours. / Une fourchette ou un « environ », ça marche très bien. Ajoutons les vôtres. *(added at CP4)* |

### L6. Skill or empty word? · Compétence ou mot vide ?

Two-way sort. Buttons: Skill / Empty word · Compétence / Mot vide. The French items differ on purpose: each language has its own empty words.

| # | English item | Answer | French item | Answer | Reason (EN / FR) |
|---|---|---|---|---|---|
| 1 | Hard-working | Empty word | Dynamique | Mot vide | Everyone says it. A line that shows it works better. / Tout le monde le dit. Une ligne qui le montre fonctionne mieux. |
| 2 | Conflict resolution | Skill | Résolution de conflits | Compétence | It names something you can do. / Cela nomme quelque chose que vous savez faire. |
| 3 | Microsoft Excel | Skill | Microsoft Excel | Compétence | Recruiters search for tools by name. / En recrutement, on cherche les outils par leur nom. |
| Outro | | | | | Skills are things you can show. Let's find yours. / Une compétence, ça se montre. Trouvons les vôtres. |

### L7. What the software sees · Ce que voit le logiciel

Spot the problem. Each item shows a small CV drawing with 3 tappable areas.

**Area names** (read aloud by screen readers; added at CP4): item 1: The name at the top / Le nom en haut · The side column / La colonne de côté · The main column / La colonne principale. Item 2: The page header / L'en-tête de page · The work experience / L'expérience · The skills / Les compétences. Item 3: The job title / Le titre du poste · The dates / Les dates · The stars / Les étoiles.

| # | Picture | Problem area | Reason (EN / FR) |
|---|---|---|---|
| 1 | A CV with a side column of skills | The side column | Some software reads straight across and mixes columns. One column is safest. / Certains logiciels lisent d'un bord à l'autre et mélangent les colonnes. Une seule colonne, c'est plus sûr. |
| 2 | Contact details inside the page header | The header | Some software skips headers. Contact details go in the page itself. / Certains logiciels ignorent l'en-tête. Les coordonnées vont dans la page. |
| 3 | "Excel ★★★★☆" | The stars | Software can't read stars. It can search for the word "Excel". / Un logiciel ne lit pas les étoiles. Il peut chercher le mot « Excel ». |
| Outro | | | Good news: your CV already avoids all three. / Bonne nouvelle : votre CV évite déjà ces trois pièges. |

### L8. An intro that shows your work · Un profil qui montre votre travail

| # | Type | English | Français |
|---|---|---|---|
| 1 | Put in order | "Barista with 1 to 2 years of experience in cafés" → "Trained new staff on the espresso machine" → "Skilled in cash handling and food safety". Reason: Who you are, then an example, then your skills. | « Barista avec 1 à 2 ans d'expérience dans des cafés » → « Exemple : formation de l'équipe à la machine à espresso » → « Compétences clés : gestion de la caisse et hygiène alimentaire ». Raison : qui vous êtes, puis un exemple, puis vos compétences. |
| 2 | A or B | A: I am a hard-working person who loves people. B: Barista with 1 to 2 years of experience in cafés. Trained new staff on the espresso machine. → **B**. Reason: B shows; A only claims. | A : Je suis une personne travaillante qui aime les gens. B : Barista avec 1 à 2 ans d'expérience dans des cafés. Exemple : formation de l'équipe à la machine à espresso. → **B**. Raison : B montre ; A affirme seulement. · *France:* A : Je suis une personne motivée qui aime le contact. |
| 3 | True or false | Your intro should be long. → **False**. A few short sentences are plenty. | Votre profil doit être long. → **Faux**. Quelques phrases courtes suffisent. |
| Outro | | Now let's write yours. I've already got ideas from your answers. | À vous maintenant. J'ai déjà des idées grâce à vos réponses. |

---

## 6. Stage 2 questions

| Step | Folio asks (EN / FR) | Answers |
|---|---|---|
| S2.0 | Each experience has three parts. / Chaque expérience a trois parties. | Off for now (29 Dec 2026). Only before the first experience, before S2.1. One sheet with three notes (R-93): `s2_1` to `s2_3`. Hint: `intro_work` |
| S2.1 | What kind of experience do you want to add? / Quel genre d'expérience voulez-vous ajouter ? | Eight choices (R-94), in this order: `kind_paid`, `kind_internship`, `kind_odd`, `kind_volunteer`, `kind_family`, `kind_school`, `kind_team`, `kind_project`. Hint: `kind_hint` (R-108) |
| S2.2 | What type of work was it? / Dans quel domaine avez-vous travaillé ? | A paid job. It asks for the kind of work, not the employer: "Where did you work?" confused people. Hint: `world_hint`, and `picked_world` above "Continue" once a place is picked, where the live panel can't be seen (R-109, R-110: `panel_…`). The places `world_…` (R-95): all 18 for a job, 12 for volunteering, 6 for a personal project. "Not sure" / « Je ne sais pas trop » → universal deck |
| S2.2v | What type of volunteer work was it? / Dans quel domaine avez-vous fait du bénévolat ? | The same question, for volunteering |
| S2.2i | What type of work did you do in your internship? / Dans quel domaine avez-vous fait votre stage ? | The same question, for an internship |
| S2.2p | What was your project about? / Sur quoi portait votre projet ? | The same question, for a personal project |
| S2.2o | What type of activity was it? / Dans quel domaine était cette activité ? | The same question, for "I'm not sure". Not asked for family, school or a team: the answer already says it (R-94) |
| S2.3 | What was your job title? / Quel était votre poste ? | Role chips from the deck (section 8). "Something else" opens a typed field. In a French CV, a small choice follows: "On your CV: {feminine} · {masculine}" / « Sur votre CV : {féminin} · {masculin} » |
| S2.3v | What was your role as a volunteer? / Quel était votre rôle comme bénévole ? | The same question, for volunteering |
| S2.3i | What was your role during your internship? / Quel était votre rôle pendant votre stage ? | The same question, for an internship |
| S2.3p | What was your role in this project? / Quel était votre rôle dans ce projet ? | The same question, for a personal or school project |
| S2.3h | What was your role in your family? / Quel était votre rôle auprès de votre famille ? | The same question, for helping family |
| S2.3o | What was your role in this activity? / Quel était votre rôle dans cette activité ? | The same question, for something else |
| S2.3b | What best describes your work in this role? / Qu'est-ce qui décrit le mieux votre travail dans ce rôle ? | Only when the picked role has tracks (all-around broad option, 1–2 tracks, plus optional outside-role hats) |
| S2.3c | Where can people see your work? / Où peut-on voir votre travail ? | Only for a role of the UX, software or sales kit, once (R-118, R-124). Typed, all optional. Designers: portfolio, LinkedIn. Developers: GitHub, LinkedIn, portfolio. Sales: LinkedIn only, with its own question (`links_ask_sales`). Hint: `links_hint`. Examples: `aminadiallo.com`, `github.com/aminadiallo`, `linkedin.com/in/aminadiallo` |
| S2.4 | Where and when did you have this job? / Où et quand avez-vous occupé cet emploi ? | Hint: `both_optional`. Place (typed). Start and end: month and year buttons. "I still do this" / « J'y suis encore ». "I don't remember the month" / « Je ne me souviens plus du mois » |
| S2.4v | Where and when did you volunteer? / Où et quand avez-vous fait ce bénévolat ? | The same question, for volunteering |
| S2.4i | Where and when did you do your internship? / Où et quand avez-vous fait votre stage ? | The same question, for an internship |
| S2.4p | Where and when did you work on this project? / Où et quand avez-vous travaillé sur ce projet ? | The same question, for a personal or school project |
| S2.4h | Where and when did you help your family? / Où et quand avez-vous aidé votre famille ? | The same question, for helping family |
| S2.4o | Where and when did you do this activity? / Où et quand avez-vous fait cette activité ? | The same question, for something else |
| S2.4b | Which tools have you used? / Quels outils avez-vous déjà utilisés ? | Only with a role kit: the kit's tool groups (section 8.7), one open at a time, as many as they like. The search box finds every tool in sections 10.2 and 10.6, and takes a tool we don't have |
| S2.4e | What have you learned about? / Quels sujets connaissez-vous un peu ? | Only with a role kit: the kit's topic groups (section 8.7), as many as they like. Comes right after S2.4b |
| S2.4f | Which tools are your best? / Quels sont vos meilleurs outils ? | Asked at S3.4b, after all the jobs, or here from "Choose your 8" in the live panel (R-113), and only with more tools picked than the CV has room for: those tools, up to 8 with one job or 6 with more, and "Suggest for me" |
| S2.4g | Which topics do you know best? / Quels sujets connaissez-vous le mieux ? | Asked at S3.5e, after all the jobs, or here from "Choose your 8" in the live panel (R-113), and only with more topics picked than the CV has room for: those topics, up to 8 with one job, 6 with two or 4 with more, and "Suggest for me" |
| S2.4c | What can you do, even a little? / Que savez-vous faire, même un peu ? | Only with a role kit: the sentences in section 8.7, plus "I'm not sure" |
| S2.4d | What do people count on you for? / Sur quoi peut-on compter avec vous ? | Only with a role kit, once: the sentences in section 10.1, up to 3, plus "I'm not sure" |
| S2.5 | Did you do this at this job? / Avez-vous fait cela dans cet emploi ? | Sort deck |
| S2.5m | Did you do anything else? / Avez-vous fait autre chose ? | After the cards: the next tasks as a list to tick, five at a time, with `more_tasks_hint` (R-116) |
| S2.5v | Did you do this as a volunteer? / Avez-vous fait cela comme bénévole ? | The same question, for volunteering |
| S2.5i | Did you do this during your internship? / Avez-vous fait cela pendant votre stage ? | The same question, for an internship |
| S2.5p | Did you do this for this project? / Avez-vous fait cela pour ce projet ? | The same question, for a personal or school project |
| S2.5h | Did you do this for your family? / Avez-vous fait cela pour votre famille ? | The same question, for helping family |
| S2.5o | Did you do this during this activity? / Avez-vous fait cela pendant cette activité ? | The same question, for something else |
| S2.6 | Add one or two details. / Ajoutez un ou deux détails. | Chip rows. On the first question about one event, the hint is `one_time` (R-107) |
| S2.7 | Which skills do you want on your CV? / Quelles compétences mettre sur votre CV ? | One row for each skill: its name, and under it the person's own answer that shows it. One tap adds it, another takes it off (R-102) |
| S2.8 | Want to add another experience? / Voulez-vous ajouter une autre expérience ? | Yes, another one / Oui, une autre · Not now / Pas maintenant |

---

## 7. Shared chip rows

Rows used by many cards. Card-only rows are listed with their deck.

### often · How often? · À quelle fréquence ?

English pattern: `[ {often}]`. French pattern: `[, {often}]`. Proof: repetition for every chip except "Now and then".

| Chip | En (CV text) | Fr (CV text) |
|---|---|---|
| occasional | on occasion · label: Now and then | à l'occasion · label: De temps en temps |
| weekly | every week | chaque semaine |
| several | several times a week | plusieurs fois par semaine |
| shift | on every shift · label: Every shift | à chaque quart de travail · label: À chaque quart · *France:* à chaque service · label: À chaque service |
| daily | daily · label: Every day | au quotidien · label: Tous les jours |

### when · When? · Quand ?

English: `[ {when}]`. French: `[, {when}]`.

| Chip | En | Fr |
|---|---|---|
| rush | during busy periods · label: When it was busy | pendant les périodes d'achalandage · label: Quand c'était plein · *France:* aux heures d'affluence |
| weekends | on weekends | les fins de semaine · *France:* le week-end |
| evenings | on evening and night shifts · label: Evenings or nights | en soirée et de nuit · label: Le soir ou la nuit |
| bilingual | in English and French | en français et en anglais |
| twolang | in two languages | en deux langues |

### team · Who with? · Avec qui ?

English: `[ {team}]`. French: `[, {team}]`.

| Chip | En | Fr |
|---|---|---|
| solo | independently · label: On my own | en autonomie · label: En autonomie |
| small | in a team of 2 to 5 · label: Team of 2 to 5 | au sein d'une équipe de 2 à 5 personnes · label: Équipe de 2 à 5 |
| large | in a team of 6 or more · label: Team of 6 or more | au sein d'une équipe de 6 personnes ou plus · label: Équipe de 6 ou plus |

### perDay · How many a day? · Combien par jour ?

Proof: scale for 20 and up. This row has named forms because the unit changes with the card.

| Chip (label EN / FR) | En forms | Fr forms |
|---|---|---|
| v10 · 10 to 20 / 10 à 20 | customers: 10 to 20 customers a day · forCustomers: for 10 to 20 customers a day · orders: 10 to 20 orders a day · calls: 10 to 20 calls a day | dePersonnes: de 10 à 20 personnes par jour · pourPersonnes: pour 10 à 20 personnes par jour · deCommandes: de 10 à 20 commandes par jour · deAppels: de 10 à 20 appels par jour |
| v20 · 20 to 50 / 20 à 50 | same forms with "20 to 50" | same forms with « 20 à 50 » |
| v50 · 50 to 100 / 50 à 100 | same forms with "50 to 100" | same forms with « 50 à 100 » |
| v100 · More than 100 / Plus de 100 | customers: more than 100 customers a day · forCustomers: for more than 100 customers a day · orders: more than 100 orders a day · calls: more than 100 calls a day | dePersonnes: de plus de 100 personnes par jour · pourPersonnes: pour plus de 100 personnes par jour · deCommandes: de plus de 100 commandes par jour · deAppels: de plus de 100 appels par jour |

### who · For whom? · Pour qui ?

| Chip | En | Fr forms |
|---|---|---|
| customers | customers | avec: avec la clientèle · a: à la clientèle |
| coworkers | coworkers | avec: avec des collègues · a: à des collègues |
| public | members of the public · label: The public | avec: avec le public · a: au public |
| children | children | avec: avec des enfants · a: à des enfants |
| older | older adults | avec: avec des personnes âgées · a: à des personnes âgées |
| students | students | avec: avec des élèves · a: à des élèves |

Choosing "customers" also adds `s.customer-service` as a skill signal.

### task.result · What got better? · Qu'est-ce que ça a donné ?

The last question for the tasks of the UX, software and sales kits (R-118, R-124). One result, in words. Then the person may add a number: it is typed, kept with the choice, and written where `{n}` is. Cards that already ask for their own result (UX5, DV3) don't use this row. The results of SA4 and SA5 moved here (R-124); older CVs keep theirs. "Offered to" names the kits or the tasks that show the choice (R-120, R-121). Never more than six at once. Sales results never ask for an amount of money (R-29). "Fewer outages" takes a number with decimals: 99.9 and 99 are not the same.

| Chip | En (CV text) | Fr (CV text) | En, with a number | Fr, with a number | Offered to |
|---|---|---|---|---|---|
| tasks | helping more people complete their tasks · label: More people finished their task | ce qui a aidé plus de gens à terminer leur tâche · label: Plus de gens ont terminé leur tâche | helping about {n}% of people complete their tasks | ce qui a aidé environ {n} % des gens à terminer leur tâche | ux |
| signups | increasing sign-ups · label: More sign-ups | ce qui a augmenté les inscriptions · label: Plus d'inscriptions | increasing sign-ups by about {n}% | ce qui a augmenté les inscriptions d'environ {n} % | ux |
| faster | cutting response time · label: Faster responses | ce qui a réduit le temps de réponse · label: Des réponses plus rapides | cutting response time by about {n}% | ce qui a réduit le temps de réponse d'environ {n} % | DV6, DV7, DV11, DV13, DV14, DV15 |
| uptime | improving uptime · label: Fewer outages | ce qui a amélioré la disponibilité du service · label: Moins de pannes | keeping the service online {n}% of the time | ce qui a assuré une disponibilité de {n} % | DV10, DV11, DV12, DV13, DV14, DV15, DV16 |
| deploys | letting the team release more often · label: More frequent releases | ce qui a permis à l'équipe de déployer plus souvent · label: Des mises en ligne plus fréquentes | letting the team release about {n} times a week | ce qui a permis à l'équipe de déployer environ {n} fois par semaine | DV10, DV11, DV14, DV15, DV16 |
| cost | cutting costs · label: Lower costs | ce qui a réduit les coûts · label: Des coûts plus bas | cutting costs by about {n}% | ce qui a réduit les coûts d'environ {n} % | DV7, DV10, DV11, DV13, DV14, DV16, DV17, DV18 |
| time | saving the team time · label: It saved time | ce qui a fait gagner du temps à l'équipe · label: On a gagné du temps | saving the team about {n} hours a week | ce qui a fait gagner environ {n} heures par semaine à l'équipe | ux, dev, SA6, SA7, SA11, SA12, SA13 |
| errors | reducing errors · label: Fewer errors | ce qui a réduit les erreurs · label: Moins d'erreurs | reducing errors by about {n}% | ce qui a réduit les erreurs d'environ {n} % | ux, dev, SA6, SA7, SA12 |
| easier | making the product easier to use · label: Easier to use | ce qui a facilité l'utilisation · label: Plus facile à utiliser | making it easier to use for about {n} people | ce qui a facilité l'utilisation pour environ {n} personnes | ux, DV1, DV2, DV4, DV5, DV6, DV8, DV9, AD1, AD2, AD3, AD4, DV13, DV18 |
| sooner | helping the team deliver sooner · label: We delivered sooner | ce qui a aidé l'équipe à livrer plus tôt · label: On a livré plus tôt | helping the team deliver about {n} days sooner | ce qui a aidé l'équipe à livrer environ {n} jours plus tôt | DV1, DV2, DV4, DV5, DV6, DV8, DV9, AD1, AD2, AD3, AD4, DV17 |
| support | reducing support requests · label: Fewer support requests | ce qui a réduit les demandes de soutien · label: Moins de demandes de soutien · *France:* ce qui a réduit les demandes de support · label: Moins de demandes de support | reducing support requests by about {n}% | ce qui a réduit les demandes de soutien d'environ {n} % · *France:* ce qui a réduit les demandes de support d'environ {n} % | ux, DV1, DV2, DV4, DV5, DV8, DV9, AD1, AD2, AD3, AD4, DV7, DV10, DV12, DV15 |
| target | meeting sales targets · label: I met my target | ce qui a permis d'atteindre les objectifs de vente · label: J'ai atteint mon objectif | reaching about {n}% of the sales target | ce qui a permis d'atteindre environ {n} % de l'objectif de vente | SA1, SA4, SA8, SA9, SA12 |
| above | going over sales targets · label: I beat my target | ce qui a permis de dépasser les objectifs de vente · label: J'ai dépassé mon objectif | going over sales targets by about {n}% | ce qui a permis de dépasser les objectifs de vente d'environ {n} % | SA1, SA3, SA4, SA8, SA9, SA16 |
| growth | increasing sales · label: Sales went up | ce qui a augmenté les ventes · label: Les ventes ont augmenté | increasing sales by about {n}% | ce qui a augmenté les ventes d'environ {n} % | SA4, SA8, SA9, SA10, SA11, SA14, SA16 |
| won | winning more deals · label: More deals won | ce qui a permis de conclure plus de ventes · label: Plus de ventes conclues | winning about {n}% of proposals | ce qui a permis de conclure environ {n} % des propositions | SA2, SA3, SA4, SA7, SA11, SA14, SA17 |
| clients | bringing in new clients · label: New clients | ce qui a attiré une nouvelle clientèle · label: Une nouvelle clientèle | bringing in about {n} new clients a year | ce qui a permis d'ouvrir environ {n} nouveaux comptes par an | SA1, SA3, SA4, SA9, SA15, SA17 |
| meetings | leading to more client meetings · label: More meetings | ce qui a mené à plus de rencontres avec la clientèle · label: Plus de rencontres · *France:* ce qui a mené à plus de rendez-vous avec la clientèle · label: Plus de rendez-vous | leading to about {n} client meetings a month | ce qui a mené à environ {n} rencontres par mois · *France:* ce qui a mené à environ {n} rendez-vous par mois | SA1, SA15 |
| loyal | building customer loyalty · label: They stayed | ce qui a contribué à fidéliser la clientèle · label: La clientèle est restée | keeping about {n}% of clients | ce qui a permis de garder environ {n} % de la clientèle | SA2, SA5, SA6, SA9, SA10, SA13 |
| more | leading to repeat sales · label: They bought again | ce qui a mené à de nouvelles ventes · label: De nouvelles ventes | increasing repeat sales by about {n}% | ce qui a augmenté les ventes à la clientèle existante d'environ {n} % | SA2, SA5, SA10, SA13, SA16 |
| referrals | leading to referrals · label: They told others | ce qui a mené à des recommandations · label: Des recommandations | leading to about {n} referrals a year | ce qui a mené à environ {n} recommandations par an | SA5, SA10, SA13, SA15 |
| quicker | shortening the sales cycle · label: Sales closed faster | ce qui a raccourci le cycle de vente · label: Des ventes conclues plus vite | shortening the sales cycle by about {n} days | ce qui a raccourci le cycle de vente d'environ {n} jours | SA2, SA3, SA6, SA7, SA17 |
| team | helping the team reach its target · label: The team met its target | ce qui a aidé l'équipe à atteindre son objectif · label: L'équipe a atteint son objectif | helping a team of about {n} people reach its target | ce qui a aidé une équipe d'environ {n} personnes à atteindre son objectif | SA4, SA8, SA11, SA12 |

### Tool rows

English and French: `[ {tool…}]`. Each chip adds the hard skill shown.

**Question:** Which tool? / Quel outil ?

| Row | Chip | En | Fr | Skill |
|---|---|---|---|---|
| tool.shops | pos | using a POS system · label: Cash register or POS | sur un système de point de vente · label: Caisse enregistreuse · *France:* sur un logiciel de caisse | h.pos |
| tool.shops | terminal | using a payment terminal | avec un terminal de paiement | h.payment-processing |
| tool.shops | scanner | using a handheld scanner | avec un lecteur optique · *France:* avec une douchette | h.inventory |
| tool.shops | espresso | using an espresso machine | avec une machine à espresso · *France:* avec une machine à expresso | h.barista |
| tool.office | outlook | in Outlook | dans Outlook | h.ms-outlook |
| tool.office | excel | in Excel | dans Excel | h.ms-excel |
| tool.office | word | in Word | dans Word | h.ms-word |
| tool.office | google | in Google Workspace | dans Google Workspace | h.google-workspace |
| tool.office | crm | in a customer database (CRM) | dans un logiciel de gestion de la clientèle (CRM) | h.crm |
| tool.design | canva | using Canva | avec Canva | h.canva |
| tool.design | photoshop | using Photoshop | avec Photoshop | h.photoshop |
| tool.design | figma | using Figma | avec Figma | h.figma |
| tool.video | capcut | using CapCut | avec CapCut | h.video-editing |
| tool.video | premiere | using Premiere Pro | avec Premiere Pro | h.video-editing |
| tool.video | imovie | using iMovie | avec iMovie | h.video-editing |
| tool.social | instagram | on Instagram | sur Instagram | h.social-media |
| tool.social | tiktok | on TikTok | sur TikTok | h.social-media |
| tool.social | facebook | on Facebook | sur Facebook | h.social-media |
| tool.social | linkedin | on LinkedIn | sur LinkedIn | h.social-media |
| tool.web | wordpress | using WordPress | avec WordPress | h.website-cms |
| tool.web | shopify | using Shopify | avec Shopify | h.website-cms |
| tool.web | wix | using Wix | avec Wix | h.website-cms |
| tool.code | htmlcss | with HTML and CSS | en HTML et CSS | h.html-css |
| tool.code | js | with JavaScript | en JavaScript | h.javascript |
| tool.code | python | with Python | en Python | h.python |
| tool.slides | powerpoint | using PowerPoint | avec PowerPoint | h.slides |
| tool.slides | gslides | using Google Slides | avec Google Slides | h.slides |
| tool.slides | canva | using Canva | avec Canva | h.canva |

---

## 8. Decks

Each deck lists its world tile, cards, card-only chip rows, roles and "I'm stuck" scenes (R-27). Cards are in "most common first" order (R-20). The NOC code shows where a card came from in Canada's occupation list, when it did.

### 8.1 Universal deck

**Tile:** Things almost everyone has done · Ce que presque tout le monde a fait. Shown as "Not sure" on the world screen, and mixed into every other deck from round 2.

| ID | Card front (En / Fr) | CV line | Rows | Skills |
|---|---|---|---|---|
| U01 | Someone was upset, and you calmed things down. / Une personne était contrariée, et vous avez apaisé la situation. | En: **Calmed / Calm** · `tense situations[ with {who}][ {often}][, {U01.result}]`<br>Fr: `Désamorçage de situations tendues[ {who@avec}][, {often}][, {U01.result}]` | who, often, U01.result | s.conflict-resolution, s.calm-under-pressure, s.active-listening |
| U02 | You showed someone new how things work. / Vous avez montré à une nouvelle personne comment les choses fonctionnent. | En: **Trained / Train** · `[{U02.count} ]new team members[ on {U02.topic}]`<br>Fr: `Formation {U02.count\|de} nouvelles recrues[ {U02.topic}]` | U02.count, U02.topic | s.mentoring, s.communication, s.patience |
| U03 | You fixed something that kept going wrong. / Vous avez réglé un problème qui revenait sans cesse. | En: **Solved / Solve** · `a recurring problem[ with {U03.what}][, {U03.result}]`<br>Fr: `Résolution d'un problème récurrent[ {U03.what}][, {U03.result}]` | U03.what, U03.result | s.problem-solving, s.initiative |
| U04 | You kept track of stock or supplies. / Vous suiviez les stocks ou les fournitures. | En: **Tracked / Track** · `stock and supplies[ {often}][, {U04.result}]`<br>Fr: `Suivi des stocks et des fournitures[, {often}][, {U04.result}]` | often, U04.result | h.inventory, s.organization, s.attention-to-detail |
| U05 | You covered for someone at short notice. / Vous avez remplacé quelqu'un à la dernière minute. | En: **Covered / Cover** · `for coworkers at short notice[ {often}]`<br>Fr: `Remplacement de collègues au pied levé[, {often}]` | often | s.reliability, s.adaptability |
| U06 | You explained something complicated in simple words. / Vous avez expliqué quelque chose de compliqué avec des mots simples. | En: **Explained / Explain** · `{U06.what\|complex information} in simple terms[ to {who}]`<br>Fr: `Explication claire {U06.what\|d'informations complexes}[ {who@a}]` | U06.what, who | s.communication, s.patience |
| U07 | You translated or helped someone with a language. / Vous avez traduit ou aidé quelqu'un avec une langue. | En: **Interpreted and translated / Interpret and translate** · `between languages[ for {U07.for}][ {often}]`<br>Fr: `Interprétation et traduction[ {U07.for}][, {often}]` | U07.for, often | h.translation, s.intercultural, s.communication |
| U08 | You were trusted with keys, cash or opening up. / On vous confiait les clés, la caisse ou l'ouverture. | En: **Trusted / Trusted** · `with {U08.what\|key responsibilities}[ {often}]`<br>Fr: `Responsable {U08.what\|de tâches de confiance}[, {often}]` | U08.what, often | s.reliability, s.responsibility |
| U09 | People came to you when things got hectic. / On venait vous voir quand c'était le chaos. | En: **Kept / Keep** · `the team organized[ {when}][, {U09.result}]`<br>Fr: `Coordination de l'équipe[, {when}][, {U09.result}]` | when, U09.result | s.calm-under-pressure, s.organization, s.leadership |
| U10 | You juggled several tasks at once. / Vous meniez plusieurs tâches de front. | En: **Handled / Handle** · `several tasks at once[ ({U10.mix})][ {when}]`<br>Fr: `Gestion simultanée de plusieurs tâches[ ({U10.mix})][, {when}]` | U10.mix, when | s.multitasking, s.time-management |
| U11 | You noticed a mistake before it became a problem. / Vous avez repéré une erreur avant qu'elle cause un problème. | En: **Caught / Catch** · `errors[ in {U11.where}] early, preventing problems`<br>Fr: `Repérage précoce d'erreurs[ {U11.where}], pour prévenir les problèmes` | U11.where | s.attention-to-detail |
| U12 | You came up with a better way to do something. / Vous avez trouvé une meilleure façon de faire quelque chose. | En: **Suggested / Suggest** · `a better way to {U12.what\|handle a routine task}[, {U12.result}]`<br>Fr: `Proposition d'une meilleure façon {U12.what\|d'effectuer une tâche courante}[, {U12.result}]` | U12.what, U12.result | s.initiative, s.creativity, s.problem-solving |
| U13 | You learned a new tool or task quickly. / Vous avez appris rapidement un nouvel outil ou une nouvelle tâche. | En: **Learned / Learn** · `new systems and procedures quickly[, then {U13.next}]`<br>Fr: `Apprentissage rapide de nouveaux outils et procédures[, puis {U13.next}]` | U13.next | s.learning-agility, s.adaptability |
| U14 | You pitched in when teammates were swamped. / Vous donniez un coup de main quand l'équipe était débordée. | En: **Supported / Support** · `teammates during heavy workloads[ {often}]`<br>Fr: `Soutien à l'équipe lors des périodes de surcharge[, {often}]` | often | s.teamwork, s.adaptability |
| U15 | You followed rules that really mattered: safety, hygiene or privacy. / Vous respectiez des règles importantes : sécurité, hygiène ou confidentialité. | En: **Applied / Apply** · `{U15.what\|workplace rules} consistently`<br>Fr: `Application rigoureuse {U15.what\|des règles de l'établissement}` | U15.what | s.reliability, s.attention-to-detail |
| U16 | You were the go-to person for something. / Vous étiez la personne vers qui on se tournait pour quelque chose. | En: **Served / Serve** · `as the go-to person for {U16.what\|questions from the team}`<br>Fr: `Personne-ressource pour {U16.what\|les questions de l'équipe}` · *France:* `Personne de référence pour {U16.what\|les questions de l'équipe}` | U16.what | s.responsibility, s.communication |

**Card-only rows**

| Row | Question (En / Fr) | Chips: En → Fr | Extra |
|---|---|---|---|
| U01.result | How did it end? / Comment ça s'est terminé ? | smooth: keeping service running smoothly → sans ralentir le service · satisfied: so people left satisfied → pour que chaque personne reparte satisfaite · escalate: bringing in a manager when needed → en faisant appel à la direction au besoin | |
| U02.count | How many people? / Combien de personnes ? | c1: 1 or 2 → d'une ou deux (label: 1 ou 2) · c3: 3 to 5 → de 3 à 5 (label: 3 à 5) · c6: more than 5 → de plus de 5 (label: Plus de 5) | c3, c6: proof (scale) |
| U02.topic | On what? / Sur quoi ? | daily: daily tasks → aux tâches quotidiennes (label: Tâches quotidiennes) · tools: tools and systems → aux outils et aux systèmes (label: Outils et systèmes) · safety: safety rules → aux règles de sécurité (label: Règles de sécurité) · service: customer service → au service à la clientèle (label: Service à la clientèle) · *France:* à la relation client (label: Relation client) | |
| U03.what | With what? / Avec quoi ? | schedule: the schedule → lié à l'horaire (label: L'horaire) · *France:* lié au planning (label: Le planning) · process: a work process → dans une procédure de travail (label: Une procédure) · equipment: equipment → lié à l'équipement (label: L'équipement) · files: files or software → lié aux fichiers ou aux logiciels (label: Fichiers ou logiciels) | |
| U03.result | What changed? / Qu'est-ce que ça a changé ? | time: saving the team time → ce qui a fait gagner du temps à l'équipe · mistakes: preventing repeat mistakes → pour éviter que les erreurs se répètent | |
| U04.result | What did it help with? / À quoi ça servait ? | shortages: preventing shortages → pour éviter les ruptures de stock · orders: placing orders when needed → avec passation des commandes au besoin | |
| U06.what | What did you explain? / Qu'avez-vous expliqué ? | products: products and prices → des produits et des prix (label: Produits et prix) · rules: rules and procedures → des règles et des procédures (label: Règles et procédures) · tech: technology → d'outils technologiques (label: Technologie) · forms: forms and paperwork → de formulaires et de documents administratifs (label: Formulaires et papiers) | |
| U07.for | For whom? / Pour qui ? | customers: customers → pour la clientèle · relatives: relatives → pour des proches · community: community members → pour des membres de la communauté | |
| U08.what | What exactly? / Quoi exactement ? | openclose: opening and closing the premises → de l'ouverture et de la fermeture (label: Ouverture et fermeture) · cash: the cash at closing → de la caisse à la fermeture (label: La caisse à la fermeture) · keys: the keys → des clés (label: Les clés) · lead: running the shift when the manager was away (label: Running the shift) → du quart de travail en l'absence de la gérance (label: Le quart, sans gérance) · *France:* de l'équipe en l'absence de la direction (label: L'équipe, sans direction) | All: proof (responsibility). Skills: openclose h.opening-closing · cash h.cash-reconciliation · lead s.leadership |
| U09.result | What did it give? / Qu'est-ce que ça a donné ? | nothing: so nothing was missed → sans aucun oubli · wait: keeping wait times short → en limitant l'attente | |
| U10.mix | Which tasks? / Lesquelles ? | front: phones, visitors and email → téléphone, accueil et courriels · *France:* téléphone, accueil et e-mails · service: orders, payments and cleaning → commandes, paiements et nettoyage · care: meals, homework and appointments → repas, devoirs et rendez-vous | |
| U11.where | Where? / Où ? | orders: orders → dans les commandes · invoices: invoices and payments → dans les factures et les paiements · schedules: schedules → dans les horaires · *France:* dans les plannings · documents: documents → dans des documents | |
| U12.what | A better way to…? / Une meilleure façon de… ? | space: organize the workspace → d'organiser l'espace de travail (label: Organiser l'espace) · routine: handle a routine task → d'effectuer une tâche courante (label: Une tâche courante) · info: share information with the team → de transmettre l'information à l'équipe (label: Partager l'information) | |
| U12.result | What happened? / Et ensuite ? | adopted: which the team adopted → adoptée par l'équipe · time: saving time → ce qui a fait gagner du temps | |
| U13.next | And then? / Et ensuite ? | trained: trained others on them · now: train others on them → formation d'autres personnes · extra: took on extra tasks · now: take on extra tasks → prise en charge de tâches supplémentaires | trained: skill s.mentoring |
| U15.what | Which rules? / Quelles règles ? | food: food safety rules → des règles d'hygiène et de salubrité alimentaires (label: Hygiène et salubrité) · *France:* des règles d'hygiène alimentaire (label: Hygiène alimentaire) · health: health and safety rules → des règles de santé et de sécurité (label: Santé et sécurité) · privacy: privacy and confidentiality rules → des règles de confidentialité (label: Confidentialité) · cash: cash handling procedures → des procédures de caisse (label: Procédures de caisse) | Skills: food h.food-safety · privacy s.discretion · cash h.cash-handling |
| U16.what | For what? / Pour quoi ? | newbies: questions from new staff → les questions des nouvelles recrues · tech: the computer and printer → l'ordinateur et l'imprimante · schedule: scheduling → les horaires · *France:* les plannings · stock: stock and orders → les stocks et les commandes | All: proof (responsibility). Skills: tech h.tech-support · schedule h.scheduling · stock h.inventory |

**"I'm stuck": a typical week**

| Scene (En / Fr) | Cards moved forward |
|---|---|
| Setting things up / La mise en place | U04, U08, U16 |
| Something goes wrong / Un imprévu | U03, U11, U01 |
| Someone needs help / Quelqu'un a besoin d'aide | U02, U06, U07, U14 |
| The busiest moment / Le moment le plus chargé | U09, U10, U05 |

**Sample lines for the reviewer**

- U01 + customers + several times a week + smooth → "Calmed tense situations with customers several times a week, keeping service running smoothly" / « Désamorçage de situations tendues avec la clientèle, plusieurs fois par semaine, sans ralentir le service »
- U02 + 3 to 5 + daily tasks → "Trained 3 to 5 new team members on daily tasks" / « Formation de 3 à 5 nouvelles recrues aux tâches quotidiennes »
- U08 with no chip → "Trusted with key responsibilities" / « Responsable de tâches de confiance »

### 8.2 Shops, cafés and restaurants · Commerces, cafés et restaurants

**Tile:** a café counter with a till. Kind hint: paid job.

| ID | Card front (En / Fr) | CV line | Rows | Skills |
|---|---|---|---|---|
| R01 | You served customers at the counter or at tables. / Vous serviez la clientèle au comptoir ou aux tables. | En: **Served / Serve** · `{perDay@customers\|customers}[ {when}]`<br>Fr: `Accueil et service {perDay@dePersonnes\|de la clientèle}[, {when}]` | perDay, when | s.customer-service, s.communication, h.table-service |
| R02 | You handled cash and card payments. / Vous encaissiez les paiements comptants et par carte. · *France:* Vous encaissiez les paiements en espèces et par carte. | En: **Processed / Process** · `cash and card payments[ {perDay@forCustomers}][ {tool.shops}]`<br>Fr: `Encaissement des paiements comptants et par carte[ {perDay@pourPersonnes}][ {tool.shops}]` · *France:* `Encaissement des paiements en espèces et par carte[ {perDay@pourPersonnes}][ {tool.shops}]` | perDay, tool.shops | h.cash-handling, h.payment-processing, s.attention-to-detail. NOC 65100 |
| R03 | You counted the cash at the end of a shift. / Vous faisiez la caisse à la fin du quart. · *France:* Vous faisiez la caisse à la fin de la journée. | En: **Balanced / Balance** · `the cash register at closing[ {often}][, {R03.result}]`<br>Fr: `Vérification de la caisse à la fermeture[, {often}][, {R03.result}]` · *France:* `Clôture de caisse en fin de journée[, {often}][, {R03.result}]` | often, R03.result | h.cash-reconciliation, s.reliability, s.attention-to-detail. NOC 65100 |
| R04 | You took orders and got them right. / Vous preniez les commandes sans vous tromper. | En: **Took / Take** · `{perDay@orders\|customer orders}[ {when}][ {tool.shops}]`<br>Fr: `Prise {perDay@deCommandes\|des commandes}[, {when}][ {tool.shops}]` | perDay, when, tool.shops | h.order-taking, s.active-listening, s.attention-to-detail |
| R05 | You restocked shelves or set up displays. / Vous remplissiez les tablettes ou montiez des présentoirs. · *France:* Vous faisiez la mise en rayon ou installiez des présentoirs. | En: **Restocked / Restock** · `shelves[ and {R05.extra}][ {often}]`<br>Fr: `Remplissage des tablettes[ et {R05.extra}][, {often}]` · *France:* `Mise en rayon[ et {R05.extra}][, {often}]` | R05.extra, often | h.stocking, s.organization |
| R06 | You helped customers choose the right product. / Vous aidiez la clientèle à choisir le bon produit. | En: **Advised / Advise** · `customers on {R06.what\|products}[, {R06.result}]`<br>Fr: `Conseil à la clientèle sur {R06.what\|les produits}[, {R06.result}]` | R06.what, R06.result | s.customer-service, s.communication, s.active-listening |
| R07 | You prepared food or drinks. / Vous prépariez des plats ou des boissons. | En: **Prepared / Prepare** · `{R07.what\|food and drinks}[ {when}][, {R07.rule}]`<br>Fr: `Préparation {R07.what\|de plats et de boissons}[, {when}][, {R07.rule}]` | R07.what, when, R07.rule | h.food-prep, s.time-management |
| R08 | You kept the place clean and safe. / Vous gardiez les lieux propres et sécuritaires. · *France:* Vous gardiez les lieux propres et sûrs. | En: **Kept / Keep** · `{R08.where\|the workplace} clean and safe[ {often}]`<br>Fr: `Entretien et salubrité {R08.where\|des lieux}[, {often}]` · *France:* `Nettoyage et hygiène {R08.where\|des locaux}[, {often}]` | R08.where, often | h.cleaning-standards, s.responsibility |
| R09 | You worked the busiest times without falling behind. / Vous teniez le rythme pendant les grosses périodes. | En: **Kept up with / Keep up with** · `high customer volumes[ {when}][ {team}]`<br>Fr: `Service rapide et efficace[, {when}][, {team}]` | when, team | s.calm-under-pressure, s.time-management, s.teamwork |
| R10 | You received deliveries or checked stock. / Vous receviez les livraisons ou vérifiiez les stocks. | En: **Received and checked / Receive and check** · `deliveries against orders[ {often}]`<br>Fr: `Réception et vérification des livraisons[, {often}]` | often | h.receiving, h.inventory, s.attention-to-detail |
| R11 | You checked ID or followed age rules. / Vous vérifiiez l'âge ou les pièces d'identité. | En: **Verified / Verify** · `customers' age for {R11.what\|age-restricted products}`<br>Fr: `Vérification de l'âge de la clientèle pour {R11.what\|les produits réglementés}` | R11.what | s.responsibility, s.attention-to-detail. NOC 65100 |
| R12 | You opened or closed the shop. / Vous ouvriez ou fermiez le commerce. | En: **Opened and closed / Open and close** · `{R12.place\|the business}[ {often}]`<br>Fr: `Ouverture et fermeture {R12.place\|de l'établissement}[, {often}]` | R12.place, often | h.opening-closing, s.reliability, s.responsibility |

**Card-only rows**

| Row | Question (En / Fr) | Chips: En → Fr | Extra |
|---|---|---|---|
| R03.result | How did it go? / Comment ça se passait ? | accurate: with accurate counts → sans écart de caisse | |
| R05.extra | Anything else? / Autre chose ? | displays: set up product displays · now: set up product displays → installation de présentoirs · rotation: rotated stock by date · now: rotate stock by date → rotation des produits selon les dates · deliveries: unloaded deliveries · now: unload deliveries → déchargement des livraisons | Skills: displays h.merchandising · rotation h.inventory · deliveries h.receiving |
| R06.what | On what? / Sur quoi ? | sizes: products and sizes → les produits et les tailles · menu: menu choices and allergies → le menu et les allergies · promos: promotions → les promotions · returns: returns and exchanges → les retours et les échanges | menu: skill h.food-safety |
| R06.result | What did it give? / Qu'est-ce que ça a donné ? | fit: helping them make the right choice → pour l'aider à faire le bon choix · addons: increasing add-on sales → avec hausse des ventes complémentaires | |
| R07.what | What did you make? / Qu'est-ce que vous prépariez ? | coffee: coffee and espresso drinks → de cafés et de boissons à base d'espresso (label: Cafés et espressos) · *France:* de cafés et de boissons à base d'expresso (label: Cafés et expressos) · sandwiches: sandwiches and simple dishes → de sandwichs et de plats simples (label: Sandwichs et plats simples) · hot: hot dishes during service → de plats chauds pendant le service (label: Plats chauds) · baked: desserts and baked goods → de desserts et de pâtisseries (label: Desserts et pâtisseries) | coffee: skill h.barista |
| R07.rule | Any rules? / Des règles ? | safety: following food safety rules → dans le respect des règles d'hygiène et de salubrité · *France:* dans le respect des règles d'hygiène | skill h.food-safety |
| R08.where | Where? / Où ? | dining: the dining room → de la salle à manger (label: La salle à manger) · *France:* de la salle (label: La salle) · kitchen: the kitchen → de la cuisine (label: La cuisine) · store: the store → du magasin (label: Le magasin) · washrooms: washrooms and common areas → des toilettes et des aires communes (label: Toilettes et aires communes) · *France:* des sanitaires et des espaces communs (label: Sanitaires et espaces communs) | |
| R11.what | For what? / Pour quoi ? | alcohol: alcohol → l'alcool · tobacco: tobacco and vaping products → les produits du tabac et de vapotage · lottery: lottery tickets → les billets de loterie | |
| R12.place | Which place? / Quel endroit ? | store: the store → du magasin (label: Le magasin) · cafe: the café → du café (label: Le café) · restaurant: the restaurant → du restaurant (label: Le restaurant) | |

**Roles** (R-40)

| ID | En | Fr: feminine · masculine |
|---|---|---|
| cashier | Cashier | Caissière · Caissier |
| sales | Sales associate | Conseillère aux ventes · Conseiller aux ventes · *France:* Conseillère de vente · Conseiller de vente |
| server | Server | Serveuse · Serveur |
| barista | Barista | Barista · Barista |
| cook | Cook | Cuisinière · Cuisinier |
| kitchen | Kitchen helper | Aide-cuisinière · Aide-cuisinier · *France:* Commis de cuisine · Commis de cuisine |
| host | Host | Hôtesse · Hôte · *France:* Hôtesse d'accueil · Hôte d'accueil |
| stock | Stock clerk | Préposée aux marchandises · Préposé aux marchandises · *France:* Employée libre-service · Employé libre-service |

**"I'm stuck": a typical shift**

| Scene (En / Fr) | Cards moved forward |
|---|---|
| Opening up / L'ouverture | R12, R05, R10 |
| The rush / Le coup de feu | R01, R04, R09, R02 |
| A customer needs something / Une demande de la clientèle | R06, R11, U01 |
| Closing time / La fermeture | R03, R08 |

**Sample lines**

- R01 + 50 to 100 + weekends → "Served 50 to 100 customers a day on weekends" / « Accueil et service de 50 à 100 personnes par jour, les fins de semaine » · *France:* « Accueil et service de 50 à 100 personnes par jour, le week-end »
- R07 + coffee + rush + safety → "Prepared coffee and espresso drinks during busy periods, following food safety rules" / « Préparation de cafés et de boissons à base d'espresso, pendant les périodes d'achalandage, dans le respect des règles d'hygiène et de salubrité »

### 8.3 Reception, accounting and office work · Accueil, comptabilité et travail de bureau

**Tile:** a desk with a phone and folders. Kind hint: paid job.

| ID | Card front (En / Fr) | CV line | Rows | Skills |
|---|---|---|---|---|
| O01 | You answered phones and welcomed visitors. / Vous répondiez au téléphone et accueilliez les gens. | En: **Welcomed visitors and handled / Welcome visitors and handle** · `{perDay@calls\|phone calls}[ {when}]`<br>Fr: `Accueil du public et gestion {perDay@deAppels\|des appels}[, {when}]` | perDay, when | h.phone-reception, s.communication, s.customer-service |
| O02 | You kept calendars and meetings organized. / C'est vous qui teniez les agendas et les réunions à jour. | En: **Managed / Manage** · `calendars and meetings[ for {O02.size}][ {tool.office}][ {often}]`<br>Fr: `Gestion des agendas et des réunions[ {O02.size}][ {tool.office}][, {often}]` | O02.size, tool.office, often | h.scheduling, s.organization |
| O03 | You typed, updated or checked data. / Vous saisissiez, mettiez à jour ou vérifiiez des données. | En: **Entered and updated / Enter and update** · `{O03.what\|data}[ {tool.office}][, {O03.result}]`<br>Fr: `Saisie et mise à jour {O03.what\|de données}[ {tool.office}][, {O03.result}]` | O03.what, tool.office, O03.result | h.data-entry, s.attention-to-detail |
| O04 | You sorted mail, files or documents. / Vous classiez le courrier, les dossiers ou les documents. | En: **Organized / Organize** · `{O04.what\|paper and digital files}[, {O04.result}]`<br>Fr: `Classement {O04.what\|de documents papier et numériques}[, {O04.result}]` | O04.what, O04.result | h.filing, s.organization |
| O05 | You wrote emails or simple documents. / Vous rédigiez des courriels ou des documents simples. · *France:* Vous rédigiez des e-mails ou des documents simples. | En: **Wrote / Write** · `{O05.what\|emails and documents}[ {when}]`<br>Fr: `Rédaction {O05.what\|de courriels et de documents}[, {when}]` · *France:* `Rédaction {O05.what\|d'e-mails et de documents}[, {when}]` | O05.what, when | s.communication, h.ms-word |
| O06 | You helped people by phone, email or chat. / Vous aidiez les gens par téléphone, courriel ou clavardage. · *France:* Vous aidiez les gens par téléphone, e-mail ou chat. | En: **Answered / Answer** · `customer questions by {O06.channel\|phone and email}[, {O06.result}]`<br>Fr: `Réponse aux demandes de la clientèle par {O06.channel\|téléphone et par courriel}[, {O06.result}]` · *France:* `Réponse aux demandes de la clientèle par {O06.channel\|téléphone et par e-mail}[, {O06.result}]` | O06.channel, O06.result | s.customer-service, s.communication, s.problem-solving |
| O07 | You handled invoices, receipts or petty cash. / Vous vous occupiez des factures, des reçus ou de la petite caisse. | En: **Processed / Process** · `{O07.what\|invoices and receipts}[ {tool.office}][ {often}]`<br>Fr: `Traitement {O07.what\|des factures et des reçus}[ {tool.office}][, {often}]` | O07.what, tool.office, often | h.bookkeeping-basics, s.attention-to-detail |
| O08 | You ordered office supplies. / Vous commandiez les fournitures de bureau. | En: **Ordered / Order** · `office supplies[ {often}][, {O08.result}]`<br>Fr: `Commande des fournitures de bureau[, {often}][, {O08.result}]` | often, O08.result | h.inventory, s.organization |
| O09 | You set up meetings, rooms or video calls. / Vous prépariez les réunions, les salles ou les visioconférences. | En: **Set up / Set up** · `{O09.what\|meetings and video calls}[ {tool.office}]`<br>Fr: `Préparation {O09.what\|des réunions et des visioconférences}[ {tool.office}]` | O09.what, tool.office | s.organization, s.planning |
| O10 | You took notes in meetings. / Vous preniez des notes pendant les réunions. | En: **Took and shared / Take and share** · `notes at[ {O10.freq}] team meetings`<br>Fr: `Prise de notes et suivi des décisions lors des réunions d'équipe[ {O10.freq}]` | O10.freq | h.minutes, s.attention-to-detail, s.communication |
| O11 | You handled private or sensitive information. / Vous traitiez des renseignements privés ou sensibles. · *France:* Vous traitiez des informations confidentielles. | En: **Handled / Handle** · `{O11.what\|confidential information} with discretion`<br>Fr: `Traitement confidentiel {O11.what\|de renseignements sensibles}` · *France:* `Traitement confidentiel {O11.what\|d'informations sensibles}` | O11.what | s.discretion, s.responsibility |
| O12 | You helped coworkers with computers or software. / Vous aidiez vos collègues avec l'informatique. | En: **Helped / Help** · `coworkers with {O12.what\|computer and software issues}`<br>Fr: `Soutien aux collègues {O12.what\|pour des problèmes informatiques}` | O12.what | h.tech-support, s.patience, s.problem-solving |

**Card-only rows**

| Row | Question (En / Fr) | Chips: En → Fr | Extra |
|---|---|---|---|
| O02.size | For how many people? / Pour combien de personnes ? | s5: a team of up to 5 (label: Up to 5) → d'une équipe de 5 personnes ou moins (label: 5 ou moins) · s15: a team of 6 to 15 (label: 6 to 15) → d'une équipe de 6 à 15 personnes (label: 6 à 15) · s16: more than 15 people (label: More than 15) → de plus de 15 personnes (label: Plus de 15) | s15, s16: proof (scale) |
| O03.what | What kind of data? / Quelles données ? | clients: customer records → de dossiers clients · invoices: orders and invoices → de commandes et de factures · inventory: inventory lists → de listes d'inventaire · *France:* d'inventaires · time: timesheets → de feuilles de temps · *France:* de relevés d'heures | |
| O03.result | How carefully? / Avec quel soin ? | check: double-checking for errors → avec double vérification | |
| O04.what | What did you organize? / Qu'est-ce que vous classiez ? | files: paper and digital files → de documents papier et numériques · mail: incoming mail → du courrier entrant · shared: shared folders → des dossiers partagés | |
| O04.result | What did it give? / Qu'est-ce que ça a donné ? | find: making documents easy to find → pour faciliter la recherche de documents · lost: reducing time spent looking for lost files → ce qui a réduit le temps perdu à chercher des fichiers égarés | |
| O05.what | What did you write? / Qu'est-ce que vous rédigiez ? | clients: clear emails to clients → de courriels clairs à la clientèle · *France:* d'e-mails clairs à la clientèle · letters: letters and forms → de lettres et de formulaires · notes: meeting notes → de notes de réunion · reports: simple reports → de rapports simples | notes: skill h.minutes |
| O06.channel | How? / Par quel moyen ? | phone: phone → téléphone · email: email → courriel · *France:* e-mail · chat: live chat → clavardage · *France:* chat · all: phone, email and chat → téléphone, courriel et clavardage · *France:* téléphone, e-mail et chat | |
| O06.result | What did it give? / Qu'est-ce que ça a donné ? | escalate: passing complex cases to the right person → avec transfert des cas complexes à la bonne personne · first: solving most questions on first contact → avec résolution de la plupart des demandes dès le premier contact | |
| O07.what | What exactly? / Quoi exactement ? | invoices: invoices → des factures · expenses: expense receipts → des reçus de dépenses · *France:* des notes de frais · petty: petty cash → de la petite caisse · suppliers: supplier payments → des paiements aux fournisseurs | |
| O08.result | What did it give? / Qu'est-ce que ça a donné ? | budget: staying within budget → dans le respect du budget · never: so the team never ran out → pour éviter toute rupture | |
| O09.what | What did you set up? / Qu'est-ce que vous prépariez ? | rooms: meeting rooms → des salles de réunion · video: video calls → des visioconférences · events: events and training sessions → d'événements et de formations | Skills: video h.video-calls · events h.event-planning |
| O10.freq | How often? / À quelle fréquence ? | weekly: weekly → hebdomadaires (label: Chaque semaine) · monthly: monthly → mensuelles (label: Chaque mois) | weekly: proof (repetition) |
| O11.what | What kind? / De quel type ? | clients: client files → de dossiers clients · payroll: payroll information → de données de paie · medical: medical information → de renseignements médicaux · *France:* de données médicales | |
| O12.what | With what? / Avec quoi ? | printers: printers and computers → pour les imprimantes et les ordinateurs · accounts: email and accounts → pour la messagerie et les comptes · files: Excel and shared files → pour Excel et les fichiers partagés | files: skill h.ms-excel |

**Roles**

| ID | En | Fr: feminine · masculine |
|---|---|---|
| receptionist | Receptionist | Réceptionniste · Réceptionniste |
| admin | Administrative assistant | Adjointe administrative · Adjoint administratif · *France:* Assistante administrative · Assistant administratif |
| clerk | Office clerk | Commis de bureau · Commis de bureau · *France:* Employée de bureau · Employé de bureau |
| data | Data entry clerk | Commis à la saisie de données · Commis à la saisie de données · *France:* Opératrice de saisie · Opérateur de saisie |
| csr | Customer service agent | Agente de service à la clientèle · Agent de service à la clientèle · *France:* Conseillère clientèle · Conseiller clientèle |
| intern | Office intern | Stagiaire en administration · Stagiaire en administration |

**"I'm stuck": a typical day**

| Scene (En / Fr) | Cards moved forward |
|---|---|
| Morning at the desk / Le matin au bureau | O01, O02, O04 |
| The inbox / La boîte de réception | O05, O06, O03 |
| Behind the scenes / En coulisses | O07, O08, O09, O10 |
| Helping out / Un coup de main | O12, O11, U16 |

**Sample line**

- O02 + 6 to 15 + Outlook + daily → "Managed calendars and meetings for a team of 6 to 15 in Outlook daily" / « Gestion des agendas et des réunions d'une équipe de 6 à 15 personnes dans Outlook, au quotidien »

### 8.4 Digital and creative · Numérique et création

**Tile:** a laptop with a paintbrush. Kind hint: something else (often unpaid). Deck-level row `digital.for` is shared by D01 and D02.

| ID | Card front (En / Fr) | CV line | Rows | Skills |
|---|---|---|---|---|
| D01 | You posted on social media for a group or business. / Vous publiiez sur les médias sociaux pour un groupe ou une entreprise. · *France:* Vous publiiez sur les réseaux sociaux pour un groupe ou une entreprise. | En: **Created and posted / Create and post** · `content for {digital.for\|a social media account}[ {tool.social}][ {often}][, {D01.result}]`<br>Fr: `Création et publication de contenu pour {digital.for\|un compte de médias sociaux}[ {tool.social}][, {often}][, {D01.result}]` · *France:* `Création et publication de contenu pour {digital.for\|un compte de réseaux sociaux}[ {tool.social}][, {often}][, {D01.result}]` | digital.for, tool.social, often, D01.result | h.social-media, h.content-creation, s.creativity |
| D02 | You designed posters, flyers or graphics. / Vous conceviez des affiches, des dépliants ou des visuels. · *France:* Vous conceviez des affiches, des flyers ou des visuels. | En: **Designed / Design** · `{D02.what\|graphics}[ {tool.design}][ for {digital.for}]`<br>Fr: `Conception {D02.what\|de visuels}[ {tool.design}][ pour {digital.for}]` | D02.what, tool.design, digital.for | h.graphic-design, s.creativity |
| D03 | You took or edited photos. / Vous preniez ou retouchiez des photos. | En: **Took and edited / Take and edit** · `photos[ of {D03.what}][ {tool.design}]`<br>Fr: `Prise et retouche de photos[ {D03.what}][ {tool.design}]` | D03.what, tool.design | h.photography, h.photo-editing, s.creativity |
| D04 | You filmed or edited videos. / Vous filmiez ou montiez des vidéos. | En: **Filmed and edited / Film and edit** · `{D04.what\|short videos}[ {tool.video}]`<br>Fr: `Tournage et montage {D04.what\|de courtes vidéos}[ {tool.video}]` | D04.what, tool.video | h.video-editing, h.content-creation |
| D05 | You updated a website or online store. / Vous mettiez à jour un site Web ou une boutique en ligne. · *France:* Vous mettiez à jour un site web ou une boutique en ligne. | En: **Updated / Update** · `{D05.what\|a website}[ {tool.web}]`<br>Fr: `Mise à jour {D05.what\|d'un site Web}[ {tool.web}]` · *France:* `Mise à jour {D05.what\|d'un site web}[ {tool.web}]` | D05.what, tool.web | h.website-cms |
| D06 | You built a web page or wrote some code. / Vous avez créé une page Web ou écrit du code. · *France:* Vous avez créé une page web ou écrit du code. | En: **Built / Build** · `{D06.what\|a web page}[ {tool.code}]`<br>Fr: `Création {D06.what\|d'une page Web}[ {tool.code}]` · *France:* `Création {D06.what\|d'une page web}[ {tool.code}]` | D06.what, tool.code | s.problem-solving, s.learning-agility |
| D07 | Friends or family asked you to fix their tech. / Vos proches vous demandaient de régler leurs problèmes d'informatique. | En: **Set up and troubleshot / Set up and troubleshoot** · `computers and phones[ for {D07.for}]`<br>Fr: `Installation et dépannage d'ordinateurs et de téléphones[ {D07.for}]` | D07.for | h.computer-setup, h.tech-support, s.patience |
| D08 | You wrote texts for the web. / Vous rédigiez des textes pour le Web. · *France:* Vous rédigiez des textes pour le web. | En: **Wrote / Write** · `{D08.what\|web content}[ {when}]`<br>Fr: `Rédaction {D08.what\|de contenu Web}[, {when}]` · *France:* `Rédaction {D08.what\|de contenu web}[, {when}]` | D08.what, when | h.copywriting, s.communication |
| D09 | You made presentations or slide decks. / Vous prépariez des présentations. | En: **Created / Create** · `presentations[ for {D09.for}][ {tool.slides}]`<br>Fr: `Création de présentations[ {D09.for}][ {tool.slides}]` | D09.for, tool.slides | s.communication, s.creativity |
| D10 | You moderated a group chat or online community. / Vous modériez une discussion de groupe ou une communauté en ligne. | En: **Moderated / Moderate** · `{D10.what\|an online community}[ of {D10.size}]`<br>Fr: `Modération {D10.what\|d'une communauté en ligne}[ ({D10.size})]` | D10.what, D10.size | h.community-management, s.conflict-resolution, s.communication |
| D11 | You tested apps or reported bugs. / Vous testiez des applications ou signaliez des bogues. · *France:* Vous testiez des applications ou signaliez des bugs. | En: **Tested and reported bugs in / Test and report bugs in** · `{D11.what\|apps and websites}`<br>Fr: `Test {D11.what\|d'applications et de sites Web} et signalement de bogues` · *France:* `Test {D11.what\|d'applications et de sites web} et signalement de bugs` | D11.what | h.software-testing, s.attention-to-detail, s.problem-solving |
| D12 | You ran a small online side project. / Vous gériez un petit projet en ligne. | En: **Ran / Run** · `{D12.what\|an online side project}[, {D12.result}]`<br>Fr: `Gestion {D12.what\|d'un projet en ligne}[, {D12.result}]` | D12.what, D12.result | s.initiative, s.responsibility, h.content-creation |

**Card-only and deck rows**

| Row | Question (En / Fr) | Chips: En → Fr | Extra |
|---|---|---|---|
| digital.for | For whom? / Pour qui ? | business: a small business → une petite entreprise · club: a student club → une association étudiante · community: a community group → un organisme communautaire · *France:* une association de quartier · personal: a personal account → un compte personnel | |
| D01.result | What changed? / Qu'est-ce que ça a changé ? | growth: growing the number of followers → avec une hausse du nombre d'abonnés · engagement: increasing likes and comments → avec une hausse des interactions | |
| D02.what | What did you design? / Qu'est-ce que vous conceviez ? | posters: posters and flyers → d'affiches et de dépliants · *France:* d'affiches et de flyers · socialgfx: social media graphics → de visuels pour les médias sociaux · *France:* de visuels pour les réseaux sociaux · logos: logos → de logos · slides: presentations → de présentations | |
| D03.what | Photos of what? / Des photos de quoi ? | products: products → de produits · events: events → d'événements · people: people → de personnes | |
| D04.what | What kind of videos? / Quelles vidéos ? | social: short videos for social media → de courtes vidéos pour les médias sociaux · *France:* de courtes vidéos pour les réseaux sociaux · events: event videos → de vidéos d'événements · tutorials: tutorials → de tutoriels | |
| D05.what | What exactly? / Quoi exactement ? | pages: a website's pages → des pages d'un site Web · *France:* des pages d'un site web · store: an online store's products → des produits d'une boutique en ligne · blog: a blog → d'un blogue · *France:* d'un blog | |
| D06.what | What did you build? / Qu'avez-vous créé ? | site: a personal website → d'un site Web personnel · *France:* d'un site web personnel · app: a simple web app → d'une application Web simple · *France:* d'une application web simple · game: a game or a bot → d'un jeu ou d'un robot conversationnel · *France:* d'un jeu ou d'un bot | |
| D07.for | For whom? / Pour qui ? | relatives: relatives → pour des proches · neighbours: neighbours → pour le voisinage (label: Le voisinage) · office: a small office → pour un petit bureau | |
| D08.what | What did you write? / Qu'est-ce que vous rédigiez ? | product: product descriptions → de descriptions de produits · *France:* de fiches produits · blog: blog posts → d'articles de blogue · *France:* d'articles de blog · newsletter: captions and newsletters → de légendes et d'infolettres · *France:* de légendes et de newsletters | newsletter: skill h.email-marketing |
| D09.for | For what? / Pour quoi ? | school: class projects → pour des projets scolaires · club: a club or event → pour un club ou un événement · business: a small business → pour une petite entreprise | |
| D10.what | Where? / Où ? | discord: a Discord server → d'un serveur Discord · fbgroup: a Facebook group → d'un groupe Facebook · groupchat: a group chat → d'une discussion de groupe | |
| D10.size | How big? / Quelle taille ? | s100: up to 100 members → jusqu'à 100 membres · s1000: 100 to 1,000 members → 100 à 1 000 membres · sbig: more than 1,000 members → plus de 1 000 membres | s1000, sbig: proof (scale) |
| D11.what | What did you test? / Qu'avez-vous testé ? | mobile: mobile apps → d'applications mobiles · games: video games → de jeux vidéo · sites: websites → de sites Web · *France:* de sites web | |
| D12.what | What was it? / C'était quoi ? | shop: an online shop → d'une boutique en ligne · youtube: a YouTube channel → d'une chaîne YouTube · podcast: a podcast → d'un balado · *France:* d'un podcast · newsletter: a newsletter → d'une infolettre · *France:* d'une newsletter | |
| D12.result | What did you handle? / De quoi vous occupiez-vous ? | allround: handling content, orders and customer messages → de la création de contenu aux messages de la clientèle | |

**Roles**

| ID | En | Fr: feminine · masculine |
|---|---|---|
| social | Social media assistant | Gestionnaire de médias sociaux · Gestionnaire de médias sociaux · *France:* Community manager · Community manager |
| creator | Content creator | Créatrice de contenu · Créateur de contenu |
| designer | Graphic designer | Graphiste · Graphiste |
| video | Video editor | Monteuse vidéo · Monteur vidéo |
| support | IT support assistant | Technicienne en soutien informatique · Technicien en soutien informatique · *France:* Technicienne support informatique · Technicien support informatique |
| webdev | Junior web developer | Développeuse Web junior · Développeur Web junior · *France:* Développeuse web junior · Développeur web junior |
| freelance | Freelancer | Travailleuse autonome · Travailleur autonome · *France:* Freelance · Freelance |
| project | Personal project | Projet personnel · Projet personnel |

**"I'm stuck": a project day**

| Scene (En / Fr) | Cards moved forward |
|---|---|
| Planning content / Planifier du contenu | D01, D08, D09 |
| Making visuals / Créer des visuels | D02, D03, D04 |
| Building things / Construire | D05, D06, D11 |
| Helping and running things / Aider et gérer | D07, D10, D12, U06 |

### 8.5 School, clubs and first jobs · École, clubs et premiers emplois

**Tile:** a backpack and a ball. Kind hint: something else.

| ID | Card front (En / Fr) | CV line | Rows | Skills |
|---|---|---|---|---|
| S01 | You worked on a group project. / Vous avez fait un travail d'équipe. · *France:* Vous avez fait un projet de groupe. | En: **Completed / Complete** · `a group project[ {S01.size}][, responsible for {S01.role}]`<br>Fr: `Réalisation d'un projet collectif[ {S01.size}][, {S01.role}]` | S01.size, S01.role | s.teamwork |
| S02 | You presented in front of a class or group. / Vous avez fait une présentation devant une classe ou un groupe. | En: **Gave / Give** · `presentations to {S02.audience\|groups}[ ({S02.size})]`<br>Fr: `Présentations orales devant {S02.audience\|des groupes}[ ({S02.size})]` | S02.audience, S02.size | h.public-speaking, s.communication |
| S03 | You helped organize an event. / Vous avez aidé à organiser un événement. | En: **Helped organize / Help organize** · `{S03.what\|an event}[ for {S03.size}][, including {S03.part}]`<br>Fr: `Participation à l'organisation {S03.what\|d'un événement}[, {S03.size}][, notamment {S03.part}]` | S03.what, S03.size, S03.part | h.event-planning, s.planning, s.teamwork |
| S04 | You helped someone understand their schoolwork. / Vous avez aidé quelqu'un à comprendre ses devoirs. | En: **Tutored / Tutor** · `{S04.who\|other students}[ in {S04.subject}][ {often}]`<br>Fr: `Tutorat {S04.who\|auprès d'autres élèves}[ en {S04.subject}][, {often}]` | S04.who, S04.subject, often | s.mentoring, s.patience, h.homework-help |
| S05 | You played on a team and showed up for practice. / Vous faisiez partie d'une équipe et alliez aux entraînements. | En: **Played / Play** · `on {S05.team\|a sports team}[ {often}][, {S05.extra}]`<br>Fr: `Membre {S05.team\|d'une équipe sportive}[, {often}][, {S05.extra}]` | S05.team, often, S05.extra | s.teamwork, s.reliability |
| S06 | You were on a committee or student council. / Vous faisiez partie d'un comité ou du conseil étudiant. · *France:* Vous faisiez partie d'un comité ou du conseil de la vie lycéenne. | En: **Served on / Serve on** · `{S06.what\|a student committee}[, {S06.role}]`<br>Fr: `Membre {S06.what\|d'un comité étudiant}[, {S06.role}]` | S06.what, S06.role | s.leadership, s.teamwork |
| S07 | You looked after kids at a camp or activity. / Vous vous occupiez d'enfants dans un camp ou une activité. | En: **Supervised and led / Supervise and lead** · `activities for {S07.size\|groups of children}[ {S07.where}]`<br>Fr: `Animation et surveillance {S07.size\|de groupes d'enfants}[ {S07.where}]` | S07.size, S07.where | h.youth-activities, s.responsibility, s.leadership |
| S08 | You volunteered for a cause. / Vous avez fait du bénévolat pour une cause. | En: **Volunteered / Volunteer** · `{S08.where\|with a community organization}[ {often}][, {S08.task}]`<br>Fr: `Bénévolat {S08.where\|auprès d'un organisme communautaire}[, {often}][ : {S08.task}]` · *France:* `Bénévolat {S08.where\|auprès d'une association}[, {often}][ : {S08.task}]` | S08.where, often, S08.task | s.responsibility, s.teamwork, s.empathy |
| S09 | You raised money for a club or cause. / Vous avez amassé des fonds pour un club ou une cause. · *France:* Vous avez collecté des fonds pour un club ou une cause. | En: **Raised / Raise** · `funds for {S09.for\|a cause}[ {S09.how}]`<br>Fr: `Collecte de fonds pour {S09.for\|une cause}[ {S09.how}]` | S09.for, S09.how | h.fundraising, s.initiative, s.communication |
| S10 | You finished a big project that took weeks. / Vous avez mené à bien un gros projet sur plusieurs semaines. | En: **Completed / Complete** · `a long-term project[ {S10.length}][, {S10.scope}]`<br>Fr: `Réalisation d'un projet de longue durée[ {S10.length}][, {S10.scope}]` | S10.length, S10.scope | s.planning, s.time-management, s.responsibility |
| S11 | You helped run the school store, café or library. / Vous avez aidé au magasin, au café ou à la bibliothèque de l'école. | En: **Helped run / Help run** · `{S11.place\|a school service}[ {often}][, {S11.task}]`<br>Fr: `Participation au fonctionnement {S11.place\|d'un service de l'école}[, {often}][, {S11.task}]` | S11.place, often, S11.task | s.responsibility, s.customer-service |
| S12 | You always handed things in on time. / Vous remettiez toujours vos travaux à temps. · *France:* Vous rendiez toujours vos travaux à temps. | En: **Met / Meet** · `every deadline[ for {S12.what}][ while {S12.while}]`<br>Fr: `Respect de toutes les échéances[ {S12.what}][, tout en {S12.while}]` | S12.what, S12.while | s.time-management, s.reliability |

**Card-only rows**

| Row | Question (En / Fr) | Chips: En → Fr | Extra |
|---|---|---|---|
| S01.size | With how many? / Avec combien de personnes ? | small: with 2 to 4 classmates → avec 2 à 4 camarades · large: with 5 or more classmates → avec 5 camarades ou plus | large: proof (scale) |
| S01.role | Your part? / Votre rôle ? | planning: planning → responsable de la planification (label: La planification) · research: research → responsable de la recherche (label: La recherche) · presenting: the final presentation → responsable de la présentation finale (label: La présentation finale) | Skills: planning s.planning · research h.research · presenting h.public-speaking |
| S02.audience | In front of whom? / Devant qui ? | class: classmates (label: My class) → la classe (label: Ma classe) · club: a club → les membres d'un club · public: families and visitors → des familles et le public | |
| S02.size | How many people? / Combien de personnes ? | s30: up to 30 people → jusqu'à 30 personnes · s100: 30 to 100 people → de 30 à 100 personnes · sbig: more than 100 people → plus de 100 personnes | s100, sbig: proof (scale) |
| S03.what | Which event? / Quel événement ? | party: a school party → d'une fête à l'école · fundraiser: a fundraiser → d'une collecte de fonds · tournament: a tournament → d'un tournoi · club: a club activity → d'une activité de club | fundraiser: skill h.fundraising |
| S03.size | How many people? / Combien de personnes ? | s50: up to 50 people → pour 50 personnes ou moins · s200: 50 to 200 people → pour 50 à 200 personnes · sbig: more than 200 people → pour plus de 200 personnes | s200, sbig: proof (scale) |
| S03.part | Your part? / Votre rôle ? | setup: setup → l'installation · promotion: promotion → la promotion · volunteers: coordinating volunteers → la coordination des bénévoles | volunteers: skill s.leadership, proof (responsibility) |
| S04.who | Who did you help? / Qui avez-vous aidé ? | classmates: classmates → auprès de camarades de classe · younger: younger students → auprès d'élèves plus jeunes · kids: neighbourhood kids → auprès d'enfants du quartier | |
| S04.subject | Which subject? / Quelle matière ? | math: math → mathématiques · french: French → français · english: English → anglais · science: science → sciences | |
| S05.team | Which team? / Quelle équipe ? | school: a school sports team → d'une équipe sportive scolaire · club: a club team → d'une équipe de club · league: a competitive league team → d'une équipe de ligue compétitive | |
| S05.extra | Anything to add? / Autre chose ? | attendance: rarely missing a practice → avec une présence assidue aux entraînements · playoffs: reaching the playoffs → avec une participation aux séries éliminatoires · *France:* avec une participation aux phases finales · captain: serving as team captain → au poste de capitaine | attendance: proof (repetition) · captain: skill s.leadership, proof (responsibility) |
| S06.what | Which committee? / Quel comité ? | council: the student council → du conseil étudiant · *France:* du conseil de la vie lycéenne · club: a club committee → d'un comité de club · grad: a graduation committee → du comité des finissants · *France:* d'un comité de fin d'année · green: an environment committee → d'un comité vert · *France:* d'un comité environnement | |
| S06.role | Your part? / Votre rôle ? | activities: planning activities → pour la planification des activités · budget: managing the budget → pour la gestion du budget · meetings: leading meetings → pour l'animation des réunions | Skills: activities s.planning · budget h.budgeting · meetings h.public-speaking |
| S07.size | How many children? / Combien d'enfants ? | s10: groups of up to 10 children → de groupes de 10 enfants ou moins · s20: groups of 10 to 20 children → de groupes de 10 à 20 enfants · sbig: groups of more than 20 children → de groupes de plus de 20 enfants | s20, sbig: proof (scale) |
| S07.where | Where? / Où ? | camp: at a day camp → au camp de jour · *France:* en centre de loisirs · afterschool: in after-school programs → lors d'activités parascolaires · *France:* lors d'activités périscolaires · sports: during sports lessons → pendant des cours de sport | |
| S08.where | Where? / Où ? | foodbank: at a food bank → dans une banque alimentaire · shelter: at a shelter → dans un refuge · centre: at a community centre → dans un centre communautaire · animals: at an animal shelter → dans un refuge pour animaux | |
| S08.task | Doing what? / Pour faire quoi ? | donations: sorting donations → tri des dons · welcome: welcoming visitors → accueil du public · meals: preparing meals → préparation de repas | |
| S09.for | For what? / Pour quoi ? | club: a school club → un club scolaire · team: a sports team → une équipe sportive · charity: a charity → un organisme de bienfaisance · *France:* une association caritative | |
| S09.how | How? / Comment ? | selling: by selling items → par la vente d'articles · event: by organizing a fundraising event → par l'organisation d'une activité-bénéfice · *France:* par l'organisation d'un événement caritatif · businesses: by asking local businesses → par la sollicitation de commerces locaux | |
| S10.length | How long? / Combien de temps ? | weeks: over several weeks → sur plusieurs semaines · term: over a full term → sur une session complète · *France:* sur un semestre complet | |
| S10.scope | From what to what? / De quoi à quoi ? | report: from research to final report → de la recherche au rapport final · prototype: from idea to working prototype → de l'idée au prototype fonctionnel | |
| S11.place | Where? / Où ? | store: the school store → du magasin scolaire · cafe: the student café → du café étudiant · library: the school library → de la bibliothèque de l'école | |
| S11.task | Doing what? / Pour faire quoi ? | cash: handling sales and cash → avec gestion des ventes et de la caisse · stock: handling orders and stock → avec gestion des commandes et des stocks · loans: handling book loans → avec gestion des prêts de livres | Skills: cash h.cash-handling · stock h.inventory |
| S12.what | For what? / Pour quoi ? | school: school assignments → pour les travaux scolaires · projects: group projects → pour les projets d'équipe | |
| S12.while | While doing what? / Tout en faisant quoi ? | work: working part-time → travaillant à temps partiel · team: playing on a team → faisant partie d'une équipe sportive · home: helping at home → aidant à la maison | |

**Roles**

| ID | En | Fr: feminine · masculine |
|---|---|---|
| student | Student | Étudiante · Étudiant |
| team | Team member, sports team | Membre d'une équipe sportive · Membre d'une équipe sportive |
| committee | Committee member | Membre de comité · Membre de comité |
| volunteer | Volunteer | Bénévole · Bénévole |
| camp | Camp counsellor | Animatrice de camp de jour · Animateur de camp de jour · *France:* Animatrice · Animateur |
| tutor | Tutor | Tutrice · Tuteur |
| seasonal | Seasonal worker | Employée saisonnière · Employé saisonnier |

**"I'm stuck": a school week**

| Scene (En / Fr) | Cards moved forward |
|---|---|
| In class / En classe | S01, S02, S12 |
| After school / Après l'école | S05, S06, S04 |
| Special events / Les événements | S03, S09, S11 |
| Summer / L'été | S07, S08 |

### 8.6 Caring and family · Soins et famille

**Tile:** two hands around a small house. Kind hint: something else. Deck-level row `caring.household` is shared by C05 and C11.

| ID | Card front (En / Fr) | CV line | Rows | Skills |
|---|---|---|---|---|
| C01 | You looked after children. / Vous gardiez des enfants. | En: **Cared for / Care for** · `{C01.count\|children}[ {often}][, including {C01.tasks}]`<br>Fr: `Garde {C01.count\|d'enfants}[, {often}][ : {C01.tasks}]` | C01.count, often, C01.tasks | h.childcare, s.reliability, s.planning |
| C02 | You helped an older relative with daily life. / Vous aidiez une personne âgée de votre famille au quotidien. | En: **Supported / Support** · `an older relative[ with {C02.tasks}][ {often}]`<br>Fr: `Accompagnement d'une personne âgée de la famille[ pour {C02.tasks}][, {often}]` | C02.tasks, often | h.elder-support, s.empathy, s.patience, s.reliability |
| C03 | You filled in forms or translated for your family. / Vous avez rempli des papiers ou traduit pour votre famille. | En: **Translated and completed / Translate and complete** · `{C03.what\|official forms} for relatives`<br>Fr: `Traduction et remplissage {C03.what\|de formulaires officiels} pour des proches` | C03.what | h.translation, s.attention-to-detail, s.intercultural |
| C04 | You went to appointments to interpret for someone. / Vous accompagniez quelqu'un à des rendez-vous pour interpréter. | En: **Interpreted / Interpret** · `for relatives at {C04.where\|appointments}`<br>Fr: `Interprétation pour des proches lors {C04.where\|de rendez-vous}` | C04.where | h.translation, s.intercultural, s.communication, s.discretion |
| C05 | You planned and cooked meals for the household. / Vous planifiiez et cuisiniez les repas à la maison. | En: **Planned and cooked / Plan and cook** · `meals for {caring.household\|the household}[ {often}][, {C05.extra}]`<br>Fr: `Planification et préparation des repas {caring.household\|pour la famille}[, {often}][, {C05.extra}]` | caring.household, often, C05.extra | h.meal-planning, s.planning, s.time-management |
| C06 | You managed the household budget or bills. / Vous gériez le budget ou les factures de la maison. | En: **Managed / Manage** · `a household budget[ and {C06.extra}]`<br>Fr: `Gestion du budget familial[ et {C06.extra}]` | C06.extra | h.budgeting, s.organization, s.responsibility |
| C07 | You cared for a family member who was sick or had a disability. / Vous preniez soin d'un membre de la famille malade ou en situation de handicap. | En: **Provided / Provide** · `daily care for a family member[ {C07.need}]`<br>Fr: `Soins quotidiens à un membre de la famille[ {C07.need}]` | C07.need | s.empathy, s.patience, s.responsibility |
| C08 | You coached or led a kids' activity. / Vous encadriez une activité pour les jeunes. | En: **Coached / Coach** · `{C08.what\|a youth activity}[ {often}]`<br>Fr: `Encadrement {C08.what\|d'une activité jeunesse}[, {often}]` | C08.what, often | h.youth-activities, s.leadership, s.mentoring |
| C09 | You helped newcomers settle in. / Vous avez aidé des personnes nouvellement arrivées à s'installer. | En: **Helped / Help** · `newcomers settle in[, including {C09.tasks}]`<br>Fr: `Accompagnement de personnes nouvellement arrivées[ : {C09.tasks}]` | C09.tasks | s.intercultural, s.empathy, s.communication |
| C10 | You took care of pets or animals. / Vous vous occupiez d'animaux. | En: **Cared for / Care for** · `{C10.what\|animals}[ {often}]`<br>Fr: `Soins {C10.what\|aux animaux}[, {often}]` | C10.what, often | h.animal-care, s.reliability, s.responsibility |
| C11 | You kept a busy household organized. / Vous organisiez la vie d'une maison bien remplie. | En: **Coordinated / Coordinate** · `{C11.what\|family schedules}[ for {caring.household}]`<br>Fr: `Coordination {C11.what\|des horaires familiaux}[ {caring.household}]` · *France:* `Coordination {C11.what\|des emplois du temps familiaux}[ {caring.household}]` | C11.what, caring.household | s.organization, s.planning, s.multitasking |
| C12 | You taught someone to use a phone or computer. / Vous avez appris à quelqu'un à utiliser un téléphone ou un ordinateur. | En: **Taught / Teach** · `{C12.who\|an older relative} to use {C12.what\|a smartphone}`<br>Fr: `Initiation {C12.who\|d'une personne âgée de la famille} {C12.what\|à l'utilisation d'un téléphone intelligent}` · *France:* `Initiation {C12.who\|d'une personne âgée de la famille} {C12.what\|à l'utilisation d'un smartphone}` | C12.who, C12.what | s.patience, s.mentoring, h.tech-support |

**The same cards outside the family** (PRD R-90)

Used when the experience is a paid job or volunteering, unless the role is a family one (family caregiver, career break, family helper). Same card, same skills: only the words change.

| ID | Card outside the family (En / Fr) | CV line | Rows |
|---|---|---|---|
| C02 | You helped older people with daily life. / Vous aidiez des personnes âgées au quotidien. | En: **Supported / Support** · `older adults[ with {C02.tasks}][ {often}]`<br>Fr: `Accompagnement de personnes âgées[ pour {C02.tasks}][, {often}]` | C02.tasks, often |
| C03 | You filled in or translated papers for other people. / Vous avez rempli ou traduit des papiers pour d'autres personnes. | En: **Helped / Help** · `others with {C03.what\|official forms}`<br>Fr: `Traitement {C03.what\|de formulaires officiels} pour d'autres personnes` | C03.what |
| C04 | You went to appointments to interpret for someone. / Vous accompagniez quelqu'un à des rendez-vous pour interpréter. | En: **Interpreted / Interpret** · `for others at {C04.where\|appointments}`<br>Fr: `Interprétation pour d'autres personnes lors {C04.where\|de rendez-vous}` | C04.where |
| C05 | You planned and cooked meals. / Vous planifiiez et cuisiniez des repas. | En: **Planned and cooked / Plan and cook** · `meals[ {often}][, {C05.extra}]`<br>Fr: `Planification et préparation de repas[, {often}][, {C05.extra}]` | often, C05.extra |
| C06 | You managed a budget or bills. / Vous gériez un budget ou des factures. | En: **Managed / Manage** · `a budget[ and {C06.extra}]`<br>Fr: `Gestion d'un budget[ et {C06.extra}]` | C06.extra |
| C07 | You cared for someone who was sick or had a disability. / Vous preniez soin d'une personne malade ou en situation de handicap. | En: **Provided / Provide** · `daily care[ for people {C07.need}]`<br>Fr: `Soins quotidiens[ à des personnes {C07.need}]` | C07.need |
| C11 | You kept schedules and appointments organized. / Vous organisiez les horaires et les rendez-vous. · *France:* Vous organisiez les emplois du temps et les rendez-vous. | En: **Coordinated / Coordinate** · `{C11.what\|schedules}`<br>Fr: `Coordination {C11.what\|des horaires}` · *France:* `Coordination {C11.what\|des emplois du temps}` | C11.what |
| C12 | You taught someone to use a phone or computer. / Vous avez appris à quelqu'un à utiliser un téléphone ou un ordinateur. | En: **Taught / Teach** · `others to use {C12.what\|a smartphone}`<br>Fr: `Initiation {C12.what\|à l'utilisation d'un téléphone intelligent}` · *France:* `Initiation {C12.what\|à l'utilisation d'un smartphone}` | C12.what |

**Card-only and deck rows**

Rows marked "multi" allow up to 3 chips. They are joined as "A, B and C" / « A, B et C », with no comma before "and" (SDD section 7).

| Row | Question (En / Fr) | Chips: En → Fr | Extra |
|---|---|---|---|
| C01.count | How many children? / Combien d'enfants ? | one: 1 child → d'un enfant (label: 1 enfant) · few: 2 or 3 children → de 2 ou 3 enfants (label: 2 ou 3) · many: 4 or more children → de 4 enfants ou plus (label: 4 ou plus) | few, many: proof (scale) |
| C01.tasks | What did you take care of? (multi) / De quoi vous occupiez-vous ? | meals: meals → repas · homework: homework → devoirs · bedtime: bedtime routines → routine du coucher · school: school drop-offs → trajets vers l'école | Skills: meals h.meal-planning · homework h.homework-help |
| C02.tasks | What did you help with? (multi) / Pour quoi ? | groceries: groceries → l'épicerie · *France:* les courses · appointments: appointments → les rendez-vous · meds: medication reminders → la prise de médicaments · meals: meals → les repas | |
| C03.what | Which papers? / Quels papiers ? | school: school and medical forms → de formulaires scolaires et médicaux · gov: government forms → de formulaires gouvernementaux · *France:* de formulaires administratifs · letters: bills and letters → de factures et de lettres | |
| C04.where | Where? / Où ? | medical: medical appointments → de rendez-vous médicaux · school: parent-teacher meetings → de rencontres de parents · *France:* de réunions parents-professeurs · gov: government offices → de démarches administratives | |
| caring.household | For how many? / Pour combien de personnes ? | f4: a family of 3 or 4 → pour une famille de 3 ou 4 personnes · f5: a family of 5 or more → pour une famille de 5 personnes ou plus | f5: proof (scale) |
| C05.extra | Anything special? / Une particularité ? | budget: on a set budget → avec un budget fixe · diets: for special diets → pour des régimes particuliers | budget: skill h.budgeting |
| C06.extra | And also? / Et aussi ? | bills: monthly bills → des factures mensuelles · savings: savings goals → des objectifs d'épargne | |
| C07.need | Can you say more? It's optional. / Voulez-vous préciser ? C'est facultatif. | chronic: with a chronic illness → ayant une maladie chronique · disability: with a disability → en situation de handicap · recovery: recovering from surgery → en convalescence après une opération | |
| C08.what | Which activity? / Quelle activité ? | sports: a youth sports team → d'une équipe sportive jeunesse · arts: a kids' art workshop → d'un atelier d'arts pour enfants · reading: a reading club → d'un club de lecture | |
| C09.tasks | Helping with what? (multi) / Pour quoi ? | services: finding services → recherche de services · forms: filling in forms → remplissage de formulaires · language: practising French or English → pratique du français ou de l'anglais | |
| C10.what | Which animals? / Quels animaux ? | dogs: dogs, including walks and feeding → aux chiens : promenades et repas · cats: cats → aux chats · farm: farm animals → aux animaux de ferme | |
| C11.what | What did you coordinate? / Qu'est-ce que vous coordonniez ? | school: school and activity schedules → des horaires d'école et d'activités · *France:* des emplois du temps scolaires et des activités · errands: appointments and errands → des rendez-vous et des courses | |
| C12.who | Who? / Qui ? | relatives: older relatives → de personnes âgées de la famille · neighbours: neighbours → de personnes du voisinage | |
| C12.what | To use what? / Pour utiliser quoi ? | phone: a smartphone → au téléphone intelligent · *France:* au smartphone · video: video calls → aux appels vidéo · banking: online banking → aux services bancaires en ligne | |

C07.need names a health condition, so it is shown as optional and the help text says: "Only if you want it on your CV." / « Seulement si vous voulez que ça figure sur votre CV. »

**Roles**

| ID | En | Fr: feminine · masculine |
|---|---|---|
| babysitter | Babysitter | Gardienne d'enfants · Gardien d'enfants · *France:* Baby-sitter · Baby-sitter |
| caregiver | Family caregiver | Proche aidante · Proche aidant · *France:* Aidante familiale · Aidant familial |
| careerbreak | Career break: family care | Pause professionnelle : soutien familial · Pause professionnelle : soutien familial |
| volunteer | Community volunteer | Bénévole · Bénévole |
| petsitter | Pet sitter | Gardienne d'animaux · Gardien d'animaux · *France:* Pet-sitter · Pet-sitter |

**"I'm stuck": a full day**

| Scene (En / Fr) | Cards moved forward |
|---|---|
| Morning routines / La routine du matin | C01, C05, C11 |
| Out and about / Les sorties | C02, C04, C09 |
| Paperwork and teaching / Les papiers et les apprentissages | C03, C06, C12 |
| At home and beyond / À la maison et ailleurs | C07, C10, C08 |

**Sample line (research report, example A)**

- C01 + 2 or 3 + every week + meals, homework, bedtime → "Cared for 2 or 3 children every week, including meals, homework and bedtime routines" / « Garde de 2 ou 3 enfants, chaque semaine : repas, devoirs et routine du coucher »

### 8.7 Role kits

A kit is a small set of cards, tools, knowledge and situations written for one role (PRD R-76). It starts when the person picks a role listed below. Its first cards replace the usual first round at S2.5, and its other cards come at the start of the next round. Its tools and topics are asked before the cards (or in stage 3 when the role was named after them). In stage 3, its situations (section 9.1) replace the general ones. "World" is the place the kit's own cards belong to; its intro wording (section 14) replaces that place's wording.

**Kits**

| Kit | Name (En / Fr) | Roles | First cards | More cards | Situations | World |
|---|---|---|---|---|---|---|
| it | IT support / Soutien informatique · *France:* Support informatique | support | IT1, IT2, IT3, IT4, T03 | T01, T02 | TS1, TS2 | digital |
| ux | UX and UI design / Design UX et UI | ux-designer | UX1, UX2, UX3, UX4, UX5 | UX6, UX7, UX8, UX9, UX14, UX10, UX11, UX12, UX13, UX15, T01 | TS6, TS7 | digital |
| dev | Web and software development / Développement Web et logiciel · *France:* Développement web et logiciel | webdev, software-dev | DV1, DV2, DV3, DV4, DV5 | DV6, DV7, DV8, DV9, DV10, DV13, DV12, DV15, DV11, DV14, DV16, DV17, DV18, AD1, AD2, AD3, AD4, T01 | TS3, SC6 | digital |
| qa | Software testing / Test de logiciels | qa-tester | QA1, QA2, QA3, QA4, QA5 | T01, T02, T03 | TS4, TS5 | digital |
| data | Data analysis / Analyse de données | data-analyst | DA1, DA2, DA3, DA4, DA5 | T01, T02, T03 | TS8, TS9 | digital |
| pm | Project coordination / Coordination de projets | project-coordinator | PC1, PC2, PC3, PC4, PC5 | T01, T02, T03 | TS10, TS2 | digital |
| sales | Sales / Vente | sales-rep | SA1, SA2, SA3, SA4, SA5 | SA6, SA7, SA8, SA13, SA9, SA15, SA14, SA12, SA10, SA11, SA16, SA17, T02 | TS11, TS12 | office |
| city | Urban planning and environment / Urbanisme et environnement | urban-planning-assistant, gis-technician, environmental-assistant, sustainability-assistant, environmental-research, community-engagement, environmental-educator, transportation-assistant | UP1, UP2, UP3, UP4, UP5 | UP6, UP7, UP8, T02 | TS13, TS14 | office |

**Kit cards** (`T` cards are written to fit any tech kit)

| ID | Card front (En / Fr) | CV line | Rows | Skills |
|---|---|---|---|---|
| IT1 | You figured out why a computer, an app or an account wasn't working. / Vous trouviez pourquoi un ordinateur, une application ou un compte ne fonctionnait pas. | En: **Diagnosed and fixed / Diagnose and fix** · `{IT1.what\|computer and software problems}[ for {tech.for}][ {often}]`<br>Fr: `Diagnostic et résolution {IT1.what\|de problèmes informatiques}[ {tech.for}][, {often}]` | IT1.what, tech.for, often | h.tech-support, s.problem-solving |
| IT2 | You set up computers, phones or accounts for people. / Vous prépariez des ordinateurs, des téléphones ou des comptes pour les gens. | En: **Set up / Set up** · `{IT2.what\|equipment and accounts} for {tech.for\|users}[ ({IT2.size})]`<br>Fr: `Préparation {IT2.what\|d'appareils et de comptes}[ {tech.for}][ ({IT2.size})]` | IT2.what, tech.for, IT2.size | h.computer-setup, s.organization |
| IT3 | You helped people one at a time, in person, by phone or on screen. / Vous aidiez les gens un à un, en personne, au téléphone ou à l'écran. | En: **Gave / Give** · `one-on-one technical help[ to {tech.for}][ {IT3.how}][ {often}]`<br>Fr: `Soutien technique individuel[ {IT3.how}][ {tech.for}][, {often}]` · *France:* `Support technique individuel[ {IT3.how}][ {tech.for}][, {often}]` | tech.for, IT3.how, often | h.tech-support, s.customer-service, s.patience |
| IT4 | You kept a record of problems and how they were solved. / Vous notiez les problèmes et leurs solutions. | En: **Kept / Keep** · `clear records of {IT4.what\|problems and solutions}[ {IT4.where}][ {often}]`<br>Fr: `Suivi écrit {IT4.what\|des problèmes et des solutions}[ {IT4.where}][, {often}]` | IT4.what, IT4.where, often | h.documentation, s.attention-to-detail |
| T03 | You explained something technical in simple words. / Vous expliquiez un sujet technique en mots simples. | En: **Explained / Explain** · `technical topics in plain language[ to {tech.for}][ {T03.how}][ {often}]`<br>Fr: `Vulgarisation de sujets techniques[ {T03.how}][ {tech.for}][, {often}]` | tech.for, T03.how, often | s.communication, s.patience |
| T01 | You wrote a guide or notes to help others. / Vous rédigiez un guide ou des notes pour aider les autres. | En: **Wrote / Write** · `{T01.what\|guides and notes} for {tech.for\|others}[ {often}]`<br>Fr: `Rédaction {T01.what\|de guides et de notes d'aide}[ {tech.for}][, {often}]` | T01.what, tech.for, often | h.documentation, s.communication |
| T02 | You were in a team that shared its progress often. / Vous étiez dans une équipe qui faisait souvent le point. | En: **Took part / Take part** · `in {T02.often\|regular} team check-ins`<br>Fr: `Participation à des rencontres d'équipe {T02.often\|régulières}` · *France:* `Participation à des points d'équipe {T02.often\|réguliers}` | T02.often | s.teamwork, s.communication |
| UX1 | You sketched screens before anything was built. / Vous dessiniez des écrans avant leur création. | En: **Sketched / Sketch** · `{UX1.what\|screen layouts}[ {UX1.how}] before development[, {task.result}]`<br>Fr: `Esquisse {UX1.what\|d'écrans}[ {UX1.how}] avant le développement[, {task.result}]` | UX1.what, UX1.how, task.result | h.wireframing, h.prototyping, s.planning |
| UX2 | You made a clickable version of an idea to try it out. / Vous créiez une version cliquable d'une idée pour l'essayer. | En: **Built / Build** · `clickable prototypes[ of {ux.product}][ {UX2.how}] to test ideas[, {task.result}]`<br>Fr: `Création de prototypes cliquables[ {ux.product}][ {UX2.how}] pour tester des idées[, {task.result}]` | ux.product, UX2.how, task.result | h.prototyping, s.creativity |
| UX3 | You asked people questions, or watched them use something. / Vous posiez des questions aux gens, ou les regardiez utiliser un produit. | En: **Gathered / Gather** · `feedback on how people use {ux.product\|a product}[ {UX3.how}][ ({UX3.size})][, {task.result}]`<br>Fr: `Collecte de commentaires sur l'utilisation {ux.product\|d'un produit}[ {UX3.how}][ ({UX3.size})][, {task.result}]` · *France:* `Collecte de retours sur l'utilisation {ux.product\|d'un produit}[ {UX3.how}][ ({UX3.size})][, {task.result}]` | ux.product, UX3.how, UX3.size, task.result | h.usability-testing, h.user-research, s.active-listening, s.empathy |
| UX4 | You kept colours, fonts and buttons the same from screen to screen. / Vous gardiez les mêmes couleurs, polices et boutons d'un écran à l'autre. | En: **Kept / Keep** · `a consistent visual style across {UX4.where\|screens}[ {UX4.how}][, {task.result}]`<br>Fr: `Maintien d'un style visuel cohérent {UX4.where\|d'un écran à l'autre}[ {UX4.how}][, {task.result}]` | UX4.where, UX4.how, task.result | h.ui-design, h.graphic-design, s.attention-to-detail |
| UX5 | You changed a design after hearing what people thought. / Vous modifiiez un design après avoir écouté l'avis des gens. | En: **Improved / Improve** · `designs based on feedback[ from {UX5.who}][, {UX5.result}]`<br>Fr: `Amélioration de designs à partir de commentaires[ {UX5.who}][, {UX5.result}]` · *France:* `Amélioration de designs à partir de retours[ {UX5.who}][, {UX5.result}]` | UX5.who, UX5.result | h.design-iteration, h.user-research, s.adaptability |
| UX6 | You interviewed people to understand their goals and frustrations. / Vous meniez des entrevues pour comprendre les besoins et les irritants des gens. · *France:* Vous meniez des entretiens pour comprendre les besoins et les irritants des gens. | En: **Conducted / Conduct** · `user interviews[ for {ux.product}][ ({UX3.size})][, {task.result}]`<br>Fr: `Réalisation d'entrevues utilisateurs[ {ux.product}][ ({UX3.size})][, {task.result}]` · *France:* `Réalisation d'entretiens utilisateurs[ {ux.product}][ ({UX3.size})][, {task.result}]` | ux.product, UX3.size, task.result | h.user-research, s.active-listening, s.empathy |
| UX7 | You organized menus, pages and steps so people could find their way. / Vous organisiez les menus, les pages et les étapes pour faciliter la navigation. | En: **Organized / Organize** · `{UX7.what\|menus and user flows}[ for {ux.product}][, {task.result}]`<br>Fr: `Organisation {UX7.what\|des menus et des parcours}[ {ux.product}][, {task.result}]` | UX7.what, ux.product, task.result | h.info-architecture, s.organization |
| UX8 | You created reusable buttons, cards or styles for a design system. / Vous créiez des boutons, des cartes ou des styles réutilisables pour un système de design. | En: **Built / Build** · `{UX8.what\|reusable UI components}[ {UX1.how}][, {task.result}]`<br>Fr: `Création {UX8.what\|de composants d'interface réutilisables}[ {UX1.how}][, {task.result}]` | UX8.what, UX1.how, task.result | h.design-systems, h.ui-design, s.attention-to-detail |
| UX9 | You checked colour contrast, text size and accessibility on screens. / Vous vérifiiez le contraste des couleurs, la taille du texte et l'accessibilité des écrans. | En: **Checked / Check** · `{UX9.what\|contrast and accessibility}[ on {ux.product}][, {task.result}]`<br>Fr: `Vérification {UX9.what\|du contraste et de l'accessibilité}[ {ux.product}][, {task.result}]` | UX9.what, ux.product, task.result | h.accessibility-design, s.attention-to-detail |
| UX10 | You prepared screen specs, spacing and notes for developers. / Vous prépariez les spécifications, les espacements et les notes d'écran pour les développeurs. | En: **Prepared / Prepare** · `design specs and handoff notes[ for {ux.product}][ {UX1.how}][, {task.result}]`<br>Fr: `Préparation de spécifications et de notes de transfert[ {ux.product}][ {UX1.how}][, {task.result}]` | ux.product, UX1.how, task.result | h.dev-handoff, s.communication |
| UX11 | You wrote clear button labels, error messages and helper text. / Vous rédigiez des textes de boutons, des messages d'erreur et des aides clairs. | En: **Wrote / Write** · `{UX11.what\|clear interface copy}[ for {ux.product}][, {task.result}]`<br>Fr: `Rédaction {UX11.what\|de textes d'interface clairs}[ {ux.product}][, {task.result}]` | UX11.what, ux.product, task.result | h.ux-writing, s.communication |
| UX12 | Your research helped the team decide what to build or change. / Votre recherche aidait l'équipe à décider quoi créer ou changer. | En: **Guided / Guide** · `{UX12.what\|product decisions} with research findings[ {UX12.how}][, {task.result}]`<br>Fr: `Orientation {UX12.what\|des décisions de produit} à partir de résultats de recherche[ {UX12.how}][, {task.result}]` | UX12.what, UX12.how, task.result | h.research-synthesis, h.user-research, s.communication |
| UX13 | You helped other teams use the design system. / Vous aidiez d'autres équipes à utiliser le système de design. | En: **Drove / Drive** · `design system adoption[ across {UX13.where}][ {UX13.how}][, {task.result}]`<br>Fr: `Déploiement du système de design[ {UX13.where}][ {UX13.how}][, {task.result}]` | UX13.where, UX13.how, task.result | h.design-system-adoption, h.design-systems, s.leadership |
| UX14 | You led workshops to find ideas or make decisions as a group. / Vous animiez des ateliers pour trouver des idées ou décider en groupe. | En: **Led / Lead** · `design workshops[ with {UX14.who}][ {UX14.goal}][, {task.result}]`<br>Fr: `Animation d'ateliers de design[ {UX14.who}][ {UX14.goal}][, {task.result}]` | UX14.who, UX14.goal, task.result | h.workshop-facilitation, s.leadership, s.teamwork |
| UX15 | You ran design critiques, where people review each other's work. / Vous animiez des critiques de design, où chaque personne commente le travail des autres. | En: **Ran / Run** · `design critiques[ with {UX15.who}][ {UX15.goal}][, {task.result}]`<br>Fr: `Animation de critiques de design[ {UX15.who}][ {UX15.goal}][, {task.result}]` | UX15.who, UX15.goal, task.result | h.design-critique, s.mentoring, s.communication |
| DV1 | You built a page, an app or a feature that people could use. / Vous avez créé une page, une application ou une fonction que des gens pouvaient utiliser. | En: **Built / Build** · `{DV1.what\|working software features}[ {tool.code}][ for {DV1.for}][, {task.result}]`<br>Fr: `Développement {DV1.what\|de fonctionnalités logicielles}[ {tool.code}][ pour {DV1.for}][, {task.result}]` | DV1.what, tool.code, DV1.for, task.result | h.software-dev, s.problem-solving |
| DV2 | You found and fixed bugs in code. / Vous trouviez et corrigiez des bogues dans du code. · *France:* Vous trouviez et corrigiez des bugs dans du code. | En: **Found and fixed / Find and fix** · `bugs in {DV2.where\|code}[ {DV2.how}][ {often}][, {task.result}]`<br>Fr: `Recherche et correction de bogues[ {DV2.where}][ {DV2.how}][, {often}][, {task.result}]` · *France:* `Recherche et correction de bugs[ {DV2.where}][ {DV2.how}][, {often}][, {task.result}]` | DV2.where, DV2.how, often, task.result | h.debugging, h.software-dev, h.software-testing, s.problem-solving |
| DV3 | You changed code that someone else had written. / Vous modifiiez du code écrit par quelqu'un d'autre. | En: **Updated and improved / Update and improve** · `existing code[ {DV3.from}][, {DV3.result}]`<br>Fr: `Modification et amélioration de code existant[ {DV3.from}][, {DV3.result}]` | DV3.from, DV3.result | h.code-maintenance, h.software-dev, s.adaptability |
| DV4 | You used a tool like Git to save and share your code. / Vous utilisiez un outil comme Git pour enregistrer et partager votre code. | En: **Tracked and shared / Track and share** · `code changes {DV4.tool\|with version control}[ {team}][, {task.result}]`<br>Fr: `Suivi et partage des versions du code[ {DV4.tool}][, {team}][, {task.result}]` | DV4.tool, team, task.result | h.version-control, s.teamwork |
| DV5 | You checked that your work looked right on different screens. / Vous vérifiiez que votre travail s'affichait bien sur différents écrans. | En: **Checked / Check** · `pages {tech.screens\|on different screen sizes}[ {DV5.when}][, {task.result}]`<br>Fr: `Vérification de l'affichage {tech.screens\|sur différents écrans}[ {DV5.when}][, {task.result}]` | tech.screens, DV5.when, task.result | h.software-testing, s.attention-to-detail |
| DV6 | You connected an app or site to a server or an API. / Vous connectiez une application ou un site à un serveur ou une API. | En: **Connected / Connect** · `{DV6.what\|apps to APIs and services}[ {DV6.how}][, {task.result}]`<br>Fr: `Connexion {DV6.what\|d'applications à des API et des services}[ {DV6.how}][, {task.result}]` | DV6.what, DV6.how, task.result | h.api-dev, h.software-dev, s.problem-solving |
| DV7 | You stored, updated and queried data in a database. / Vous enregistriez, mettiez à jour et interrogiez des données dans une base de données. | En: **Managed / Manage** · `data in {DV7.what\|a database}[ {DV7.tool}][, {task.result}]`<br>Fr: `Gestion de données {DV7.what\|dans une base de données}[ {DV7.tool}][, {task.result}]` | DV7.what, DV7.tool, task.result | h.database-dev, h.software-dev, s.organization |
| DV8 | You wrote automated tests to make sure code kept working. / Vous écriviez des tests automatisés pour vérifier que le code continuait de fonctionner. | En: **Wrote / Write** · `{DV8.what\|automated tests}[ {DV8.when}][, {task.result}]`<br>Fr: `Écriture {DV8.what\|de tests automatisés}[ {DV8.when}][, {task.result}]` | DV8.what, DV8.when, task.result | h.automated-testing, h.software-testing, s.reliability |
| DV9 | You reviewed a teammate's code and suggested improvements. / Vous relisiez le code de collègues et proposiez des améliorations. | En: **Reviewed / Review** · `teammates' code[ {DV9.focus}][ {often}][, {task.result}]`<br>Fr: `Revue de code de collègues[ {DV9.focus}][, {often}][, {task.result}]` | DV9.focus, often, task.result | h.code-review, s.teamwork, s.attention-to-detail |
| DV10 | You published an app, a site or an update online. / Vous mettiez en ligne une application, un site ou une mise à jour. | En: **Deployed / Deploy** · `{DV10.what\|updates and apps}[ {DV10.how}][, {task.result}]`<br>Fr: `Déploiement {DV10.what\|d'applications et de mises à jour}[ {DV10.how}][, {task.result}]` | DV10.what, DV10.how, task.result | h.deployment, s.responsibility |
| DV11 | You planned how the parts of a system would work together. / Vous planifiiez la façon dont les parties d'un système fonctionnent ensemble. | En: **Designed / Design** · `{DV11.what\|the architecture of software systems}[ {DV11.how}][, {task.result}]`<br>Fr: `Conception {DV11.what\|d'architectures logicielles}[ {DV11.how}][, {task.result}]` | DV11.what, DV11.how, task.result | h.system-design, h.software-dev, s.planning |
| DV12 | You helped bring a service back when it stopped working. / Vous aidiez à rétablir un service en panne. | En: **Resolved / Resolve** · `production incidents[ {DV12.how}][ {DV12.after}][, {task.result}]`<br>Fr: `Résolution d'incidents en production[ {DV12.how}][ {DV12.after}][, {task.result}]` | DV12.how, DV12.after, task.result | h.incident-response, h.debugging, s.calm-under-pressure |
| DV13 | You made an app, a page or a search run faster. / Vous rendiez une application, une page ou une recherche plus rapide. | En: **Improved / Improve** · `the speed of {DV13.what\|an application}[ {DV13.how}][, {task.result}]`<br>Fr: `Amélioration de la vitesse {DV13.what\|d'une application}[ {DV13.how}][, {task.result}]` | DV13.what, DV13.how, task.result | h.performance-tuning, h.software-dev, s.problem-solving |
| DV14 | You moved a system or its data to something newer. / Vous transfériez un système ou ses données vers une solution plus récente. | En: **Migrated / Migrate** · `{DV14.what\|a system to newer technology}[ {DV14.how}][, {task.result}]`<br>Fr: `Migration {DV14.what\|d'un système vers une technologie plus récente}[ {DV14.how}][, {task.result}]` | DV14.what, DV14.how, task.result | h.system-migration, h.software-dev, s.planning |
| DV15 | You were the person in charge of one part of the code. / Vous étiez responsable d'une partie du code. | En: **Owned / Own** · `{DV15.what\|a part of the codebase}[ {DV15.how}][, {task.result}]`<br>Fr: `Prise en charge {DV15.what\|d'une partie du code}[ {DV15.how}][, {task.result}]` | DV15.what, DV15.how, task.result | h.technical-ownership, h.code-maintenance, s.responsibility |
| DV16 | You used code to set up servers, releases or alerts. / Vous utilisiez du code pour configurer des serveurs, des mises en ligne ou des alertes. | En: **Automated / Automate** · `{DV16.what\|server infrastructure}[ {DV16.how}][, {task.result}]`<br>Fr: `Automatisation {DV16.what\|de l'infrastructure}[ {DV16.how}][, {task.result}]` | DV16.what, DV16.how, task.result | h.infra-automation, h.deployment, s.reliability |
| DV17 | You built the steps that move and prepare data. / Vous créiez les étapes qui déplacent et préparent les données. | En: **Built / Build** · `data pipelines[ for {DV17.for}][ {DV17.how}][, {task.result}]`<br>Fr: `Création de pipelines de données[ {DV17.for}][ {DV17.how}][, {task.result}]` | DV17.for, DV17.how, task.result | h.data-pipelines, h.database-dev, s.attention-to-detail |
| DV18 | You trained a model to predict, sort or recommend something. / Vous entraîniez un modèle pour prédire, classer ou recommander. | En: **Trained and tested / Train and test** · `machine learning models[ {DV18.goal}][ {DV18.how}][, {task.result}]`<br>Fr: `Entraînement et test de modèles d'apprentissage automatique[ {DV18.goal}][ {DV18.how}][, {task.result}]` | DV18.goal, DV18.how, task.result | h.ml-models, h.software-dev, s.problem-solving |
| AD1 | You built Android screens with Jetpack Compose or XML layouts. / Vous créiez des écrans Android avec Jetpack Compose ou des mises en page XML. | En: **Built / Build** · `Android screens[ {AD1.how}][ for {AD1.what}][, {task.result}]`<br>Fr: `Création d'écrans Android[ {AD1.how}][ {AD1.what}][, {task.result}]` | AD1.how, AD1.what, task.result | h.mobile-ui, h.android-dev, h.software-dev |
| AD2 | You handled Android navigation, permissions and app states. / Vous gériez la navigation, les permissions et les états d'une application Android. | En: **Managed / Manage** · `{AD2.what\|Android navigation and app lifecycle}[ {AD2.how}][, {task.result}]`<br>Fr: `Gestion {AD2.what\|de la navigation et du cycle de vie Android}[ {AD2.how}][, {task.result}]` | AD2.what, AD2.how, task.result | h.android-dev, s.problem-solving |
| AD3 | You saved app data locally on Android so it worked offline. / Vous sauvegardiez des données localement sur Android pour un usage hors ligne. | En: **Stored / Store** · `Android app data locally[ {AD3.how}] for offline use[, {task.result}]`<br>Fr: `Stockage local de données Android[ {AD3.how}] pour un usage hors ligne[, {task.result}]` | AD3.how, task.result | h.offline-storage, h.android-dev, h.database-dev |
| AD4 | You tested an Android app on devices and prepared a release build. / Vous testiez une application Android sur des appareils et prépariez une version de publication. | En: **Tested and packaged / Test and package** · `Android builds[ {AD4.where}][ {AD4.how}][, {task.result}]`<br>Fr: `Test et préparation de versions Android[ {AD4.where}][ {AD4.how}][, {task.result}]` | AD4.where, AD4.how, task.result | h.play-store, h.android-dev, h.software-testing |
| QA1 | You tried an app step by step to see what broke. / Vous essayiez une application étape par étape pour trouver ce qui ne marchait pas. | En: **Tested / Test** · `{QA1.what\|app features} step by step[ {tech.screens}][ {often}]`<br>Fr: `Test {QA1.what\|de fonctionnalités} étape par étape[ {tech.screens}][, {often}]` | QA1.what, tech.screens, often | h.software-testing, s.attention-to-detail |
| QA2 | You wrote a list of what to check before testing. / Vous dressiez la liste des points à vérifier avant de tester. | En: **Wrote / Write** · `test checklists[ {QA2.when}][ ({QA2.size})]`<br>Fr: `Rédaction de listes de vérification pour les tests[ {QA2.when}][ ({QA2.size})]` | QA2.when, QA2.size | h.test-planning, s.planning |
| QA3 | You described a bug clearly so someone could fix it. / Vous décriviez un bogue clairement pour qu'on puisse le corriger. · *France:* Vous décriviez un bug clairement pour qu'on puisse le corriger. | En: **Wrote / Write** · `clear bug reports[ {QA3.with}][ {QA3.where}][ {often}]`<br>Fr: `Rédaction de rapports de bogues clairs[ {QA3.with}][ {QA3.where}][, {often}]` · *France:* `Rédaction de rapports de bugs clairs[ {QA3.with}][ {QA3.where}][, {often}]` | QA3.with, QA3.where, often | h.bug-tracking, s.communication |
| QA4 | You checked again after something was fixed. / Vous vérifiiez de nouveau après une correction. | En: **Retested / Retest** · `fixes to confirm they worked[ {tech.screens}][ {often}]`<br>Fr: `Vérification des corrections apportées[ {tech.screens}][, {often}]` | tech.screens, often | h.software-testing, s.reliability |
| QA5 | You noticed something confusing and suggested a better way. / Vous remarquiez un élément peu clair et proposiez une meilleure idée. | En: **Suggested / Suggest** · `ways to make {ux.product\|an app} easier to use[, {QA5.result}]`<br>Fr: `Proposition d'améliorations pour faciliter l'utilisation {ux.product\|d'une application}[, {QA5.result}]` | ux.product, QA5.result | s.initiative, s.empathy |
| DA1 | You cleaned up messy data or lists. / Vous mettiez de l'ordre dans des données ou des listes. | En: **Cleaned and organized / Clean and organize** · `{data.what\|data}[ {data.tool}][ ({DA1.size})]`<br>Fr: `Nettoyage et organisation {data.what\|de données}[ {data.tool}][ ({DA1.size})]` | data.what, data.tool, DA1.size | h.data-analysis, s.organization |
| DA2 | You used formulas or queries to find an answer. / Vous utilisiez des formules ou des requêtes pour trouver une réponse. | En: **Analyzed / Analyze** · `{data.what\|data}[ {data.tool}] to answer specific questions[ {often}]`<br>Fr: `Analyse {data.what\|de données}[ {data.tool}] pour répondre à des questions précises[, {often}]` | data.what, data.tool, often | h.data-analysis, s.problem-solving |
| DA3 | You turned numbers into charts. / Vous transformiez des chiffres en graphiques. | En: **Created / Create** · `{DA3.what\|charts}[ {DA3.tool}] to present results[ {data.for}]`<br>Fr: `Création {DA3.what\|de graphiques}[ {DA3.tool}] pour présenter des résultats[ {data.for}]` | DA3.what, DA3.tool, data.for | h.data-viz, s.communication |
| DA4 | You noticed a number that looked wrong, and checked it. / Vous remarquiez un chiffre qui semblait faux, et vous le vérifiiez. | En: **Checked / Check** · `{data.what\|data} for errors[ {data.tool}][ {often}]`<br>Fr: `Vérification {data.what\|de données} et repérage d'erreurs[ {data.tool}][, {often}]` | data.what, data.tool, often | h.data-analysis, s.attention-to-detail |
| DA5 | You explained what the numbers meant. / Vous expliquiez ce que les chiffres voulaient dire. | En: **Explained / Explain** · `results[ {data.for}][ {DA5.how}] to support decisions`<br>Fr: `Explication de résultats[ {data.for}][ {DA5.how}] pour faciliter les décisions` | data.for, DA5.how | s.communication, s.active-listening |
| PC1 | You kept track of who does what, and by when. / Vous suiviez qui fait quoi, et pour quand. | En: **Tracked / Track** · `tasks and deadlines[ for {PC1.for}][ {PC1.tool}]`<br>Fr: `Suivi des tâches et des échéances[ {PC1.for}][ {PC1.tool}]` | PC1.for, PC1.tool | h.project-tracking, s.organization |
| PC2 | You asked people what they needed, and wrote it down. / Vous demandiez aux gens ce qu'il leur fallait, et vous le notiez. | En: **Gathered and documented / Gather and document** · `project needs[ from {PC2.who}][ {PC2.how}]`<br>Fr: `Collecte et documentation des besoins {PC2.who\|d'un projet}[ {PC2.how}]` | PC2.who, PC2.how | h.requirements, s.active-listening |
| PC3 | You organized meetings and sent a summary after. / Vous organisiez des réunions et envoyiez un résumé après. | En: **Organized / Organize** · `project meetings and follow-up notes[ for {PC3.size}][ {often}]`<br>Fr: `Organisation de réunions de projet et rédaction de comptes rendus[ {PC3.size}][, {often}]` | PC3.size, often | h.scheduling, h.minutes, s.organization |
| PC4 | You saw a delay coming and told the team. / Vous voyiez venir un retard et préveniez l'équipe. | En: **Flagged / Flag** · `delays early[ to {PC4.who}][, {PC4.result}]`<br>Fr: `Signalement rapide des retards[ {PC4.who}][, {PC4.result}]` | PC4.who, PC4.result | h.project-tracking, s.responsibility |
| PC5 | You helped two teams understand each other. / Vous aidiez deux équipes à se comprendre. | En: **Coordinated / Coordinate** · `work between {PC5.who\|teams}[ {PC5.how}]`<br>Fr: `Coordination du travail entre {PC5.who\|équipes}[ {PC5.how}]` | PC5.who, PC5.how | s.communication, s.leadership |
| SA1 | You reached out to people or businesses who didn't know you yet. / Vous approchiez des personnes ou des entreprises qui ne vous connaissaient pas encore. | En: **Contacted / Contact** · `{SA1.who\|potential clients}[ {SA1.how}][ ({SA1.size})][, {task.result}]`<br>Fr: `Prospection {SA1.who\|auprès d'une nouvelle clientèle}[ {SA1.how}][ ({SA1.size})][, {task.result}]` | SA1.who, SA1.how, SA1.size, task.result | h.prospecting, s.initiative, s.communication |
| SA2 | You asked questions to find out what a client needed. / Vous posiez des questions pour comprendre les besoins de la clientèle. | En: **Identified / Identify** · `client needs[ {SA2.how}] to recommend {SA2.what\|the right solution}[, {task.result}]`<br>Fr: `Analyse des besoins de la clientèle[ {SA2.how}] pour recommander {SA2.what\|la bonne solution}[, {task.result}]` | SA2.how, SA2.what, task.result | h.client-needs, s.active-listening, s.customer-service |
| SA3 | You showed people a product or a service and answered their questions. / Vous présentiez un produit ou un service et répondiez aux questions. | En: **Presented / Present** · `{SA3.what\|products and services}[ to {SA3.who}][ {SA3.how}][, {task.result}]`<br>Fr: `Présentation {SA3.what\|de produits et de services}[ {SA3.who}][ {SA3.how}][, {task.result}]` | SA3.what, SA3.who, SA3.how, task.result | h.sales-presentations, s.communication, s.adaptability |
| SA4 | You talked about price, answered doubts and closed a sale. / Vous parliez de prix, répondiez aux hésitations et concluiez une vente. | En: **Negotiated and closed / Negotiate and close** · `{SA4.what\|sales}[ with {SA4.who}][, {task.result}]`<br>Fr: `Négociation et conclusion {SA4.what\|de ventes}[ {SA4.who}][, {task.result}]` | SA4.what, SA4.who, task.result | h.negotiation, s.communication, s.problem-solving |
| SA5 | You stayed in touch with clients after a sale. / Vous gardiez le contact avec la clientèle après une vente. | En: **Followed up / Follow up** · `with {SA5.who\|clients} after the sale[ ({SA5.size})][, {task.result}]`<br>Fr: `Suivi après-vente[ {SA5.who}][ ({SA5.size})][, {task.result}]` | SA5.who, SA5.size, task.result | h.account-management, s.customer-service, s.reliability, s.organization |
| SA6 | You wrote down each client conversation and the next step. / Vous notiez chaque échange avec la clientèle et la prochaine étape. | En: **Kept / Keep** · `client records up to date[ {SA6.tool}][ {often}][, {task.result}]`<br>Fr: `Mise à jour des dossiers clients[ {SA6.tool}][, {often}][, {task.result}]` | SA6.tool, often, task.result | h.crm, s.organization, s.attention-to-detail |
| SA7 | You prepared quotes or proposals. / Vous prépariez des soumissions ou des propositions. · *France:* Vous prépariez des devis ou des propositions. | En: **Prepared / Prepare** · `{SA7.what\|quotes and proposals}[ {SA7.tool}][ {often}][, {task.result}]`<br>Fr: `Préparation {SA7.what\|de soumissions et de propositions}[ {SA7.tool}][, {often}][, {task.result}]` · *France:* `Préparation {SA7.what\|de devis et de propositions}[ {SA7.tool}][, {often}][, {task.result}]` | SA7.what, SA7.tool, often, task.result | h.quotes, s.attention-to-detail |
| SA8 | You compared your sales with a target. / Vous compariez vos ventes à un objectif. | En: **Tracked / Track** · `{SA8.what\|sales results} against targets[ {SA8.tool}][ {often}][, {task.result}]`<br>Fr: `Suivi {SA8.what\|des résultats de vente} par rapport aux objectifs[ {SA8.tool}][, {often}][, {task.result}]` | SA8.what, SA8.tool, often, task.result | h.sales-tracking, s.planning, s.responsibility |
| SA9 | You were in charge of an area, or of a list of clients. / Vous étiez responsable d'un territoire ou d'une liste de comptes. · *France:* Vous étiez responsable d'un secteur ou d'un portefeuille de comptes. | En: **Managed / Manage** · `{SA9.what\|a sales territory}[ ({SA5.size})][, {task.result}]`<br>Fr: `Gestion {SA9.what\|d'un territoire de vente}[ ({SA5.size})][, {task.result}]` · *France:* `Gestion {SA9.what\|d'un secteur commercial}[ ({SA5.size})][, {task.result}]` | SA9.what, SA5.size, task.result | h.territory-management, s.planning, s.responsibility |
| SA10 | You met with important clients to look at results and plan what came next. / Vous faisiez le point avec des comptes importants et planifiiez la suite. | En: **Led / Lead** · `account reviews[ with {SA10.who}][ {SA10.goal}][, {task.result}]`<br>Fr: `Animation de revues de comptes[ {SA10.who}][ {SA10.goal}][, {task.result}]` | SA10.who, SA10.goal, task.result | h.account-planning, h.account-management, s.planning |
| SA11 | You helped a colleague get better at selling. / Vous aidiez des collègues à mieux vendre. | En: **Coached / Coach** · `sales colleagues[ on {SA11.topic}][ {SA11.how}][, {task.result}]`<br>Fr: `Accompagnement de collègues en vente[ {SA11.topic}][ {SA11.how}][, {task.result}]` | SA11.topic, SA11.how, task.result | h.sales-coaching, s.mentoring, s.leadership |
| SA12 | You estimated how much you would sell in the coming month or quarter. / Vous estimiez les ventes du mois ou du trimestre à venir. | En: **Forecasted / Forecast** · `{SA12.what\|future sales}[ {SA8.tool}][, {task.result}]`<br>Fr: `Prévision {SA12.what\|des ventes}[ {SA8.tool}][, {task.result}]` | SA12.what, SA8.tool, task.result | h.sales-forecasting, s.planning, s.attention-to-detail |
| SA13 | You solved a problem a client had after buying. / Vous régliez un problème survenu après une vente. | En: **Resolved / Resolve** · `{SA13.what\|client issues}[ {SA13.how}][, {task.result}]`<br>Fr: `Résolution {SA13.what\|de problèmes après-vente}[ {SA13.how}][, {task.result}]` | SA13.what, SA13.how, task.result | h.account-management, s.problem-solving, s.customer-service |
| SA14 | You kept an eye on competitors and on what clients asked for. / Vous surveilliez la concurrence et les demandes de la clientèle. | En: **Tracked / Track** · `{SA14.what\|competitors and market changes}[ {SA14.goal}][, {task.result}]`<br>Fr: `Veille {SA14.what\|sur la concurrence et le marché}[ {SA14.goal}][, {task.result}]` | SA14.what, SA14.goal, task.result | h.market-watch, s.initiative, s.attention-to-detail |
| SA15 | You represented the company at a trade show or an event. / Vous représentiez l'entreprise à un salon ou à un événement. | En: **Represented / Represent** · `the company at {SA15.where\|trade shows and events}[ {SA15.how}][, {task.result}]`<br>Fr: `Représentation de l'entreprise {SA15.where\|lors de salons et d'événements}[ {SA15.how}][, {task.result}]` | SA15.where, SA15.how, task.result | h.trade-shows, s.communication, s.initiative |
| SA16 | You checked stock and looked after displays in the stores you sold to. / Vous vérifiiez les stocks et les présentoirs dans les commerces que vous serviez. | En: **Managed / Manage** · `{SA16.what\|stock and displays}[ in {SA16.where}][, {task.result}]`<br>Fr: `Gestion {SA16.what\|des stocks et des présentoirs}[ {SA16.where}][, {task.result}]` | SA16.what, SA16.where, task.result | h.merchandising, h.inventory, s.organization |
| SA17 | You ran a test or a technical demo to show a product would work for a client. / Vous meniez un essai ou une démonstration technique pour montrer qu'un produit convenait. | En: **Ran / Run** · `{SA17.what\|product trials and demos}[ for {SA17.who}][ {SA17.goal}][, {task.result}]`<br>Fr: `Réalisation {SA17.what\|d'essais et de démonstrations}[ {SA17.who}][ {SA17.goal}][, {task.result}]` | SA17.what, SA17.who, SA17.goal, task.result | h.technical-sales, h.sales-presentations, s.problem-solving |
| UP1 | You went to a place, looked around and wrote down what you saw. / Vous alliez sur place pour observer et noter ce que vous voyiez. | En: **Observed and documented / Observe and document** · `{UP1.what\|site conditions}[ {UP1.how}][ {often}]`<br>Fr: `Observation et documentation {UP1.what\|de l'état des lieux}[ {UP1.how}][, {often}]` | UP1.what, UP1.how, often | h.field-work, s.attention-to-detail |
| UP2 | You made a map, or added information to one. / Vous créiez une carte, ou y ajoutiez de l'information. | En: **Created and updated / Create and update** · `maps[ of {UP2.what}][ {UP2.tool}]`<br>Fr: `Création et mise à jour de cartes[ {UP2.what}][ {UP2.tool}]` | UP2.what, UP2.tool | h.map-making, s.attention-to-detail |
| UP3 | You read long documents and pulled out the key points. / Vous lisiez de longs documents pour en tirer l'essentiel. | En: **Researched and summarized / Research and summarize** · `{UP3.what\|plans, studies and regulations}[ for {city.for}]`<br>Fr: `Recherche et synthèse {UP3.what\|de plans, d'études et de règlements}[ {city.for}]` | UP3.what, city.for | h.research, s.organization |
| UP4 | You asked people what they thought about their neighbourhood or a project. / Vous demandiez aux gens leur avis sur leur quartier ou sur un projet. | En: **Gathered / Gather** · `community feedback[ on {UP4.topic}][ {UP4.how}][ ({UP4.size})]`<br>Fr: `Collecte de l'avis de la population[ {UP4.topic}][ {UP4.how}][ ({UP4.size})]` | UP4.topic, UP4.how, UP4.size | h.public-consultation, s.active-listening, s.communication |
| UP5 | You turned what you found into a report, a poster or slides. / Vous présentiez vos résultats dans un rapport, une affiche ou des diapositives. | En: **Prepared / Prepare** · `{UP5.what\|reports and presentations}[ for {city.for}]`<br>Fr: `Préparation {UP5.what\|de rapports et de présentations}[ {city.for}]` | UP5.what, city.for | h.report-writing, s.communication |
| UP6 | You talked with people about recycling, nature or getting around. / Vous parliez aux gens de recyclage, de nature ou de déplacements. | En: **Raised awareness / Raise awareness** · `of {UP6.topic\|environmental issues}[ {UP6.how}][ {often}]`<br>Fr: `Sensibilisation {UP6.topic\|aux enjeux environnementaux}[ {UP6.how}][, {often}]` | UP6.topic, UP6.how, often | h.environmental-outreach, s.communication, s.initiative |
| UP7 | You counted or measured things outside. / Vous faisiez des comptages ou des mesures à l'extérieur. | En: **Collected / Collect** · `{UP7.what\|field data}[ {team}][ {often}]`<br>Fr: `Collecte {UP7.what\|de données sur le terrain}[, {team}][, {often}]` | UP7.what, team, often | h.field-work, s.reliability |
| UP8 | You helped run a cleanup, a garden or a tree planting. / Vous aidiez à organiser un nettoyage, un jardin ou une plantation d'arbres. | En: **Helped organize / Help organize** · `{UP8.what\|local environmental activities}[ ({UP8.size})]`<br>Fr: `Participation à l'organisation {UP8.what\|d'activités environnementales locales}[ ({UP8.size})]` | UP8.what, UP8.size | h.event-planning, s.teamwork |

**Kit rows**

| Row | Question (En / Fr) | Chips: En → Fr | Extra |
|---|---|---|---|
| tech.for | For whom? / Pour qui ? | coworkers: coworkers → pour des collègues (label: Des collègues) · customers: customers → pour la clientèle (label: La clientèle) · school: students and staff → pour des élèves et du personnel scolaire (label: Des élèves et du personnel scolaire) · community: a community group → pour un organisme communautaire (label: Un organisme communautaire) · *France:* pour une association (label: Une association) · relatives: family and friends → pour des proches (label: Des proches) | customers: skill s.customer-service |
| IT1.what | What wasn't working? / Qu'est-ce qui ne marchait pas ? | devices: computer and printer problems (label: Computers and printers) → de problèmes d'ordinateurs et d'imprimantes (label: Ordinateurs et imprimantes) · apps: software and app problems (label: Software and apps) → de problèmes de logiciels et d'applications (label: Logiciels et applications) · accounts: login and password problems (label: Logins and passwords) → de problèmes de connexion et de mots de passe (label: Connexions et mots de passe) · wifi: Wi-Fi and network problems (label: Wi-Fi and network) → de problèmes de Wi-Fi et de réseau (label: Wi-Fi et réseau) | |
| IT2.what | What did you set up? / Qu'est-ce que vous prépariez ? | computers: computers and laptops → d'ordinateurs et de portables (label: Ordinateurs et portables) · phones: phones and tablets → de téléphones et de tablettes (label: Téléphones et tablettes) · accounts: user accounts and passwords → de comptes et de mots de passe (label: Comptes et mots de passe) · all: computers, phones and accounts (label: A bit of everything) → d'ordinateurs, de téléphones et de comptes (label: Un peu de tout) | |
| IT2.size | About how many people? / Environ combien de personnes ? | few: fewer than 10 people → moins de 10 personnes · mid: 10 to 50 people → 10 à 50 personnes · many: more than 50 people → plus de 50 personnes | mid, many: proof (scale) |
| IT3.how | How? / Comment ? | person: in person → en personne · phone: by phone → par téléphone · screen: by screen sharing (label: On their screen) → par partage d'écran (label: À l'écran) · chat: by chat or email → par clavardage ou par courriel · *France:* par chat ou par e-mail | |
| IT4.what | Records of what? / Un suivi de quoi ? | problems: problems and solutions → des problèmes et des solutions (label: Problèmes et solutions) · requests: support requests → des demandes de soutien (label: Demandes de soutien) · *France:* des demandes de support (label: Demandes de support) · equipment: equipment and repairs → du matériel et des réparations (label: Matériel et réparations) | |
| IT4.where | Where did you write it down? / Où est-ce que vous le notiez ? | ticketing: in a ticketing system → dans un système de billetterie · *France:* dans un outil de ticketing · sheet: in a shared spreadsheet → dans un tableur partagé · document: in a shared document → dans un document partagé · logbook: in a logbook → dans un journal de bord | |
| T03.how | How? / Comment ? | one: one on one → en individuel · group: in small groups → en petits groupes · writing: in writing → par écrit | |
| T01.what | What did you write? / Qu'est-ce que vous rédigiez ? | steps: step-by-step guides → de guides étape par étape (label: Guides étape par étape) · faq: answers to common questions → de réponses aux questions fréquentes (label: Réponses aux questions fréquentes) · install: installation notes → de notes d'installation (label: Notes d'installation) | |
| T02.often | How often? / À quelle fréquence ? | daily: daily (label: Every day) → quotidiennes (label: Tous les jours) · *France:* quotidiens (label: Tous les jours) · weekly: weekly (label: Every week) → hebdomadaires (label: Chaque semaine) · monthly: monthly (label: Every month) → mensuelles (label: Chaque mois) · *France:* mensuels (label: Chaque mois) | All: proof (repetition). |
| ux.product | For what? / Pour quoi ? | app: a mobile app → d'une application mobile (label: Une application mobile) · site: a website → d'un site Web (label: Un site Web) · *France:* d'un site web (label: Un site web) · store: an online store → d'une boutique en ligne (label: Une boutique en ligne) · internal: an internal tool (label: A tool for a team) → d'un outil interne (label: Un outil pour une équipe) | |
| UX1.what | What did you sketch? / Qu'est-ce que vous dessiniez ? | app: mobile app screens → d'écrans d'application mobile (label: Écrans d'application) · site: website pages → de pages Web (label: Pages Web) · *France:* de pages web (label: Pages web) · flow: user flows (label: The steps people follow) → de parcours utilisateurs (label: Les étapes que les gens suivent) | |
| UX1.how | How? / Comment ? | paper: on paper → sur papier · figma: in Figma → dans Figma · miro: in Miro → dans Miro | Skills: figma h.figma · miro h.miro |
| UX2.how | How? / Comment ? | figma: in Figma → dans Figma · code: with HTML and CSS → en HTML et CSS · slides: with linked slides → avec des diapositives liées | Skills: figma h.figma · code h.html-css · slides h.slides |
| UX3.how | How? / Comment ? | interviews: through interviews → lors d'entrevues · *France:* lors d'entretiens · tests: through usability tests (label: By watching them use it) → lors de tests d'utilisabilité (label: En les regardant l'utiliser) · survey: through a survey → au moyen d'un sondage | |
| UX3.size | About how many people? / Environ combien de personnes ? | few: fewer than 5 people → moins de 5 personnes · mid: 5 to 10 people → 5 à 10 personnes · many: more than 10 people → plus de 10 personnes | mid, many: proof (scale) |
| UX4.where | Where? / Où ? | app: the screens of an app → sur les écrans d'une application · site: the pages of a website → sur les pages d'un site Web · *France:* sur les pages d'un site web · both: a website and an app → sur un site Web et une application · *France:* sur un site web et une application | |
| UX4.how | With what? / Avec quoi ? | guide: with a style guide → avec un guide de style · library: with a component library (label: Reusable parts) → avec une bibliothèque de composants (label: Des éléments réutilisables) · brand: following brand guidelines (label: Brand rules) → selon les normes de la marque (label: Les normes d'une marque) | |
| UX5.who | Whose opinion? / L'avis de qui ? | users: users → d'utilisatrices et d'utilisateurs (label: Les personnes qui l'utilisent) · team: teammates → de l'équipe (label: L'équipe) · clients: clients → de la clientèle (label: La clientèle) · teachers: teachers → du personnel enseignant (label: Le personnel enseignant) | |
| UX5.result | What changed? / Qu'est-ce que ça a changé ? | clear: making screens easier to understand → ce qui a rendu les écrans plus faciles à comprendre · steps: reducing the number of steps → ce qui a réduit le nombre d'étapes | |
| UX7.what | What did you organize? / Qu'avez-vous organisé ? | menus: navigation menus → des menus de navigation (label: Menus de navigation) · flows: user flows and steps → des parcours utilisateurs (label: Parcours utilisateurs) · states: empty and error states → des états vides et d'erreur (label: États vides et d'erreur) | |
| UX8.what | What did you build? / Qu'avez-vous créé ? | buttons: reusable buttons and forms → de boutons et de formulaires réutilisables (label: Boutons et formulaires) · tokens: colour and text tokens → de styles de couleurs et de typographie (label: Couleurs et typographie) · kit: a shared UI kit → d'une trousse UI partagée (label: Trousse UI partagée) · *France:* d'un kit UI partagé (label: Kit UI partagé) | |
| UX9.what | What did you check? / Qu'avez-vous vérifié ? | contrast: colour contrast and text size → du contraste des couleurs et de la taille du texte (label: Contraste et taille du texte) · keyboard: keyboard and screen-reader order → de la navigation au clavier et par lecteur d'écran (label: Clavier et lecteur d'écran) · wcag: WCAG accessibility rules → de la conformité WCAG (label: Conformité WCAG) | |
| UX11.what | What did you write? / Qu'avez-vous rédigé ? | labels: button labels and menus → de libellés de boutons et de menus (label: Boutons et menus) · errors: clear error messages → de messages d'erreur clairs (label: Messages d'erreur) · onboarding: short onboarding tips → de courts textes d'accueil (label: Textes d'accueil) | |
| UX12.what | What did it guide? / Qu'est-ce qu'elle a orienté ? | roadmap: the product roadmap → de la feuille de route (label: La feuille de route) · features: feature choices → du choix des fonctions (label: Le choix des fonctions) · redesign: a redesign → d'une refonte (label: Une refonte) | |
| UX12.how | Where did the findings come from? / D'où venaient les résultats ? | interviews: from interviews → tirés d'entrevues (label: D'entrevues) · *France:* tirés d'entretiens (label: D'entretiens) · tests: from usability tests → tirés de tests d'utilisabilité (label: De tests d'utilisabilité) · data: from surveys and usage data → tirés de sondages et de statistiques (label: De sondages et de statistiques) | |
| UX13.where | Who started using it? / Qui a commencé à l'utiliser ? | teams: several product teams → dans plusieurs équipes de produit (label: Plusieurs équipes) · products: several products → dans plusieurs produits (label: Plusieurs produits) · company: the whole company → dans toute l'entreprise (label: Toute l'entreprise) | |
| UX13.how | How did you help? / Comment avez-vous aidé ? | docs: with clear documentation → avec une documentation claire · training: through training sessions → au moyen de formations (label: En donnant des formations) · support: by answering teams' questions → en répondant aux questions des équipes | |
| UX14.who | Who took part? / Qui participait ? | team: the product team → avec l'équipe de produit (label: L'équipe de produit) · clients: clients → avec la clientèle (label: La clientèle) · users: people who use the product → avec des personnes qui utilisent le produit (label: Des personnes qui utilisent le produit) | |
| UX14.goal | What for? / Dans quel but ? | ideas: to find new ideas → pour trouver des idées · priorities: to agree on priorities → pour choisir les priorités · problem: to define the problem → pour définir le problème | |
| UX15.who | Who took part? / Qui participait ? | designers: other designers → avec d'autres designers (label: D'autres designers) · developers: designers and developers → avec le design et le développement (label: Le design et le développement) · juniors: junior designers → avec des designers juniors (label: Des designers juniors) | |
| UX15.goal | What for? / Dans quel but ? | quality: to improve design quality → pour améliorer la qualité · consistency: to keep products consistent → pour garder des produits cohérents · growth: to help people grow their skills → pour développer les compétences | |
| tech.screens | Where? / Où ? | phones: on phones and tablets → sur des téléphones et des tablettes · browsers: in different browsers → dans différents navigateurs · computers: on computers → sur des ordinateurs | |
| DV1.what | What did you build? / Qu'avez-vous créé ? | site: a website → d'un site Web (label: Un site Web) · *France:* d'un site web (label: Un site web) · webapp: a web app → d'une application Web (label: Une application Web) · *France:* d'une application web (label: Une application web) · mobile: a mobile app → d'une application mobile (label: Une application mobile) · feature: new features in an existing app (label: A new feature) → de nouvelles fonctionnalités dans une application existante (label: Une nouvelle fonction) | |
| DV1.for | For whom? / Pour qui ? | business: a small business → une petite entreprise · club: a student club → une association étudiante · class: a class project → un projet scolaire · personal: a personal project → un projet personnel | |
| DV2.where | Where? / Où ? | site: a website → dans un site Web · *France:* dans un site web · app: an app → dans une application · game: a game → dans un jeu · class: a class project → dans un projet scolaire | |
| DV2.how | How? / Comment ? | errors: by reading error messages → en lisant les messages d'erreur · steps: by testing step by step → en testant étape par étape · debugger: with a debugger → avec un débogueur | |
| DV3.from | Whose code? / Le code de qui ? | team: written by teammates → écrit par l'équipe · previous: left by a previous developer → laissé par une autre personne · open: from an open-source project → issu d'un projet à code source ouvert · *France:* issu d'un projet open source | |
| DV3.result | What changed? / Qu'est-ce que ça a changé ? | read: making it easier to read → ce qui l'a rendu plus facile à lire · fast: making it run faster → ce qui l'a rendu plus rapide | |
| DV4.tool | Which tool? / Quel outil ? | git: with Git → avec Git · github: on GitHub → sur GitHub · gitlab: on GitLab → sur GitLab | |
| DV5.when | When? / Quand ? | before: before going live → avant la mise en ligne · changes: after every change → après chaque modification | changes: proof (repetition) |
| DV6.what | What did you connect? / Qu'avez-vous connecté ? | rest: web or mobile screens to REST APIs → d'écrans à des API REST (label: Écrans et API REST) · auth: login and user accounts → de comptes et de connexions (label: Connexion et comptes) · thirdparty: payment or map services → de services externes comme paiement ou cartes (label: Services externes) | |
| DV6.how | With what? / Avec quoi ? | json: using JSON endpoints → avec des points d'accès JSON · postman: tested with Postman → testé avec Postman · errors: handling loading and error states → en gérant les chargements et les erreurs | Skills: postman h.postman |
| DV7.what | What kind of data? / Quel type de données ? | sql: a relational SQL database → dans une base SQL relationnelle (label: Base SQL) · nosql: a document database → dans une base NoSQL (label: Base NoSQL) · local: local app storage → dans un stockage local (label: Stockage local) | |
| DV7.tool | Which tool? / Quel outil ? | postgres: with PostgreSQL → avec PostgreSQL · sqlite: with SQLite → avec SQLite · firebase: with Firebase → avec Firebase · mongo: with MongoDB → avec MongoDB | Skills: postgres h.postgresql · sqlite h.sqlite · firebase h.firebase · mongo h.mongodb |
| DV8.what | What kind of tests? / Quel type de tests ? | unit: unit tests → de tests unitaires (label: Tests unitaires) · ui: end-to-end UI tests → de tests d'interface de bout en bout (label: Tests d'interface) · api: API tests → de tests d'API (label: Tests d'API) | |
| DV8.when | When did they run? / Quand tournaient-ils ? | pr: before merging code → avant chaque fusion de code · release: before every release → avant chaque mise en ligne · ci: automatically in CI → automatiquement en intégration continue | pr, release, ci: proof (repetition) |
| DV9.focus | What did you check? / Qu'avez-vous vérifié ? | clarity: for clarity and bugs → pour la clarté et les bogues · *France:* pour la clarté et les bugs · tests: for missing tests and edge cases → pour les tests et les cas limites · pr: through pull requests → au moyen de demandes de fusion | |
| DV10.what | What did you publish? / Qu'avez-vous mis en ligne ? | site: websites and web apps → de sites et d'applications Web (label: Sites et applis Web) · *France:* de sites et d'applications web (label: Sites et applis web) · api: back-end services → de services back-end (label: Services back-end) · mobile: mobile app updates → de mises à jour mobiles (label: Mises à jour mobiles) | |
| DV10.how | How? / Comment ? | ci: using CI/CD pipelines → avec des pipelines CI/CD · cloud: on cloud hosting → sur un hébergement infonuagique · *France:* sur un hébergement cloud · docker: with Docker containers → avec des conteneurs Docker | Skills: docker h.docker |
| DV11.what | What did you design? / Qu'avez-vous conçu ? | service: a new service → d'un nouveau service (label: Un nouveau service) · feature: a large feature → d'une grande fonctionnalité (label: Une grande fonctionnalité) · shared: a system used by several teams → d'un système utilisé par plusieurs équipes (label: Un système pour plusieurs équipes) | |
| DV11.how | How? / Comment ? | doc: with a written design document → avec un document de conception · options: after comparing several options → après avoir comparé plusieurs options · growth: to support more users → pour servir plus de personnes | |
| DV12.how | What was your part? / Quel était votre rôle ? | oncall: while on call (label: I was on call) → pendant les gardes (label: J'étais de garde) · lead: by coordinating the response (label: I coordinated the response) → en coordonnant l'équipe (label: Je coordonnais l'équipe) · logs: using logs and alerts (label: I read the logs and alerts) → à partir de journaux et d'alertes (label: Je lisais les journaux et les alertes) | |
| DV12.after | What did you do so it wouldn't happen again? / Qu'avez-vous fait pour éviter que ça se reproduise ? | review: with a written review of the causes → avec un bilan écrit des causes · alerts: with new alerts → avec de nouvelles alertes · guide: with a guide for next time → avec un guide pour la prochaine fois | |
| DV13.what | What got faster? / Qu'est-ce qui est devenu plus rapide ? | pages: web pages → de pages Web (label: Des pages Web) · *France:* de pages web (label: Des pages web) · api: an API → d'une API (label: Une API) · queries: database queries → de requêtes de base de données (label: Des requêtes de base de données) | |
| DV13.how | How? / Comment ? | measure: after measuring the slow parts → après avoir mesuré les lenteurs · cache: with caching → avec une mise en cache · code: by simplifying the code → en simplifiant le code | |
| DV14.what | What did you move? / Qu'avez-vous transféré ? | cloud: services to the cloud → de services vers l'infonuagique (label: Des services vers l'infonuagique) · *France:* de services vers le cloud (label: Des services vers le cloud) · db: data to a new database → de données vers une nouvelle base (label: Des données vers une nouvelle base) · framework: an app to a newer framework → d'une application vers un cadriciel plus récent (label: Une application vers un nouveau cadriciel) · *France:* d'une application vers un framework plus récent (label: Une application vers un nouveau framework) | |
| DV14.how | How? / Comment ? | steps: step by step → étape par étape · running: without stopping the service → sans interrompre le service · tests: with tests at each stage → avec des tests à chaque étape | |
| DV15.what | What were you in charge of? / De quoi étiez-vous responsable ? | service: a service used in production → d'un service en production (label: Un service en production) · feature: a main feature of the product → d'une fonctionnalité principale du produit (label: Une fonctionnalité principale) · library: a library shared by several teams → d'une bibliothèque partagée par plusieurs équipes (label: Une bibliothèque partagée) | |
| DV15.how | What did that include? / Qu'est-ce que ça comprenait ? | launch: from design to launch → de la conception à la mise en ligne · upkeep: including support and updates → y compris le soutien et les mises à jour · *France:* y compris le support et les mises à jour · guide: guiding others who worked on it → en guidant les collègues | |
| DV16.what | What did you automate? / Qu'avez-vous automatisé ? | servers: server setup → de la configuration de serveurs (label: La configuration de serveurs) · releases: builds and releases → des compilations et des mises en ligne (label: Les compilations et les mises en ligne) · alerts: monitoring and alerts → de la surveillance et des alertes (label: La surveillance et les alertes) | |
| DV16.how | With what? / Avec quoi ? | terraform: with Terraform → avec Terraform · kubernetes: with Kubernetes → avec Kubernetes · actions: with GitHub Actions → avec GitHub Actions · jenkins: with Jenkins → avec Jenkins | Skills: terraform h.terraform · kubernetes h.kubernetes · actions h.github-actions · jenkins h.jenkins |
| DV17.for | For what? / Pour quoi ? | reports: reports and dashboards → pour des rapports et des tableaux de bord · models: machine learning models → pour des modèles d'apprentissage automatique · apps: apps and services → pour des applications et des services | |
| DV17.how | With what? / Avec quoi ? | airflow: with Apache Airflow → avec Apache Airflow · spark: with Apache Spark → avec Apache Spark · dbt: with dbt → avec dbt · sql: with SQL → avec SQL | Skills: airflow h.airflow · spark h.spark · dbt h.dbt · sql h.sql |
| DV18.goal | To do what? / Pour faire quoi ? | predict: to predict trends → pour prévoir des tendances · sort: to sort text or images → pour classer du texte ou des images · recommend: to recommend content → pour recommander des contenus | |
| DV18.how | With what? / Avec quoi ? | sklearn: with scikit-learn → avec scikit-learn · pytorch: with PyTorch → avec PyTorch · tensorflow: with TensorFlow → avec TensorFlow | Skills: sklearn h.scikit-learn · pytorch h.pytorch · tensorflow h.tensorflow |
| AD1.how | With what? / Avec quoi ? | compose: with Jetpack Compose → avec Jetpack Compose · xml: with XML layouts → avec des mises en page XML · material: following Material Design → selon Material Design | Skills: compose h.jetpack-compose |
| AD1.what | For what? / Pour quoi ? | phones: phones and tablets → pour téléphones et tablettes · dark: light and dark themes → avec mode clair et sombre · lists: forms and scrolling lists → pour formulaires et listes | |
| AD2.what | What did you handle? / Qu'avez-vous géré ? | nav: multi-screen navigation → de la navigation entre écrans (label: Navigation entre écrans) · perms: camera, location or notification permissions → des permissions d'appareil (label: Permissions d'appareil) · state: screen rotation and app lifecycle → des rotations d'écran et du cycle de vie (label: Cycle de vie) | |
| AD2.how | With what? / Avec quoi ? | kotlin: in Kotlin → en Kotlin · mvvm: using ViewModel and state flows → avec ViewModel et gestion d'état · coroutines: with coroutines for background work → avec des coroutines en arrière-plan | Skills: kotlin h.kotlin |
| AD3.how | With what? / Avec quoi ? | room: with Room and SQLite → avec Room et SQLite · datastore: with DataStore preferences → avec DataStore · cache: caching API responses → en mettant en cache les réponses API | Skills: room h.sqlite |
| AD4.where | Where did you test? / Où avez-vous testé ? | devices: on real Android phones → sur de vrais téléphones Android · emulator: in the Android Studio emulator → dans l'émulateur Android Studio · versions: across Android versions → sur diverses versions d'Android | Skills: emulator h.android-studio |
| AD4.how | What did you prepare? / Qu'avez-vous préparé ? | signed: preparing signed APK and AAB builds → en préparant des paquets APK et AAB signés · play: publishing to Google Play testing tracks → en publiant sur les pistes de test Google Play · crash: checking crash logs before release → en vérifiant les journaux de plantage | |
| QA1.what | What did you test? / Qu'avez-vous testé ? | mobile: a mobile app → d'une application mobile (label: Une application mobile) · site: a website → d'un site Web (label: Un site Web) · *France:* d'un site web (label: Un site web) · game: a video game → d'un jeu vidéo (label: Un jeu vidéo) · features: new features → de nouvelles fonctionnalités (label: De nouvelles fonctions) | |
| QA2.when | For what? / Pour quoi ? | new: for new features → de nouvelles fonctionnalités (label: De nouvelles fonctions) · release: before each release → avant chaque mise en ligne · changes: after each change → après chaque modification | release, changes: proof (repetition) |
| QA2.size | About how long? / Environ combien d'étapes ? | few: fewer than 20 steps → moins de 20 étapes · mid: 20 to 50 steps → 20 à 50 étapes · many: more than 50 steps → plus de 50 étapes | mid, many: proof (scale) |
| QA3.with | With what? / Avec quoi ? | steps: with steps to repeat the bug → avec les étapes pour reproduire le bogue · *France:* avec les étapes pour reproduire le bug · screens: with screenshots → avec des captures d'écran · video: with short videos → avec de courtes vidéos | |
| QA3.where | Where did you write it down? / Où est-ce que vous le notiez ? | jira: in Jira → dans Jira · tracker: in a bug tracking tool → dans un outil de suivi des bogues · *France:* dans un outil de suivi des bugs · sheet: in a shared spreadsheet → dans un tableur partagé | jira: skill h.jira |
| QA5.result | What did it give? / Qu'est-ce que ça a donné ? | used: with some ideas used by the team → dont certaines ont été retenues par l'équipe · fewer: reducing questions from users → ce qui a réduit le nombre de questions reçues | |
| data.what | What kind? / De quel type ? | customers: customer lists → de listes de clientèle (label: Listes de clientèle) · sales: sales data → de données de vente (label: Données de vente) · survey: survey answers → de réponses à des sondages (label: Réponses à des sondages) · stock: stock lists → de listes de stocks (label: Listes de stocks) | |
| data.tool | Which tool? / Quel outil ? | excel: in Excel → dans Excel · sheets: in Google Sheets → dans Google Sheets · sql: with SQL → avec SQL · python: with Python → avec Python | Skills: excel h.ms-excel · sheets h.google-sheets · sql h.sql · python h.python |
| data.for | For whom? / Pour qui ? | team: to the team → à l'équipe (label: L'équipe) · managers: to managers → à la direction (label: La direction) · clients: to clients → à la clientèle (label: La clientèle) · class: to a class → à une classe (label: Une classe) | |
| DA1.size | How big? / Quelle taille ? | small: up to 1,000 rows → jusqu'à 1 000 lignes · mid: 1,000 to 10,000 rows → 1 000 à 10 000 lignes · big: more than 10,000 rows → plus de 10 000 lignes | mid, big: proof (scale) |
| DA3.what | What did you make? / Qu'est-ce que vous prépariez ? | charts: bar and line charts → de graphiques à barres et de courbes (label: Graphiques à barres et courbes) · dashboards: dashboards → de tableaux de bord (label: Tableaux de bord) · maps: maps → de cartes (label: Cartes) | |
| DA3.tool | Which tool? / Quel outil ? | excel: in Excel → dans Excel · sheets: in Google Sheets → dans Google Sheets · powerbi: in Power BI → dans Power BI · tableau: in Tableau → dans Tableau | Skills: excel h.ms-excel · sheets h.google-sheets · powerbi h.power-bi · tableau h.tableau |
| DA5.how | How? / Comment ? | person: in person → en personne · slides: in a short presentation → dans une courte présentation · report: in a short report → dans un court rapport | |
| PC1.for | For what? / Pour quoi ? | software: a software project → d'un projet logiciel (label: Un projet logiciel) · site: a website project → d'un projet de site Web (label: Un projet de site Web) · *France:* d'un projet de site web (label: Un projet de site web) · event: an event → d'un événement (label: Un événement) · several: several projects at once → de plusieurs projets à la fois (label: Plusieurs projets à la fois) | several: proof (scale) |
| PC1.tool | Which tool? / Quel outil ? | jira: in Jira → dans Jira · trello: in Trello → dans Trello · msproject: in Microsoft Project → dans Microsoft Project · excel: in Excel → dans Excel | Skills: jira h.jira · trello h.trello · msproject h.ms-project · excel h.ms-excel |
| PC2.who | Whose needs? / Les besoins de qui ? | clients: clients → de la clientèle (label: La clientèle) · users: users → des utilisatrices et des utilisateurs (label: Les personnes qui l'utilisent) · teams: several teams → de plusieurs équipes (label: Plusieurs équipes) · managers: managers → de la direction (label: La direction) | |
| PC2.how | How? / Comment ? | meetings: in meetings → lors de réunions · interviews: in one-on-one interviews → lors d'entrevues individuelles · *France:* lors d'entretiens individuels · survey: through a survey → au moyen d'un sondage | |
| PC3.size | For how many people? / Pour combien de personnes ? | s5: a team of up to 5 (label: Up to 5) → pour une équipe de 5 personnes ou moins (label: 5 ou moins) · s15: a team of 6 to 15 (label: 6 to 15) → pour une équipe de 6 à 15 personnes (label: 6 à 15) · s16: more than 15 people (label: More than 15) → pour plus de 15 personnes (label: Plus de 15) | s15, s16: proof (scale) |
| PC4.who | Who did you tell? / Qui préveniez-vous ? | team: the team → à l'équipe (label: L'équipe) · managers: managers → à la direction (label: La direction) · clients: clients → à la clientèle (label: La clientèle) | |
| PC4.result | What did it give? / Qu'est-ce que ça a donné ? | plan: giving the team time to adjust the plan → ce qui a permis d'ajuster le plan à temps · deadline: helping the team meet its deadline → ce qui a aidé l'équipe à respecter l'échéance | |
| PC5.who | Between whom? / Entre qui ? | design: design and development teams → les équipes de design et de développement · clients: clients and the technical team → la clientèle et l'équipe technique · remote: teams in different places → des équipes à distance | |
| PC5.how | How? / Comment ? | checkins: in regular check-ins → lors de rencontres régulières · *France:* lors de points réguliers · writing: by chat and email → par clavardage et par courriel · *France:* par chat et par e-mail · video: by video call → par visioconférence | |
| SA1.who | Who? / Auprès de qui ? | small: small businesses → auprès de petites entreprises (label: De petites entreprises) · large: large companies → auprès de grandes entreprises (label: De grandes entreprises) · people: individuals (label: People, not companies) → auprès de particuliers (label: Des particuliers) · public: schools and public organizations → auprès d'écoles et d'organismes publics (label: Des écoles et des organismes publics) | |
| SA1.how | How? / Comment ? | phone: by phone → par téléphone · email: by email → par courriel · *France:* par e-mail · linkedin: on LinkedIn → sur LinkedIn · person: in person → en personne · events: at trade shows → lors de salons professionnels | |
| SA1.size | How many a week? / Combien par semaine ? | few: fewer than 20 a week → moins de 20 par semaine · mid: 20 to 50 a week → 20 à 50 par semaine · many: more than 50 a week → plus de 50 par semaine | mid, many: proof (scale) |
| SA2.how | How? / Comment ? | phone: by phone → par téléphone · video: by video call → par visioconférence · person: in person → en personne · visits: during site visits (label: At their place) → lors de visites sur place (label: Chez la clientèle) | |
| SA2.what | To recommend what? / Pour recommander quoi ? | product: the right product → le bon produit · service: the right service → le bon service · software: the right software → le bon logiciel · plan: the right plan (label: A plan or subscription) → le bon forfait (label: Un forfait ou un abonnement) | |
| SA3.what | What did you present? / Qu'est-ce que vous présentiez ? | software: software → de logiciels (label: Des logiciels) · equipment: equipment and machines → d'équipement et de machines (label: De l'équipement et des machines) · *France:* de matériel et de machines (label: Du matériel et des machines) · business: business services → de services aux entreprises (label: Des services aux entreprises) · telecom: phone and internet plans → de forfaits de téléphonie et d'Internet (label: Des forfaits de téléphonie et d'Internet) · finance: insurance and financial products → d'assurances et de produits financiers (label: Des assurances et des produits financiers) · consumer: consumer products (label: Everyday products) → de produits de consommation (label: Des produits de tous les jours) | |
| SA3.who | To whom? / À qui ? | clients: clients → à la clientèle (label: La clientèle) · managers: company managers → à des responsables d'entreprise (label: Des responsables d'entreprise) · groups: small groups → à de petits groupes (label: De petits groupes) | |
| SA3.how | How? / Comment ? | demo: with live demos → avec des démonstrations en direct · slides: with slides → avec des diapositives · samples: with samples → avec des échantillons · video: by video call → par visioconférence | Skills: slides h.slides |
| SA4.what | What kind of sale? / Quel type de vente ? | contracts: new contracts → de nouveaux contrats (label: De nouveaux contrats) · renewals: contract renewals → de renouvellements de contrats (label: Des renouvellements de contrats) · subscriptions: subscription sales (label: Subscriptions) → d'abonnements (label: Des abonnements) · orders: large orders → de grosses commandes (label: De grosses commandes) | |
| SA4.who | With whom? / Avec qui ? | small: small businesses → avec de petites entreprises (label: De petites entreprises) · large: large companies → avec de grandes entreprises (label: De grandes entreprises) · people: individuals (label: People, not companies) → avec des particuliers (label: Des particuliers) · public: schools and public organizations → avec des écoles et des organismes publics (label: Des écoles et des organismes publics) | |
| SA5.who | Which clients? / Quelle clientèle ? | new: new clients → auprès de la nouvelle clientèle (label: La nouvelle clientèle) · regular: regular clients → auprès de la clientèle régulière (label: La clientèle régulière) · key: key accounts (label: The biggest clients) → auprès des comptes importants (label: Les plus gros comptes) · *France:* auprès des grands comptes (label: Les grands comptes) | |
| SA5.size | About how many clients? / Environ combien de comptes ? | few: up to 20 clients → jusqu'à 20 comptes · mid: 20 to 100 clients → 20 à 100 comptes · many: more than 100 clients → plus de 100 comptes | mid, many: proof (scale) |
| SA6.tool | Where? / Où ? | salesforce: in Salesforce → dans Salesforce · hubspot: in HubSpot → dans HubSpot · crm: in a customer database (CRM) → dans un logiciel de gestion de la clientèle (CRM) · excel: in Excel → dans Excel | Skills: salesforce h.salesforce · hubspot h.hubspot · excel h.ms-excel |
| SA7.what | What did you prepare? / Qu'est-ce que vous prépariez ? | quotes: quotes → de soumissions (label: Des soumissions) · *France:* de devis (label: Des devis) · proposals: sales proposals → de propositions commerciales (label: Des propositions commerciales) · contracts: sales contracts → de contrats de vente (label: Des contrats de vente) · tenders: responses to calls for tenders → de réponses à des appels d'offres (label: Des réponses à des appels d'offres) | |
| SA7.tool | Which tool? / Quel outil ? | word: in Word → dans Word · excel: in Excel → dans Excel · crm: in a customer database (CRM) → dans un CRM (label: Dans un logiciel de gestion de la clientèle) | Skills: word h.ms-word · excel h.ms-excel · crm h.crm |
| SA8.what | What did you track? / Qu'est-ce que vous suiviez ? | monthly: monthly sales → des ventes mensuelles (label: Les ventes du mois) · calls: calls and meetings → des appels et des rencontres (label: Les appels et les rencontres) · *France:* des appels et des rendez-vous (label: Les appels et les rendez-vous) · pipeline: sales in progress → des ventes en cours (label: Les ventes en cours) | |
| SA8.tool | Which tool? / Quel outil ? | excel: in Excel → dans Excel · sheets: in Google Sheets → dans Google Sheets · crm: in a customer database (CRM) → dans un CRM (label: Dans un logiciel de gestion de la clientèle) · powerbi: in Power BI → dans Power BI | Skills: excel h.ms-excel · sheets h.google-sheets · crm h.crm · powerbi h.power-bi |
| SA9.what | What were you in charge of? / De quoi étiez-vous responsable ? | territory: a sales territory (label: An area) → d'un territoire de vente (label: Un territoire) · *France:* d'un secteur commercial (label: Un secteur) · accounts: a list of client accounts (label: A list of clients) → d'un portefeuille de comptes clients (label: Une liste de comptes) · *France:* d'un portefeuille clients (label: Un portefeuille clients) · key: key accounts (label: The biggest clients) → de comptes importants (label: Les plus gros comptes) · *France:* de grands comptes (label: Des grands comptes) · line: a product line → d'une gamme de produits (label: Une gamme de produits) | |
| SA10.who | With whom? / Avec qui ? | key: key accounts (label: The biggest clients) → avec des comptes importants (label: Les plus gros comptes) · *France:* avec de grands comptes (label: Des grands comptes) · managers: company managers → avec des responsables d'entreprise (label: Des responsables d'entreprise) · partners: resellers and partners → avec des partenaires de revente (label: Des partenaires de revente) | |
| SA10.goal | What for? / Dans quel but ? | results: to review results → pour faire le bilan des résultats · plan: to plan the year ahead → pour planifier l'année à venir · needs: to find new needs → pour trouver de nouveaux besoins | |
| SA11.topic | To get better at what? / Pour améliorer quoi ? | pitch: their sales pitch (label: What to say to clients) → dans leur argumentaire de vente (label: L'argumentaire de vente) · product: product knowledge → dans leur connaissance des produits (label: La connaissance des produits) · objections: handling objections → dans la réponse aux objections (label: La réponse aux objections) · crm: using the client database (CRM) → dans l'utilisation du CRM (label: Le logiciel de gestion de la clientèle) | |
| SA11.how | How? / Comment ? | listen: by listening to their calls → en écoutant leurs appels · roleplay: through role plays → avec des jeux de rôle · visits: by joining client meetings → en participant à leurs rencontres · *France:* en participant à leurs rendez-vous | |
| SA12.what | Which sales? / Quelles ventes ? | month: monthly sales → des ventes mensuelles (label: Les ventes du mois) · quarter: quarterly sales → des ventes trimestrielles (label: Les ventes du trimestre) · team: the team's sales → des ventes de l'équipe (label: Les ventes de l'équipe) | |
| SA13.what | What kind of problem? / Quel genre de problème ? | delivery: delivery problems → de problèmes de livraison (label: La livraison) · billing: billing problems → de problèmes de facturation (label: La facturation) · product: product problems → de problèmes de produit (label: Le produit) · contract: contract problems → de problèmes de contrat (label: Le contrat) | |
| SA13.how | How? / Comment ? | teams: by working with other teams → en collaboration avec d'autres équipes · visit: during client visits → lors de visites à la clientèle · quick: the same day → le jour même | |
| SA14.what | What did you follow? / Qu'est-ce que vous suiviez ? | prices: competitor prices → sur les prix de la concurrence (label: Les prix de la concurrence) · products: competing products → sur les produits concurrents (label: Les produits concurrents) · requests: client requests (label: What clients asked for) → sur les demandes de la clientèle (label: Les demandes de la clientèle) | |
| SA14.goal | What for? / Dans quel but ? | team: to inform the sales team → pour informer l'équipe de vente · offer: to improve the product offer → pour améliorer l'offre de produits · quotes: to adjust quotes → pour ajuster les soumissions · *France:* pour ajuster les devis | |
| SA15.where | Where? / Où ? | trade: trade shows → lors de salons professionnels (label: Des salons professionnels) · conf: conferences → lors de conférences (label: Des conférences) · local: local events → lors d'événements locaux (label: Des événements locaux) | |
| SA15.how | How? / Comment ? | booth: by running a booth → en tenant un kiosque · *France:* en tenant un stand · demo: with live demos → avec des démonstrations en direct · talks: by giving talks → en donnant des présentations | |
| SA16.what | What did you look after? / De quoi vous occupiez-vous ? | displays: product displays → de présentoirs de produits (label: Les présentoirs) · shelves: shelf space → de l'espace en tablette (label: L'espace en tablette) · *France:* de l'espace en rayon (label: L'espace en rayon) · stock: stock levels → des niveaux de stock (label: Les niveaux de stock) | |
| SA16.where | In what kind of stores? / Dans quel type de commerces ? | grocery: grocery stores → dans des épiceries (label: Des épiceries) · *France:* dans des supermarchés (label: Des supermarchés) · pharmacy: pharmacies → dans des pharmacies (label: Des pharmacies) · shops: independent shops → dans des commerces indépendants (label: Des commerces indépendants) | |
| SA17.what | What was it? / Qu'est-ce que c'était ? | trials: product trials → d'essais de produits (label: Des essais de produits) · demos: technical demos → de démonstrations techniques (label: Des démonstrations techniques) · pilots: pilot projects → de projets pilotes (label: Des projets pilotes) · visits: site assessments → d'évaluations sur place (label: Des évaluations sur place) | |
| SA17.who | For whom? / Pour qui ? | small: small businesses → auprès de petites entreprises (label: De petites entreprises) · large: large companies → auprès de grandes entreprises (label: De grandes entreprises) · plants: plants and workshops → auprès d'usines et d'ateliers (label: Des usines et des ateliers) · public: hospitals and schools → auprès d'hôpitaux et d'écoles (label: Des hôpitaux et des écoles) | |
| SA17.goal | What for? / Dans quel but ? | needs: to confirm technical needs → pour confirmer les besoins techniques · choose: to help clients choose → pour aider la clientèle à choisir · fit: to test a product on site → pour tester un produit sur place | |
| city.for | For whom? / Pour qui ? | team: a project team → pour une équipe de projet (label: Une équipe de projet) · university: a university research project → pour un projet de recherche universitaire (label: Un projet de recherche universitaire) · city: a city or borough → pour une ville ou un arrondissement (label: Une ville ou un arrondissement) · group: a community group → pour un organisme communautaire (label: Un organisme communautaire) · *France:* pour une association (label: Une association) · residents: local residents → pour la population locale (label: La population locale) | |
| UP1.what | What did you look at? / Qu'est-ce que vous observiez ? | spaces: parks and public spaces → de parcs et d'espaces publics (label: Des parcs et des espaces publics) · streets: streets and sidewalks → de rues et de trottoirs (label: Des rues et des trottoirs) · nature: trees, plants and waterways → d'arbres, de plantes et de cours d'eau (label: Des arbres, des plantes et des cours d'eau) · buildings: buildings and how they are used → de bâtiments et de leurs usages (label: Des bâtiments et leurs usages) | |
| UP1.how | How? / Comment ? | photos: with photos and notes → avec des photos et des notes · form: with an observation form → avec une grille d'observation · app: with a mobile app → avec une application mobile · gps: with a GPS device → avec un récepteur GPS | Skills: gps h.field-gps |
| UP2.what | A map of what? / Une carte de quoi ? | land: land use → de l'utilisation du sol (label: L'utilisation du sol) · *France:* de l'occupation des sols (label: L'occupation des sols) · routes: walking, cycling and transit routes → de trajets à pied, à vélo et en transport collectif (label: Des trajets à pied, à vélo et en transport collectif) · *France:* de trajets à pied, à vélo et en transports en commun (label: Des trajets à pied, à vélo et en transports en commun) · green: green spaces → d'espaces verts (label: Des espaces verts) · services: local services → de services de proximité (label: Des services de proximité) | |
| UP2.tool | Which tool? / Quel outil ? | arcgis: in ArcGIS → dans ArcGIS · qgis: in QGIS → dans QGIS · mymaps: in Google My Maps → dans Google My Maps · illustrator: in Adobe Illustrator → dans Adobe Illustrator | Skills: arcgis h.arcgis · qgis h.qgis · mymaps h.google-my-maps · illustrator h.illustrator |
| UP3.what | What did you read? / Qu'est-ce que vous lisiez ? | rules: by-laws and zoning rules → de règlements et de règles de zonage (label: Des règlements et des règles de zonage) · plans: city plans and policies → de plans et de politiques d'urbanisme (label: Des plans et des politiques d'urbanisme) · studies: scientific studies → d'études scientifiques (label: Des études scientifiques) · cases: examples from other cities → d'exemples d'autres villes (label: Des exemples d'autres villes) | |
| UP4.topic | About what? / Sur quoi ? | park: a park or public space → sur un parc ou un espace public (label: Un parc ou un espace public) · street: a street project → sur l'aménagement d'une rue (label: L'aménagement d'une rue) · mobility: getting around the city → sur les déplacements en ville (label: Les déplacements en ville) · environment: an environmental project → sur un projet environnemental (label: Un projet environnemental) | |
| UP4.how | How? / Comment ? | survey: through a survey → au moyen d'un sondage · interviews: through interviews → lors d'entrevues · *France:* lors d'entretiens · meetings: at public meetings → lors de rencontres publiques · *France:* lors de réunions publiques · booth: at an information booth → à un kiosque d'information · *France:* sur un stand d'information | |
| UP4.size | About how many people? / Environ combien de personnes ? | few: fewer than 20 people → moins de 20 personnes · mid: 20 to 100 people → 20 à 100 personnes · many: more than 100 people → plus de 100 personnes | mid, many: proof (scale) |
| UP5.what | What did you prepare? / Qu'est-ce que vous prépariez ? | reports: reports with recommendations → de rapports avec recommandations (label: Des rapports avec recommandations) · slides: presentations → de présentations (label: Des présentations) · posters: posters and displays → d'affiches et de panneaux (label: Des affiches et des panneaux) · notes: short summary notes → de courtes notes de synthèse (label: De courtes notes de synthèse) | Skills: slides h.slides |
| UP6.topic | About what? / À quel sujet ? | waste: recycling and composting → au recyclage et au compostage (label: Le recyclage et le compostage) · nature: nature in the city → à la nature en ville (label: La nature en ville) · mobility: sustainable transportation (label: Walking, cycling and transit) → à la mobilité durable (label: La marche, le vélo et le transport collectif) · *France:* à la mobilité durable (label: La marche, le vélo et les transports en commun) · energy: saving water and energy → aux économies d'eau et d'énergie (label: Les économies d'eau et d'énergie) | |
| UP6.how | How? / Comment ? | doors: door to door → par du porte-à-porte (label: En porte-à-porte) · booth: at an information booth → à un kiosque d'information · *France:* sur un stand d'information · workshops: through workshops → lors d'ateliers · social: on social media → dans les médias sociaux · *France:* sur les réseaux sociaux | Skills: social h.social-media |
| UP7.what | What did you count or measure? / Qu'est-ce que vous comptiez ou mesuriez ? | trips: data on walking, cycling and car trips (label: Walking, cycling and car trips) → de données sur les déplacements à pied, à vélo et en voiture (label: Les déplacements à pied, à vélo et en voiture) · trees: data on trees and plants (label: Trees and plants) → de données sur les arbres et les plantes (label: Les arbres et les plantes) · samples: water and soil samples → d'échantillons d'eau et de sol (label: Des échantillons d'eau et de sol) · air: heat, noise and air quality data (label: Heat, noise or air quality) → de données sur la chaleur, le bruit et la qualité de l'air (label: La chaleur, le bruit ou la qualité de l'air) | |
| UP8.what | What was it? / Qu'est-ce que c'était ? | cleanup: neighbourhood cleanups → de corvées de nettoyage de quartier (label: Des corvées de nettoyage) · *France:* de ramassages de déchets dans le quartier (label: Des ramassages de déchets) · garden: a community garden → d'un jardin communautaire (label: Un jardin communautaire) · *France:* d'un jardin partagé (label: Un jardin partagé) · trees: tree plantings → de plantations d'arbres (label: Des plantations d'arbres) · repair: repair and swap events → d'ateliers de réparation et d'échange (label: Des ateliers de réparation et d'échange) | |
| UP8.size | For how many people? / Pour combien de personnes ? | few: fewer than 20 people → moins de 20 personnes · mid: 20 to 50 people → 20 à 50 personnes · many: more than 50 people → plus de 50 personnes | mid, many: proof (scale) |

**Often in job ads** (S2.4b and S3.4, PRD R-101). Up to 6 tools for each role, from its kit, the most asked for first, with where the order comes from. Two roles of one kit can differ: ads for web developers lead with JavaScript, ads for software developers with Python. Each one stands first in its own group, with a small star, and one line under the search field says what the star means. The star is on "pick your best" too (S3.4b). A role gets a row only with real numbers behind it. Never say that a tool helps someone get hired: we only know how often ads ask for it.

| Role | In job ads | Where it comes from |
|---|---|---|
| ux-designer | h.figma, h.html-css, h.javascript, h.adobe-xd, h.photoshop, h.illustrator | [O*NET OnLine](https://www.onetonline.org/link/demand/15-1255.00), "In Demand" skills for 15-1255.00 Web and Digital Interface Designers, read 29 Dec 2026. Lightcast job postings, United States, July 2025 to June 2026. Share of postings: Figma 40%, CSS 19%, JavaScript 17%, HTML 16%, Adobe XD 7%, Photoshop 6%, Illustrator 5%. Not in the kit, so left out: React 11%, Creative Cloud 8%, Angular 6%, TypeScript 5%. Jira (5%) is listed but not marked "In Demand" |
| software-dev | h.python, h.aws, h.java, h.sql, h.azure, h.javascript | [O*NET OnLine](https://www.onetonline.org/link/demand/15-1252.00), "In Demand" skills for 15-1252.00 Software Developers, read 29 Dec 2026. Lightcast job postings, United States, July 2025 to June 2026. Share of postings: Python 31%, AWS 26%, Java 24%, SQL 23%, Azure 20%, JavaScript 19%. Next: Kubernetes 15%, Git and Docker 14% |
| webdev | h.javascript, h.react, h.html-css, h.aws, h.java, h.typescript | [O*NET OnLine](https://www.onetonline.org/link/demand/15-1254.00), "In Demand" skills for 15-1254.00 Web Developers, read 29 Dec 2026. Lightcast job postings, United States, July 2025 to June 2026. Share of postings: JavaScript 42%, React 32%, CSS 29%, HTML 21%, AWS 28%, Java 25%, TypeScript 22%. Python and SQL also have 22%: O*NET lists TypeScript first. RESTful API (26%) is a topic here, not a tool |
| sales-rep | h.salesforce, h.ms-suite, h.ms-excel, h.slides, h.ms-outlook | [O*NET OnLine](https://www.onetonline.org/link/demand/41-4012.00), "In Demand" skills for 41-4012.00 Sales Representatives, Wholesale and Manufacturing, Except Technical and Scientific Products, read 2 Jan 2027. Lightcast job postings, United States, July 2025 to June 2026. Share of postings: Salesforce 14%, Microsoft Office 14%, Excel 12%, PowerPoint 8%, Outlook 6%. Nothing else is listed. The same tools lead for service sales (41-3091.00: Office 9%, Excel 7%, Salesforce 7%) and technical sales (41-4011.00: Office 10%, Salesforce 9%, Excel 7%, Outlook 5%) |

**Specialties** (S2.3, PRD R-115). A more specific title inside a role that has a kit. It has the role's questions; only the order changes: the tools and topics below, and their groups, come first. The order is our own choice, not numbers, so a specialty never shows the job-ads star. "Also written" holds whole titles, small letters without accents, used by the search and never shown.

| Specialty | Role | Title (En) | Title (Fr: feminine · masculine) | What it is (En / Fr) | Also written | Tools first | Topics first | Cards first | Scenarios | Certs |
|---|---|---|---|---|---|---|---|---|---|---|
| android | software-dev | Android developer | Développeuse Android · Développeur Android | Build apps for Android phones and tablets / Créer des applications pour téléphones et tablettes Android | android engineer, android dev, android programmer, android app developer, kotlin developer, ingenieure android, ingenieur android, programmeuse android, programmeur android, dev android | h.kotlin, h.java, h.android-studio, h.jetpack-compose, h.sqlite, h.firebase | k.mobile-guidelines, k.apis, k.oop, k.design-patterns | AD1, AD2, AD3, AD4 | TS3, TS4 | in.meta-android, in.aws-cloud |
| ios | software-dev | iOS developer | Développeuse iOS · Développeur iOS | Build apps for iPhone and iPad / Créer des applications pour iPhone et iPad | ios engineer, ios dev, ios programmer, ios app developer, iphone developer, swift developer, ingenieure ios, ingenieur ios, programmeuse ios, programmeur ios, dev ios | h.swift, h.xcode, h.swiftui, h.sqlite, h.firebase | k.mobile-guidelines, k.apis, k.oop, k.design-patterns | DV1, DV6, DV8, DV10 | TS3, TS4 | in.aws-cloud |
| mobile | software-dev | Mobile developer | Développeuse mobile · Développeur mobile | Build apps for phones and tablets / Créer des applications pour téléphones et tablettes | mobile engineer, mobile dev, mobile programmer, mobile app developer, app developer, react native developer, flutter developer, developpeuse d applications mobiles, developpeur d applications mobiles, programmeuse mobile, programmeur mobile, dev mobile | h.react-native, h.flutter, h.kotlin, h.swift, h.android-studio, h.xcode | k.mobile-guidelines, k.apis, k.oop | AD1, AD2, AD3 | TS3, TS4 | in.meta-android, in.meta-front |
| frontend | webdev, software-dev | Front-end developer | Développeuse front-end · Développeur front-end | Build the part of a website people see and use / Créer la partie d'un site que les gens voient et utilisent | frontend developer, front end engineer, frontend engineer, front end dev, frontend dev, react developer, ui developer, developpeuse frontend, developpeur frontend, developpeuse frontale, developpeur frontal, integratrice web, integrateur web | h.html-css, h.javascript, h.typescript, h.react, h.vue, h.tailwind | k.responsive, k.accessibility, k.web-performance, k.seo | DV1, DV5, DV6, DV4 | TS3, SC6 | in.meta-front, in.cpacc |
| backend | software-dev | Back-end developer | Développeuse back-end · Développeur back-end | Build the part that stores data and runs behind a site or an app / Créer la partie qui garde les données et fait fonctionner un site ou une application | backend developer, back end engineer, backend engineer, back end dev, backend dev, node developer, api developer, server side developer, developpeuse backend, developpeur backend, developpeuse dorsale, developpeur dorsal | h.sql, h.postgresql, h.nodejs, h.python, h.java, h.docker | k.apis, k.databases, k.data-modelling, k.security, k.architecture | DV6, DV7, DV8, DV10 | TS3, TS4 | in.aws-dev, in.aws-cloud, in.azure |
| devops | software-dev | DevOps engineer | Spécialiste DevOps · Spécialiste DevOps · *France:* Ingénieure DevOps · Ingénieur DevOps | Keep services running and make releases automatic / Assurer le bon fonctionnement des services et automatiser les mises en ligne | devops, dev ops engineer, devops specialist, devops developer, site reliability engineer, sre, platform engineer, infrastructure engineer, cloud engineer, release engineer, ingenieure infrastructure, ingenieur infrastructure, ingenieure cloud, ingenieur cloud | h.docker, h.kubernetes, h.terraform, h.aws, h.linux, h.github-actions, h.prometheus | k.cicd, k.cloud, k.infra-code, k.monitoring | DV16, DV10, DV12, DV14 | TS3, TS4 | in.aws-cloud, in.azure, in.aws-dev |
| data-engineer | software-dev | Data engineer | Spécialiste en ingénierie de données · Spécialiste en ingénierie de données · *France:* Ingénieure données · Ingénieur données | Build the systems that collect, move and store data / Créer les systèmes qui recueillent, déplacent et conservent les données | data engineering, big data engineer, etl developer, data platform engineer, data pipeline engineer, ingenieure de donnees, ingenieur de donnees, ingenieure data, ingenieur data | h.python, h.sql, h.spark, h.airflow, h.dbt, h.kafka | k.etl, k.data-warehouse, k.data-modelling, k.databases | DV17, DV7, DV14, DV13 | TS3, TS4 | in.aws-cloud, in.azure |
| ml-engineer | software-dev | Machine learning engineer | Spécialiste en apprentissage automatique · Spécialiste en apprentissage automatique · *France:* Ingénieure machine learning · Ingénieur machine learning | Train models and put them in real products / Entraîner des modèles et les intégrer à de vrais produits | ml engineer, ai engineer, ai developer, mlops engineer, deep learning engineer, machine learning developer, applied scientist, ingenieure en apprentissage automatique, ingenieur en apprentissage automatique, ingenieure ia, ingenieur ia, developpeuse ia, developpeur ia | h.python, h.pytorch, h.scikit-learn, h.tensorflow, h.pandas, h.jupyter | k.machine-learning, k.statistics, k.data-quality, k.algorithms | DV18, DV17, DV6, DV13 | TS3, TS4 | in.aws-cloud, in.azure |
| fullstack | software-dev | Full-stack developer | Développeuse full-stack · Développeur full-stack | Build both the screens people use and the back-end behind them / Créer autant les écrans que la partie serveur | fullstack developer, full stack developer, fullstack engineer, full stack engineer, full stack dev, fullstack dev, developpeuse fullstack, developpeur fullstack, developpeuse pile complete, developpeur pile complete | h.javascript, h.typescript, h.react, h.nodejs, h.sql, h.docker | k.apis, k.databases, k.responsive, k.architecture | DV1, DV6, DV7, DV10 | TS3, SC6 | in.aws-cloud, in.meta-front, in.aws-dev |
| games | software-dev | Game developer | Développeuse de jeux vidéo · Développeur de jeux vidéo | Build video games / Créer des jeux vidéo | game dev, game programmer, games developer, video game developer, gameplay programmer, unity developer, unreal developer, developpeuse de jeux, developpeur de jeux, programmeuse de jeux, programmeur de jeux | h.unity, h.unreal-engine, h.godot, h.csharp, h.cpp | k.algorithms, k.oop, k.debugging | DV1, DV2, DV3 | TS3, SC6 | |
| ux-research | ux-designer | UX researcher | Chercheuse UX · Chercheur UX | Interview people, test ideas and guide design choices / Mener des entrevues, tester des idées et guider les choix de design · *France:* Mener des entretiens, tester des idées et guider les choix de design | user researcher, ux research, usability researcher, chercheuse en experience utilisateur, chercheur en experience utilisateur, recherchiste ux | h.maze, h.usertesting, h.dovetail, h.hotjar, h.google-forms, h.miro | k.interviews, k.usability-tests, k.surveys, k.journey-maps, k.personas | UX6, UX3, UX12, UX5 | TS6, TS9 | in.nng, in.google-ux |
| ui-designer | ux-designer | UI designer | Designer UI · Designer UI | Design the look, layout, colours and buttons of screens / Concevoir l'apparence, la mise en page, les couleurs et les boutons | visual designer, user interface designer, interface designer, designer d interface, conceptrice ui, concepteur ui | h.figma, h.photoshop, h.illustrator, h.framer, h.sketch, h.stark | k.visual, k.colour, k.typography, k.layout, k.responsive | UX4, UX2, UX8, UX9 | TS6, TS7 | in.google-ux, in.adobe, in.cpacc |
| product-designer | ux-designer | Product designer | Designer de produit · Designer de produit · *France:* Product designer · Product designer | Shape a digital product from user research to final screens / Concevoir un produit numérique de la recherche jusqu'aux écrans | digital product designer, product design, designer produit, conceptrice de produit numerique, concepteur de produit numerique | h.figma, h.figjam, h.maze, h.notion, h.jira, h.hotjar | k.user-flows, k.usability, k.design-thinking, k.handoff, k.agile | UX1, UX2, UX3, UX10 | TS6, TS7 | in.google-ux, in.nng, in.google-pm |
| design-systems | ux-designer | Design systems designer | Designer de systèmes de design · Designer de systèmes de design | Build reusable components, tokens and rules teams share / Créer des composants réutilisables, des styles et des règles partagés | design system designer, design systems, ui systems designer, designer systemes de design | h.figma, h.storybook, h.stark, h.axe-devtools, h.html-css, h.notion | k.design-systems, k.accessibility, k.handoff, k.layout | UX8, UX13, UX4, UX9 | TS7, TS5 | in.cpacc, in.nng, in.google-ux |
| account-executive | sales-rep | Account executive | Directrice de comptes · Directeur de comptes · *France:* Ingénieure commerciale · Ingénieur commercial | Take a sale from the first meeting to the signed contract / Mener une vente de la première rencontre à la signature · *France:* Mener une vente du premier rendez-vous à la signature | sales executive, account exec, enterprise account executive, commercial account executive, sales consultant, inside sales account executive, executive de comptes, executif de comptes | h.salesforce, h.hubspot, h.zoom, h.gong, h.docusign, h.slides | k.sales-cycle, k.consultative, k.qualification, k.negotiation-methods, k.closing | SA4, SA2, SA3, SA7 | TS11, TS12 | in.hubspot-sales, in.salesforce |
| sales-development | sales-rep | Sales development representative | Représentante en développement des affaires · Représentant en développement des affaires · *France:* Chargée de développement commercial · Chargé de développement commercial | Find new clients and book the first meeting / Trouver une nouvelle clientèle et fixer la première rencontre · *France:* Trouver une nouvelle clientèle et fixer le premier rendez-vous | sdr, bdr, sales development rep, business development representative, business development rep, business development manager, business development specialist, business developer, lead generation specialist, lead generation representative, conseillere en developpement des affaires, conseiller en developpement des affaires, developpeuse des affaires, developpeur des affaires, chargee de prospection, charge de prospection | h.sales-navigator, h.hubspot, h.outreach, h.salesloft, h.apollo, h.zoominfo | k.prospecting-methods, k.cold-calls, k.social-selling, k.lead-qualification, k.qualification | SA1, SA2, SA6, SA8 | TS11, TS12 | in.hubspot-sales, in.salesforce |
| account-manager | sales-rep | Account manager | Gestionnaire de comptes · Gestionnaire de comptes · *France:* Responsable de comptes · Responsable de comptes | Look after existing clients and help them grow / S'occuper de la clientèle existante et l'aider à grandir | key account manager, national account manager, strategic account manager, client account manager, customer success manager, client success manager, client manager, gestionnaire de comptes majeurs, gestionnaire de comptes cles, responsable grands comptes, responsable de comptes cles, responsable de clientele, chargee de comptes, charge de comptes, chargee de clientele, charge de clientele | h.salesforce, h.hubspot, h.ms-excel, h.slides, h.ms-teams | k.key-accounts, k.retention, k.account-plans, k.upselling, k.satisfaction | SA5, SA10, SA4, SA13 | TS11, TS12 | in.hubspot-sales, in.salesforce |
| field-sales | sales-rep | Outside sales representative | Représentante sur la route · Représentant sur la route · *France:* Commerciale itinérante · Commercial itinérant | Visit clients and stores in your own area / Visiter la clientèle et les commerces d'un territoire · *France:* Visiter la clientèle et les commerces d'un secteur | outside sales rep, field sales representative, field sales rep, field sales, outside sales, territory manager, territory sales manager, territory representative, territory sales representative, route sales representative, wholesale sales representative, medical sales representative, pharmaceutical sales representative, representante des ventes externes, representant des ventes externes, commerciale terrain, commercial terrain, representante pharmaceutique, representant pharmaceutique | h.salesforce, h.ms-excel, h.google-sheets, h.slides, h.ms-outlook | k.territory-planning, k.product-knowledge, k.key-accounts, k.segmentation | SA9, SA1, SA16, SA15 | TS11, TS12 | in.hubspot-sales, in.salesforce |
| technical-sales | sales-rep | Technical sales representative | Représentante technico-commerciale · Représentant technico-commercial · *France:* Technico-commerciale · Technico-commercial | Explain technical products and show they fit / Expliquer des produits techniques et montrer qu'ils conviennent | technical sales rep, technical sales, technical sales specialist, technical sales engineer, sales engineer, presales engineer, pre sales engineer, presales consultant, solutions engineer, solution engineer, solutions consultant, representante technique, representant technique, conseillere technico commerciale, conseiller technico commercial, ingenieure technico commerciale, ingenieur technico commercial, ingenieure avant vente, ingenieur avant vente | h.salesforce, h.zoom, h.loom, h.slides, h.ms-excel | k.product-knowledge, k.consultative, k.value-selling, k.objections | SA17, SA2, SA3, SA7 | TS11, TS12 | in.hubspot-sales, in.salesforce |

**Tools** (S2.4b and S3.4). Every tool that fits the kit, in groups. Every group starts closed. Only these are shown: a tool from another line of work is never offered here, but the search box finds it.

| Kit | Tool group (En / Fr) | Tools |
|---|---|---|
| it | Systems / Systèmes | h.windows, h.macos, h.linux, h.windows-server, h.ios, h.android, h.chromeos |
| it | Office and email / Bureautique et courriel · *France:* Bureautique et messagerie | h.ms-suite, h.ms-outlook, h.ms-teams, h.google-workspace, h.sharepoint, h.onedrive, h.exchange, h.zoom |
| it | Support tickets / Billets de soutien · *France:* Tickets de support | h.zendesk, h.jira, h.servicenow, h.jira-service, h.freshservice, h.freshdesk, h.glpi, h.osticket |
| it | Helping from a distance / Aide à distance | h.teamviewer, h.anydesk, h.remote-desktop, h.quick-assist, h.splashtop |
| it | Accounts and devices / Comptes et appareils | h.active-directory, h.entra-id, h.intune, h.sccm, h.jamf, h.okta, h.google-admin |
| it | Networks and security / Réseaux et sécurité | h.cisco, h.fortinet, h.unifi, h.wireshark, h.bitlocker, h.ms-defender |
| it | Scripts, servers and cloud / Scripts, serveurs et infonuagique · *France:* Scripts, serveurs et cloud | h.powershell, h.bash, h.python, h.vmware, h.hyper-v, h.virtualbox, h.azure, h.aws |
| it | AI assistants / Assistants IA | h.chatgpt, h.claude, h.gemini, h.ms-copilot |
| ux | Design and prototypes / Design et prototypes | h.figma, h.sketch, h.adobe-xd, h.framer, h.webflow, h.penpot, h.axure, h.balsamiq, h.protopie, h.zeplin |
| ux | Images and motion / Images et animation | h.photoshop, h.illustrator, h.canva, h.indesign, h.after-effects, h.affinity, h.blender |
| ux | Research and testing / Recherche et tests | h.maze, h.usertesting, h.optimal-workshop, h.lookback, h.dovetail, h.hotjar, h.ms-clarity, h.google-analytics, h.google-forms, h.typeform, h.surveymonkey |
| ux | Workshops and teamwork / Ateliers et travail d'équipe | h.miro, h.figjam, h.mural, h.notion, h.jira, h.confluence, h.trello, h.slack |
| ux | Accessibility checks / Vérification de l'accessibilité | h.stark, h.axe-devtools, h.wave, h.lighthouse, h.nvda, h.voiceover |
| ux | Building for the web / Création Web · *France:* Création web | h.html-css, h.javascript, h.website-cms, h.storybook |
| ux | AI assistants / Assistants IA | h.chatgpt, h.claude, h.gemini, h.figma-make, h.midjourney, h.adobe-firefly |
| dev | Programming languages / Langages de programmation | h.html-css, h.javascript, h.typescript, h.python, h.java, h.csharp, h.cpp, h.c, h.php, h.go, h.kotlin, h.swift, h.rust, h.ruby, h.dart, h.scala, h.bash, h.powershell |
| dev | Frameworks and libraries / Cadriciels et bibliothèques · *France:* Frameworks et bibliothèques | h.react, h.nextjs, h.angular, h.vue, h.svelte, h.nodejs, h.express, h.nestjs, h.django, h.flask, h.fastapi, h.spring-boot, h.dotnet, h.laravel, h.symfony, h.rails, h.tailwind, h.bootstrap, h.jquery |
| dev | Databases / Bases de données | h.sql, h.postgresql, h.mysql, h.sqlite, h.sql-server, h.oracle-database, h.mongodb, h.redis, h.firebase, h.supabase, h.elasticsearch |
| dev | Data and machine learning / Données et apprentissage automatique | h.pandas, h.numpy, h.scikit-learn, h.pytorch, h.tensorflow, h.hugging-face, h.mlflow, h.jupyter, h.spark, h.airflow, h.dbt, h.kafka, h.snowflake, h.bigquery, h.databricks |
| dev | Code and teamwork / Code et travail d'équipe | h.version-control, h.github, h.gitlab, h.bitbucket, h.vs-code, h.visual-studio, h.intellij, h.jira, h.confluence, h.postman, h.figma, h.storybook |
| dev | Cloud and going live / Infonuagique et mise en ligne · *France:* Cloud et mise en ligne | h.docker, h.aws, h.azure, h.google-cloud, h.kubernetes, h.terraform, h.github-actions, h.jenkins, h.vercel, h.netlify, h.linux, h.ansible, h.helm, h.prometheus, h.grafana, h.datadog, h.sentry |
| dev | Mobile apps and games / Applications mobiles et jeux | h.react-native, h.flutter, h.android-studio, h.jetpack-compose, h.xcode, h.swiftui, h.unity, h.unreal-engine, h.godot |
| dev | Testing / Tests | h.browser-tools, h.jest, h.vitest, h.cypress, h.playwright, h.selenium, h.junit, h.pytest |
| dev | AI assistants / Assistants IA | h.github-copilot, h.claude-code, h.cursor, h.chatgpt, h.claude, h.gemini |
| qa | Test cases and bugs / Cas de test et bogues · *France:* Cas de test et bugs | h.jira, h.ms-excel, h.azure-devops, h.testrail, h.zephyr, h.xray, h.confluence, h.bugzilla, h.linear, h.trello |
| qa | Automated tests / Tests automatisés | h.selenium, h.cypress, h.playwright, h.appium, h.robot-framework, h.cucumber, h.katalon, h.webdriverio, h.junit, h.pytest |
| qa | API and speed tests / Tests d'API et de vitesse | h.postman, h.soapui, h.swagger, h.jmeter, h.grafana-k-six, h.charles-proxy |
| qa | Browsers and devices / Navigateurs et appareils | h.browser-tools, h.browserstack, h.sauce-labs, h.android-studio, h.xcode |
| qa | Languages and databases / Langages et bases de données | h.sql, h.html-css, h.javascript, h.typescript, h.python, h.java, h.csharp |
| qa | Code and going live / Code et mise en ligne | h.version-control, h.github, h.gitlab, h.github-actions, h.jenkins, h.docker |
| qa | Accessibility checks / Vérification de l'accessibilité | h.axe-devtools, h.wave, h.lighthouse, h.nvda, h.voiceover |
| qa | AI assistants / Assistants IA | h.chatgpt, h.claude, h.gemini, h.github-copilot |
| data | Spreadsheets and lists / Tableurs et listes | h.ms-excel, h.google-sheets, h.power-query, h.excel-macros, h.airtable, h.ms-access |
| data | Charts and dashboards / Graphiques et tableaux de bord | h.power-bi, h.tableau, h.data-studio, h.looker, h.qlik, h.metabase, h.superset |
| data | Languages and libraries / Langages et bibliothèques | h.sql, h.python, h.r, h.dax, h.pandas, h.numpy, h.matplotlib, h.scikit-learn, h.jupyter, h.rstudio |
| data | Databases and warehouses / Bases et entrepôts de données | h.postgresql, h.mysql, h.sql-server, h.oracle-database, h.sqlite, h.bigquery, h.snowflake, h.databricks |
| data | Moving and preparing data / Transfert et préparation de données | h.dbt, h.alteryx, h.airflow, h.ms-fabric, h.spark, h.talend |
| data | Statistics / Statistique | h.spss, h.sas, h.stata, h.matlab |
| data | Website figures / Statistiques Web · *France:* Statistiques web | h.google-analytics, h.matomo, h.tag-manager |
| data | Code and cloud / Code et infonuagique · *France:* Code et cloud | h.version-control, h.github, h.vs-code, h.aws, h.azure, h.google-cloud |
| data | AI assistants / Assistants IA | h.chatgpt, h.claude, h.gemini, h.ms-copilot |
| pm | Planning and tracking / Planification et suivi | h.jira, h.trello, h.ms-project, h.asana, h.monday, h.clickup, h.ms-planner, h.smartsheet, h.wrike, h.basecamp, h.linear, h.azure-devops |
| pm | Documents / Documents | h.notion, h.ms-word, h.slides, h.google-workspace, h.confluence, h.sharepoint, h.onedrive |
| pm | Numbers and reports / Chiffres et rapports | h.ms-excel, h.google-sheets, h.power-bi, h.tableau, h.airtable |
| pm | Meetings and messages / Réunions et messages | h.ms-teams, h.zoom, h.google-meet, h.slack, h.ms-outlook |
| pm | Diagrams and workshops / Schémas et ateliers | h.miro, h.mural, h.figjam, h.lucidchart, h.visio, h.draw-io |
| pm | AI assistants / Assistants IA | h.chatgpt, h.claude, h.gemini, h.ms-copilot |
| sales | Client databases (CRM) / Gestion de la clientèle (CRM) | h.crm, h.salesforce, h.hubspot, h.dynamics-sales, h.zoho-crm, h.pipedrive, h.monday, h.freshsales, h.sugarcrm, h.odoo, h.sap |
| sales | Finding new clients / Recherche de clientèle | h.sales-navigator, h.zoominfo, h.apollo, h.lusha, h.hunter, h.lemlist, h.outreach, h.salesloft, h.mailchimp, h.brevo |
| sales | Calls and meetings / Appels et rencontres · *France:* Appels et rendez-vous | h.ms-teams, h.zoom, h.google-meet, h.calendly, h.slack, h.aircall, h.ringcentral, h.dialpad, h.gong |
| sales | Presentations and demos / Présentations et démonstrations | h.slides, h.canva, h.prezi, h.loom |
| sales | Quotes and contracts / Soumissions et contrats · *France:* Devis et contrats | h.ms-word, h.docusign, h.adobe-acrobat, h.pandadoc, h.proposify, h.quickbooks, h.sage |
| sales | Numbers and reports / Chiffres et rapports | h.ms-excel, h.google-sheets, h.power-bi, h.tableau, h.data-studio |
| sales | Office and email / Bureautique et courriel · *France:* Bureautique et messagerie | h.ms-suite, h.ms-outlook, h.google-workspace, h.sharepoint, h.onedrive |
| sales | AI assistants / Assistants IA | h.chatgpt, h.claude, h.gemini, h.ms-copilot |
| city | Maps and GIS / Cartes et SIG | h.arcgis, h.qgis, h.arcgis-online, h.storymaps, h.google-earth, h.google-my-maps, h.openstreetmap, h.mapbox |
| city | Field data / Données de terrain | h.field-gps, h.field-maps, h.arcgis-survey, h.kobotoolbox, h.inaturalist |
| city | Plans and visuals / Plans et visuels | h.autocad, h.sketchup, h.rhino, h.revit, h.illustrator, h.indesign, h.photoshop, h.canva |
| city | Numbers and reports / Chiffres et rapports | h.ms-excel, h.google-sheets, h.power-bi, h.tableau, h.r, h.python, h.spss, h.stata |
| city | Surveys and research / Sondages et recherche | h.google-forms, h.ms-forms, h.surveymonkey, h.qualtrics, h.nvivo, h.zotero |
| city | Office and documents / Bureau et documents | h.ms-word, h.slides, h.google-workspace, h.ms-outlook, h.sharepoint, h.adobe-acrobat |
| city | Workshops and teamwork / Ateliers et travail d'équipe | h.miro, h.mural, h.ms-teams, h.zoom, h.trello, h.notion, h.ms-project |
| city | AI assistants / Assistants IA | h.chatgpt, h.claude, h.gemini, h.ms-copilot |

**Topics** (S2.4e and S3.5b). What the person learned about. In brackets, the cards that use each topic.

| Kit | Topic group (En / Fr) | Topics |
|---|---|---|
| it | Computers / Ordinateurs | k.os (IT1 IT2), k.hardware (IT1 IT2), k.troubleshooting (IT1 IT3), k.printers (IT1 IT2), k.backups (IT2), k.virtualization (IT2) |
| it | Networks and cloud / Réseaux et infonuagique · *France:* Réseaux et cloud | k.networks (IT1 IT2), k.addressing (IT1), k.vpn (IT1 IT2), k.cloud (IT2) |
| it | Security and privacy / Sécurité et vie privée | k.security (IT1 IT2), k.privacy (IT2 IT3 IT4), k.access (IT1 IT2), k.mfa (IT2 IT3), k.phishing (IT3) |
| it | Helping people / Aide aux gens | k.priorities (IT3 IT4), k.help-articles (IT4), k.itil (IT3 IT4), k.assets (IT2 IT4) |
| ux | Design principles / Principes de design | k.usability (UX1 UX2 UX5 UX3), k.visual (UX1 UX4 UX8), k.accessibility (UX1 UX4 UX9), k.responsive (UX1 UX2 UX8), k.colour (UX4 UX8 UX9), k.typography (UX4 UX8), k.layout (UX1 UX4 UX8), k.heuristics (UX3 UX5 UX9) |
| ux | Understanding people / Compréhension des gens | k.interviews (UX3 UX6 UX12), k.usability-tests (UX3 UX6), k.surveys (UX3 UX6), k.personas (UX3 UX6), k.journey-maps (UX3 UX6 UX7), k.card-sorting (UX3 UX7), k.ab-tests (UX5) |
| ux | From idea to screen / De l'idée à l'écran | k.user-flows (UX1 UX2 UX7), k.info-architecture (UX1 UX7), k.interaction (UX2 UX8), k.design-systems (UX4 UX8 UX10 UX13), k.ux-writing (UX1 UX5 UX11), k.mobile-guidelines (UX1 UX4 UX8) |
| ux | Working with a team / Travail en équipe | k.design-thinking (UX1 UX2 UX3 UX6 UX14), k.handoff (UX2 UX4 UX10), k.agile (UX2 UX5 UX10) |
| dev | Writing code / Écriture de code | k.algorithms (DV1 DV2), k.oop (DV1 DV3 AD2), k.clean-code (DV1 DV3 DV9), k.debugging (DV2 DV8 AD4), k.design-patterns (DV1 DV3 DV9 AD2) |
| dev | Web and apps / Web et applications | k.responsive (DV1 DV5 AD1), k.accessibility (DV1 DV5 AD1), k.http (DV1 DV2 DV6), k.apis (DV1 DV3 DV6 AD3), k.graphql (DV1 DV3 DV6), k.web-performance (DV1 DV5 DV10 DV13), k.seo (DV1 DV10), k.mobile-guidelines (DV1 DV5 AD1 AD2 AD4) |
| dev | Data and security / Données et sécurité | k.databases (DV1 DV3 DV7 DV14 DV17 AD3), k.data-modelling (DV1 DV7 DV17 AD3), k.security (DV1 DV3 DV6 DV7), k.web-security (DV1 DV3 DV6), k.access (DV1 DV6 AD2), k.privacy (DV1 DV7 AD2) |
| dev | How teams build / Travail en équipe | k.lifecycle (DV1 DV2 DV4 DV10 AD4), k.agile (DV1 DV4 DV9), k.code-review (DV3 DV4 DV9), k.tests (DV2 DV5 DV8 AD4), k.tdd (DV1 DV2 DV8) |
| dev | Bigger systems / Grands systèmes | k.architecture (DV1 DV3 DV6 DV7 DV11 DV14 AD2), k.microservices (DV1 DV3 DV6 DV10 DV11), k.cloud (DV1 DV10 DV14 DV16), k.cicd (DV4 DV8 DV10 DV16 AD4), k.infra-code (DV4 DV16), k.monitoring (DV2 DV12 DV13 DV16) |
| dev | Data and machine learning / Données et apprentissage automatique | k.etl (DV1 DV17), k.data-warehouse (DV1 DV17), k.data-quality (DV2 DV17 DV18), k.machine-learning (DV1 DV18), k.statistics (DV1 DV18) |
| qa | Ways to test / Façons de tester | k.tests (QA1 QA2 QA4), k.test-design (QA2), k.exploratory (QA1), k.regression-tests (QA4), k.mobile-tests (QA1), k.api-tests (QA1), k.performance-tests (QA1), k.test-automation (QA1 QA4) |
| qa | Bugs / Bogues · *France:* Bugs | k.bug-priority (QA3), k.root-cause (QA3), k.debugging (QA3) |
| qa | What makes a good product / Ce qui fait un bon produit | k.accessibility (QA1 QA5), k.usability (QA5), k.responsive (QA1), k.acceptance (QA2) |
| qa | How teams build / Travail en équipe | k.lifecycle (QA2 QA3 QA4), k.agile (QA2 QA3), k.bdd (QA2), k.cicd (QA4), k.databases (QA1), k.apis (QA1) |
| data | Good data / Données fiables | k.data-quality (DA1 DA4), k.data-cleaning (DA1), k.databases (DA1 DA2), k.data-modelling (DA2), k.etl (DA1), k.data-warehouse (DA2), k.privacy (DA1 DA2), k.data-governance (DA4) |
| data | Numbers and statistics / Chiffres et statistique | k.statistics (DA2 DA5), k.hypothesis (DA2), k.sampling (DA2), k.regression-analysis (DA2), k.ab-tests (DA2 DA5), k.forecasting (DA2 DA5), k.machine-learning (DA2) |
| data | Showing results / Présentation des résultats | k.charts (DA3), k.dashboards (DA3), k.kpis (DA3 DA5), k.data-stories (DA5), k.agile (DA5) |
| pm | Planning / Planification | k.risks (PC2 PC4), k.budget (PC1 PC4), k.schedules (PC1 PC4), k.resources (PC1), k.critical-path (PC1 PC4), k.quality (PC4), k.business-case (PC2) |
| pm | Ways of working / Méthodes de travail | k.agile (PC1 PC3), k.scrum (PC1 PC3), k.kanban (PC1), k.waterfall (PC1), k.lifecycle (PC1 PC5), k.change (PC5) |
| pm | People and communication / Personnes et communication | k.stakeholders (PC2 PC5), k.meetings (PC3), k.reporting (PC3 PC4), k.communication-plans (PC3 PC5), k.kpis (PC4), k.contracts (PC5), k.privacy (PC2 PC3) |
| sales | Finding new clients / Recherche de clientèle | k.prospecting-methods (SA1), k.cold-calls (SA1), k.social-selling (SA1), k.lead-qualification (SA1 SA2), k.segmentation (SA1 SA2 SA9), k.market-research (SA1 SA3 SA14), k.territory-planning (SA1 SA9) |
| sales | Selling methods / Techniques de vente | k.sales-cycle (SA1 SA2 SA4), k.product-knowledge (SA2 SA3 SA17), k.consultative (SA2 SA3), k.spin (SA2), k.qualification (SA2 SA4), k.value-selling (SA3 SA4), k.objections (SA3 SA4 SA11), k.negotiation-methods (SA4), k.closing (SA4) |
| sales | Keeping clients / Fidélisation | k.retention (SA5 SA13), k.key-accounts (SA4 SA5 SA10), k.account-plans (SA5 SA10), k.upselling (SA4 SA5 SA10), k.referrals (SA5), k.satisfaction (SA5 SA13) |
| sales | Targets and forecasts / Objectifs et prévisions | k.sales-targets (SA4 SA8 SA9), k.pipeline (SA1 SA4 SA12), k.forecasting (SA4 SA12), k.kpis (SA1 SA4 SA8), k.pricing (SA4 SA7) |
| sales | Rules and contracts / Règles et contrats | k.sales-contracts (SA4 SA5 SA7), k.consumer-rules (SA4), k.anti-spam (SA1), k.privacy (SA1 SA5 SA6) |
| city | City planning / Aménagement urbain | k.urban-planning (UP1 UP3 UP5), k.land-use (UP1 UP2 UP3), k.zoning (UP3), k.public-spaces (UP1 UP4), k.sustainable-mobility (UP1 UP2 UP3 UP4), k.housing (UP3 UP4), k.heritage (UP1 UP3), k.universal-access (UP1 UP4) |
| city | Environment and climate / Environnement et climat | k.sustainability (UP3 UP5), k.climate-adaptation (UP3 UP5), k.impact-assessment (UP3), k.biodiversity (UP1 UP3), k.green-infrastructure (UP1 UP3), k.heat-islands (UP1 UP2), k.water (UP1 UP3), k.waste (UP3 UP4), k.urban-agriculture (UP1 UP3 UP4) |
| city | Maps and data / Cartes et données | k.gis (UP2), k.map-design (UP2), k.spatial-analysis (UP2), k.remote-sensing (UP2), k.census (UP2 UP3), k.statistics (UP3 UP5), k.data-quality (UP1 UP2) |
| city | People and communities / Gens et collectivités | k.public-participation (UP4), k.surveys (UP4), k.qualitative (UP4), k.sampling (UP4), k.research-ethics (UP3 UP4), k.stakeholders (UP4 UP5), k.environmental-justice (UP3 UP4) |
**What you can do** (S2.4c). One plain sentence for each kit card. When someone taps it, the skill's name shows under it. The card that goes with it comes first at S2.5. A kit shows its 5 first cards' sentences and one from its other cards; "Show me more" opens the rest.

| Card | Sentence (En / Fr) | Skill |
|---|---|---|
| IT1 | I can find out why a computer isn't working / Je sais trouver pourquoi un ordinateur ne fonctionne pas | s.problem-solving |
| IT2 | I can set up a new computer or phone / Je sais préparer un nouvel ordinateur ou un nouveau téléphone | h.computer-setup |
| IT3 | I can help someone with their devices, step by step / Je sais aider quelqu'un avec ses appareils, étape par étape | h.tech-support |
| IT4 | I can keep clear notes on what was fixed / Je sais garder des notes claires sur ce qui a été réparé | h.documentation |
| UX1 | I can sketch a screen / Je sais dessiner un écran | h.wireframing |
| UX2 | I can make a clickable version of an idea / Je sais créer une version cliquable d'une idée | h.prototyping |
| UX3 | I can test an idea with people / Je sais tester une idée avec des gens | h.usability-testing |
| UX4 | I can keep the same style from screen to screen / Je sais garder le même style d'un écran à l'autre | h.ui-design |
| UX5 | I can improve a design after hearing opinions / Je sais améliorer un design après avoir écouté des avis | h.design-iteration |
| UX6 | I can interview people to learn what they need / Je sais mener des entrevues pour comprendre les besoins · *France:* Je sais mener des entretiens pour comprendre les besoins | h.user-research |
| UX7 | I can organize menus and steps so a product is easy to follow / Je sais organiser des menus et des parcours faciles à suivre | h.info-architecture |
| UX8 | I can build reusable buttons and UI components / Je sais créer des boutons et des composants réutilisables | h.design-systems |
| UX9 | I can check colour contrast and accessibility / Je sais vérifier le contraste des couleurs et l'accessibilité | h.accessibility-design |
| UX10 | I can prepare screen specs and notes for developers / Je sais préparer des spécifications et des notes pour les développeurs | h.dev-handoff |
| UX11 | I can write clear button labels and helper text / Je sais rédiger des textes de boutons et des aides clairs | h.ux-writing |
| UX12 | I can turn research into product decisions / Je sais transformer la recherche en décisions pour un produit | h.research-synthesis |
| UX13 | I can help other teams use a design system / Je sais aider d'autres équipes à utiliser un système de design | h.design-system-adoption |
| UX14 | I can lead a workshop / Je sais animer un atelier | h.workshop-facilitation |
| UX15 | I can run a design critique / Je sais animer une critique de design | h.design-critique |
| DV1 | I can build a simple page or app / Je sais créer une page ou une application simple | h.software-dev |
| DV2 | I can find and fix a bug / Je sais trouver et corriger un bogue · *France:* Je sais trouver et corriger un bug | h.debugging |
| DV3 | I can work with code someone else wrote / Je sais travailler avec du code écrit par quelqu'un d'autre | h.code-maintenance |
| DV4 | I can save and share code with a tool like Git / Je sais enregistrer et partager du code avec un outil comme Git | h.version-control |
| DV5 | I can check a page on different screens / Je sais vérifier une page sur différents écrans | h.software-testing |
| DV6 | I can connect an app to a server or an API / Je sais connecter une application à un serveur ou à une API | h.api-dev |
| DV7 | I can save and query data in a database / Je sais enregistrer et interroger des données dans une base de données | h.database-dev |
| DV8 | I can write automated tests to catch bugs / Je sais écrire des tests automatisés pour repérer les bogues · *France:* Je sais écrire des tests automatisés pour repérer les bugs | h.automated-testing |
| DV9 | I can review a teammate's code and suggest fixes / Je sais relire le code de collègues et proposer des améliorations | h.code-review |
| DV10 | I can publish an app or update online / Je sais mettre en ligne une application ou une mise à jour | h.deployment |
| DV11 | I can plan how the parts of a system fit together / Je sais planifier la façon dont les parties d'un système s'assemblent | h.system-design |
| DV12 | I can help bring a service back when it stops working / Je sais aider à rétablir un service en panne | h.incident-response |
| DV13 | I can find what is slow and make it faster / Je sais trouver ce qui est lent et l'accélérer | h.performance-tuning |
| DV14 | I can move a system or its data to something newer / Je sais transférer un système ou ses données vers une solution plus récente | h.system-migration |
| DV15 | I can take charge of one part of the code / Je sais prendre en charge une partie du code | h.technical-ownership |
| DV16 | I can set up servers or releases with code / Je sais configurer des serveurs ou des mises en ligne avec du code | h.infra-automation |
| DV17 | I can build steps that move and prepare data / Je sais créer des étapes qui déplacent et préparent des données | h.data-pipelines |
| DV18 | I can train a model and check its results / Je sais entraîner un modèle et vérifier ses résultats | h.ml-models |
| AD1 | I can build Android screens with Jetpack Compose or XML / Je sais créer des écrans Android avec Jetpack Compose ou XML | h.mobile-ui |
| AD2 | I can handle Android navigation, permissions and app states / Je sais gérer la navigation, les permissions et les états Android | h.android-dev |
| AD3 | I can store Android app data locally for offline use / Je sais stocker des données Android localement pour un usage hors ligne | h.offline-storage |
| AD4 | I can test on Android devices and prepare a Play Store build / Je sais tester sur appareils Android et préparer une version Google Play | h.play-store |
| QA1 | I can test an app step by step / Je sais tester une application étape par étape | h.software-testing |
| QA2 | I can list what to check before a test / Je sais dresser la liste des points à vérifier avant un test | h.test-planning |
| QA3 | I can describe a bug clearly / Je sais décrire un bogue clairement · *France:* Je sais décrire un bug clairement | h.bug-tracking |
| QA4 | I can check that a fix really works / Je sais vérifier qu'une correction fonctionne vraiment | h.software-testing |
| QA5 | I can spot what confuses people / Je sais repérer ce qui n'est pas clair pour les gens | s.empathy |
| DA1 | I can clean up a messy list / Je sais mettre de l'ordre dans une liste | s.organization |
| DA2 | I can find an answer with formulas / Je sais trouver une réponse avec des formules | h.data-analysis |
| DA3 | I can turn numbers into a chart / Je sais transformer des chiffres en graphique | h.data-viz |
| DA4 | I can spot a number that looks wrong / Je sais repérer un chiffre qui semble faux | s.attention-to-detail |
| DA5 | I can explain what numbers mean / Je sais expliquer ce que des chiffres veulent dire | s.communication |
| PC1 | I can track who does what, and by when / Je sais suivre qui fait quoi, et pour quand | h.project-tracking |
| PC2 | I can ask people what they need and write it down / Je sais demander aux gens ce qu'il leur faut, et le noter | h.requirements |
| PC3 | I can organize a meeting and send a summary / Je sais organiser une réunion et envoyer un résumé | h.scheduling |
| PC4 | I can see a delay coming and tell the team / Je sais voir venir un retard et prévenir l'équipe | s.responsibility |
| PC5 | I can help two teams understand each other / Je sais aider deux équipes à se comprendre | s.communication |
| T01 | I can write a simple guide for others / Je sais rédiger un guide simple pour les autres | h.documentation |
| T02 | I can share my progress with a team / Je sais faire le point avec une équipe | s.teamwork |
| T03 | I can explain something technical in simple words / Je sais expliquer un sujet technique en mots simples | s.communication |
| SA1 | I can start a conversation with a new client / Je sais aborder une nouvelle cliente ou un nouveau client | h.prospecting |
| SA2 | I can find out what a client needs / Je sais trouver ce dont la clientèle a besoin | h.client-needs |
| SA3 | I can present a product clearly / Je sais présenter un produit clairement | h.sales-presentations |
| SA4 | I can talk about price and close a sale / Je sais parler de prix et conclure une vente | h.negotiation |
| SA5 | I can keep clients happy after a sale / Je sais garder une clientèle satisfaite après une vente | h.account-management |
| SA6 | I can keep client notes up to date / Je sais tenir à jour les notes sur la clientèle | h.crm |
| SA7 | I can prepare a quote / Je sais préparer une soumission · *France:* Je sais préparer un devis | h.quotes |
| SA8 | I can compare my results with a target / Je sais comparer mes résultats à un objectif | h.sales-tracking |
| SA9 | I can look after an area or a list of clients / Je sais m'occuper d'un territoire ou d'une liste de comptes · *France:* Je sais m'occuper d'un secteur ou d'un portefeuille de comptes | h.territory-management |
| SA10 | I can plan what's next with an important client / Je sais planifier la suite avec un compte important | h.account-planning |
| SA11 | I can help a colleague sell better / Je sais aider des collègues à mieux vendre | h.sales-coaching |
| SA12 | I can estimate the sales to come / Je sais estimer les ventes à venir | h.sales-forecasting |
| SA13 | I can solve a client's problem after a sale / Je sais régler un problème après une vente | s.problem-solving |
| SA14 | I can keep an eye on competitors / Je sais surveiller la concurrence | h.market-watch |
| SA15 | I can represent a company at an event / Je sais représenter une entreprise à un événement | h.trade-shows |
| SA16 | I can look after stock and displays in stores / Je sais m'occuper des stocks et des présentoirs en magasin | h.merchandising |
| SA17 | I can run a technical demo or a product test / Je sais mener une démonstration technique ou un essai de produit | h.technical-sales |
| UP1 | I can observe a place and take clear notes / Je sais observer un lieu et prendre des notes claires | h.field-work |
| UP2 | I can make or update a map / Je sais créer ou mettre à jour une carte | h.map-making |
| UP3 | I can read a long document and pull out the key points / Je sais lire un long document et en tirer l'essentiel | h.research |
| UP4 | I can ask people for their opinion on a project / Je sais demander aux gens leur avis sur un projet | h.public-consultation |
| UP5 | I can present results in a report or slides / Je sais présenter des résultats dans un rapport ou des diapositives | h.report-writing |
| UP6 | I can talk with people about the environment / Je sais parler d'environnement avec les gens | h.environmental-outreach |
| UP7 | I can count or measure things outside / Je sais faire des comptages ou des mesures à l'extérieur | h.field-work |
| UP8 | I can help run a cleanup or a garden / Je sais aider à organiser un nettoyage ou un jardin | h.event-planning |

**Craft pillars** (S2.4c). Collapsible ability groups for kits with deeper practical skills. Every group starts closed so the screen stays calm.

| Kit | Ability group (En / Fr) | Cards |
|---|---|---|
| ux | Understand users / Comprendre les gens | UX6, UX3, UX5, UX12 |
| ux | Structure and sketch / Structurer et esquisser | UX1, UX7 |
| ux | Design and systems / Design et systèmes | UX2, UX4, UX8, UX9, UX13 |
| ux | Ship with a team / Livrer en équipe | UX10, UX14, UX15, UX11, T01 |
| dev | Build and connect / Créer et connecter | DV1, DV6, DV7 |
| dev | Test and debug / Tester et déboguer | DV2, DV5, DV8 |
| dev | Ship and collaborate / Livrer et collaborer | DV3, DV4, DV9, DV10, T01 |
| dev | Run and improve systems / Exploiter et améliorer des systèmes | DV11, DV13, DV12, DV14, DV15 |
| dev | Cloud, data and AI / Infonuagique, données et IA · *France:* Cloud, données et IA | DV16, DV17, DV18 |
| dev | Android apps / Applications Android | AD1, AD2, AD3, AD4 |
| sales | Find clients / Trouver une clientèle | SA1, SA2, SA15, SA14 |
| sales | Present and close / Présenter et conclure | SA3, SA4, SA7, SA17 |
| sales | Keep and grow accounts / Fidéliser et développer | SA5, SA13, SA9, SA10, SA16 |
| sales | Track and lead / Suivre et diriger | SA6, SA8, SA12, SA11, T02 |

**What people count on you for** (S2.4d). The 6 people skills shown first for each kit. The sentences are in section 10.1. "Show me more" opens the others, 6 at a time.

| Kit | Shown first |
|---|---|
| it | s.patience, s.problem-solving, s.calm-under-pressure, s.communication, s.attention-to-detail, s.organization |
| ux | s.attention-to-detail, s.active-listening, s.creativity, s.empathy, s.adaptability, s.planning |
| dev | s.problem-solving, s.attention-to-detail, s.learning-agility, s.teamwork, s.adaptability, s.communication |
| qa | s.attention-to-detail, s.communication, s.planning, s.reliability, s.initiative, s.empathy |
| data | s.attention-to-detail, s.problem-solving, s.organization, s.communication, s.active-listening, s.teamwork |
| pm | s.organization, s.communication, s.planning, s.leadership, s.responsibility, s.active-listening |
| sales | s.communication, s.active-listening, s.initiative, s.adaptability, s.customer-service, s.organization |
| city | s.attention-to-detail, s.active-listening, s.communication, s.organization, s.initiative, s.teamwork |

**Sample lines**

- IT1 with no chip → "Diagnosed and fixed computer and software problems" / « Diagnostic et résolution de problèmes informatiques »
- IT1 + wifi + relatives + every week → "Diagnosed and fixed Wi-Fi and network problems for family and friends every week" / « Diagnostic et résolution de problèmes de Wi-Fi et de réseau pour des proches, chaque semaine »
- IT2 with no chip → "Set up equipment and accounts for users" / « Préparation d'appareils et de comptes »
- IT3 + customers + phone → "Gave one-on-one technical help to customers by phone" / « Soutien technique individuel par téléphone pour la clientèle » · *France:* « Support technique individuel par téléphone pour la clientèle »
- IT4 + ticketing + daily → "Kept clear records of problems and solutions in a ticketing system daily" / « Suivi écrit des problèmes et des solutions dans un système de billetterie, au quotidien » · *France:* « Suivi écrit des problèmes et des solutions dans un outil de ticketing, au quotidien »
- T03 with no chip → "Explained technical topics in plain language" / « Vulgarisation de sujets techniques »
- T02 + weekly → "Took part in weekly team check-ins" / « Participation à des rencontres d'équipe hebdomadaires » · *France:* « Participation à des points d'équipe hebdomadaires »
- UX1 with no chip → "Sketched screen layouts before development" / « Esquisse d'écrans avant le développement »
- UX2 + app + figma → "Built clickable prototypes of a mobile app in Figma to test ideas" / « Création de prototypes cliquables d'une application mobile dans Figma pour tester des idées »
- UX3 + site + interviews + mid → "Gathered feedback on how people use a website through interviews (5 to 10 people)" / « Collecte de commentaires sur l'utilisation d'un site Web lors d'entrevues (5 à 10 personnes) » · *France:* « Collecte de retours sur l'utilisation d'un site web lors d'entretiens (5 à 10 personnes) »
- UX4 with no chip → "Kept a consistent visual style across screens" / « Maintien d'un style visuel cohérent d'un écran à l'autre »
- UX5 + users + clear → "Improved designs based on feedback from users, making screens easier to understand" / « Amélioration de designs à partir de commentaires d'utilisatrices et d'utilisateurs, ce qui a rendu les écrans plus faciles à comprendre » · *France:* « Amélioration de designs à partir de retours d'utilisatrices et d'utilisateurs, ce qui a rendu les écrans plus faciles à comprendre »
- DV1 + site + js + business → "Built a website with JavaScript for a small business" / « Développement d'un site Web en JavaScript pour une petite entreprise » · *France:* « Développement d'un site web en JavaScript pour une petite entreprise »
- DV2 + app + errors → "Found and fixed bugs in an app by reading error messages" / « Recherche et correction de bogues dans une application en lisant les messages d'erreur » · *France:* « Recherche et correction de bugs dans une application en lisant les messages d'erreur »
- DV4 with no chip → "Tracked and shared code changes with version control" / « Suivi et partage des versions du code »
- QA1 + mobile + phones → "Tested a mobile app step by step on phones and tablets" / « Test d'une application mobile étape par étape sur des téléphones et des tablettes »
- QA3 + steps + jira → "Wrote clear bug reports with steps to repeat the bug in Jira" / « Rédaction de rapports de bogues clairs avec les étapes pour reproduire le bogue dans Jira » · *France:* « Rédaction de rapports de bugs clairs avec les étapes pour reproduire le bug dans Jira »
- DA1 + sales + excel + mid → "Cleaned and organized sales data in Excel (1,000 to 10,000 rows)" / « Nettoyage et organisation de données de vente dans Excel (1 000 à 10 000 lignes) »
- DA3 + dashboards + managers → "Created dashboards to present results to managers" / « Création de tableaux de bord pour présenter des résultats à la direction »
- PC1 + software + jira → "Tracked tasks and deadlines for a software project in Jira" / « Suivi des tâches et des échéances d'un projet logiciel dans Jira »
- PC2 with no chip → "Gathered and documented project needs" / « Collecte et documentation des besoins d'un projet »
- PC5 + design → "Coordinated work between design and development teams" / « Coordination du travail entre les équipes de design et de développement »
- SA1 with no chip → "Contacted potential clients" / « Prospection auprès d'une nouvelle clientèle »
- SA1 + small + phone + mid → "Contacted small businesses by phone (20 to 50 a week)" / « Prospection auprès de petites entreprises par téléphone (20 à 50 par semaine) »
- SA2 with no chip → "Identified client needs to recommend the right solution" / « Analyse des besoins de la clientèle pour recommander la bonne solution »
- SA3 + software + managers + demo → "Presented software to company managers with live demos" / « Présentation de logiciels à des responsables d'entreprise avec des démonstrations en direct »
- SA4 + contracts + small + target → "Negotiated and closed new contracts with small businesses, meeting sales targets" / « Négociation et conclusion de nouveaux contrats avec de petites entreprises, ce qui a permis d'atteindre les objectifs de vente »
- SA5 + regular + mid + loyal → "Followed up with regular clients after the sale (20 to 100 clients), building customer loyalty" / « Suivi après-vente auprès de la clientèle régulière (20 à 100 comptes), ce qui a contribué à fidéliser la clientèle »
- SA6 + salesforce + daily → "Kept client records up to date in Salesforce daily" / « Mise à jour des dossiers clients dans Salesforce, au quotidien »
- SA7 with no chip → "Prepared quotes and proposals" / « Préparation de soumissions et de propositions » · *France:* « Préparation de devis et de propositions »
- SA8 + monthly + excel → "Tracked monthly sales against targets in Excel" / « Suivi des ventes mensuelles par rapport aux objectifs dans Excel »
- SA9 + territory + mid → "Managed a sales territory (20 to 100 clients)" / « Gestion d'un territoire de vente (20 à 100 comptes) » · *France:* « Gestion d'un secteur commercial (20 à 100 comptes) »
- SA10 + key + plan → "Led account reviews with key accounts to plan the year ahead" / « Animation de revues de comptes avec des comptes importants pour planifier l'année à venir » · *France:* « Animation de revues de comptes avec de grands comptes pour planifier l'année à venir »
- SA11 + pitch + listen → "Coached sales colleagues on their sales pitch by listening to their calls" / « Accompagnement de collègues en vente dans leur argumentaire de vente en écoutant leurs appels »
- SA12 + quarter + excel → "Forecasted quarterly sales in Excel" / « Prévision des ventes trimestrielles dans Excel »
- SA16 + displays + grocery → "Managed product displays in grocery stores" / « Gestion de présentoirs de produits dans des épiceries » · *France:* « Gestion de présentoirs de produits dans des supermarchés »
- UP1 with no chip → "Observed and documented site conditions" / « Observation et documentation de l'état des lieux »
- UP1 + spaces + photos → "Observed and documented parks and public spaces with photos and notes" / « Observation et documentation de parcs et d'espaces publics avec des photos et des notes »
- UP2 + land + qgis → "Created and updated maps of land use in QGIS" / « Création et mise à jour de cartes de l'utilisation du sol dans QGIS » · *France:* « Création et mise à jour de cartes de l'occupation des sols dans QGIS »
- UP3 + rules + university → "Researched and summarized by-laws and zoning rules for a university research project" / « Recherche et synthèse de règlements et de règles de zonage pour un projet de recherche universitaire »
- UP4 + park + booth + mid → "Gathered community feedback on a park or public space at an information booth (20 to 100 people)" / « Collecte de l'avis de la population sur un parc ou un espace public à un kiosque d'information (20 à 100 personnes) » · *France:* « Collecte de l'avis de la population sur un parc ou un espace public sur un stand d'information (20 à 100 personnes) »
- UP5 with no chip → "Prepared reports and presentations" / « Préparation de rapports et de présentations »
- UP6 + waste + doors → "Raised awareness of recycling and composting door to door" / « Sensibilisation au recyclage et au compostage par du porte-à-porte »
- UP7 + trees + small → "Collected data on trees and plants in a team of 2 to 5" / « Collecte de données sur les arbres et les plantes, au sein d'une équipe de 2 à 5 personnes »
- UP8 + garden → "Helped organize a community garden" / « Participation à l'organisation d'un jardin communautaire » · *France:* « Participation à l'organisation d'un jardin partagé »

### 8.8 First cards for each type of work

The type of work picked at S2.2 decides the first cards (PRD R-111). A place in this table starts with these cards, in this order, then its deck follows. A place that is not here starts with its deck: shops, office and "Art, design and media" already fit ("Shops, cafés and restaurants" is only for CVs saved before R-130). "Something else" starts with everyday cards.

| Type of work | Deck | First cards |
|---|---|---|
| tech | digital | IT1, IT2, D05, D06, D11, T03 |
| stores | shops | R02, R05, R06, ST1, R10, R08 |
| food | shops | R04, R07, R01, R09, R02, R08 |
| hotels | shops | HO1, HO2, HO3, CL1, U07, R02 |
| teaching | school | S04, U06, S07, C08, S03, T01 |
| childcare | caring | C01, S07, S04, C08, C05, U15 |
| health | caring | C02, C07, C05, O11, U15, U01 |
| warehouse | universal | R10, WH1, WH2, WH3, U04, U15 |
| driving | universal | DL1, DL2, DL4, DL3, U15, U05 |
| trades | universal | TR1, TR2, TR4, TR3, U15, U03 |
| cleaning | universal | CL1, CL2, CL3, U08, U15, U10 |
| nature | universal | NA1, NA2, NA3, TR2, C10, UP8 |
| animals | caring | C10, AN1, AN2, O06, U08, U15 |
| beauty | shops | BE1, BE2, O02, BE3, R02, R06 |
| security | universal | SE1, SE2, R11, SE3, U01, O01 |
| events | school | EV1, S03, O09, U14, D01, S09 |

**Cards that are in no deck.** They belong to the deck of their type of work.

| ID | Card front (En / Fr) | CV line | Rows | Skills |
|---|---|---|---|---|
| HO1 | You welcomed guests when they arrived or left. / Vous accueilliez les gens à leur arrivée ou à leur départ. | En: **Checked / Check** · `guests in and out[ {when}]`<br>Fr: `Accueil de la clientèle à l'arrivée et au départ[, {when}]` | when | h.phone-reception, s.customer-service, s.communication |
| HO2 | You took or changed bookings. / Vous preniez ou modifiiez des réservations. | En: **Managed / Manage** · `guest bookings[ {HO2.how}][ {often}]`<br>Fr: `Gestion de réservations[ {HO2.how}][, {often}]` | HO2.how, often | h.scheduling, s.customer-service, s.attention-to-detail |
| HO3 | You told visitors what to see, eat or do. / Vous conseilliez aux touristes quoi voir, manger ou faire. | En: **Recommended / Recommend** · `local places and activities to visitors[ {when}]`<br>Fr: `Conseils aux touristes sur les lieux et les activités de la région[, {when}]` | when | s.customer-service, s.communication, s.intercultural |
| ST1 | You bagged what people bought, or carried it for them. / Vous emballiez les achats des gens, ou les transportiez pour eux. | En: **Bagged / Bag** · `purchases at the checkout[ {when}]`<br>Fr: `Emballage des achats à la caisse[, {when}]` | when | s.customer-service, s.attention-to-detail |
| EV1 | You sold or checked tickets, and showed people where to go. / Vous vendiez ou vérifiiez des billets, et indiquiez aux gens où aller. | En: **Checked / Check** · `tickets and guided guests[ {when}]`<br>Fr: `Vérification des billets et orientation du public[, {when}]` | when | s.customer-service, s.attention-to-detail |
| WH1 | You packed orders or put labels on them. / Vous emballiez ou étiquetiez des commandes. | En: **Packed / Pack** · `orders for shipping[ {team}][ {often}]`<br>Fr: `Emballage et étiquetage de commandes[, {team}][, {often}]` | team, often | h.packing, s.attention-to-detail |
| WH2 | You loaded, unloaded or moved goods. / Vous chargiez, déchargiez ou déplaciez des marchandises. | En: **Loaded and unloaded / Load and unload** · `goods[ with {WH2.tool}][ {team}]`<br>Fr: `Chargement et déchargement de marchandises[ {WH2.tool}][, {team}]` | WH2.tool, team | h.receiving, s.teamwork |
| WH3 | You worked on a production line. / Vous travailliez sur une chaîne de production. | En: **Worked / Work** · `on a production line[ {team}][ {when}]`<br>Fr: `Travail sur une chaîne de production[, {team}][, {when}]` | team, when | s.teamwork, s.reliability |
| DL1 | You delivered parcels, meals or groceries. / Vous livriez des colis, des repas ou des courses. | En: **Delivered / Deliver** · `{DL1.what\|orders}[ {DL1.how}][ {often}]`<br>Fr: `Livraison {DL1.what\|de commandes}[ {DL1.how}][, {often}]` | DL1.what, DL1.how, often | h.deliveries, s.reliability, s.time-management |
| DL2 | You drove people from one place to another. / Vous conduisiez des gens d'un endroit à un autre. | En: **Drove / Drive** · `people safely to their destination[ {when}]`<br>Fr: `Transport de personnes en toute sécurité[, {when}]` | when | h.driving, s.customer-service, s.responsibility |
| DL3 | You checked a vehicle before you drove it. / Vous vérifiiez un véhicule avant de le conduire. | En: **Checked / Check** · `vehicles before each trip[ ({DL3.what})]`<br>Fr: `Vérification des véhicules avant chaque trajet[ ({DL3.what})]` | DL3.what | h.driving, s.attention-to-detail, s.responsibility |
| DL4 | You planned a route to save time. / Vous planifiiez un trajet pour gagner du temps. | En: **Planned / Plan** · `routes to save time[ {often}]`<br>Fr: `Planification de trajets pour gagner du temps[, {often}]` | often | s.planning, s.time-management |
| TR1 | You built, installed or repaired something. / Vous avez construit, installé ou réparé quelque chose. | En: **Installed and repaired / Install and repair** · `{TR1.what\|equipment}[ {team}]`<br>Fr: `Installation et réparation {TR1.what\|d'équipements}[, {team}]` | TR1.what, team | h.hand-tools, s.problem-solving |
| TR2 | You used hand tools or power tools. / Vous utilisiez des outils manuels ou électriques. | En: **Used / Use** · `hand and power tools safely[ {often}]`<br>Fr: `Utilisation d'outils manuels et électriques en toute sécurité[, {often}]` | often | h.hand-tools, s.responsibility |
| TR3 | You painted or finished a room. / Vous avez peint ou fini une pièce. | En: **Painted and finished / Paint and finish** · `rooms and walls[ {team}]`<br>Fr: `Peinture et finition de pièces et de murs[, {team}]` | team | h.hand-tools, s.attention-to-detail |
| TR4 | You measured, cut or prepared materials. / Vous mesuriez, coupiez ou prépariez des matériaux. | En: **Measured and cut / Measure and cut** · `materials to size[ {team}]`<br>Fr: `Mesure et coupe de matériaux[, {team}]` | team | h.hand-tools, s.attention-to-detail |
| CL1 | You cleaned homes, rooms or offices. / Vous nettoyiez des logements, des chambres ou des bureaux. | En: **Cleaned / Clean** · `{CL1.where\|rooms and shared spaces}[ {often}]`<br>Fr: `Nettoyage {CL1.where\|de pièces et d'espaces communs}[, {often}]` | CL1.where, often | h.cleaning-standards, s.reliability, s.attention-to-detail |
| CL2 | You used cleaning products or machines safely. / Vous utilisiez des produits ou des machines de nettoyage en toute sécurité. | En: **Used / Use** · `cleaning products and equipment safely[ {often}]`<br>Fr: `Utilisation de produits et d'appareils de nettoyage en toute sécurité[, {often}]` | often | h.cleaning-standards, s.responsibility |
| CL3 | You refilled supplies like soap, paper or towels. / Vous remettiez du savon, du papier ou des serviettes. | En: **Restocked / Restock** · `soap, paper and other supplies[ {often}]`<br>Fr: `Réapprovisionnement en savon, en papier et en autres fournitures[, {often}]` | often | s.organization, s.attention-to-detail |
| NA1 | You planted, watered or harvested. / Vous plantiez, arrosiez ou récoltiez. | En: **Planted and harvested / Plant and harvest** · `{NA1.what\|crops}[ {team}]`<br>Fr: `Plantation et récolte {NA1.what\|de végétaux}[, {team}]` | NA1.what, team | h.gardening, s.reliability |
| NA2 | You mowed lawns or cared for a garden. / Vous tondiez des pelouses ou entreteniez un jardin. | En: **Maintained / Maintain** · `lawns and gardens[ {often}]`<br>Fr: `Entretien de pelouses et de jardins[, {often}]` | often | h.gardening, s.reliability |
| NA3 | You worked outside in all kinds of weather. / Vous travailliez dehors par tous les temps. | En: **Worked / Work** · `outdoors in all weather[ {team}]`<br>Fr: `Travail en plein air par tous les temps[, {team}]` | team | s.adaptability, s.reliability |
| AN1 | You kept cages, stalls or kennels clean. / Vous nettoyiez des cages, des enclos ou des chenils. | En: **Cleaned / Clean** · `animal living areas[ {often}]`<br>Fr: `Nettoyage des espaces de vie des animaux[, {often}]` | often | h.animal-care, h.cleaning-standards, s.reliability |
| AN2 | You noticed when an animal was sick or stressed. / Vous remarquiez quand un animal était malade ou stressé. | En: **Watched / Watch** · `animals for signs of illness or stress[ {often}]`<br>Fr: `Repérage des signes de maladie ou de stress chez des animaux[, {often}]` | often | h.animal-care, s.attention-to-detail, s.empathy |
| BE1 | You did people's hair, nails or makeup. / Vous faisiez des coiffures, des manucures ou des maquillages. | En: **Provided / Provide** · `{BE1.what\|beauty services}[ {when}]`<br>Fr: `Réalisation {BE1.what\|de soins de beauté}[, {when}]` | BE1.what, when | h.beauty-care, s.customer-service, s.attention-to-detail |
| BE2 | You asked clients what they wanted, and gave advice. / Vous demandiez aux gens ce qu'ils voulaient, et vous les conseilliez. | En: **Advised / Advise** · `clients on styles and products[ {often}]`<br>Fr: `Conseils à la clientèle sur les styles et les produits[, {often}]` | often | s.customer-service, s.active-listening, s.communication |
| BE3 | You cleaned and disinfected tools between appointments. / Vous nettoyiez et désinfectiez les outils entre les rendez-vous. | En: **Cleaned and disinfected / Clean and disinfect** · `tools between appointments`<br>Fr: `Nettoyage et désinfection des outils entre les rendez-vous` | | h.cleaning-standards, s.responsibility |
| SE1 | You watched over a place or an entrance. / Vous surveilliez un lieu ou une entrée. | En: **Monitored / Monitor** · `{SE1.where\|buildings and entrances}[ {when}]`<br>Fr: `Surveillance {SE1.where\|de bâtiments et d'entrées}[, {when}]` | SE1.where, when | h.security-monitoring, s.responsibility, s.attention-to-detail |
| SE2 | You did rounds to check that all was well. / Vous faisiez des rondes pour vérifier que tout allait bien. | En: **Patrolled / Patrol** · `the site to spot problems early[ {when}]`<br>Fr: `Rondes de surveillance pour repérer rapidement les problèmes[, {when}]` | when | h.security-monitoring, s.reliability, s.attention-to-detail |
| SE3 | You wrote down what happened during your shift. / Vous notiez ce qui s'était passé pendant votre quart de travail. · *France:* Vous notiez ce qui s'était passé pendant votre service. | En: **Wrote / Write** · `clear incident reports[ {often}]`<br>Fr: `Rédaction de rapports d'incident clairs[, {often}]` | often | h.report-writing, s.attention-to-detail |

**Card-only rows**

| Row | Question (En / Fr) | Chips: En → Fr | Extra |
|---|---|---|---|
| HO2.how | How? / Comment ? | phone: by phone → par téléphone · online: online → en ligne · desk: at the front desk → à la réception | |
| WH2.tool | With what? / Avec quoi ? | jack: a pallet jack → avec un transpalette (label: Transpalette) · forklift: a forklift → avec un chariot élévateur (label: Chariot élévateur) · cart: a hand truck → avec un diable (label: Diable) | Skills: forklift h.forklift |
| DL1.what | What did you deliver? / Que livriez-vous ? | parcels: parcels → de colis (label: Colis) · meals: meals → de repas (label: Repas) · groceries: groceries → de courses (label: Courses) · papers: newspapers and flyers → de journaux et de dépliants (label: Journaux et dépliants) · *France:* de journaux et de prospectus (label: Journaux et prospectus) | |
| DL1.how | How? / Comment ? | car: by car or van → en voiture ou en camionnette · bike: by bike → à vélo · truck: by truck → en camion · foot: on foot → à pied | Skills: car h.driving · truck h.driving |
| DL3.what | What did you check? / Que vérifiiez-vous ? | safety: lights, brakes and tires → éclairage, freins et pneus · load: the load → chargement | |
| TR1.what | What was it? / C'était quoi ? | furniture: furniture → de meubles (label: Meubles) · doors: doors and windows → de portes et de fenêtres (label: Portes et fenêtres) · plumbing: plumbing fixtures → d'appareils de plomberie (label: Plomberie) · machines: machines → de machines (label: Machines) | |
| CL1.where | Where? / Où ? | homes: private homes → de logements (label: Logements) · hotel: hotel rooms → de chambres d'hôtel (label: Chambres d'hôtel) · offices: offices → de bureaux (label: Bureaux) · public: public buildings → de bâtiments publics (label: Bâtiments publics) | |
| NA1.what | What did you grow? / Que faisiez-vous pousser ? | vegetables: vegetables → de légumes (label: Légumes) · fruit: fruit → de fruits (label: Fruits) · flowers: flowers → de fleurs (label: Fleurs) | |
| BE1.what | Which ones? / Lesquels ? | hair: haircuts and styling → de coupes et de coiffures (label: Coupes et coiffures) · nails: nail care → de manucures (label: Manucures) · makeup: makeup services → de maquillages (label: Maquillages) | |
| SE1.where | Where? / Où ? | store: a store → d'un magasin (label: Magasin) · event: public events → d'événements publics (label: Événements) · building: an office building → d'un immeuble de bureaux (label: Immeuble de bureaux) | |

**Samples (used in tests)**

- ST1 + weekends → "Bagged purchases at the checkout on weekends" / « Emballage des achats à la caisse, les fins de semaine » · *France:* « Emballage des achats à la caisse, le week-end »
- EV1 with no chip → "Checked tickets and guided guests" / « Vérification des billets et orientation du public »
- DL1 + papers + foot → "Delivered newspapers and flyers on foot" / « Livraison de journaux et de dépliants à pied » · *France:* « Livraison de journaux et de prospectus à pied »
- WH2 + forklift + small → "Loaded and unloaded goods with a forklift in a team of 2 to 5" / « Chargement et déchargement de marchandises avec un chariot élévateur, au sein d'une équipe de 2 à 5 personnes »
- DL1 + meals + bike + daily → "Delivered meals by bike daily" / « Livraison de repas à vélo, au quotidien »
- TR1 with no chip → "Installed and repaired equipment" / « Installation et réparation d'équipements »
- CL1 + hotel + daily → "Cleaned hotel rooms daily" / « Nettoyage de chambres d'hôtel, au quotidien »
- BE1 with no chip → "Provided beauty services" / « Réalisation de soins de beauté »
- SE1 + event + weekends → "Monitored public events on weekends" / « Surveillance d'événements publics, les fins de semaine » · *France:* « Surveillance d'événements publics, le week-end »

---

## 9. Stage 3: superpowers and tools

### 9.1 Superpower scenarios

Each screen says: "There's no wrong answer." / « Il n'y a pas de mauvaise réponse. » One tap and the next question comes. The skill waits under "You also picked these" on the skill list, unless a task already shows it (R-125).

| ID | Scenario (En / Fr) | Options → skill |
|---|---|---|
| SC1 | It's busy. Someone in front of you is upset. What do you usually do first? / Il y a du monde. Une personne devant vous est contrariée. Que faites-vous d'abord, en général ? | Let them talk until they feel heard / La laisser parler jusqu'à ce qu'elle se sente écoutée → s.active-listening · Look for a fast fix / Chercher une solution rapide → s.problem-solving · Stay calm and explain what happens next / Rester calme et expliquer la suite → s.calm-under-pressure · Get the right person to help / Aller chercher la bonne personne → s.teamwork |
| SC2 | Your group project is due Friday. Nobody has started. What do you do first? / Votre travail d'équipe est à remettre vendredi. Personne n'a commencé. Que faites-vous d'abord ? · *France:* Votre projet de groupe est à rendre vendredi. Personne n'a commencé. Que faites-vous d'abord ? | Make a plan and split the work / Faire un plan et répartir le travail → s.planning · Start on the hardest part myself / Commencer moi-même la partie la plus difficile → s.initiative · Get everyone to agree on a time to meet / Réunir tout le monde pour fixer un moment → s.communication · Reread exactly what was asked / Relire exactement ce qui est demandé → s.attention-to-detail |
| SC3 | A new coworker looks lost on their first day. What do you do first? / Une nouvelle personne dans l'équipe semble perdue le premier jour. Que faites-vous d'abord ? | Show them around and explain the basics / Lui faire visiter et expliquer l'essentiel → s.mentoring · Check in on them later in the day / Prendre de ses nouvelles plus tard dans la journée → s.empathy · Introduce them to the team / La présenter à l'équipe → s.teamwork · Write down the key steps for them / Lui noter les étapes clés → s.organization |
| SC4 | Something breaks right before the busiest time. What do you do first? / Quelque chose tombe en panne juste avant la période de pointe. Que faites-vous d'abord ? | Find a quick workaround / Trouver une solution de rechange rapide → s.problem-solving · Tell everyone and change the plan / Prévenir tout le monde et changer de plan → s.adaptability · Stay calm and keep going / Garder mon calme et continuer → s.calm-under-pressure · Call the person who can fix it / Appeler la personne qui peut réparer → s.responsibility |
| SC5 | You have five things to do and one hour left. What do you do first? / Vous avez cinq choses à faire et il reste une heure. Que faites-vous d'abord ? | List them and start with the most urgent / Les lister et commencer par la plus urgente → s.time-management · Do two at once where I can / En faire deux à la fois quand c'est possible → s.multitasking · Ask someone to take one / Demander à quelqu'un d'en prendre une → s.teamwork · Make sure each one is done right / M'assurer que chacune est bien faite → s.attention-to-detail |
| SC6 | Someone asks you to do something you've never done. What do you do first? / On vous demande de faire quelque chose que vous n'avez jamais fait. Que faites-vous d'abord ? | Look it up and learn it fast / Chercher l'information et apprendre vite → s.learning-agility · Try my own idea / Essayer ma propre idée → s.creativity · Say so honestly and ask who knows / Le dire franchement et demander qui sait → s.communication · Break it into small steps / Découper la tâche en petites étapes → s.planning |
| TS1 | Someone's computer stops working just before a big meeting. They're stressed. What do you do first? / L'ordinateur de quelqu'un tombe en panne juste avant une grosse réunion. La personne est stressée. Que faites-vous d'abord ? | Let them explain what happened / La laisser expliquer ce qui s'est passé → s.active-listening · Find another computer fast / Trouver vite un autre ordinateur → s.problem-solving · Tell them simply what I'm going to do / Lui dire simplement ce que je vais faire → s.communication · Stay calm and check the basics / Garder mon calme et vérifier l'essentiel → s.calm-under-pressure |
| TS2 | Ten requests are waiting. Everyone says theirs is urgent. What do you do first? / Dix demandes attendent. Chaque personne dit que la sienne est urgente. Que faites-vous d'abord ? | Sort them by what blocks people most / Les trier selon ce qui bloque le plus → s.time-management · Tell everyone when to expect an answer / Dire à chaque personne quand elle aura une réponse → s.communication · Ask a teammate to share the load / Demander à une ou un collègue de partager la charge → s.teamwork · Write them all in one list / Tout noter dans une seule liste → s.organization |
| TS3 | Your work ran fine yesterday. Today it's broken. What do you do first? / Tout fonctionnait hier. Aujourd'hui, plus rien ne marche. Que faites-vous d'abord ? | Go back step by step to find the cause / Revenir étape par étape pour trouver la cause → s.problem-solving · Look closely at what changed / Regarder de près ce qui a changé → s.attention-to-detail · Ask someone to look with me / Demander à quelqu'un de regarder avec moi → s.teamwork · Take a breath, then try again / Prendre une pause, puis réessayer → s.calm-under-pressure |
| TS4 | You find a serious bug the day before launch. What do you do first? / Vous trouvez un bogue sérieux la veille du lancement. Que faites-vous d'abord ? · *France:* Vous trouvez un bug sérieux la veille du lancement. Que faites-vous d'abord ? | Tell the team right away, with clear details / Prévenir l'équipe tout de suite, avec des détails clairs → s.communication · Check that it happens every time / Vérifier qu'il se produit chaque fois → s.attention-to-detail · Look for a safe workaround / Chercher une solution de rechange sûre → s.problem-solving · Stay on it until it's settled / Suivre le dossier jusqu'au bout → s.responsibility |
| TS5 | You report a problem. A teammate says it isn't one. What do you do first? / Vous signalez un problème. Une personne de l'équipe dit que ce n'en est pas un. Que faites-vous d'abord ? | Show exactly how it happens / Montrer exactement comment il se produit → s.communication · Ask how they see it / Lui demander son point de vue → s.active-listening · Look for a solution we both accept / Chercher une solution qui nous convient → s.conflict-resolution · Reread what was agreed / Relire ce qui était convenu → s.attention-to-detail |
| TS6 | You love your design. People don't understand it. What do you do first? / Vous aimez votre design. Les gens ne le comprennent pas. Que faites-vous d'abord ? | Ask what confused them / Leur demander ce qui n'était pas clair → s.active-listening · Imagine seeing it for the first time / Imaginer que je le vois pour la première fois → s.empathy · Try a completely new version / Essayer une toute nouvelle version → s.creativity · Let it go and change direction / Lâcher prise et changer de direction → s.adaptability |
| TS7 | Three people give you opposite opinions on your work. What do you do first? / Trois personnes vous donnent des avis opposés sur votre travail. Que faites-vous d'abord ? | Look for the need behind each one / Chercher le besoin derrière chaque avis → s.empathy · Bring them together to talk / Les réunir pour en parler → s.conflict-resolution · Test it with someone new / Faire un essai avec une nouvelle personne → s.initiative · Write down and group the comments / Noter et regrouper les commentaires → s.organization |
| TS8 | Your numbers don't match your colleague's. What do you do first? / Vos chiffres ne correspondent pas à ceux d'une ou d'un collègue. Que faites-vous d'abord ? | Compare them line by line / Les comparer ligne par ligne → s.attention-to-detail · Go through them together / Les revoir ensemble → s.teamwork · Look for where the gap starts / Chercher où commence l'écart → s.problem-solving · Wait to share them until I'm sure / Attendre d'en avoir le cœur net avant de les partager → s.responsibility |
| TS9 | Someone has two minutes to understand your results. What do you do first? / Une personne a deux minutes pour comprendre vos résultats. Que faites-vous d'abord ? | Say the one thing that matters most / Dire la chose la plus importante → s.communication · Draw something simple / Dessiner quelque chose de simple → s.creativity · Ask what they need to decide / Lui demander ce qu'elle doit décider → s.active-listening · Prepare it in advance, in order / Préparer le tout d'avance, dans l'ordre → s.planning |
| TS10 | The deadline is in two days. A key person is away. What do you do first? / L'échéance est dans deux jours. Une personne clé est absente. Que faites-vous d'abord ? | Redo the plan / Refaire le plan → s.planning · Take on part of the work myself / Prendre moi-même une partie du travail → s.initiative · Share out the tasks in the team / Répartir les tâches dans l'équipe → s.leadership · Warn whoever is waiting for the result / Prévenir les personnes qui attendent le résultat → s.responsibility |
| TS11 | A client likes your offer but says the price is too high. What do you do first? / Une personne aime votre offre, mais trouve le prix trop élevé. Que faites-vous d'abord ? | Ask what matters most to them / Lui demander ce qui compte le plus → s.active-listening · Explain clearly what they get for the price / Expliquer clairement ce que le prix comprend → s.communication · Look for an option that fits their budget / Chercher une option qui convient à son budget → s.problem-solving · Leave them time to think / Lui laisser le temps d'y penser → s.patience |
| TS12 | You've made calls all morning. Everyone said no. What do you do first? / Vous faites des appels depuis ce matin. Tout le monde a dit non. Que faites-vous d'abord ? | Change how I start the conversation / Changer ma façon de commencer la conversation → s.adaptability · Go on to the next call / Passer à l'appel suivant → s.initiative · Take a short break, then start again / Prendre une petite pause, puis recommencer → s.calm-under-pressure · Ask a teammate what works for them / Demander à une ou un collègue ce qui fonctionne → s.learning-agility |
| TS13 | Neighbours disagree about a new bike path. What do you do first? / Des gens du quartier ne s'entendent pas sur une nouvelle piste cyclable. Que faites-vous d'abord ? | Listen to each point of view / Écouter chaque point de vue → s.active-listening · Look for something they agree on / Chercher un point d'accord → s.conflict-resolution · Explain the project in simple words / Expliquer le projet en mots simples → s.communication · Imagine how it changes their day / Imaginer ce que ça change dans leur quotidien → s.empathy |
| TS14 | You arrive on site. Nothing matches your map. What do you do first? / Vous arrivez sur place. Rien ne correspond à votre carte. Que faites-vous d'abord ? | Write down every difference / Noter chaque différence → s.attention-to-detail · Look for the reason / Chercher la raison → s.problem-solving · Change my plan for the day / Changer mon plan de la journée → s.adaptability · Check with the team / Vérifier avec l'équipe → s.teamwork |

Every scenario also has "I'm not sure" / « Je ne sais pas trop », which adds no signal.

**Which 3 scenarios a user sees** (from the decks they used; the first deck wins):

| Deck | Scenarios |
|---|---|
| shops | SC1, SC4, SC5 |
| office | SC5, SC3, SC6 |
| digital | SC6, SC2, SC4 |
| school | SC2, SC3, SC1 |
| caring | SC3, SC1, SC5 |
| universal or none | SC1, SC2, SC5 |

With a role kit (section 8.7), the kit's two situations are shown instead.

### 9.2 Stage 3 to 7 questions

| Step | Folio asks (En / Fr) | Answers |
|---|---|---|
| S3.0 | Let's show what you're good at. / Montrons ce que vous savez bien faire. | Off for now (29 Dec 2026). One sheet with three notes (R-93): `s3_1` to `s3_3`. Hint: `intro_skills` |
| S3.4 | Tap anything you've used, even once. / Touchez tout ce que vous avez déjà utilisé, même une fois. | The tool groups of the person's roles (section 8.7) and worlds (section 10.2), one open at a time, with the search box |
| S3.5 | How well do you know each one? / Jusqu'où connaissez-vous chacun ? | A deck, one tool at a time: I've tried it with help / J'ai essayé avec de l'aide · I can do it on my own / Je me débrouille sans aide · I've shown someone else how / J'ai montré à quelqu'un comment faire |
| S3.5b | What did you need to know for this work? / Que fallait-il savoir pour faire ce travail ? | Only with a role kit: the kit's topics (section 8.7) linked to a task they did, plus "None of these" / « Rien de tout ça » |
| S3.6 | Here's your skill list. Pick the ones you want on your CV. / Voici votre liste de compétences. Choisissez celles que vous voulez sur votre CV. | Skills found, as at S2.7, then the chosen ones, as many as the CV has room for (R-78), with Move up / Move down |
| S4.1 | What's the highest level you've reached, or are working on? / Quel est le niveau le plus élevé que vous avez atteint, ou que vous visez en ce moment ? | Section 11, by market |
| S4.2 | Which school, and which program? The program is optional. / Quel établissement, et quel programme ? Le programme est facultatif. | Two typed fields |
| S4.3 | Where are you with it? / Où en êtes-vous ? | Finished / Terminé · Still studying / En cours · I took some courses / J'ai suivi une partie du programme. Then a year picker |
| S4.4 | Add another school? / Ajouter un autre établissement ? | Yes / Oui · Not now / Pas maintenant |
| S5.1 | Which languages do you speak? / Quelles langues parlez-vous ? | Section 12 |
| S5.2 | How well? / À quel niveau ? | A deck, one language at a time (section 12). Only with two languages or more. With one picked at S5.1, `map_one_language` shows above "Continue" |
| S5.3 | Any certificates? / Avez-vous des certificats ? | Section 13, by market, plus "None for now" / « Aucun pour l'instant ». Optional year |
| S6.1 | How would you sum up your experience? / Comment résumeriez-vous votre expérience ? | Section 14 |
| S6.2 | What shows your work best? / Qu'est-ce qui montre le mieux votre travail ? | Section 14 |
| S6.3 | Here's your intro. / Voici votre profil. | Good for now · Try another example |
| S7.1 | Let's check a few things. / On vérifie quelques points. | Section 15 |
| S7.2 | Your CV is ready. / Votre CV est prêt. | Download PDF · Copy as plain text · Save a copy |

---

## 10. Skills catalogue

Skill names are nouns (R-36). In a French sentence or list, the first letter becomes lowercase unless the skill is a proper name (marked ✱). English lists keep capitals.

### 10.1 Soft skills (24)

The last column is what people tap at S2.4d.

| ID | En | Fr | What people count on you for (En / Fr) |
|---|---|---|---|
| s.active-listening | Active listening | Écoute active | I listen well / J'écoute bien les gens |
| s.adaptability | Adaptability | Capacité d'adaptation | I adjust when plans change / Je m'adapte quand les plans changent |
| s.attention-to-detail | Attention to detail | Souci du détail | I notice small details / Je remarque les petits détails |
| s.calm-under-pressure | Calm under pressure | Sang-froid | I stay calm when it gets busy / Je garde mon calme quand ça s'accélère |
| s.communication | Communication | Communication | I explain things clearly / J'explique les choses clairement |
| s.conflict-resolution | Conflict resolution | Résolution de conflits | I help people settle disagreements / J'aide les gens à régler leurs désaccords |
| s.creativity | Creativity | Créativité | I come up with new ideas / Je trouve de nouvelles idées |
| s.customer-service | Customer service | Service à la clientèle · *France:* Relation client | I take good care of customers / Je prends bien soin de la clientèle |
| s.discretion | Discretion | Discrétion | I keep private things private / Je sais garder une information privée |
| s.empathy | Empathy | Empathie | I understand how people feel / Je comprends ce que les gens ressentent |
| s.initiative | Initiative | Sens de l'initiative | I start without being asked / Je commence sans qu'on me le demande |
| s.intercultural | Intercultural communication | Communication interculturelle | I get along with people from different cultures / Je m'entends bien avec des gens de cultures différentes |
| s.leadership | Leadership | Leadership | I help a group move forward / J'aide un groupe à avancer |
| s.learning-agility | Quick learning | Facilité d'apprentissage | I learn new things fast / J'apprends vite |
| s.mentoring | Mentoring | Mentorat | I help new people learn / J'aide les nouvelles personnes à apprendre |
| s.multitasking | Multitasking | Gestion des priorités | I handle several things at once / Je gère plusieurs choses à la fois |
| s.organization | Organization | Sens de l'organisation | I keep things in order / Je garde les choses en ordre |
| s.patience | Patience | Patience | I take my time with people / Je prends mon temps avec les gens |
| s.planning | Planning | Planification | I think ahead / Je pense aux prochaines étapes |
| s.problem-solving | Problem solving | Résolution de problèmes | I find a way when something is stuck / Je trouve une solution quand ça bloque |
| s.reliability | Reliability | Fiabilité | I do what I say I'll do / Je fais ce que j'ai dit que je ferais |
| s.responsibility | Sense of responsibility | Sens des responsabilités | I see things through to the end / Je m'occupe des choses jusqu'au bout |
| s.teamwork | Teamwork | Travail d'équipe | I work well with others / Je travaille bien avec les autres |
| s.time-management | Time management | Gestion du temps | I finish things on time / Je termine les choses à temps |

**How it shows up** (S2.4d, optional 1-tap proof chips). When a person taps a personal skill, up to 3 concrete examples appear underneath so the pick stands on real behaviour.

| ID | Proof chips (id: En / Fr · …) |
|---|---|
| s.active-listening | checklist: Turn messy requests into a clear checklist / Transformer une demande floue en liste claire · followup: Ask follow-up questions before jumping in / Poser des questions de suivi avant de foncer · unsaid: Notice what users or clients struggle to explain / Repérer ce que les gens ont du mal à formuler |
| s.adaptability | revise: Revise work after user or team feedback / Améliorer mon travail après des commentaires · shift: Adjust quickly when plans or priorities change / M'ajuster vite quand les priorités changent · switch: Switch smoothly between different tasks / Passer facilement d'une tâche à une autre |
| s.attention-to-detail | typos: Catch broken layouts or typos before launch / Repérer les erreurs d'affichage ou coquilles avant la mise en ligne · edge: Spot edge cases and missing steps others overlook / Repérer les cas limites que d'autres manquent · check: Double-check numbers, specs and links / Vérifier les chiffres, spécifications et liens |
| s.calm-under-pressure | rush: Stay steady during rushes or tight deadlines / Garder mon sang-froid lors des rushs ou délais serrés · outage: Keep a clear head when something breaks live / Garder la tête froide quand quelque chose brise · calm: Help others stay calm when things get tense / Aider les autres à rester calmes quand la pression monte |
| s.communication | plain: Explain technical topics in plain words / Expliquer un sujet technique en mots simples · summary: Write clear updates and summaries / Rédiger des résumés et mises à jour clairs · present: Present ideas clearly to non-technical people / Présenter mes idées clairement à des personnes non techniques |
| s.conflict-resolution | both: Listen to both sides before suggesting a way forward / Écouter les deux côtés avant de proposer une piste · tradeoffs: Help a team agree on trade-offs / Aider une équipe à s'entendre sur des compromis · defuse: Lower tension when people disagree / Apaiser les tensions lors d'un désaccord |
| s.creativity | options: Come up with several ways to solve a problem / Proposer plusieurs façons de résoudre un problème · fresh: Spot simpler ways to do a routine task / Trouver une façon plus simple de faire une tâche · visual: Bring fresh visual or product ideas to the table / Apporter de nouvelles idées visuelles ou de produit |
| s.customer-service | frustrate: Calm down frustrated customers and find a fix / Rassurer une clientèle frustrée et trouver une solution · anticipate: Anticipate what people will need next / Anticiper ce dont les gens auront besoin · follow: Follow up to make sure the issue stayed solved / Faire un suivi pour confirmer que le problème est réglé |
| s.discretion | private: Handle personal or account data with care / Traiter les données personnelles avec soin · quiet: Keep confidential work and feedback private / Garder confidentiels les dossiers sensibles · rules: Follow privacy and access rules without shortcuts / Respecter les règles de confidentialité sans raccourci |
| s.empathy | friction: Spot what confuses or frustrates real users / Repérer ce qui mélange ou frustre les utilisateurs · shoes: Put myself in another person's shoes / Me mettre à la place de l'autre personne · tone: Adapt my tone when someone is stressed / Adapter mon ton quand une personne est stressée |
| s.initiative | fix: Fix small issues before anyone asks / Corriger les petits problèmes sans attendre qu'on me le demande · propose: Suggest improvements when I spot a bottleneck / Proposer des améliorations quand je vois un blocage · start: Start drafting or testing instead of waiting / Lancer une première ébauche au lieu d'attendre |
| s.intercultural | bridge: Work smoothly with people from varied backgrounds / Travailler facilement avec des gens d'horizons variés · plain: Keep words clear for non-native speakers / Utiliser des mots simples avec des personnes allophones · respect: Respect different communication styles / Respecter différentes façons de communiquer |
| s.leadership | align: Keep a group focused on the next step / Garder un groupe centré sur la prochaine étape · decide: Help a team make a decision when stuck / Aider une équipe à trancher quand ça bloque · organize: Coordinate tasks so everyone knows their part / Répartir les tâches pour que chacun sache quoi faire |
| s.learning-agility | tool: Pick up a new tool or language on my own / Apprendre un nouvel outil ou langage par moi-même · docs: Read documentation and apply it fast / Lire la documentation et l'appliquer vite · feedback: Turn new feedback into better habits quickly / Appliquer rapidement les conseils reçus |
| s.mentoring | onboard: Help new teammates get set up and comfortable / Aider les nouveaux collègues à prendre leurs marques · pair: Walk someone through a task step by step / Accompagner quelqu'un étape par étape · guide: Leave clear notes so others can learn faster / Laisser des notes claires pour aider les autres à apprendre |
| s.multitasking | juggle: Handle several requests without dropping any / Gérer plusieurs demandes sans rien oublier · prioritize: Sort urgent work from what can wait / Séparer ce qui presse de ce qui peut attendre · track: Keep track of parallel tasks in a list / Suivre plusieurs tâches en parallèle avec une liste |
| s.organization | files: Keep files, boards and notes easy to find / Garder les fichiers, tableaux et notes faciles à retrouver · steps: Break messy work into clean checklists / Découper un gros travail en étapes claires · prep: Prepare everything needed before a meeting or launch / Tout préparer avant une réunion ou une mise en ligne |
| s.patience | repeat: Explain things calmly as many times as needed / Expliquer calmement autant de fois que nécessaire · slow: Take time with people who are less comfortable with tech / Prendre le temps avec les gens moins à l'aise en techno · debug: Stay patient while tracking down a tricky bug / Rester patient face à un problème complexe |
| s.planning | risks: Spot delays or blockers before they hit / Repérer les retards ou blocages avant qu'ils n'arrivent · milestones: Break a project into realistic milestones / Découper un projet en jalons réalistes · prep: Think through edge cases before building / Penser aux cas particuliers avant de bâtir |
| s.problem-solving | root: Trace a bug or issue back to its root cause / Remonter à la cause réelle d'un problème · workaround: Find a practical workaround when blocked / Trouver un contournement pratique quand ça bloque · split: Break a big problem into testable pieces / Découper un gros problème en petits morceaux |
| s.reliability | promise: Deliver what I promised without reminders / Livrer ce que j'ai promis sans qu'on me le rappelle · showup: Show up on time and ready to work / Arriver à l'heure et prêt à travailler · followthrough: Check back to be sure nothing was missed / Vérifier que rien n'a été oublié |
| s.responsibility | own: Own mistakes early and help fix them / Reconnaître une erreur vite et aider à la corriger · finish: See a task all the way through to launch / Mener une tâche jusqu'au bout · flag: Flag risks to the team before a deadline slips / Prévenir l'équipe dès qu'un délai risque de glisser |
| s.teamwork | progress: Share progress and blockers early with the team / Partager mon avancement et mes blocages avec l'équipe · unblock: Jump in to help a teammate who is stuck / Aider un ou une collègue qui bloque · review: Give and take feedback constructively / Donner et recevoir des commentaires de façon constructive |
| s.time-management | deadlines: Hit deadlines without last-minute panic / Respecter les échéances sans panique de dernière minute · estimate: Estimate how long tasks will actually take / Estimer de façon réaliste le temps des tâches · focus: Protect focus time to finish priority work / Protéger mon temps pour finir l'essentiel |

### 10.2 Hard skills (110), by group for the S3.4 grid

| Group (En / Fr) | ID | En | Fr |
|---|---|---|---|
| Money and tills / Argent et caisse | h.cash-handling | Cash handling | Manipulation d'argent · *France:* Tenue de caisse |
| | h.pos | Point-of-sale (POS) systems | Systèmes de point de vente · *France:* Logiciels de caisse |
| | h.payment-processing | Payment processing | Traitement des paiements · *France:* Encaissement |
| | h.cash-reconciliation | Cash reconciliation | Vérification de caisse · *France:* Clôture de caisse |
| | h.inventory | Inventory management | Gestion des stocks |
| | h.merchandising | Merchandising | Marchandisage · *France:* Merchandising |
| Food / Restauration | h.food-safety | Food safety and hygiene | Hygiène et salubrité alimentaires · *France:* Hygiène alimentaire (HACCP) |
| | h.food-prep | Food preparation | Préparation des aliments |
| | h.barista | Espresso drinks (barista) | Préparation de cafés (barista) |
| | h.table-service | Table service | Service aux tables · *France:* Service en salle |
| | h.order-taking | Order taking | Prise de commandes |
| | h.opening-closing | Opening and closing procedures | Procédures d'ouverture et de fermeture |
| Office and documents / Bureau et documents | h.ms-word ✱ | Microsoft Word | Microsoft Word |
| | h.ms-excel ✱ | Microsoft Excel | Microsoft Excel |
| | h.ms-outlook ✱ | Microsoft Outlook | Microsoft Outlook |
| | h.google-workspace ✱ | Google Workspace | Google Workspace |
| | h.slides | Presentation software (PowerPoint, Google Slides) | Logiciels de présentation (PowerPoint, Google Slides) |
| | h.data-entry | Data entry | Saisie de données |
| | h.scheduling | Calendar management | Gestion d'agendas |
| | h.filing | Records management | Classement et gestion documentaire |
| | h.phone-reception | Reception and phone handling | Accueil et réception d'appels · *France:* Accueil physique et téléphonique |
| | h.bookkeeping-basics | Basic bookkeeping | Notions de tenue de livres · *France:* Notions de comptabilité |
| | h.budgeting | Budgeting | Gestion budgétaire |
| | h.minutes | Meeting notes and minutes | Rédaction de procès-verbaux · *France:* Rédaction de comptes rendus |
| | h.video-calls | Video meeting tools (Teams, Zoom) | Outils de visioconférence (Teams, Zoom) |
| | h.crm | Customer databases (CRM) | Logiciels de gestion de la clientèle (CRM) |
| Digital and creative / Numérique et création | h.canva ✱ | Canva | Canva |
| | h.photoshop ✱ | Adobe Photoshop | Adobe Photoshop |
| | h.figma ✱ | Figma | Figma |
| | h.graphic-design | Graphic design | Conception graphique · *France:* Graphisme |
| | h.photography | Photography | Photographie |
| | h.photo-editing | Photo editing | Retouche photo |
| | h.video-editing | Video editing | Montage vidéo |
| | h.social-media | Social media management | Gestion des médias sociaux · *France:* Gestion des réseaux sociaux |
| | h.community-management | Online community management | Animation de communautés en ligne · *France:* Community management |
| | h.content-creation | Content creation | Création de contenu |
| | h.copywriting | Web writing | Rédaction Web · *France:* Rédaction web |
| | h.email-marketing | Email newsletters | Infolettres · *France:* Newsletters |
| | h.website-cms | Website management (WordPress, Shopify) | Gestion de sites Web (WordPress, Shopify) · *France:* Gestion de sites web (WordPress, Shopify) |
| | h.html-css ✱ | HTML and CSS | HTML et CSS |
| | h.javascript ✱ | JavaScript | JavaScript |
| | h.python ✱ | Python | Python |
| | h.software-testing | Software testing | Test de logiciels |
| | h.tech-support | Technical support | Soutien technique · *France:* Support technique |
| | h.computer-setup | Computer and phone setup | Installation d'ordinateurs et de téléphones |
| | h.prototyping | Wireframes and prototypes | Maquettes et prototypes |
| | h.user-research | User research | Recherche utilisateur |
| | h.illustrator ✱ | Adobe Illustrator | Adobe Illustrator |
| | h.miro ✱ | Miro | Miro |
| Caring and community / Soins et communauté | h.childcare | Childcare | Garde d'enfants |
| | h.homework-help | Homework help | Aide aux devoirs |
| | h.meal-planning | Meal planning and preparation | Planification et préparation de repas |
| | h.elder-support | Support for older adults | Accompagnement de personnes âgées |
| | h.youth-activities | Youth activity leadership | Animation d'activités jeunesse |
| | h.translation | Translation and interpreting | Traduction et interprétation |
| | h.first-aid | First aid | Premiers soins · *France:* Premiers secours |
| | h.animal-care | Animal care | Soins aux animaux |
| | h.beauty-care | Hair and beauty care | Coiffure et soins de beauté |
| Events and speaking / Événements et prise de parole | h.event-planning | Event planning | Organisation d'événements |
| | h.fundraising | Fundraising | Collecte de fonds |
| | h.public-speaking | Public speaking | Prise de parole en public |
| | h.research | Research and note-taking | Recherche documentaire |
| Stock and upkeep / Stocks et entretien | h.stocking | Shelf stocking | Remplissage des tablettes · *France:* Mise en rayon |
| | h.receiving | Receiving deliveries | Réception de marchandises |
| | h.cleaning-standards | Cleaning and sanitation | Entretien et salubrité · *France:* Nettoyage et hygiène des locaux |
| | h.packing | Packing and shipping | Emballage et expédition |
| | h.forklift | Forklift operation | Conduite de chariot élévateur |
| | h.deliveries | Deliveries | Livraison |
| | h.driving | Driving | Conduite de véhicules |
| | h.hand-tools | Hand and power tools | Outils manuels et électriques |
| | h.gardening | Gardening and groundskeeping | Jardinage et entretien d'espaces verts |
| | h.security-monitoring | Site monitoring and patrols | Surveillance et rondes |
| Computers and IT / Informatique | h.documentation | Technical documentation | Documentation technique |
| | h.windows ✱ | Windows | Windows |
| | h.macos ✱ | macOS | macOS |
| | h.ms-suite ✱ | Microsoft 365 | Microsoft 365 |
| | h.zendesk ✱ | Zendesk | Zendesk |
| | h.jira ✱ | Jira | Jira |
| | h.teamviewer ✱ | TeamViewer | TeamViewer |
| | h.software-dev | Software development | Développement logiciel |
| | h.version-control | Version control (Git) | Gestion de versions (Git) |
| | h.react ✱ | React | React |
| | h.test-planning | Test planning | Planification de tests |
| | h.bug-tracking | Bug reporting and tracking | Signalement et suivi de bogues · *France:* Signalement et suivi de bugs |
| | h.browser-tools | Browser developer tools | Outils de développement du navigateur |
| | h.postman ✱ | Postman | Postman |
| | h.selenium ✱ | Selenium | Selenium |
| Data and projects / Données et projets | h.data-analysis | Data analysis | Analyse de données |
| | h.data-viz | Data visualization | Visualisation de données |
| | h.google-sheets ✱ | Google Sheets | Google Sheets |
| | h.sql ✱ | SQL | SQL |
| | h.power-bi ✱ | Power BI | Power BI |
| | h.tableau ✱ | Tableau | Tableau |
| | h.project-tracking | Project tracking | Suivi de projet |
| | h.requirements | Requirements gathering | Analyse des besoins · *France:* Recueil des besoins |
| | h.trello ✱ | Trello | Trello |
| | h.ms-project ✱ | Microsoft Project | Microsoft Project |
| | h.notion ✱ | Notion | Notion |
| Sales / Vente | h.prospecting | Finding new clients (prospecting) | Prospection |
| | h.client-needs | Client needs assessment | Évaluation des besoins de la clientèle |
| | h.sales-presentations | Sales presentations and demos | Présentations et démonstrations de vente |
| | h.negotiation | Negotiating and closing sales | Négociation et conclusion de ventes |
| | h.account-management | Client account management | Gestion de comptes clients · *France:* Gestion de portefeuille clients |
| | h.quotes | Quotes and proposals | Soumissions et propositions commerciales · *France:* Devis et propositions commerciales |
| | h.sales-tracking | Sales tracking | Suivi des ventes |
| City and environment / Ville et environnement | h.field-work | Fieldwork and site visits | Travail de terrain et visites de sites |
| | h.map-making | Map making | Cartographie |
| | h.public-consultation | Public consultation | Consultation publique |
| | h.report-writing | Report writing | Rédaction de rapports |
| | h.environmental-outreach | Environmental outreach | Sensibilisation à l'environnement |

**Groups shown at S3.4 for each world**, when the role has no kit. The search box finds the others.

| World | Groups |
|---|---|
| universal | Office and documents, Digital and creative, Caring and community, Food, Events and speaking, Stock and upkeep, Money and tills |
| shops | Money and tills, Food, Stock and upkeep, Office and documents |
| office | Office and documents, Data and projects, Events and speaking |
| digital | Digital and creative, Computers and IT, Data and projects, Office and documents |
| school | Events and speaking, Digital and creative, Office and documents, Caring and community |
| caring | Caring and community, Food, Stock and upkeep, Office and documents |

### 10.3 Behaviour ladder for tools (S3.5)

| Choice (En / Fr) | On the CV |
|---|---|
| I've tried it with help / J'ai essayé avec de l'aide | Not listed unless the user adds it. Then it shows as "(basics)" / « (notions) » |
| I can do it on my own / Je me débrouille sans aide | Listed |
| I've shown someone else how / J'ai montré à quelqu'un comment faire | Listed first. Also counts as proof (responsibility) |

### 10.4 Skills line labels on the CV

The app and the CV use the same three names (PRD R-89). In the app, the `type_` words in section 3 name them, each with its meaning.

| Group | En | Fr |
|---|---|---|
| Hard skills | Tools and practical skills: | Outils et compétences pratiques : |
| Knowledge | Knowledge: | Connaissances : |
| Soft skills | Personal skills: | Compétences personnelles : |

### 10.5 Knowledge (156)

What someone knows, used by the role kits (section 8.7). It is suggested only when the person says they used it **and** said yes to a task that uses it.

| ID | En | Fr |
|---|---|---|
| k.os | Windows and macOS systems | Systèmes Windows et macOS |
| k.networks | Network and Wi-Fi basics | Notions de réseaux et de Wi-Fi |
| k.security | Cybersecurity basics | Notions de cybersécurité |
| k.privacy | Protecting personal information | Protection des renseignements personnels · *France:* Protection des données personnelles |
| k.priorities | Support priorities and response times | Priorités et délais de réponse en soutien technique · *France:* Priorités et délais de réponse en support technique |
| k.usability | Usability principles | Principes d'utilisabilité |
| k.accessibility | Web accessibility | Accessibilité Web · *France:* Accessibilité web |
| k.visual | Visual design principles | Principes de design visuel |
| k.responsive | Responsive design | Conception Web adaptative · *France:* Responsive design |
| k.interviews | User interview methods | Méthodes d'entrevue utilisateur · *France:* Méthodes d'entretien utilisateur |
| k.databases | Database basics | Notions de bases de données |
| k.lifecycle | Software development life cycle | Cycle de développement logiciel |
| k.tests | Types of software tests | Types de tests logiciels |
| k.agile | Agile methods | Méthodes agiles |
| k.data-quality | Data quality | Qualité des données |
| k.statistics | Basic statistics | Notions de statistique |
| k.charts | Choosing the right chart | Choix du bon type de graphique |
| k.risks | Project scope and risks | Portée et risques d'un projet · *France:* Périmètre et risques d'un projet |
| k.budget | Project budget basics | Notions de budget de projet |
| k.algorithms | Algorithms and data structures | Algorithmes et structures de données |
| k.oop | Object-oriented programming | Programmation orientée objet |
| k.clean-code | Writing clean code | Écriture de code clair |
| k.design-patterns | Software design patterns | Patrons de conception logicielle · *France:* Design patterns |
| k.debugging | Debugging methods | Méthodes de débogage |
| k.http | How the web works (HTTP) | Fonctionnement du Web (HTTP) · *France:* Fonctionnement du web (HTTP) |
| k.apis | REST APIs | API REST |
| k.graphql | GraphQL | GraphQL |
| k.web-performance | Web performance | Performance Web · *France:* Performance web |
| k.seo | Search engine optimization (SEO) | Référencement naturel (SEO) |
| k.data-modelling | Data modelling | Modélisation de données |
| k.web-security | Web security (OWASP) | Sécurité Web (OWASP) · *France:* Sécurité web (OWASP) |
| k.access | Accounts and access rights | Comptes et droits d'accès |
| k.tdd | Test-driven development (TDD) | Développement piloté par les tests (TDD) |
| k.code-review | Code review | Revue de code |
| k.cicd | Continuous integration and delivery (CI/CD) | Intégration et déploiement continus (CI/CD) |
| k.architecture | Software architecture | Architecture logicielle |
| k.microservices | Microservices | Microservices |
| k.infra-code | Infrastructure as code (IaC) | Infrastructure en tant que code (IaC) |
| k.monitoring | Monitoring and alerts | Surveillance et alertes |
| k.cloud | Cloud computing basics | Notions d'infonuagique · *France:* Notions de cloud |
| k.heuristics | Usability heuristics (Nielsen) | Heuristiques d'utilisabilité (Nielsen) |
| k.colour | Colour theory | Théorie des couleurs |
| k.typography | Typography | Typographie |
| k.layout | Grids and layout | Grilles et mise en page |
| k.usability-tests | Usability testing methods | Méthodes de test d'utilisabilité · *France:* Méthodes de test utilisateur |
| k.surveys | Survey design | Conception de sondages · *France:* Conception de questionnaires |
| k.personas | Personas | Personas |
| k.journey-maps | Customer journey maps | Cartographie du parcours client |
| k.card-sorting | Card sorting | Tri par cartes |
| k.ab-tests | A/B testing | Tests A/B |
| k.design-thinking | Design thinking | Pensée design · *France:* Design thinking |
| k.info-architecture | Information architecture | Architecture de l'information |
| k.user-flows | User flows | Parcours utilisateur |
| k.interaction | Interaction design | Design d'interaction |
| k.design-systems | Design systems | Systèmes de design · *France:* Design systems |
| k.ux-writing | UX writing | Rédaction UX |
| k.mobile-guidelines | iOS and Android design guidelines | Règles de design iOS et Android |
| k.handoff | Handing designs to developers | Transmission des maquettes au développement |
| k.hardware | Computer hardware | Matériel informatique |
| k.troubleshooting | Troubleshooting methods | Méthodes de dépannage |
| k.printers | Printers and accessories | Imprimantes et périphériques |
| k.backups | Backup and recovery | Sauvegarde et restauration |
| k.virtualization | Virtual machines | Machines virtuelles |
| k.addressing | TCP/IP, DNS and DHCP | TCP/IP, DNS et DHCP |
| k.vpn | VPN and remote access | VPN et accès à distance |
| k.mfa | Multi-factor authentication (MFA) | Authentification multifacteur (MFA) |
| k.phishing | Spotting phishing emails | Détection de l'hameçonnage |
| k.itil | IT service management (ITIL) | Gestion des services informatiques (ITIL) |
| k.assets | IT asset management | Gestion du parc informatique |
| k.help-articles | Help articles | Articles d'aide |
| k.test-design | Test design techniques | Techniques de conception de tests |
| k.exploratory | Exploratory testing | Tests exploratoires |
| k.regression-tests | Regression testing | Tests de régression |
| k.api-tests | API testing | Tests d'API |
| k.performance-tests | Performance testing | Tests de performance |
| k.mobile-tests | Mobile app testing | Tests d'applications mobiles |
| k.test-automation | Test automation basics | Notions d'automatisation des tests |
| k.bug-priority | Bug severity and priority | Gravité et priorité des bogues · *France:* Gravité et priorité des bugs |
| k.root-cause | Root cause analysis | Analyse des causes profondes |
| k.acceptance | Acceptance criteria | Critères d'acceptation |
| k.bdd | Behaviour-driven development (BDD) | Développement piloté par le comportement (BDD) |
| k.data-cleaning | Data cleaning methods | Méthodes de nettoyage de données |
| k.etl | Moving and preparing data (ETL) | Transfert et préparation de données (ETL) |
| k.data-warehouse | Data warehouses | Entrepôts de données |
| k.data-governance | Data governance | Gouvernance des données |
| k.hypothesis | Hypothesis testing | Tests d'hypothèses |
| k.regression-analysis | Regression analysis | Analyse de régression |
| k.forecasting | Forecasting | Prévisions |
| k.sampling | Sampling methods | Méthodes d'échantillonnage |
| k.machine-learning | Machine learning basics | Notions d'apprentissage automatique |
| k.dashboards | Dashboard design | Conception de tableaux de bord |
| k.kpis | Key performance indicators (KPIs) | Indicateurs clés de performance (KPI) |
| k.data-stories | Data storytelling | Mise en récit des données |
| k.schedules | Schedules and Gantt charts | Calendriers et diagrammes de Gantt · *France:* Plannings et diagrammes de Gantt |
| k.critical-path | Critical path method | Méthode du chemin critique |
| k.resources | Resource planning | Planification des ressources |
| k.business-case | Business cases | Analyse de rentabilité · *France:* Étude de rentabilité |
| k.quality | Quality management | Gestion de la qualité |
| k.scrum | Scrum | Scrum |
| k.kanban | Kanban | Kanban |
| k.waterfall | Waterfall method | Méthode en cascade |
| k.change | Change management | Gestion du changement · *France:* Conduite du changement |
| k.stakeholders | Stakeholder management | Gestion des parties prenantes |
| k.communication-plans | Communication plans | Plans de communication |
| k.meetings | Running meetings | Animation de réunions |
| k.reporting | Progress reports | Rapports d'avancement |
| k.contracts | Suppliers and contracts | Fournisseurs et contrats |
| k.prospecting-methods | Prospecting methods | Méthodes de prospection |
| k.cold-calls | Cold calling | Appels à froid |
| k.social-selling | Selling through social media | Vente par les médias sociaux · *France:* Vente par les réseaux sociaux |
| k.lead-qualification | Lead qualification | Qualification de prospects |
| k.segmentation | Customer segments | Segmentation de la clientèle |
| k.market-research | Market and competitor research | Étude du marché et de la concurrence |
| k.sales-cycle | Sales cycle (steps of a sale) | Cycle de vente (étapes d'une vente) |
| k.product-knowledge | Product knowledge | Connaissance des produits |
| k.consultative | Consultative selling | Vente-conseil |
| k.spin | SPIN selling | Méthode de vente SPIN |
| k.qualification | Deal qualification (BANT, MEDDIC) | Qualification des ventes (BANT, MEDDIC) |
| k.value-selling | Value-based selling | Vente axée sur la valeur |
| k.objections | Handling objections | Traitement des objections |
| k.negotiation-methods | Negotiation methods | Méthodes de négociation |
| k.closing | Closing techniques | Techniques de conclusion de vente |
| k.retention | Customer retention | Fidélisation de la clientèle |
| k.key-accounts | Key account management | Gestion de comptes importants · *France:* Gestion de grands comptes |
| k.upselling | Upselling and cross-selling | Vente incitative et vente croisée · *France:* Montée en gamme et vente croisée |
| k.referrals | Client referrals | Recommandations de la clientèle |
| k.satisfaction | Customer satisfaction | Satisfaction de la clientèle |
| k.sales-targets | Sales targets and quotas | Objectifs et quotas de vente |
| k.territory-planning | Territory planning | Planification de territoire · *France:* Organisation de secteur |
| k.account-plans | Account plans | Plans de comptes |
| k.pipeline | Sales pipeline | Suivi des occasions d'affaires · *France:* Suivi des opportunités commerciales |
| k.pricing | Pricing and discounts | Prix et remises |
| k.sales-contracts | Sales contracts | Contrats de vente |
| k.consumer-rules | Consumer protection rules | Droit de la consommation |
| k.anti-spam | Email marketing rules (anti-spam) | Règles sur les courriels commerciaux (antipourriel) · *France:* Règles sur les e-mails commerciaux |
| k.urban-planning | Urban planning basics | Notions d'urbanisme |
| k.land-use | Land use | Utilisation du sol · *France:* Occupation des sols |
| k.zoning | Zoning and by-laws | Zonage et règlements d'urbanisme |
| k.public-spaces | Public space design | Aménagement d'espaces publics |
| k.sustainable-mobility | Sustainable transportation | Mobilité durable |
| k.housing | Housing | Habitation · *France:* Logement |
| k.heritage | Built heritage | Patrimoine bâti |
| k.universal-access | Universal accessibility of public places | Accessibilité universelle des lieux publics |
| k.sustainability | Sustainable development | Développement durable |
| k.climate-adaptation | Climate change adaptation | Adaptation aux changements climatiques · *France:* Adaptation au changement climatique |
| k.impact-assessment | Environmental impact assessment | Évaluation des impacts sur l'environnement · *France:* Évaluation environnementale |
| k.biodiversity | Biodiversity | Biodiversité |
| k.green-infrastructure | Green infrastructure | Infrastructures vertes |
| k.heat-islands | Urban heat islands | Îlots de chaleur urbains |
| k.water | Water and stormwater management | Gestion de l'eau et des eaux pluviales |
| k.waste | Waste reduction and recycling | Gestion des matières résiduelles · *France:* Gestion des déchets |
| k.urban-agriculture | Urban agriculture | Agriculture urbaine |
| k.gis | Geographic information systems (GIS) | Systèmes d'information géographique (SIG) |
| k.map-design | Map design | Conception de cartes |
| k.spatial-analysis | Spatial analysis | Analyse spatiale |
| k.remote-sensing | Remote sensing (satellite images) | Télédétection (images satellites) |
| k.census | Census and population data | Données de recensement et de population |
| k.public-participation | Public participation | Participation publique · *France:* Participation citoyenne |
| k.qualitative | Qualitative research methods | Méthodes de recherche qualitative |
| k.research-ethics | Research ethics | Éthique de la recherche |
| k.environmental-justice | Environmental justice | Justice environnementale |

### 10.6 More tools for the role kits (269)

Shown in the kits (section 8.7) and found by the search box. Not in the S3.4 groups of section 10.2.

| ID | En | Fr |
|---|---|---|
| h.typescript ✱ | TypeScript | TypeScript |
| h.java ✱ | Java | Java |
| h.csharp ✱ | C# | C# |
| h.cpp ✱ | C++ | C++ |
| h.c ✱ | C | C |
| h.php ✱ | PHP | PHP |
| h.go ✱ | Go | Go |
| h.kotlin ✱ | Kotlin | Kotlin |
| h.swift ✱ | Swift | Swift |
| h.rust ✱ | Rust | Rust |
| h.ruby ✱ | Ruby | Ruby |
| h.dart ✱ | Dart | Dart |
| h.scala ✱ | Scala | Scala |
| h.bash | Shell scripts (Bash) | Scripts shell (Bash) |
| h.powershell ✱ | PowerShell | PowerShell |
| h.nextjs ✱ | Next.js | Next.js |
| h.angular ✱ | Angular | Angular |
| h.vue ✱ | Vue.js | Vue.js |
| h.svelte ✱ | Svelte | Svelte |
| h.nodejs ✱ | Node.js | Node.js |
| h.express ✱ | Express | Express |
| h.nestjs ✱ | NestJS | NestJS |
| h.django ✱ | Django | Django |
| h.flask ✱ | Flask | Flask |
| h.fastapi ✱ | FastAPI | FastAPI |
| h.spring-boot ✱ | Spring Boot | Spring Boot |
| h.dotnet ✱ | .NET | .NET |
| h.laravel ✱ | Laravel | Laravel |
| h.symfony ✱ | Symfony | Symfony |
| h.rails ✱ | Ruby on Rails | Ruby on Rails |
| h.tailwind ✱ | Tailwind CSS | Tailwind CSS |
| h.bootstrap ✱ | Bootstrap | Bootstrap |
| h.jquery ✱ | jQuery | jQuery |
| h.react-native ✱ | React Native | React Native |
| h.flutter ✱ | Flutter | Flutter |
| h.android-studio ✱ | Android Studio | Android Studio |
| h.jetpack-compose ✱ | Jetpack Compose | Jetpack Compose |
| h.xcode ✱ | Xcode | Xcode |
| h.swiftui ✱ | SwiftUI | SwiftUI |
| h.unity ✱ | Unity | Unity |
| h.unreal-engine ✱ | Unreal Engine | Unreal Engine |
| h.godot ✱ | Godot | Godot |
| h.postgresql ✱ | PostgreSQL | PostgreSQL |
| h.mysql ✱ | MySQL | MySQL |
| h.sqlite ✱ | SQLite | SQLite |
| h.sql-server ✱ | Microsoft SQL Server | Microsoft SQL Server |
| h.oracle-database ✱ | Oracle Database | Oracle Database |
| h.mongodb ✱ | MongoDB | MongoDB |
| h.redis ✱ | Redis | Redis |
| h.firebase ✱ | Firebase | Firebase |
| h.supabase ✱ | Supabase | Supabase |
| h.elasticsearch ✱ | Elasticsearch | Elasticsearch |
| h.github ✱ | GitHub | GitHub |
| h.gitlab ✱ | GitLab | GitLab |
| h.bitbucket ✱ | Bitbucket | Bitbucket |
| h.vs-code ✱ | Visual Studio Code | Visual Studio Code |
| h.visual-studio ✱ | Visual Studio | Visual Studio |
| h.intellij ✱ | IntelliJ IDEA | IntelliJ IDEA |
| h.confluence ✱ | Confluence | Confluence |
| h.storybook ✱ | Storybook | Storybook |
| h.aws ✱ | Amazon Web Services (AWS) | Amazon Web Services (AWS) |
| h.azure ✱ | Microsoft Azure | Microsoft Azure |
| h.google-cloud ✱ | Google Cloud | Google Cloud |
| h.docker ✱ | Docker | Docker |
| h.kubernetes ✱ | Kubernetes | Kubernetes |
| h.terraform ✱ | Terraform | Terraform |
| h.ansible ✱ | Ansible | Ansible |
| h.helm ✱ | Helm | Helm |
| h.prometheus ✱ | Prometheus | Prometheus |
| h.grafana ✱ | Grafana | Grafana |
| h.datadog ✱ | Datadog | Datadog |
| h.sentry ✱ | Sentry | Sentry |
| h.jenkins ✱ | Jenkins | Jenkins |
| h.github-actions ✱ | GitHub Actions | GitHub Actions |
| h.vercel ✱ | Vercel | Vercel |
| h.netlify ✱ | Netlify | Netlify |
| h.linux ✱ | Linux | Linux |
| h.jest ✱ | Jest | Jest |
| h.vitest ✱ | Vitest | Vitest |
| h.cypress ✱ | Cypress | Cypress |
| h.playwright ✱ | Playwright | Playwright |
| h.junit ✱ | JUnit | JUnit |
| h.pytest ✱ | pytest | pytest |
| h.appium ✱ | Appium | Appium |
| h.robot-framework ✱ | Robot Framework | Robot Framework |
| h.cucumber ✱ | Cucumber | Cucumber |
| h.katalon ✱ | Katalon | Katalon |
| h.webdriverio ✱ | WebdriverIO | WebdriverIO |
| h.chatgpt ✱ | ChatGPT | ChatGPT |
| h.claude ✱ | Claude | Claude |
| h.claude-code ✱ | Claude Code | Claude Code |
| h.github-copilot ✱ | GitHub Copilot | GitHub Copilot |
| h.cursor ✱ | Cursor | Cursor |
| h.gemini ✱ | Google Gemini | Google Gemini |
| h.ms-copilot ✱ | Microsoft Copilot | Microsoft Copilot |
| h.midjourney ✱ | Midjourney | Midjourney |
| h.adobe-firefly ✱ | Adobe Firefly | Adobe Firefly |
| h.figma-make ✱ | Figma Make | Figma Make |
| h.figjam ✱ | FigJam | FigJam |
| h.sketch ✱ | Sketch | Sketch |
| h.adobe-xd ✱ | Adobe XD | Adobe XD |
| h.framer ✱ | Framer | Framer |
| h.webflow ✱ | Webflow | Webflow |
| h.penpot ✱ | Penpot | Penpot |
| h.axure ✱ | Axure RP | Axure RP |
| h.balsamiq ✱ | Balsamiq | Balsamiq |
| h.protopie ✱ | ProtoPie | ProtoPie |
| h.zeplin ✱ | Zeplin | Zeplin |
| h.mural ✱ | Mural | Mural |
| h.slack ✱ | Slack | Slack |
| h.ms-teams ✱ | Microsoft Teams | Microsoft Teams |
| h.zoom ✱ | Zoom | Zoom |
| h.google-meet ✱ | Google Meet | Google Meet |
| h.maze ✱ | Maze | Maze |
| h.usertesting ✱ | UserTesting | UserTesting |
| h.lookback ✱ | Lookback | Lookback |
| h.optimal-workshop ✱ | Optimal Workshop | Optimal Workshop |
| h.dovetail ✱ | Dovetail | Dovetail |
| h.hotjar ✱ | Hotjar | Hotjar |
| h.ms-clarity ✱ | Microsoft Clarity | Microsoft Clarity |
| h.google-analytics ✱ | Google Analytics | Google Analytics |
| h.google-forms ✱ | Google Forms | Google Forms |
| h.typeform ✱ | Typeform | Typeform |
| h.surveymonkey ✱ | SurveyMonkey | SurveyMonkey |
| h.indesign ✱ | Adobe InDesign | Adobe InDesign |
| h.after-effects ✱ | Adobe After Effects | Adobe After Effects |
| h.blender ✱ | Blender | Blender |
| h.affinity ✱ | Affinity | Affinity |
| h.axe-devtools ✱ | axe DevTools | axe DevTools |
| h.wave ✱ | WAVE | WAVE |
| h.stark ✱ | Stark | Stark |
| h.lighthouse ✱ | Lighthouse | Lighthouse |
| h.nvda ✱ | NVDA | NVDA |
| h.voiceover ✱ | VoiceOver | VoiceOver |
| h.windows-server ✱ | Windows Server | Windows Server |
| h.chromeos ✱ | ChromeOS | ChromeOS |
| h.ios ✱ | iOS | iOS |
| h.android ✱ | Android | Android |
| h.active-directory ✱ | Active Directory | Active Directory |
| h.entra-id ✱ | Microsoft Entra ID | Microsoft Entra ID |
| h.intune ✱ | Microsoft Intune | Microsoft Intune |
| h.jamf ✱ | Jamf | Jamf |
| h.sccm ✱ | Microsoft Configuration Manager (SCCM) | Microsoft Configuration Manager (SCCM) |
| h.okta ✱ | Okta | Okta |
| h.google-admin | Google Admin console | Console d'administration Google |
| h.sharepoint ✱ | SharePoint | SharePoint |
| h.onedrive ✱ | OneDrive | OneDrive |
| h.exchange ✱ | Microsoft Exchange | Microsoft Exchange |
| h.servicenow ✱ | ServiceNow | ServiceNow |
| h.jira-service ✱ | Jira Service Management | Jira Service Management |
| h.freshservice ✱ | Freshservice | Freshservice |
| h.freshdesk ✱ | Freshdesk | Freshdesk |
| h.glpi ✱ | GLPI | GLPI |
| h.osticket ✱ | osTicket | osTicket |
| h.anydesk ✱ | AnyDesk | AnyDesk |
| h.quick-assist | Quick Assist (Windows) | Assistance rapide (Windows) |
| h.remote-desktop | Remote Desktop | Bureau à distance |
| h.splashtop ✱ | Splashtop | Splashtop |
| h.cisco ✱ | Cisco | Cisco |
| h.fortinet ✱ | Fortinet | Fortinet |
| h.unifi ✱ | Ubiquiti UniFi | Ubiquiti UniFi |
| h.wireshark ✱ | Wireshark | Wireshark |
| h.bitlocker ✱ | BitLocker | BitLocker |
| h.ms-defender ✱ | Microsoft Defender | Microsoft Defender |
| h.vmware ✱ | VMware | VMware |
| h.hyper-v ✱ | Hyper-V | Hyper-V |
| h.virtualbox ✱ | VirtualBox | VirtualBox |
| h.azure-devops ✱ | Azure DevOps | Azure DevOps |
| h.testrail ✱ | TestRail | TestRail |
| h.zephyr ✱ | Zephyr | Zephyr |
| h.xray ✱ | Xray | Xray |
| h.bugzilla ✱ | Bugzilla | Bugzilla |
| h.linear ✱ | Linear | Linear |
| h.soapui ✱ | SoapUI | SoapUI |
| h.swagger ✱ | Swagger (OpenAPI) | Swagger (OpenAPI) |
| h.jmeter ✱ | Apache JMeter | Apache JMeter |
| h.grafana-k-six ✱ | Grafana k6 | Grafana k6 |
| h.charles-proxy ✱ | Charles Proxy | Charles Proxy |
| h.browserstack ✱ | BrowserStack | BrowserStack |
| h.sauce-labs ✱ | Sauce Labs | Sauce Labs |
| h.power-query ✱ | Power Query | Power Query |
| h.excel-macros | Excel macros (VBA) | Macros Excel (VBA) |
| h.airtable ✱ | Airtable | Airtable |
| h.ms-access ✱ | Microsoft Access | Microsoft Access |
| h.data-studio | Data Studio (formerly Looker Studio) | Data Studio (anciennement Looker Studio) |
| h.looker ✱ | Looker | Looker |
| h.qlik ✱ | Qlik | Qlik |
| h.metabase ✱ | Metabase | Metabase |
| h.superset ✱ | Apache Superset | Apache Superset |
| h.r ✱ | R | R |
| h.dax ✱ | DAX | DAX |
| h.pandas ✱ | pandas | pandas |
| h.numpy ✱ | NumPy | NumPy |
| h.matplotlib ✱ | Matplotlib | Matplotlib |
| h.scikit-learn ✱ | scikit-learn | scikit-learn |
| h.jupyter ✱ | Jupyter | Jupyter |
| h.rstudio ✱ | RStudio | RStudio |
| h.bigquery ✱ | BigQuery | BigQuery |
| h.snowflake ✱ | Snowflake | Snowflake |
| h.databricks ✱ | Databricks | Databricks |
| h.spark ✱ | Apache Spark | Apache Spark |
| h.dbt ✱ | dbt | dbt |
| h.airflow ✱ | Apache Airflow | Apache Airflow |
| h.kafka ✱ | Apache Kafka | Apache Kafka |
| h.pytorch ✱ | PyTorch | PyTorch |
| h.tensorflow ✱ | TensorFlow | TensorFlow |
| h.mlflow ✱ | MLflow | MLflow |
| h.hugging-face ✱ | Hugging Face | Hugging Face |
| h.alteryx ✱ | Alteryx | Alteryx |
| h.ms-fabric ✱ | Microsoft Fabric | Microsoft Fabric |
| h.talend ✱ | Talend | Talend |
| h.spss ✱ | SPSS | SPSS |
| h.sas ✱ | SAS | SAS |
| h.stata ✱ | Stata | Stata |
| h.matlab ✱ | MATLAB | MATLAB |
| h.matomo ✱ | Matomo | Matomo |
| h.tag-manager ✱ | Google Tag Manager | Google Tag Manager |
| h.asana ✱ | Asana | Asana |
| h.monday ✱ | monday.com | monday.com |
| h.clickup ✱ | ClickUp | ClickUp |
| h.smartsheet ✱ | Smartsheet | Smartsheet |
| h.wrike ✱ | Wrike | Wrike |
| h.basecamp ✱ | Basecamp | Basecamp |
| h.ms-planner ✱ | Microsoft Planner | Microsoft Planner |
| h.lucidchart ✱ | Lucidchart | Lucidchart |
| h.visio ✱ | Microsoft Visio | Microsoft Visio |
| h.draw-io ✱ | draw.io | draw.io |
| h.salesforce ✱ | Salesforce | Salesforce |
| h.hubspot ✱ | HubSpot | HubSpot |
| h.dynamics-sales ✱ | Microsoft Dynamics 365 Sales | Microsoft Dynamics 365 Sales |
| h.zoho-crm ✱ | Zoho CRM | Zoho CRM |
| h.pipedrive ✱ | Pipedrive | Pipedrive |
| h.freshsales ✱ | Freshsales | Freshsales |
| h.sugarcrm ✱ | SugarCRM | SugarCRM |
| h.odoo ✱ | Odoo | Odoo |
| h.sap ✱ | SAP | SAP |
| h.sales-navigator ✱ | LinkedIn Sales Navigator | LinkedIn Sales Navigator |
| h.zoominfo ✱ | ZoomInfo | ZoomInfo |
| h.apollo ✱ | Apollo.io | Apollo.io |
| h.lusha ✱ | Lusha | Lusha |
| h.hunter ✱ | Hunter | Hunter |
| h.lemlist ✱ | lemlist | lemlist |
| h.outreach ✱ | Outreach | Outreach |
| h.salesloft ✱ | Salesloft | Salesloft |
| h.mailchimp ✱ | Mailchimp | Mailchimp |
| h.brevo ✱ | Brevo | Brevo |
| h.calendly ✱ | Calendly | Calendly |
| h.aircall ✱ | Aircall | Aircall |
| h.ringcentral ✱ | RingCentral | RingCentral |
| h.dialpad ✱ | Dialpad | Dialpad |
| h.gong ✱ | Gong | Gong |
| h.prezi ✱ | Prezi | Prezi |
| h.loom ✱ | Loom | Loom |
| h.docusign ✱ | Docusign | Docusign |
| h.adobe-acrobat ✱ | Adobe Acrobat | Adobe Acrobat |
| h.pandadoc ✱ | PandaDoc | PandaDoc |
| h.proposify ✱ | Proposify | Proposify |
| h.quickbooks ✱ | QuickBooks | QuickBooks |
| h.sage ✱ | Sage | Sage |
| h.field-gps | GPS devices | Récepteurs GPS |
| h.arcgis ✱ | ArcGIS | ArcGIS |
| h.qgis ✱ | QGIS | QGIS |
| h.arcgis-online ✱ | ArcGIS Online | ArcGIS Online |
| h.storymaps ✱ | ArcGIS StoryMaps | ArcGIS StoryMaps |
| h.google-earth ✱ | Google Earth | Google Earth |
| h.google-my-maps ✱ | Google My Maps | Google My Maps |
| h.openstreetmap ✱ | OpenStreetMap | OpenStreetMap |
| h.mapbox ✱ | Mapbox | Mapbox |
| h.field-maps ✱ | ArcGIS Field Maps | ArcGIS Field Maps |
| h.arcgis-survey ✱ | ArcGIS Survey123 | ArcGIS Survey123 |
| h.kobotoolbox ✱ | KoboToolbox | KoboToolbox |
| h.inaturalist ✱ | iNaturalist | iNaturalist |
| h.autocad ✱ | AutoCAD | AutoCAD |
| h.sketchup ✱ | SketchUp | SketchUp |
| h.rhino ✱ | Rhino | Rhino |
| h.revit ✱ | Revit | Revit |
| h.ms-forms ✱ | Microsoft Forms | Microsoft Forms |
| h.qualtrics ✱ | Qualtrics | Qualtrics |
| h.nvivo ✱ | NVivo | NVivo |
| h.zotero ✱ | Zotero | Zotero |
| h.wireframing | Wireframing | Maquettage fonctionnel |
| h.usability-testing | Usability testing | Tests d'utilisabilité |
| h.info-architecture | Navigation and user flows | Navigation et parcours utilisateurs |
| h.design-systems | Component libraries (UI kits) | Bibliothèques de composants (UI) |
| h.accessibility-design | Accessible design (WCAG) | Design accessible (WCAG) |
| h.dev-handoff | Developer handoff | Transfert aux développeurs |
| h.ux-writing | Interface copywriting | Rédaction d'interface |
| h.ui-design | UI design | Design d'interface (UI) |
| h.design-iteration | Design iteration | Itération de design |
| h.research-synthesis | Research synthesis | Synthèse de recherche |
| h.design-system-adoption | Design system adoption | Déploiement de systèmes de design |
| h.workshop-facilitation | Workshop facilitation | Animation d'ateliers |
| h.design-critique | Design critique | Critique de design |
| h.debugging | Debugging | Débogage |
| h.code-maintenance | Code maintenance | Maintenance de code |
| h.api-dev | API integration and development | Développement et intégration d'API |
| h.database-dev | Database design and queries | Bases de données et requêtes |
| h.automated-testing | Automated testing | Tests automatisés |
| h.code-review | Peer code reviews | Revue de code en équipe |
| h.deployment | App deployment (CI/CD) | Déploiement applicatif (CI/CD) |
| h.system-design | System design | Conception de systèmes |
| h.incident-response | Incident response | Gestion d'incidents |
| h.performance-tuning | Performance optimization | Optimisation des performances |
| h.system-migration | System migrations | Migration de systèmes |
| h.technical-ownership | Technical ownership | Responsabilité technique |
| h.infra-automation | Infrastructure automation | Automatisation de l'infrastructure |
| h.data-pipelines | Data pipelines | Pipelines de données |
| h.ml-models | Machine learning models | Modèles d'apprentissage automatique |
| h.territory-management | Territory and portfolio management | Gestion de territoire et de portefeuille · *France:* Gestion de secteur et de portefeuille |
| h.account-planning | Account planning | Planification de comptes |
| h.sales-coaching | Sales coaching | Accompagnement en vente |
| h.sales-forecasting | Sales forecasting | Prévision des ventes |
| h.market-watch | Competitor tracking | Veille concurrentielle |
| h.trade-shows | Trade shows and events | Salons et événements professionnels |
| h.technical-sales | Technical demos and product trials | Démonstrations techniques et essais de produits |
| h.android-dev | Android development | Développement Android |
| h.mobile-ui | Mobile UI and layouts | Interfaces mobiles |
| h.offline-storage | Local data storage | Stockage local de données |
| h.play-store | App release (Google Play) | Publication sur Google Play |

**Other names people type** in the search box. Never shown.

| ID | Also typed as |
|---|---|
| h.html-css | html, css, html5, css3 |
| h.javascript | js, ecmascript |
| h.python | py |
| h.version-control | git |
| h.sql | t-sql, pl/sql |
| h.typescript | ts |
| h.csharp | c sharp, csharp |
| h.cpp | cpp, c plus plus |
| h.go | golang |
| h.bash | shell, zsh, sh |
| h.powershell | ps1 |
| h.nextjs | next |
| h.vue | vue 3 |
| h.nodejs | node |
| h.express | expressjs |
| h.spring-boot | spring, springboot |
| h.dotnet | dot net, asp.net, asp.net core |
| h.rails | ror |
| h.tailwind | tailwindcss |
| h.unreal-engine | ue5, unreal |
| h.postgresql | postgres, psql |
| h.sql-server | mssql |
| h.oracle-database | oracle, oracle db |
| h.mongodb | mongo |
| h.vs-code | vscode, vs code |
| h.intellij | intellij, jetbrains |
| h.aws | aws, amazon web services, s3, ec2, lambda |
| h.azure | azure |
| h.google-cloud | gcp, google cloud platform |
| h.kubernetes | k8s |
| h.linux | ubuntu, debian, red hat, fedora |
| h.chatgpt | openai, gpt |
| h.claude | anthropic |
| h.github-copilot | copilot |
| h.ms-copilot | copilot |
| h.gemini | bard |
| h.adobe-xd | xd |
| h.axure | axure |
| h.ms-teams | teams |
| h.google-analytics | ga4, ga |
| h.google-forms | google form |
| h.after-effects | ae |
| h.axe-devtools | axe |
| h.chromeos | chromebook |
| h.ios | iphone, ipad |
| h.active-directory | ad, active directory domain services |
| h.entra-id | azure ad, azure active directory, entra |
| h.intune | intune, endpoint manager |
| h.sccm | sccm, mecm, configmgr |
| h.google-admin | g suite admin, google workspace admin |
| h.ms-suite | office 365, microsoft office, o365, office |
| h.ms-excel | excel |
| h.ms-word | word |
| h.ms-outlook | outlook |
| h.google-workspace | g suite, gmail, google docs, google drive |
| h.slides | powerpoint, google slides, keynote |
| h.photoshop | photoshop, ps |
| h.illustrator | illustrator, ai |
| h.exchange | exchange |
| h.remote-desktop | rdp |
| h.unifi | ubiquiti |
| h.ms-defender | defender |
| h.vmware | vsphere, esxi |
| h.azure-devops | ado, tfs |
| h.swagger | openapi, swagger |
| h.jmeter | jmeter |
| h.grafana-k-six | k6 |
| h.browser-tools | devtools, chrome devtools, dev tools |
| h.excel-macros | vba, macros |
| h.ms-access | access |
| h.data-studio | looker studio, google data studio |
| h.qlik | qlikview, qlik sense |
| h.superset | superset |
| h.r | r language, langage r |
| h.scikit-learn | sklearn |
| h.jupyter | jupyter notebook, jupyterlab |
| h.spark | pyspark, spark |
| h.airflow | airflow |
| h.kafka | kafka |
| h.hugging-face | huggingface |
| h.spss | ibm spss |
| h.tag-manager | gtm |
| h.power-bi | powerbi |
| h.ms-project | ms project |
| h.ms-planner | planner |
| h.visio | visio |
| h.draw-io | drawio, diagrams.net |
| h.monday | monday |
| h.pos | till, cash register, caisse enregistreuse |
| h.website-cms | wordpress, shopify, wix, squarespace |
| h.crm | crm, customer relationship management |
| h.dynamics-sales | dynamics, dynamics 365, microsoft dynamics |
| h.zoho-crm | zoho |
| h.apollo | apollo |
| h.sales-navigator | linkedin, sales nav |
| h.brevo | sendinblue |
| h.adobe-acrobat | acrobat, pdf |
| h.docusign | e-signature, signature électronique |
| h.prospecting | prospection, lead generation |
| h.quotes | quote, estimate, soumission, devis |
| k.pipeline | pipeline, funnel |
| k.anti-spam | casl, lcap, rgpd, gdpr |
| k.apis | api, apis, rest |
| k.cicd | ci/cd, cicd |
| k.agile | agile, scrum |
| k.accessibility | wcag, a11y |
| k.lifecycle | sdlc |
| k.oop | oop, poo |
| k.tdd | tdd |
| k.bdd | bdd |
| k.machine-learning | ml, machine learning |
| h.arcgis | arcgis pro, arcmap, esri, gis software |
| h.field-gps | gps, garmin |
| h.arcgis-survey | survey 123, survey123 |
| h.google-my-maps | my maps |
| h.autocad | cad, dao |
| h.map-making | mapping, cartography, cartographie |
| k.gis | gis, sig |
| k.waste | recycling, recyclage, compost |
| k.zoning | zonage, by-laws |

---

## 11. Education levels

**Status lines:** Finished → the year alone ("2024"). Still studying → "Expected 2026" / « Fin prévue : 2026 ». Some courses → "Partial program, 2023" / « Programme suivi en partie, 2023 ». This wording avoids gender agreement with the diploma's name.

| Market | ID | En | Fr |
|---|---|---|---|
| Canada | ca.hs | High school diploma | Diplôme d'études secondaires (DES) |
| | ca.dep | Vocational diploma (DEP) | Diplôme d'études professionnelles (DEP) |
| | ca.dec | College diploma (DEC) | Diplôme d'études collégiales (DEC) |
| | ca.aec | College certificate (AEC) | Attestation d'études collégiales (AEC) |
| | ca.trade | Trade or apprenticeship certificate | Certificat de métier ou d'apprentissage |
| | ca.ucert | University certificate | Certificat universitaire |
| | ca.bachelor | Bachelor's degree | Baccalauréat |
| | ca.master | Master's degree | Maîtrise |
| | ca.foreign | Diploma from another country | Diplôme obtenu à l'étranger |
| United States | us.hs | High school diploma | Diplôme d'études secondaires |
| | us.ged | GED (high school equivalency) | GED (équivalence d'études secondaires) |
| | us.trade | Trade or apprenticeship certificate | Certificat de métier ou d'apprentissage |
| | us.ccert | College certificate | Certificat d'études collégiales ou universitaires |
| | us.associate | Associate degree | Associate degree (2 ans d'études supérieures) |
| | us.bachelor | Bachelor's degree | Baccalauréat (bachelor's degree) |
| | us.master | Master's degree | Maîtrise (master's degree) |
| | us.foreign | Diploma from another country | Diplôme obtenu à l'étranger |
| France | fr.brevet | Brevet (lower secondary) | Diplôme national du brevet |
| | fr.cap | CAP (vocational certificate) | CAP |
| | fr.bac | Baccalauréat (high school diploma) | Baccalauréat |
| | fr.bacpro | Vocational baccalauréat | Baccalauréat professionnel |
| | fr.bts | BTS (2-year technical diploma) | BTS |
| | fr.but | BUT (3-year technical degree) | BUT |
| | fr.licence | Licence (bachelor's degree) | Licence |
| | fr.master | Master's degree | Master |
| | fr.foreign | Diploma from another country | Diplôme obtenu à l'étranger |
| Somewhere else | ot.secondary | Secondary school diploma | Diplôme d'études secondaires |
| | ot.vocational | Vocational certificate | Certificat professionnel |
| | ot.college | College or technical diploma | Diplôme collégial ou technique |
| | ot.bachelor | Bachelor's degree | Licence ou baccalauréat universitaire |
| | ot.master | Master's degree | Master ou maîtrise |
| | ot.other | Other diploma | Autre diplôme |

The English CV keeps the French acronyms (DEC, BTS) because employers search for them. For the same reason, the French CV keeps the American names (GED, associate degree). The American levels follow the list of the US Census Bureau (looked up on 29 Dec 2026).

---

## 12. Languages

**Names:** English / Anglais · French / Français · Spanish / Espagnol · Arabic / Arabe · Mandarin / Mandarin · Cantonese / Cantonais · Portuguese / Portugais · Italian / Italien · German / Allemand · Haitian Creole / Créole haïtien · Vietnamese / Vietnamien · Tagalog / Tagalog · Punjabi / Pendjabi · Hindi / Hindi · Urdu / Ourdou · Persian (Farsi) / Persan (farsi) · Russian / Russe · Ukrainian / Ukrainien · Polish / Polonais · Romanian / Roumain · Turkish / Turc · Korean / Coréen · Japanese / Japonais · Tamil / Tamoul · Bengali / Bengali · Greek / Grec · Wolof / Wolof · Lingala / Lingala · Kabyle / Kabyle · Swahili / Swahili · American Sign Language (ASL) / Langue des signes américaine (ASL) · Quebec Sign Language (LSQ) / Langue des signes québécoise (LSQ) · French Sign Language (LSF) / Langue des signes française (LSF) · Other (typed) / Autre (saisie).

**Ladder (S5.2)**

| Choice (En / Fr) | On the CV (En / Fr) |
|---|---|
| It's my first language / C'est ma langue maternelle | Native / langue maternelle |
| I can work or study in it / Je peux travailler ou étudier dans cette langue | Fluent / courant |
| I get by in everyday conversations / Je me débrouille dans les conversations courantes | Intermediate / intermédiaire |
| I know the basics / J'en connais les bases | Basic / notions |

**CV format:** one line each. "French: Native" / « Français : langue maternelle ».

---

## 13. Certificates

**For:** the role IDs a certificate goes with (R-103). "basic" is for everyone: it is shown when the role is not known, or has fewer than 3 of its own. The order here is the order on the screen. "Every country" comes after the country's own. Looked up on 29 Dec 2026: Smart Serve, ProServe, Serving It Right, ASP Construction, the Québec security licence, PDSP, DAFA, CNAPS, SSIAP 1, CACES R489, PRAP 2S, CompTIA A+ and Network+, AWS Cloud Practitioner, QuickBooks and the Google Career Certificates. **United States** (same day): ServSafe, TIPS, OSHA 10, the forklift rule, ASE Entry-Level, CDL and its hazmat endorsement, the California guard card, CNA, CPhT, the dental CDA, the child care CDA, Red Cross lifeguarding, babysitting and CPR, Mental Health First Aid, SIE, FAA Part 107 and pesticide applicators. They were checked in search extracts from the official sites, not on the full pages. Many of these rules change by state, so the names are general. The other names still need a check, and so does the French. The choice of roles is ours, not a count of job ads.

| Market | ID | En | Fr | For |
|---|---|---|---|---|
| Canada | ca.food | Food handler certificate (MAPAQ) | Certificat en hygiène et salubrité alimentaires (MAPAQ) | basic, server, barista, cook, kitchen, host, dishwasher, busser, prepcook, baker, counter-clerk, bartender, grocery-clerk, food-bank |
| | ca.foodsafe | FOODSAFE Level 1 (British Columbia) | FOODSAFE niveau 1 (Colombie-Britannique) | server, barista, cook, kitchen, prepcook, baker, counter-clerk |
| | ca.smartserve | Smart Serve (Ontario) | Smart Serve (Ontario) | server, bartender, host, busser, event-staff |
| | ca.proserve | ProServe (Alberta) | ProServe (Alberta) | server, bartender |
| | ca.servingitright | Serving It Right (British Columbia) | Serving It Right (Colombie-Britannique) | server, bartender |
| | ca.asp | ASP Construction card (Québec) | Carte ASP Construction (Québec) | construction, labourer, painter, electrician-apprentice, plumber-apprentice, maintenance |
| | ca.heights | Working at Heights (Ontario) | Travail en hauteur (Ontario) | construction, labourer, painter, electrician-apprentice, plumber-apprentice, maintenance |
| | ca.redseal | Red Seal | Sceau rouge | cook, baker, construction, painter, electrician-apprentice, plumber-apprentice, mechanic-helper |
| | ca.forklift | Forklift operator certificate | Attestation de cariste | forklift, warehouse-clerk, order-picker, shipping-clerk, stock, production-worker, labourer, mover |
| | ca.truck | Driver's licence (Class 1) | Permis de conduire (classe 1) | truck-driver |
| | ca.tdg | Transportation of Dangerous Goods (TDG) | Transport des marchandises dangereuses (TMD) | truck-driver, delivery-driver, shipping-clerk, warehouse-clerk, forklift, dispatcher |
| | ca.security | Security guard licence | Permis d'agent de sécurité | security-guard, event-staff |
| | ca.pdsp | Safe moving of people (PDSP or PDSB) | Déplacement sécuritaire des personnes (PDSP ou PDSB) | psw, home-aide, nurse, caregiver |
| | ca.dafa | Day camp leader training (DAFA) | DAFA (animation) | camp, youth-worker, seasonal |
| | ca.nccp | National Coaching Certification Program (NCCP) | Programme national de certification des entraîneurs (PNCE) | coach, team |
| | ca.lifeguard | National Lifeguard | Sauveteur national | lifeguard, camp |
| | ca.bronzecross | Bronze Cross | Croix de bronze | lifeguard, camp |
| | ca.babysitter | Babysitting course | Cours de gardiens avertis | babysitter, camp, daycare-educator, childcare-worker, family-helper |
| | ca.firstaid | First aid and CPR | Secourisme et RCR | basic, babysitter, caregiver, psw, home-aide, nurse, daycare-educator, childcare-worker, youth-worker, camp, coach, lifeguard, swim-instructor, teachers-aide, security-guard, family-helper, household-manager, volunteer, community-volunteer, community-worker, shelter-volunteer, dental-assistant, tour-guide, event-staff, event-organizer, referee, team, hotel-desk, construction, labourer, environmental-educator, seasonal |
| | ca.mind | Mental Health First Aid | Premiers soins en santé mentale | youth-worker, social-worker, community-worker, shelter-volunteer, peer-mentor, hr-assistant, teachers-aide, community-volunteer, community-engagement |
| | ca.securities | Canadian Securities Course (CSC) | Cours sur le commerce des valeurs mobilières au Canada (CCVM) | bank-teller |
| | ca.oaths | Commissioner for oaths | Commissaire à l'assermentation | legal-assistant |
| | ca.translator | Certified translator title | Titre de traduction agréée | translator |
| | ca.drone | Drone pilot certificate (Transport Canada) | Certificat de pilote de drone (Transports Canada) | photographer, video, gis-technician |
| | ca.pesticide | Pesticide certificate | Certificat pour l'application de pesticides | landscaper, farm-worker |
| | ca.whmis | WHMIS | SIMDUT | basic, cleaner, housekeeper, janitor, maintenance, production-worker, warehouse-clerk, order-picker, shipping-clerk, forklift, stock, construction, labourer, painter, electrician-apprentice, plumber-apprentice, mechanic-helper, landscaper, farm-worker, kitchen, dishwasher, cook, grocery-clerk, salon-assistant, vet-assistant, dental-assistant, psw, environmental-assistant, environmental-research |
| | ca.licence | Driver's licence (Class 5) | Permis de conduire (classe 5) | basic, delivery-driver, mover, sales-rep, landscaper, home-aide, community-worker, construction, mechanic-helper, electrician-apprentice, plumber-apprentice, painter, maintenance, petsitter, event-staff, family-helper |
| United States | us.food | Food handler card | Carte d'hygiène alimentaire (food handler card) | basic, server, barista, cook, kitchen, host, dishwasher, busser, prepcook, baker, counter-clerk, bartender, grocery-clerk, food-bank |
| | us.servsafe | ServSafe Manager | ServSafe Manager | cook, kitchen, prepcook, baker, barista |
| | us.alcohol | Responsible alcohol service (TIPS or ServSafe Alcohol) | Service responsable de l'alcool (TIPS ou ServSafe Alcohol) | server, bartender, host, busser, event-staff |
| | us.osha10 | OSHA 10-hour card | Carte OSHA 10 heures | construction, labourer, painter, electrician-apprentice, plumber-apprentice, maintenance, production-worker, warehouse-clerk, forklift, mechanic-helper |
| | us.forklift | Forklift operator certification | Attestation de cariste | forklift, warehouse-clerk, order-picker, shipping-clerk, stock, production-worker, labourer, mover |
| | us.ase | ASE Entry-Level Certification | ASE Entry-Level Certification | mechanic-helper |
| | us.cdl | Commercial driver's license (CDL) | Permis de conduire commercial (CDL) | truck-driver |
| | us.hazmat | Hazardous materials endorsement (CDL) | Mention matières dangereuses (CDL) | truck-driver |
| | us.security | Security guard license (guard card) | Permis d'agent de sécurité (guard card) | security-guard, event-staff |
| | us.cna | Certified Nursing Assistant (CNA) | Certified Nursing Assistant (CNA) | psw, nurse, home-aide, caregiver |
| | us.hha | Home Health Aide certificate (HHA) | Certificat Home Health Aide (HHA) | home-aide, psw, caregiver |
| | us.pharmacy | Certified Pharmacy Technician (CPhT) | Certified Pharmacy Technician (CPhT) | pharmacy-tech |
| | us.dental | Certified Dental Assistant (CDA) | Certified Dental Assistant (CDA) | dental-assistant |
| | us.child | Child Development Associate (CDA) | Child Development Associate (CDA) | daycare-educator, childcare-worker, teachers-aide |
| | us.coach | Coaching certification | Certification d'entraînement sportif | coach, team |
| | us.lifeguard | Lifeguard certification | Certification de sauvetage aquatique | lifeguard, camp |
| | us.babysitter | Babysitting certification | Certification en garde d'enfants | babysitter, camp, daycare-educator, childcare-worker, family-helper |
| | us.firstaid | First aid and CPR | Secourisme et RCR | basic, babysitter, caregiver, psw, home-aide, nurse, daycare-educator, childcare-worker, youth-worker, camp, coach, lifeguard, swim-instructor, teachers-aide, security-guard, family-helper, household-manager, volunteer, community-volunteer, community-worker, shelter-volunteer, dental-assistant, tour-guide, event-staff, event-organizer, referee, team, hotel-desk, construction, labourer, environmental-educator, seasonal |
| | us.mind | Mental Health First Aid | Premiers soins en santé mentale | youth-worker, social-worker, community-worker, shelter-volunteer, peer-mentor, hr-assistant, teachers-aide, community-volunteer, community-engagement |
| | us.sie | Securities Industry Essentials (SIE) exam | Examen Securities Industry Essentials (SIE) | bank-teller |
| | us.notary | Notary public | Notary public | legal-assistant, bank-teller |
| | us.translator | ATA-certified translator title | Titre de traduction certifiée (ATA) | translator |
| | us.drone | Drone pilot certificate (FAA Part 107) | Certificat de pilote de drone (FAA Part 107) | photographer, video, gis-technician |
| | us.pesticide | Pesticide applicator certification | Certification pour l'application de pesticides | landscaper, farm-worker |
| | us.license | Driver's license | Permis de conduire | basic, delivery-driver, mover, sales-rep, landscaper, home-aide, community-worker, construction, mechanic-helper, electrician-apprentice, plumber-apprentice, painter, maintenance, petsitter, event-staff, family-helper |
| France | fr.haccp | Food hygiene training (HACCP) | Formation en hygiène alimentaire (HACCP) | basic, server, barista, cook, kitchen, host, dishwasher, busser, prepcook, baker, counter-clerk, bartender, grocery-clerk, food-bank |
| | fr.caces | Forklift certificate (CACES) | CACES | forklift, warehouse-clerk, order-picker, shipping-clerk, stock, production-worker, labourer, mover |
| | fr.nacelle | Aerial platform certificate (CACES R486) | CACES nacelle (R486) | construction, painter, electrician-apprentice, maintenance |
| | fr.electric | Electrical safety authorization | Habilitation électrique | electrician-apprentice, plumber-apprentice, maintenance, construction |
| | fr.permisc | Truck driving licence (C) | Permis C | truck-driver |
| | fr.fimo | Professional truck driver training (FIMO) | FIMO | truck-driver |
| | fr.cnaps | Security guard card (CNAPS) | Carte professionnelle de sécurité privée (CNAPS) | security-guard, event-staff |
| | fr.ssiap | Fire safety (SSIAP 1) | SSIAP 1 | security-guard |
| | fr.prap | Safe moving of people (PRAP 2S) | PRAP 2S | psw, home-aide, nurse, caregiver |
| | fr.afgsu | Emergency care (AFGSU 2) | AFGSU niveau 2 | psw, nurse, dental-assistant, pharmacy-tech, medical-secretary |
| | fr.bafa | Youth leader certificate (BAFA) | BAFA | basic, camp, youth-worker, babysitter, daycare-educator, childcare-worker, teachers-aide, tutor, volunteer, seasonal |
| | fr.bpjeps | Sports and activity leader (BPJEPS) | BPJEPS | coach, youth-worker, lifeguard, camp |
| | fr.bnssa | Lifeguard (BNSSA) | BNSSA | lifeguard |
| | fr.psc1 | First aid (PSC1) | PSC1 (prévention et secours civiques) | basic, babysitter, caregiver, psw, home-aide, nurse, daycare-educator, childcare-worker, youth-worker, camp, coach, lifeguard, swim-instructor, teachers-aide, security-guard, family-helper, household-manager, volunteer, community-volunteer, community-worker, shelter-volunteer, dental-assistant, tour-guide, event-staff, event-organizer, referee, team, hotel-desk, construction, labourer, environmental-educator, seasonal |
| | fr.sst | Workplace first aid (SST) | SST (sauveteur secouriste du travail) | basic, forklift, warehouse-clerk, order-picker, shipping-clerk, stock, production-worker, labourer, mover, construction, painter, electrician-apprentice, plumber-apprentice, maintenance, cleaner, housekeeper, janitor, security-guard, cook, kitchen, mechanic-helper, landscaper, farm-worker, psw, home-aide, hr-assistant, shift-lead |
| | fr.mind | Mental health first aid (PSSM) | Premiers secours en santé mentale (PSSM) | youth-worker, social-worker, community-worker, shelter-volunteer, peer-mentor, hr-assistant, teachers-aide, community-volunteer, community-engagement |
| | fr.pix | Digital skills certificate (Pix) | Certification Pix | receptionist, admin, clerk, data, csr, intern, bookkeeper, payroll-clerk, hr-assistant, medical-secretary, legal-assistant, library-clerk, bank-teller, dispatcher, student, support |
| | fr.voltaire | French spelling certificate (Voltaire) | Certificat Voltaire | copywriter, translator, admin, receptionist, legal-assistant, medical-secretary, csr, library-clerk |
| | fr.certiphyto | Pesticide certificate (Certiphyto) | Certiphyto | landscaper, farm-worker |
| | fr.permisb | Driving licence (B) | Permis B | basic, delivery-driver, mover, sales-rep, landscaper, home-aide, community-worker, construction, mechanic-helper, electrician-apprentice, plumber-apprentice, painter, maintenance, petsitter, event-staff, family-helper |
| Somewhere else | ot.food | Food hygiene | Hygiène alimentaire | basic, server, barista, cook, kitchen, host, dishwasher, busser, prepcook, baker, counter-clerk, bartender, grocery-clerk, food-bank |
| | ot.alcohol | Responsible alcohol service | Service responsable de l'alcool | server, bartender, event-staff |
| | ot.site | Construction safety card | Carte de sécurité sur les chantiers | construction, labourer, painter, electrician-apprentice, plumber-apprentice, maintenance |
| | ot.forklift | Forklift licence | Permis de cariste | forklift, warehouse-clerk, order-picker, shipping-clerk, stock, production-worker, labourer, mover |
| | ot.truck | Truck driving licence | Permis poids lourd | truck-driver |
| | ot.security | Security guard licence | Permis d'agent de sécurité | security-guard, event-staff |
| | ot.moving | Safe moving of people | Déplacement sécuritaire des personnes | psw, home-aide, nurse, caregiver |
| | ot.coach | Coaching certificate | Certificat d'entraînement sportif | coach, team |
| | ot.lifeguard | Lifeguard certificate | Certificat de sauvetage aquatique | lifeguard, camp |
| | ot.firstaid | First aid | Premiers secours | basic, babysitter, caregiver, psw, home-aide, nurse, daycare-educator, childcare-worker, youth-worker, camp, coach, lifeguard, swim-instructor, teachers-aide, security-guard, family-helper, household-manager, volunteer, community-volunteer, community-worker, shelter-volunteer, dental-assistant, tour-guide, event-staff, event-organizer, referee, team, hotel-desk, construction, labourer, environmental-educator, seasonal |
| | ot.mind | Mental health first aid | Premiers secours en santé mentale | youth-worker, social-worker, community-worker, shelter-volunteer, peer-mentor, hr-assistant, teachers-aide, community-volunteer, community-engagement |
| | ot.pesticide | Pesticide certificate | Certificat pour l'application de pesticides | landscaper, farm-worker |
| | ot.licence | Driving licence | Permis de conduire | basic, delivery-driver, mover, sales-rep, landscaper, home-aide, community-worker, construction, mechanic-helper, electrician-apprentice, plumber-apprentice, painter, maintenance, petsitter, event-staff, family-helper |
| Every country | in.google-ux | Google UX Design Certificate | Certificat Google UX Design | ux-designer, designer |
| | in.nng | UX Certification (Nielsen Norman Group) | Certification UX (Nielsen Norman Group) | ux-designer |
| | in.cpacc | Accessibility certification (CPACC) | Certification en accessibilité (CPACC) | ux-designer, webdev |
| | in.adobe | Adobe Certified Professional | Adobe Certified Professional | designer, video, photographer, creator, social, marketing-assistant |
| | in.comptia-a | CompTIA A+ | CompTIA A+ | support |
| | in.comptia-network | CompTIA Network+ | CompTIA Network+ | support |
| | in.google-it | Google IT Support Certificate | Certificat Google IT Support | support |
| | in.itil | ITIL 4 Foundation | ITIL 4 Foundation | support |
| | in.aws-cloud | AWS Certified Cloud Practitioner | AWS Certified Cloud Practitioner | software-dev, webdev, support, data-analyst |
| | in.aws-dev | AWS Certified Developer | AWS Certified Developer | software-dev |
| | in.azure | Microsoft Azure Fundamentals | Microsoft Azure Fundamentals | software-dev, webdev, support |
| | in.meta-front | Meta Front-End Developer Certificate | Certificat Meta Front-End Developer | webdev, software-dev |
| | in.meta-android | Meta Android Developer Certificate | Certificat Meta Android Developer | software-dev |
| | in.istqb | ISTQB Foundation Level | ISTQB niveau Fondation | qa-tester |
| | in.google-data | Google Data Analytics Certificate | Certificat Google Data Analytics | data-analyst, data |
| | in.powerbi | Microsoft Power BI Data Analyst | Microsoft Power BI Data Analyst | data-analyst |
| | in.google-pm | Google Project Management Certificate | Certificat Google Project Management | project-coordinator, project, event-organizer |
| | in.capm | Certified Associate in Project Management (CAPM) | Certified Associate in Project Management (CAPM) | project-coordinator, project, event-organizer |
| | in.pmp | Project Management Professional (PMP) | Project Management Professional (PMP) | project-coordinator |
| | in.scrum | Professional Scrum Master (PSM I) | Professional Scrum Master (PSM I) | project-coordinator, software-dev, qa-tester, project |
| | in.google-marketing | Google Digital Marketing & E-commerce Certificate | Certificat Google Digital Marketing & E-commerce | marketing-assistant, ecommerce, social |
| | in.google-ads | Google Ads certification | Certification Google Ads | marketing-assistant, social, ecommerce |
| | in.google-analytics | Google Analytics certification | Certification Google Analytics | marketing-assistant, social, ecommerce, data-analyst, creator, copywriter |
| | in.hubspot-content | HubSpot Content Marketing | HubSpot Content Marketing | marketing-assistant, copywriter, social, creator |
| | in.hubspot-sales | HubSpot Inbound Sales | HubSpot Inbound Sales | sales-rep |
| | in.salesforce | Salesforce Administrator | Salesforce Administrator | sales-rep, csr |
| | in.office | Microsoft Office Specialist | Microsoft Office Specialist | receptionist, admin, clerk, data, csr, intern, bookkeeper, payroll-clerk, hr-assistant, medical-secretary, legal-assistant, library-clerk, bank-teller, dispatcher, data-analyst, project-coordinator, urban-planning-assistant |
| | in.quickbooks | QuickBooks Online certification | Certification QuickBooks en ligne | bookkeeper, payroll-clerk |
| | in.arcgis | ArcGIS certification (Esri) | Certification ArcGIS (Esri) | gis-technician, urban-planning-assistant, environmental-research |
| | in.leed | LEED Green Associate | LEED Green Associate | sustainability-assistant, urban-planning-assistant, environmental-assistant |
| | in.iso14001 | ISO 14001 training | Formation ISO 14001 | environmental-assistant, sustainability-assistant |
| | in.iap2 | Public participation training (IAP2) | Formation en participation publique (AIP2) | community-engagement, urban-planning-assistant, transportation-assistant |
| | in.tefl | Teaching English certificate (TEFL) | Certificat d'enseignement de l'anglais (TEFL) | tutor, teachers-aide |
| | in.pet | Pet first aid | Premiers soins pour animaux | petsitter, vet-assistant |
| | ot.language | Language certificate (e.g. TEF, DELF, IELTS) | Certificat de langue (TEF, DELF, IELTS…) | basic, translator, tour-guide, hotel-desk, tutor, receptionist |

"Sauveteur national" and "gardiens avertis" are official program names, so they stay as written.

---

## 14. Your intro (stage 6)

The intro is written from earlier answers: who the person is, one example of their work, their skills, and sometimes what they look for (R-123). The person checks each part and can change it.

**Who you are.** The job title comes first, as the CV shows it: the latest paid job in the field chosen at S6.1. The field and place words below follow it. One option per place the user picked at S2.2, up to 3 (R-95), when it changes the sentence. The deck's own row is for people who were not asked the place, and for older CVs. A role kit (section 8.7) has its own row, used in place of "digital" for that job.

| Deck | En field / where | Fr field / where |
|---|---|---|
| shops | customer service / in shops, cafés and restaurants | en service à la clientèle · *France:* en relation client / dans le commerce et la restauration |
| office | administrative support / in office settings | en soutien administratif / dans des bureaux |
| digital | digital content and design / for clubs, businesses and personal projects | en création de contenu numérique / pour des clubs, des entreprises et des projets personnels |
| school | teamwork and event planning / through school, clubs and sports | en travail d'équipe et en organisation d'événements / dans le cadre scolaire, associatif et sportif |
| caring | caregiving / at home and in the community *(changed 29 Dec 2026: not everyone looked after both children and older adults)* | en soins et en entraide / à la maison et dans la communauté |
| universal | working with people / in busy environments | auprès du public / dans des environnements animés |
| stores | customer service / in stores and grocery stores | en service à la clientèle · *France:* en relation client / dans des magasins et des épiceries |
| food | food service / in restaurants and cafés | en service alimentaire · *France:* en service / dans des restaurants et des cafés |
| hotels | hospitality / in hotels and tourism | en accueil / dans l'hôtellerie et le tourisme |
| tech | technology / with computers and software | en informatique / avec des ordinateurs et des logiciels |
| teaching | learning support / in schools and camps | en soutien éducatif / dans des écoles et des camps · *France:* en soutien éducatif / dans des écoles et des centres de loisirs |
| childcare | childcare / at home and in the community | en garde d'enfants / à la maison et dans la communauté |
| health | care and support / in health and personal care | en soins et en accompagnement / dans la santé et les services à la personne |
| warehouse | logistics and production / in warehouses and factories | en logistique et en production / dans des entrepôts et des usines |
| driving | driving and delivery / on the road | en conduite et en livraison / sur la route |
| trades | hands-on / in trades and construction | en travail manuel / dans les métiers et la construction · *France:* en travail manuel / dans l'artisanat et le bâtiment |
| cleaning | cleaning and maintenance / in homes and workplaces | en nettoyage et en entretien / dans des maisons et des lieux de travail |
| nature | outdoor work / on farms and in gardens | en travail de plein air / dans des fermes et des jardins |
| animals | animal care / at home and in the community | en soins aux animaux / à la maison et dans la communauté |
| beauty | beauty and wellness / in salons and spas | en beauté et en bien-être / dans des salons et des spas |
| security | security / in public and private places | en sécurité / dans des lieux publics et privés |
| events | event and guest service / with groups and the public | en événements et en accueil / auprès de groupes et du public |
| other | working with people / in busy environments | auprès du public / dans des environnements animés |
| it (role kit) | IT support / with hardware and software | en soutien informatique · *France:* en support informatique / pour le matériel et les logiciels |
| ux (role kit) | UX and UI design / for websites and apps | en design UX et UI / pour des sites et des applications |
| ux-research (specialty) | UX research / for websites and apps | en recherche UX / pour des sites et des applications |
| ui-designer (specialty) | UI design / for websites and apps | en design UI / pour des sites et des applications |
| product-designer (specialty) | product design / for digital products | en design de produit / pour des produits numériques |
| design-systems (specialty) | design systems / for digital products | en systèmes de design / pour des produits numériques |
| dev (role kit) | software and web development / for websites and apps | en développement Web et logiciel · *France:* en développement web et logiciel / pour des sites et des applications |
| android (specialty) | Android app development / for mobile devices | en développement Android / pour appareils mobiles |
| ios (specialty) | iOS app development / for mobile devices | en développement iOS / pour appareils mobiles |
| mobile (specialty) | mobile app development / for phones and tablets | en développement mobile / pour téléphones et tablettes |
| frontend (specialty) | front-end development / for websites and apps | en développement front-end / pour des sites et des applications |
| backend (specialty) | back-end development / for online services and apps | en développement back-end / pour des services en ligne et des applications |
| devops (specialty) | DevOps and infrastructure / for online services | en DevOps et infrastructure / pour des services en ligne |
| data-engineer (specialty) | data engineering / for reports and products | en ingénierie de données / pour des rapports et des produits |
| ml-engineer (specialty) | machine learning / for digital products | en apprentissage automatique / pour des produits numériques |
| fullstack (specialty) | full-stack development / for websites and apps | en développement full-stack / pour des sites et des applications |
| games (specialty) | game development / for video games | en développement de jeux vidéo / pour des jeux vidéo |
| qa (role kit) | software testing / for websites and apps | en test de logiciels / pour des sites et des applications |
| data (role kit) | data analysis / with spreadsheets and charts | en analyse de données / avec des tableurs et des graphiques |
| pm (role kit) | project coordination / from planning to follow-up | en coordination de projets / de la planification au suivi |
| sales (role kit) | sales / with businesses and individuals | en vente / auprès d'entreprises et de particuliers |
| account-executive (specialty) | business sales / from first meeting to signed contract | en vente aux entreprises / du premier contact à la signature |
| sales-development (specialty) | business development / with new clients | en développement des affaires · *France:* en développement commercial / auprès d'une nouvelle clientèle |
| account-manager (specialty) | account management / with existing clients | en gestion de comptes / auprès de la clientèle existante |
| field-sales (specialty) | outside sales / with clients on site | en vente sur la route · *France:* en vente terrain / sur place, chez la clientèle |
| technical-sales (specialty) | technical sales / for technical products | en vente technique / pour des produits techniques |
| city (role kit) | urban and environmental project / for cities and communities | en projets urbains et environnementaux / au service des villes et des collectivités |

| Duration chip (label En / Fr) | En | Fr |
|---|---|---|
| Less than a year / Moins d'un an | Less than a year | Moins d'un an d'expérience |
| 1 to 2 years / 1 à 2 ans | 1 to 2 years | 1 à 2 ans d'expérience |
| More than 3 years / Plus de 3 ans | More than 3 years | Plus de 3 ans d'expérience |
| More than 5 years / Plus de 5 ans | More than 5 years | Plus de 5 ans d'expérience |
| More than 8 years / Plus de 8 ans | More than 8 years | Plus de 8 ans d'expérience |
| More than 10 years / Plus de 10 ans | More than 10 years | Plus de 10 ans d'expérience |

The chip is preselected from the dates of the jobs the sentence is about, when they exist. Choosing another field changes it. "Less than a year" is not offered and never written: it makes a CV weaker (R-123).

| Goal chip | En | Fr |
|---|---|---|
| parttime | a part-time job | d'un emploi à temps partiel |
| fulltime | a full-time job | d'un emploi à temps plein |
| summer | a summer job | d'un emploi d'été · *France:* d'un job d'été |
| internship | an internship | d'un stage |
| volunteer | a volunteer role | d'une mission de bénévolat |

The goal is asked, and written, only for someone still studying, with no paid job, or with less than a year of experience. It is optional.

"[ à {city}]" uses the city typed at S1.2. It is the only typed text the builder touches: « à Le Havre » becomes « au Havre » (SDD section 7.5).

| Studying now | Levels (section 11) | En | Fr |
|---|---|---|---|
| middle | fr.brevet | Middle school student | Élève au collège |
| high | ca.hs, us.hs, us.ged, ot.secondary, fr.bac, fr.bacpro | High school student | Élève du secondaire · *France:* Élève au lycée |
| vocational | ca.dep, ca.trade, us.trade, fr.cap, ot.vocational | Vocational student | Formation professionnelle en cours |
| college | ca.dec, ca.aec, us.ccert, us.associate, ot.college | College student | Études collégiales en cours · *France:* Études supérieures en cours |
| higher | fr.bts, fr.but | College student | Études supérieures en cours |
| university | ca.ucert, ca.bachelor, us.bachelor, fr.licence, ot.bachelor | University student | Études universitaires en cours |
| master | ca.master, us.master, fr.master, ot.master | Master's student | Maîtrise en cours · *France:* Master en cours |
| other | ca.foreign, us.foreign, fr.foreign, ot.other | Student | Études en cours |

| Sentence | En | Fr | When |
|---|---|---|---|
| titleYears | {title} with {duration} of experience {where}. | {title} avec {duration} {where}. | A title and the years. No place for a role kit: the title says it |
| titlePlace | {title} with experience {where}. | {title} avec de l'expérience {where}. | A title, no years |
| titleFor | {title} {where}. | {title} {where}. | A title from a role kit whose place starts with "for", no years: "UX designer for websites and apps." |
| title | {title}. | {title}. | A title, no years, and words that don't follow a title well ("in busy environments", "with spreadsheets and charts") |
| student | {student} with {field} experience {where}. | {student}, avec de l'expérience {field} {where}. | Studying now, and no paid job in this field |
| field | [{duration} of ]{field} experience {where}. | {duration\|Expérience} {field} {where}. | No title in the CV's language |
| example | {example}. | Exemple : {example}. | The example, a line of the CV with one detail for each question, so it is shorter. "On occasion" and "fewer than 5 people" are left out |
| skills | Skilled in {skills}. | Compétences clés : {skills}. | Up to 3 tools or topics on the CV, never one marked "basics" |
| goal | Looking for {goal}[ in {city}]. | À la recherche {goal}[ à {city}]. | See the goal chips |

The example is the strongest line first: with a number, then with a result, then a task done a lot. "Try another example" goes to the next line.

---

## 15. Ready-to-fly checklist (S7.1)

An item that is done shows ✓ and its first text. An item that is not done says what is missing, with one button that names the action (R-127). Nothing blocks: "Continue" always works.

| Check | En | Fr | Missing, en | Missing, fr | Button, en | Button, fr | The button opens |
|---|---|---|---|---|---|---|---|
| contact | Your name, phone and email are on your CV | Votre nom, votre téléphone et votre courriel sont sur votre CV · *France:* Votre nom, votre téléphone et votre e-mail sont sur votre CV | Your name, phone or email is missing | Il manque votre nom, votre téléphone ou votre courriel · *France:* Il manque votre nom, votre téléphone ou votre e-mail | Add it | Ajouter | Stage 1 |
| experience | You have at least 2 lines about what you did | Vous avez au moins 2 lignes sur ce que vous avez fait | You have fewer than 2 lines about what you did | Vous avez moins de 2 lignes sur ce que vous avez fait | Add lines | Ajouter des lignes | Stage 2 |
| dates | Your jobs have their dates | Vos emplois ont leurs dates | A job is missing its start or end date | Il manque la date de début ou de fin d'un emploi | Add dates | Ajouter les dates | Step S2.4, for the first paid job with a start or an end missing. Its title is shown under the text. A year is enough. Only with a paid job |
| links | A link to your work is on your CV | Un lien vers votre travail est sur votre CV | There's no link to your work yet | Il n'y a pas encore de lien vers votre travail | Add a link | Ajouter un lien | Step S2.3c. Only for a role of the software kit |
| portfolio | Your portfolio link is on your CV | Le lien vers votre portfolio est sur votre CV | There's no link to your portfolio yet | Il n'y a pas encore de lien vers votre portfolio | Add a link | Ajouter un lien | Step S2.3c. Only for a role of the UX kit: LinkedIn alone is not enough (R-120) |
| linkedin | Your LinkedIn link is on your CV | Le lien vers votre profil LinkedIn est sur votre CV | There's no link to your LinkedIn profile yet | Il n'y a pas encore de lien vers votre profil LinkedIn | Add a link | Ajouter un lien | Step S2.3c. Only for a role of the sales kit (R-124) |
| skills | You have at least 3 skills | Vous avez au moins 3 compétences | You have fewer than 3 skills | Vous avez moins de 3 compétences | Add skills | Ajouter des compétences | Stage 3 |
| education | Your education is on your CV | Votre formation est sur votre CV | Your education is missing | Il manque votre formation | Add education | Ajouter une formation | Stage 4 |
| pages | Your CV fits on one page | Votre CV tient sur une page | Your CV is longer than one page | Votre CV dépasse une page | Make it shorter | Raccourcir | CV view |
| language | The words you typed are in your CV's language | Vos textes sont dans la langue de votre CV | A job title you typed is in another language | Un titre d'emploi que vous avez écrit est dans une autre langue | Check it | Vérifier | CV view |
| spelling | No spelling mistakes spotted in the words you typed | Aucune faute repérée dans les mots que vous avez écrits | | | | | Here, one row for each word, under the title `spell_title` |

---

## 16. Credits page (R-75)

| En | Fr |
|---|---|
| Some task cards are based on Canada's National Occupational Classification (NOC) 2021 Version 1.0. Contains information licensed under the Open Government Licence – Canada. | Certaines cartes de tâches s'inspirent de la Classification nationale des professions (CNP) 2021 version 1.0. Contient des informations visées par la Licence du gouvernement ouvert – Canada. |
| Skill names were checked against ESCO. This service uses the ESCO classification of the European Commission. | Les noms de compétences ont été vérifiés avec ESCO. Ce service utilise la classification ESCO de la Commission européenne. |
| The tools often asked for in job ads come from O*NET OnLine, by the U.S. Department of Labor, Employment and Training Administration (USDOL/ETA), used under the CC BY 4.0 licence. We chose and shortened the list. | Les outils souvent demandés dans les offres d'emploi viennent d'O*NET OnLine, du département du Travail des États-Unis (USDOL/ETA), utilisé selon la licence CC BY 4.0. Nous avons choisi et raccourci la liste. |
| The spelling check uses word lists made from the French dictionary of Grammalecte (Olivier R. and contributors, MPL 2.0 licence) and the English SCOWL lists (Kevin Atkinson and contributors). It works on your device. | La vérification de l'orthographe utilise des listes de mots tirées du dictionnaire français de Grammalecte (Olivier R. et ses collaborateurs, licence MPL 2.0) et des listes anglaises SCOWL (Kevin Atkinson et ses collaborateurs). Elle fonctionne sur votre appareil. |
| Petit Pas uses no AI to write your CV. Every sentence was written by people. | Petit Pas n'utilise aucune IA pour écrire votre CV. Chaque phrase a été écrite par des humains. |

---

## 17. CV headings and date words

Section order and when each section shows: PRD section 10.1.

| Key | En | Fr |
|---|---|---|
| doc | CV | CV |
| h_profile | Profile | Profil |
| h_work | Work Experience | Expérience professionnelle |
| h_volunteer | Volunteer Experience | Bénévolat |
| h_other | Other Experience | Autres expériences |
| h_education | Education | Formation |
| h_skills | Skills | Compétences |
| h_languages | Languages | Langues |
| h_certs | Certifications | Certifications |
| months | January, February, March, April, May, June, July, August, September, October, November, December | janvier, février, mars, avril, mai, juin, juillet, août, septembre, octobre, novembre, décembre |
| range | {start} – {end} | {start} à {end} · *France:* {start} – {end} |
| current | {start} – Present | Depuis {start} |
| expected | Expected {year} | Fin prévue : {year} |
| partial | Partial program, {year} | Programme suivi en partie, {year} |

- A French date at the start of a line takes a capital: « Janvier 2024 à décembre 2025 ». In the France style, both dates take one: « Janvier 2024 – Décembre 2025 » (PRD R-55).
- If the month is unknown, the year stands alone: "2023 – 2024" / « 2023 à 2024 ».
- `doc` is the word in the file name and in the PDF's title: "Amina-Diallo-CV-EN.pdf", "Amina-Diallo-Resume-EN.pdf" in the United States.
- Contact details sit on one line, separated by " | ".


**Word lists for gentle checks** (added at CP4 for review; SDD section 8.8). These words are never shown. They only decide when a soft tip appears, and they match whole words only.

| List | Words |
|---|---|
| playful_email | cute, sexy, hottie, babe, baby, princess, prince, queen, king, angel, devil, boss, lover, crazy, killer, gamer, ninja, kitty, bunny, xoxo, lol, swag, bisou, cherie, mignon, mignonne, coquine, loulou, doudou, poupee, bebe |
| title_en | and, of, the, for, assistant, sales, manager, clerk, cashier, worker, helper, server, cook, driver, teacher, tutor, babysitter, caregiver, volunteer, associate, representative, coordinator, designer, developer, receptionist, stock, crew, member, lead |
| title_fr | et, de, du, des, la, le, les, en, vendeur, vendeuse, caissier, caissière, commis, serveur, serveuse, cuisinier, cuisinière, préposé, préposée, aide, animateur, animatrice, gérant, gérante, chauffeur, chauffeuse, bénévole, gardienne, gardien, éducatrice, éducateur, conseiller, conseillère, équipier, équipière, réceptionniste |
| spell_en | restaurant, school, secondary, elementary, university, college, institute, academy, center, centre, community, hospital, pharmacy, clinic, daycare, library, hotel, coffee, bakery, grocery, supermarket, store, warehouse, garage, salon, services, service, company, association, foundation, church, museum, theatre, theater, office, bank, insurance, government, city, region, engineering, computer, science, sciences, business, administration, management, accounting, finance, marketing, communication, communications, design, graphic, interior, fashion, education, childhood, nursing, health, biology, chemistry, physics, mathematics, psychology, sociology, history, geography, literature, languages, translation, journalism, economics, politics, philosophy, architecture, environment, environmental, agriculture, tourism, hospitality, cooking, culinary, carpentry, plumbing, electricity, electrical, mechanics, mechanical, welding, technology, information, software, development, developer, designer, engineer, manager, assistant, associate, coordinator, supervisor, receptionist, volunteer, customer, technician, specialist, representative, administrator, professional, experience, studies, general, arts, music, sports, spanish, portuguese, arabic, italian, german, chinese, russian, vietnamese, ukrainian |
| spell_fr | restaurant, école, secondaire, primaire, polyvalente, université, collège, lycée, cégep, institut, académie, centre, communautaire, hôpital, pharmacie, clinique, garderie, crèche, bibliothèque, hôtel, café, boulangerie, pâtisserie, épicerie, supermarché, magasin, boutique, entrepôt, garage, salon, service, services, entreprise, association, fondation, église, musée, théâtre, bureau, banque, assurance, gouvernement, ville, région, ingénierie, informatique, science, sciences, commerce, administration, gestion, comptabilité, finance, marketing, communication, communications, design, graphisme, graphique, intérieur, mode, éducation, enfance, soins, infirmiers, santé, biologie, chimie, physique, mathématiques, psychologie, sociologie, histoire, géographie, littérature, langues, traduction, journalisme, économie, politique, philosophie, architecture, environnement, agriculture, tourisme, hôtellerie, restauration, cuisine, menuiserie, charpenterie, plomberie, électricité, mécanique, soudure, technologie, technique, techniques, logiciel, développement, développeur, développeuse, designer, ingénieur, ingénieure, gestionnaire, assistant, assistante, coordonnateur, coordonnatrice, superviseur, superviseure, responsable, réceptionniste, bénévole, clientèle, technicien, technicienne, spécialiste, représentant, représentante, professionnel, professionnelle, expérience, études, général, générale, humaines, arts, musique, sports, espagnol, portugais, arabe, italien, allemand, chinois, russe, vietnamien, ukrainien |
| spell_ask | restaurent |

`spell_en` and `spell_fr` are everyday CV words the spelling check compares with (R-104). `spell_ask` are real words that are nearly always a slip on a CV.
