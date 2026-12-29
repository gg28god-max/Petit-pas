# Checkpoint 1: Research and Analysis

**Product:** a playful web app that helps people build a recruiter-ready CV, one small step at a time.
**Languages:** English and French. **Date:** 21 December 2026. **Status:** waiting for your review.

No application code has been written and no repository exists.

**How to read this:** Section 1 is the two-minute version. Section 8 covers the flagship feature: finding skills and past tasks. Section 10 lists the decisions I need from you. The rest is the evidence.

---

## 1. The short version

**The opportunity.** CV builders make *formatting* easy. They still leave people alone with the hard part: knowing what to say. Our users freeze at "Describe your experience". We never ask that question. We show real-life moments, they tap the true ones, and the app writes the sentence.

**The seven findings that shape the product**

1. **Our closest rival is not Zety or Canva. It is Job Bank Canada's Resume Builder.** It is government-run and bilingual. It has thousands of ready-made skills and duties, and a template for first-timers. But it is a form with tips, behind an account. Its page shows no lessons, no game and no gentle guide. That is our gap.
2. **A CV is finished in a few sittings, so a daily streak is the wrong tool.** Duolingo wants you back every day for years. We want you to finish and leave. Broken streaks also lower motivation. We use a streak *inside* a sitting, plus a "days you showed up" count that never goes down.
3. **Mistakes should be amber, not red.** Brilliant shows an amber panel with "Try again" and "See answer". Duolingo shows a red panel. For people who already fear being wrong, Brilliant's pattern fits better.
4. **Applicant Tracking Systems (ATS, the software recruiters use to store and search CVs) mostly rank and sort. They rarely reject.** I found no credible source for the famous "75% of CVs are rejected by robots" claim. We will never use it to scare people.
5. **French needs its own sentences, not translated ones.** If French bullets start with a noun ("Accueil de…", "Gestion de…"), we avoid masculine/feminine agreement completely. Québec's language office accepts this form.
6. **The PDF plan works, with one trap.** I tested the suggested PDF library. Text is real and accents survive. Its default setting splits long words, which can break keyword matching. We must turn that off.
7. **Saving only in the browser has a real risk.** Safari can delete saved data after seven days of Safari use without a visit. Our users are the ones most likely to take a break. We need a "Save a copy" button in v1.
8. **Skills are found best with one card that grows.** People sort short decks of everyday moments with three big buttons. They add one to three details with chips, and the card becomes a CV line. Then it flips to show what recruiters call the skill. Swiping is a shortcut, never required. See section 8.

**My recommendation on method:** combine all three (MVP scope, PRD, SDD), keep them short, and add one more file: a bilingual **content bible**. In this product the content *is* the product. See section 9.

---

## 2. How I did this research

| Method | What I did |
|---|---|
| Official guidance | Read pages from Job Bank Canada, Québec.ca, Québec's language office (OQLF), France Travail, Service-Public.fr and the UK National Careers Service |
| ATS vendors and studies | Read Greenhouse's help page, plus studies published by CV companies |
| Behaviour and learning science | Read abstracts and summaries of the key papers |
| Design references | Searched **Mobbin** and **UXkin**. Both connections worked |
| Technical test | Made four throwaway PDFs in a temporary folder and read the text back with two tools |
| Official data | Downloaded Canada's occupation list (NOC 2021) in English and French, and checked its licence |

**Limits you should know about**

- I read competitors' public pages. I did not create accounts or complete each builder from start to finish.
- Some pages did not load for me: Zety, Canva, Apec, Lever, and the original Ladders study. What I say about Zety and Canva comes from other websites and is marked as such.
- Most science findings come from abstracts and summaries, not full papers.
- I did not talk to real users. Section 11 proposes how to fix that before launch.

**Confidence labels:** 🟢 strong, 🟡 medium, 🔴 weak or assumption.

---

## 3. Specialist 1: Senior Recruiter and ATS

### 3.1 What a beginner's CV needs

| Section | EN heading | FR heading | Needed? | Notes |
|---|---|---|---|---|
| Contact | (name as title) | (nom en titre) | Always | Name, phone, email, city. Full address is optional |
| Short intro | Profile | Profil | Recommended | 1–2 sentences. We build it **last**, from earlier answers |
| Experience | Work Experience | Expérience professionnelle | Always | Paid work. Helping, volunteering and projects also count |
| Volunteering | Volunteer Experience | Bénévolat | If any | Job Bank Canada says to include unpaid work that shows skills |
| Education | Education | Formation | Always | Goes **above** experience when the person has little work history |
| Skills | Skills | Compétences | Always | Real words, never star ratings or bars |
| Languages | Languages | Langues | If more than one | A real strength for non-native speakers |
| Certificates | Certifications | Certifications | If any | First aid, driving licence if the job needs it |
| Interests | Interests | Centres d'intérêt | Rarely | Only if linked to the job |

Order inside each section: **most recent first**. Québec.ca and OQLF both say so. 🟢

### 3.2 Keep or cut

> **Newer:** the rules for Canada, Québec, the US and France are in [13 CV rules by place](13-cv-rules-by-country.md) (29 Dec 2026).

| Item | Canada / Québec | France | UK | Our rule |
|---|---|---|---|---|
| Photo | Not the norm | Optional, and debated | Not covered on the page I read | **No photo in v1** |
| Age, birth date | Never | Not needed | Never | Never asked |
| Marital status, religion | Never | Employers should not ask | Marital status: never | Never asked |
| Social insurance number | Never | n/a | n/a | Never asked, and we warn about it |
| References | On request | Not checked | Optional | Cut, with an explanation |
| Reasons for leaving a job | Cut | – | – | Cut |
| Length | 2 pages maximum | Usually 1 page for beginners (common advice, no official source checked) 🔴 | 2 pages or fewer | We aim for **1 page** |
| Paper size | Letter | A4 | A4 | Follows the target country |

**Key insight: language is not the same as country.** French for Montréal is not French for Paris. The words differ ("courriel" / "e-mail", "cellulaire" / "portable"). So do the diplomas (DEC, DEP / Bac, BTS) and the paper size. We ask "Where are you applying?" separately from "Which language?".

### 3.3 What the ATS evidence really says

| Claim | Verdict | Evidence |
|---|---|---|
| "75% of CVs are auto-rejected" | **No credible source found** 🟡 | It is usually traced to a 2012 sales pitch. France Travail also says ATS tools rank rather than reject |
| "Formatting gets you rejected" | **Mostly false** 🟡 | 23 of 25 US recruiters said their system does not do this. Small study, run by a CV company (Enhancv) |
| "Formatting can scramble your data" | **True** 🟢 | Greenhouse lists columns, complex tables, graphics, and contact details placed in headers or footers as causes of failed reading |
| "Two columns always fail" | **Disputed** 🟡 | Vendor tests disagree. My own test showed one reading mode mixing the columns together (section 7.3) |
| "Use standard headings" | **True** 🟢 | France Travail says creative titles are not recognised |
| "Recruiters look for 7 seconds" | **Handle with care** 🟡 | The 7.4-second figure is from a 2018 Ladders study. Job Bank Canada says 30 seconds. We say "a quick first look" |

### 3.4 Rules for our exported CV

1. One column. No tables, text boxes, icons, photos, skill bars or stars.
2. Contact details in the body of the page, never in a header or footer zone.
3. Standard headings only, from the list in 3.1.
4. Body text 10–12 pt. Headings 14–16 pt.
5. Dates written in full: "January 2024 – December 2025". French follows the country: "Janvier 2024 à décembre 2025" in Québec (OQLF style), "Janvier 2024 – Décembre 2025" in France (France Travail style).
6. No word splitting at line ends.
7. A safe file name: `Amina-Diallo-CV-EN.pdf`. No accents in the *file name*.
8. The person's name in the document properties, and the document language set.

> **A finding that challenges the brief.** France Travail recommends Word (.docx) first and text PDF second. I suggest we keep v1 **PDF only**, as you asked, and add a cheap "Copy as plain text" button. It helps people paste into job forms. Word export goes on the v1.1 list.

### 3.5 What makes a strong bullet

**Formula:** *what you did* + *for whom, or how many* + *how, or what happened*.

| | Weak | Strong |
|---|---|---|
| EN | Responsible for customers | Served 40 to 60 customers a day in a busy café, handling orders and payments |
| FR | Je m'occupais des clients | Accueil et service de 40 à 60 clients par jour dans un café animé, de la commande au paiement |

**Language rules**

| Topic | English | French |
|---|---|---|
| First word | Past-tense verb ("Served", "Helped") | Noun of action ("Accueil", "Gestion", "Aide") |
| Pronouns | No "I" | No "je" |
| Gender | Not an issue | Nouns of action avoid agreement entirely |
| Skills | "Calm under pressure" | "Sang-froid", not "calme et organisé(e)" |
| Punctuation | "Skills:" | "Compétences :" with a non-breaking space |

OQLF accepts both nouns of action and infinitive verbs. I choose nouns because they read naturally for finished jobs and never force us to ask someone's gender. 🟢

**Does better wording actually help?** In an experiment with nearly half a million job seekers, those given writing help were hired 8% more often. The benefit was greatest for the weakest writers. The tool fixed spelling and grammar in an online job market, so it is encouraging for us, not proof. 🟡

### 3.6 Red flags to prevent by design

- **Invented facts.** Every phrase card asks "Is this true for you?". Numbers are ranges the user picks. "I don't know" is always there.
- **Everyone's CV sounding the same.** Every sentence has at least one personal detail (a number, a place, a tool). Phrase cards come in two or three wordings.
- **Unprofessional email address.** We suggest a simple format, kindly.
- **Gaps.** We never point at them. We offer cards such as "caring for family" and "learning a language".

---

## 4. Specialist 2: Behavioural Psychology and Neurodivergent UX

### 4.1 From barrier to design answer

| Barrier | What it feels like | Our answer | Evidence |
|---|---|---|---|
| **Starting** | "I'll do it tomorrow" | The first tap adds something real to the CV in under a minute | 🟡 Head-start effect: 34% finished a loyalty card with a head start, against 19% without |
| **Remembering** | "I've never done anything" | Show scenes and let people recognise their own life. Never ask them to recall | 🟡 Shimmer, an ADHD coaching service, names memory as a CV obstacle |
| **Choosing** | "Which of these 40 skills?" | 3 to 6 options per screen, then "Show me more" | 🟡 Too much choice hurts most when people are unsure of their preferences and want low effort |
| **Perfectionism** | "It's not good enough" | "Good for now" is the button. Polish is a later, optional step | 🔴 Clinical observation, not a trial |
| **Shame** | "Everyone else can do this" | No red, no lost points, no sad mascot, no "incorrect" | 🟢 A study of about 1,200 people found adults with ADHD feel more criticised and are less kind to themselves |
| **Losing the thread** | "Where was I?" | Save after every tap. A one-line recap when they return | 🟢 W3C guidance on cognitive disabilities |
| **Selling yourself in a second language** | "Is this correct?" | Ready sentences in natural wording, with a plain-language meaning under each | 🟡 The hiring experiment in 3.5 |

The W3C guide *Making Content Usable for People with Cognitive and Learning Disabilities* names ADHD directly. Patterns we will follow: clear steps (4.2.4, 4.5.7), literal language (4.4.4), going back safely (4.5.2), easy undo (4.5.5), avoiding data loss (4.5.9), few interruptions (4.6.1), short critical paths (4.6.2), and less content per screen (4.6.3).

### 4.2 House rules for every screen

1. **One decision per screen.**
2. **Under 60 seconds** per step. This is our design target, not a research result.
3. **Always four ways out:** "None of these", "I'm not sure", "Skip for now", "Back".
4. **No timers and no countdowns.**
5. **Say what is left in small numbers:** "2 quick taps left", never "31 steps remaining".
6. **Typing is the last resort.** We type only names, places, dates and contact details.
7. **No blank CV.** The preview always shows soft example lines where content will go.
8. **Talk to adults.** Warm and light, never baby talk.

> **A tone risk in the brief.** "Baby step" can sound childish to an adult who already feels judged. I suggest **"small step"** in English and **"petit pas"** in French inside the app.

### 4.3 The skill-finding method: Scene → Moment → Proof

People cannot answer "What are your skills?". They *can* answer "Have you ever done this?".

1. **Scene.** Where did life happen? (a shop, home, school, a club, online)
2. **Moment.** What did you actually do there? (tap all that are true)
3. **Proof.** How many, how often, how did it end? (tap a range)
4. **Mirror.** Folio, our mascot, names the skill: "Recruiters call this *conflict resolution*. Does that fit you?" The user says yes or no.

**The honesty rule:** a skill is suggested only when it has **two signals**, and at least one is a **real action**. Answering a "what would you do?" question is never enough by itself. Nothing reaches the CV without a yes.

### 4.4 Worked example A: from babysitting to a CV line

| Step | English | French |
|---|---|---|
| Scene | "Which of these has been part of your life?" → *Looking after children* | « Qu'est-ce qui a fait partie de votre vie ? » → *Garder des enfants* |
| Moment | "Tap what you did." → *Made meals*, *Helped with homework*, *Kept the bedtime routine* | « Touchez ce que vous avez fait. » → *Préparer les repas*, *Aider aux devoirs*, *Gérer le coucher* |
| Proof 1 | "How many children?" → 1 / **2–3** / 4+ | « Combien d'enfants ? » → 1 / **2 ou 3** / 4 et plus |
| Proof 2 | "How often?" → **Every week** / Now and then / Every day | « À quelle fréquence ? » → **Chaque semaine** / De temps en temps / Tous les jours |
| CV line | "Cared for 2 to 3 children every week, including meals, homework and bedtime routines" | « Garde hebdomadaire de 2 ou 3 enfants : repas, devoirs et routine du coucher » |
| Mirror | "That takes **reliability** and **planning**. Do these fit you?" | « Cela demande de la **fiabilité** et de l'**organisation**. Est-ce que ça vous ressemble ? » |

No typing at all. About seven taps.

### 4.5 Worked example B: soft skills through a scenario

**EN:** *"It's busy. Someone in front of you is upset. What do you usually do first?"*
**FR:** *« Il y a du monde. Une personne devant vous est contrariée. Que faites-vous d'abord, en général ? »*

| Option (EN) | Option (FR) | Points to |
|---|---|---|
| Let them talk until they feel heard | La laisser parler jusqu'à ce qu'elle se sente écoutée | Active listening / Écoute active |
| Look for a fast fix | Chercher une solution rapide | Problem solving / Résolution de problèmes |
| Stay calm and explain what happens next | Rester calme et expliquer la suite | Calm under pressure / Sang-froid |
| Get the right person to help | Aller chercher la bonne personne | Teamwork / Travail d'équipe |
| I'm not sure | Je ne sais pas trop | No signal. No problem |

There is no wrong answer, and the screen says so. Next, the app asks for proof: *"Has this happened to you for real? Where?"*

### 4.6 Worked example C: hard skills

**Step 1, recognition.** "Tap anything you've used, even once." Cards are grouped by everyday use: *money and tills*, *documents and spreadsheets*, *photos and video*, *tools and machines*, *kitchen*, *websites and code*.

**Step 2, a ladder of behaviour.** We never ask "Beginner, intermediate or expert?". Shy people score themselves too low.

| Choice (EN) | Choice (FR) | Effect on the CV |
|---|---|---|
| I've tried it with help | J'ai essayé avec de l'aide | Left off, or listed as "Basics" |
| I can do it on my own | Je me débrouille sans aide | Listed |
| I've shown someone else how | J'ai montré à quelqu'un comment faire | Listed first, and suggested as a bullet |

### 4.7 More recognition questions for the question bank

- "What do people ask you for help with?" / « Pour quoi vous demande-t-on de l'aide ? »
- "Which sentence sounds like something a friend would say about you?" / « Quelle phrase vos amis diraient-ils de vous ? »
- "Have you ever translated or filled in forms for your family?" / « Avez-vous déjà traduit ou rempli des papiers pour votre famille ? »
- "What did you do *more* of than other people there?" / « Qu'est-ce que vous faisiez *plus* que les autres ? »

**Skill lists to build on:** Canada's *Skills for Success* (nine core skills, official in both languages) for soft skills. The European Union's *ESCO* list for hard skills. ESCO is free to reuse with credit and covers many languages. I still need to check its French wording for Québec.

---

## 5. Specialist 3: Gamification and Learning Design

### 5.1 The core loop

```
 Lesson (30–60 s)  →  Do it with your own life  →  See it land on the CV  →  Small celebration
      ↑                                                                          |
      └──────────────────────  "One more?"  or  "Stop here, all saved"  ─────────┘
```

The reward that matters is **the CV growing in front of you**. Points only support that.

### 5.2 How a micro-lesson works

1. **Compare two examples** and tap the better one. Comparing cases beats studying them one by one (medium effect, 57 experiments). 🟢
2. **Get the reason in one sentence, after choosing.** The same research links "principle after comparison" to better learning.
3. **End on a good example.** A review of maths lessons found correct examples alone worked best, so we never dwell on bad ones. 🟡
4. **Use it straight away** on your own content.
5. **"I know this, skip"** is always visible. Extra help slows people who already know the topic. 🟢

### 5.3 The eight lessons proposed for v1

| # | Lesson (EN) | Leçon (FR) | Type | Comes before |
|---|---|---|---|---|
| 1 | What a CV is really for | À quoi sert vraiment un CV | Tap to reveal | Start |
| 2 | Keep or cut? | On garde ou on enlève ? | Two-way sort | Contact |
| 3 | Your life counts | Votre vécu compte | True or false | Experience |
| 4 | Spot the better bullet | Trouvez la meilleure phrase | A or B | Experience |
| 5 | Numbers make it real | Un chiffre, et tout change | Fill the gap | Experience details |
| 6 | Skill or empty word? | Compétence ou mot vide ? | Two-way sort | Skills |
| 7 | What the software sees | Ce que voit le logiciel | Spot the problem | Preview |
| 8 | An intro in two sentences | Se présenter en deux phrases | Put in order | Intro |

**Sample question, lesson 4**

> **EN.** Which line would make a recruiter want to know more?
> **A.** Responsible for social media
> **B.** Posted 3 times a week for a student club and grew it from 50 to 200 followers
> *Not quite?* → "Good eye for short lines! **B** wins because we can picture it. Numbers do that."
>
> **FR.** Quelle phrase donne envie d'en savoir plus ?
> **A.** Responsable des réseaux sociaux
> **B.** Publication de 3 messages par semaine pour une association étudiante : passage de 50 à 200 abonnés
> *Pas tout à fait ?* → « C'est vrai que A est plus courte ! **B** l'emporte parce qu'on peut l'imaginer. Les chiffres servent à ça. »

### 5.4 Points, streaks and milestones

| Element | Rule | Why |
|---|---|---|
| **XP** | +10 per step, +5 per lesson, +25 per finished section | Same XP for a right or wrong quiz answer. We reward effort |
| **Losing XP** | Never | – |
| **Step streak** | "3 in a row!" inside one sitting. It simply fades when you stop | Duolingo's in-lesson combo shows the pattern. Nothing breaks overnight |
| **Days you showed up** | Only goes up. Never resets | Seven studies found that highlighting broken streaks lowers engagement |
| **Folio's folds** | The mascot gains a fold and a colour per finished section | Visible progress, tied to the real task |
| **Milestones** | First step, first section, halfway, "ready to send" | Only four, so each one means something |

**What we reject:** hearts or lives, leaderboards, countdowns, guilt messages, "you will lose your progress" warnings, and paid boosts.

**Be honest about the science.** I found no good pooled evidence that gamification helps *adults* with ADHD. Most studies are on children, and many are small. 🔴 So the game layer must stay light and easy to turn down. The scaffolding does the real work.

### 5.5 Celebration and sound budget

| Moment | Motion | Sound |
|---|---|---|
| Tap an option | Button presses down 2–4 px | Soft click |
| Step done | Tick and a line lands on the CV | Two-note chime |
| Quiz: not quite | Card tilts gently, amber panel | One warm, low note. Never a buzzer |
| Section done | Folio folds, colour floods in | Short rising phrase |
| CV ready | Confetti under 2 seconds, once | Small fanfare |

- **Sound is off until the user turns it on.** A surprise sound on a bus or in a library is a bad first memory. The switch is on the welcome screen and in every header.
- **Reduced motion** (a setting on the user's device) turns movement into simple fades.
- A **"calm mode"** switch turns off XP and confetti but keeps the steps.

---

## 6. Specialist 4: Product and UI/UX Design

### 6.1 Competitor teardown

*Based on public pages and reviews. I have not completed each builder myself.*

| Product | What it does well | Where it fails an overwhelmed beginner | What we take |
|---|---|---|---|
| **Job Bank Canada Resume Builder** | Government service, EN/FR, thousands of preset skills and duties, a first-timer template | Account needed. Tips sit beside form fields, not in lessons. No game or guide that I could see | Preset choices work. Add warmth and guidance |
| **Resume.io** | Clear editor, many templates | Free plan downloads **text files only**. The C$3.95 trial becomes C$31.95 every 4 weeks after 7 days | Free export, always. No surprise at the finish line |
| **Zety** (reviews and general knowledge) | Ready-made phrases | Reviews describe a paywall at download and a trial that renews. Prices vary by source | Phrase library, without the trap |
| **Canva** (from reviews only) | Fun and visual | Reviewers report many designs read badly in ATS tools. My view: too many choices | Keep joy in the *builder*, not in the document |
| **FlowCV** | First CV free, unlimited PDF downloads | Help with wording is a paid AI feature. Account needed to save or download | Proof that a free, clean export is possible |
| **Reactive Resume** | Free, open source, French, no tracking | Writing help needs your own AI key. No guided lessons that I could see | Its privacy stance |
| **Europass** | 31 languages, official | You must build a full profile first | Its language range |
| **CVDesignR** | Native French, France Travail partner | Wording help is AI, in the paid plan | French tone reference |
| **AiElevateCV** | The only live CV product I found with XP, streaks and badges | Rewards *tailoring* an existing CV with AI. Assumes you already have one | Confirms interest. Leaves our space open |

**The gap.** I found no product that combines teaching before writing, tap-only answers, English and French, no account and no AI. One round of searching cannot prove none exists.

**Three common failures** (my assessment)

1. They start with a **template gallery**: a hard choice before any progress.
2. They show **the whole form at once**.
3. They treat "Tell us about yourself" as an easy first question. Shimmer lists that section as a stumbling block for people with ADHD.

### 6.2 Patterns from Mobbin

| Pattern | What I saw | What we do with it |
|---|---|---|
| Lesson frame | [Duolingo][m1]: close button, thick progress bar, one task, one big button at the bottom | Same frame for every step |
| Mascot asks the question | [Duolingo][m2]: character with a speech bubble, stacked option cards, "Continue" | Folio asks. The user taps |
| Fill in the blank | [Duolingo][m3]: the sentence stays visible and options sit below | Our main way of writing bullets |
| Correct feedback and combo | [Duolingo][m4]: green panel at the bottom, "COMBO x4" above the bar | In-sitting step streak |
| **Wrong answer, gentle** | [Brilliant][m5]: **amber** panel, "Try again" and "See answer" | **Our model for mistakes** |
| Answer without shame | [Brilliant][m6]: "Here's the answer", with "Why?" or "Skip explanation" | Optional reasons |
| Wrong answer, harsh | [Duolingo][m7]: red panel, "Incorrect" | **Avoid** |
| Word blocks | [Brilliant][m8]: tap blocks to build a program, with "Start over" | Tap blocks to build a sentence |
| Lesson complete | [Brilliant][m9]: character, two numbers, one button | Same, plus the new CV line |
| Sad mascot | [Duolingo][m10]: a tearful owl beside a 50% score | **Avoid.** Folio is never disappointed |
| Quit warning | [Brilliant][m11]: leaving means losing progress | **Reverse it:** "All saved. See you soon!" |
| Learning path | [Duolingo web][m12]: one path, one glowing next step, side panel on desktop | Our home screen. The side panel becomes the live CV |
| Streak repair | [Duolingo][m13]: a freeze protects the streak | We remove the need for repair |
| Pet that grows | [Finch onboarding, 21 screens][m14]: you hatch a bird, then it asks about you | Folio changes as the CV grows |
| Tiny goals | [Finch][m14]: "Get out of bed" counts as a win | Tiny steps count here too |
| Skill cards with a way out | [Coursera][m15]: skill cards include **"I don't know"** | "I'm not sure" on every question |
| Suggested skills | [Peerlist][m16], [Upwork][m17]: chips to add, with a clear limit | Suggested chips, "pick 3 to 5" |

### 6.3 Patterns from UXkin

| Reference | What I saw | What we do with it |
|---|---|---|
| [Duolingo design system][u1] | 12 px corners, 2 px borders, flat "sticker" shapes, rounded heavy type, white background | The tactile sticker feel, with our own colours |
| [Brilliant, ordering task][u2] | Drag items into numbered, dashed slots, then "Check" | Lesson 8. With a tap version, because dragging is hard for some people |
| [Brilliant, progress header][u3] | A bar for this part, dots for the parts to come | Shows "this section" and "the rest" without a big number |
| [Gentler Streak][u4] | A warm heart character. The button itself says "Hi, Yorhart" | Buttons that answer the mascot: "Hi Folio!" / « Salut Folio ! » |
| [Joi][u5], an ADHD planner | Very quiet screens, one action, visible "Skip" | Calm mode, and Skip in plain sight |

*UXkin had few results for these searches: two quiz screens for Brilliant and no CV-builder app flows. Mobbin did most of the work.*

### 6.4 The mascot: Folio

**The idea: the blank page becomes your friend.** Folio starts as a plain sheet of paper. With each finished section it gains a fold and a colour. At the end it is a bright origami bird, ready to fly to an employer.

- **It turns the fear into the character.** Our users fear the blank page. Here it is on their side.
- **The name works in both languages.** "Folio" relates to a sheet of paper in English and French.
- **It is quick to animate.** Flat paper facets are simple shapes that we can draw in code.
- **It is not an owl.** No confusion with Duolingo.

**Moods in v1:** hello, thinking, happy, proud, cosy (for breaks). No sad, angry or disappointed mood.

**Voice**

| Moment | English | French |
|---|---|---|
| Hello | "Hi, I'm Folio. I used to be a scary blank page. Let's fix that." | « Bonjour, moi c'est Folio. Avant, j'étais une page blanche. On change ça ? » |
| Not quite | "Close! Here's the trick." | « Presque ! Voici l'astuce. » |
| Return after a break | "Good to see you. Everything is where you left it." | « Content de vous revoir. Tout est resté en place. » |
| Stop | "That's plenty for today. All saved." | « C'est très bien pour aujourd'hui. Tout est enregistré. » |

*Working name for the app:* **Petit Pas**. I have not checked if either name is free to use.

### 6.5 Visual direction

**Theme: coloured paper.** Each section has its own bright paper colour. Dark ink sits on bright colour, which is cheerful and easy to read.

| Role | Colour | Contrast with its text (4.5 needed) |
|---|---|---|
| Text ("ink") | `#2B2140` on `#FFF9F0` | 14.39 ✅ |
| Main button | Ink on sunny `#FFC93C` | 9.81 ✅ |
| Success | Ink on mint `#3DDC97` | 8.52 ✅ |
| Selected | Ink on sky `#62C6FF` | 7.92 ✅ |
| Section accent | Ink on coral `#FF8A73` | 6.55 ✅ |
| "Not quite" panel | Ink on amber `#FFE9B0` | 12.58 ✅ |
| Links and focus ring | Violet `#6C3BEA` on paper | 5.81 ✅ |

*For comparison: Duolingo's white text on green measures 2.09. We take the feel, not the contrast.*

- **Buttons:** 2 px ink border, thick bottom edge, and they press down when tapped.
- **Tap areas:** at least 48 px. The accessibility minimum is 24.
- **Type:** a rounded, friendly font with full French accents. We choose it on screen at Checkpoint 3.
- **The CV itself:** plain black on white. The fun stays in the app.

---

## 7. Specialist 5: Principal Frontend Architect

### 7.1 Recommended stack

Versions are the latest published on 21 December 2026.

| Need | Choice | Why |
|---|---|---|
| Framework | Next.js 16.5, App Router, TypeScript | As you asked. All pages can be static, with no server |
| Styling | Tailwind CSS 4.3, shadcn/ui | As you asked. shadcn gives accessible basics that we restyle |
| Animation | Motion 15 (the new name of Framer Motion) | Same library, same author |
| Languages | next-intl 4 | Built for the App Router. Pages at `/en` and `/fr` |
| Saved state | Zustand 5 with its save-to-browser add-on | Small, and supports version upgrades |
| Data checks | Zod 4 | Rejects broken saved data and incomplete translations |
| PDF | @react-pdf/renderer 4.9 | Real text, runs in the browser |
| Tests | Vitest, Playwright | Logic, full journeys and PDF text |

### 7.2 The five decisions that matter most

**1. Store choices, not sentences.**
We save `"moment: made-meals, children: 2-3"`, not the English sentence. Each language builds its own sentence. So one journey can produce **both an English and a French CV**. Text the user types stays as typed, with an optional second version.

```ts
// Sketch for discussion. Not application code.
type CvState = {
  version: 1
  uiLocale: 'en' | 'fr'          // language of the app
  cvLocale: 'en' | 'fr'          // language of the exported CV
  market: 'CA' | 'FR' | 'OTHER'  // paper size, vocabulary, keep-or-cut rules
  contact: { fullName: string; email: string; phone: string; city: string }
  experiences: {
    sceneId: string              // 'childcare'
    place?: string; start?: string; end?: string
    moments: { momentId: string; slots: Record<string, string>; editedText?: { en?: string; fr?: string } }[]
  }[]
  skills: { skillId: string; signals: string[]; confirmed: boolean }[]
  progress: { doneSteps: string[]; currentStep: string; xp: number; daysShownUp: string[] }
  settings: { sound: boolean; calmMode: boolean }
}
```

**2. Never glue French words together.**
"de + le" becomes "du", and "de + écoute" becomes "d'écoute". So each French option is written as a complete phrase by hand. An automatic check fails the build if any English item lacks its French twin.

**3. The journey is data, not pages.**
Lessons and questions live in typed content files. A small engine displays them. Adding a scene never means building a new screen.

**4. One CV model, two outputs.**
The live preview and the PDF both come from the same data. They cannot disagree.

**5. Plan for lost data from day one.**

| Risk | Answer in v1 |
|---|---|
| Safari clears data after 7 days of use without a visit | "Save a copy" and "Open a copy" (a small file). Offered after the first finished section |
| Shared or library computer | "Erase everything on this device", with a clear explanation |
| Old saved data after an update | Version number and automatic upgrade |
| Private browsing or full storage | A friendly notice, never a silent failure |
| Two tabs open | The newest save wins, and the other tab updates |

**Privacy:** the CV never leaves the device. No account, no tracking. That is a real advantage and we should say it on the first screen.

### 7.3 PDF test results

I made four short French test CVs in a temporary folder. I read them back with two tools (`pdf.js` and `pdftotext`) and searched for 11 exact phrases.

| Version | Phrases found (`pdf.js`) | Result |
|---|---|---|
| One column, our font, word splitting **off** | 11 / 11 | ✅ Accents, "œ" and long dashes all survive. 11 KB |
| One column, built-in Helvetica | 11 / 11 | ✅ 3 KB |
| One column, library **default** settings | 10 / 11 | ❌ "particulièrement" became "particulière-" + "ment" |
| Two columns | 11 / 11 | ⚠️ Correct in `pdf.js`. `pdftotext` in layout mode placed the two columns on the same lines |

**What this means**

- Use the library, turn word splitting **off**, and stay in one column.
- Both tools ran the name and the email together on one line. We need clear gaps between blocks, and a test for it.
- The library's PDFs are **not tagged**. Tags are hidden labels that help screen readers (software that reads pages aloud). The library pages I read never mention them. We accept this in v1 and offer "Copy as plain text".
- This was a small test, not a real ATS. At Checkpoint 4 I will run it on complete CVs in both languages.

### 7.4 Sound

A small sound engine makes every sound with the browser's own Web Audio tool, so there are no audio files. It starts only after a tap, because browsers block sound before that. It has one volume control and one off switch, and the choice is remembered.

### 7.5 Readiness for later checkpoints

| Item | Status |
|---|---|
| Node 24, npm, pnpm, Git | ✅ Installed |
| Vercel connection | ✅ Working |
| Vercel ↔ GitHub link | ⚠️ Linked, but access is limited. The new repository may need to be allowed |
| GitHub command-line tool (`gh`) | ❌ Not installed. We need it, or you create an empty repository on github.com |

Nothing here blocks Checkpoint 2.

---

## 8. Flagship feature: finding your skills and past tasks

*Added after your addendum. This is the hardest moment for our users, so it gets its own section.*

Most people cannot answer "What did you do day to day?". They forget, or they think it was "just my job". This section looks at proven ways to bring those memories back without AI. It compares five card mechanics and picks one loop. It ends with three walkthroughs in English and French.

### 8.1 The short answer

**Recommended loop: one card, four moves.** The user works with a single object, a task card, that changes as they go.

1. **Pick your world.** Big illustrated tiles: "Shops, cafés and restaurants", "Office and admin", "School, clubs and first jobs"… One tap.
2. **Sort the deck.** One card at a time: *"Not me"*, *"Did this"* or *"Did this a lot!"*. Three big buttons, always visible. Swiping is a shortcut, never required.
3. **Level it up.** On a card you did, tap one to three coloured chips (*How often? For whom? With what?*). The card upgrades into a CV line in front of you.
4. **Flip it.** The card turns over and shows what recruiters call the skill: *"Add to my CV"*, *"Not now"* or *"Not sure it counts"*.

This is the Scene → Moment → Proof → Mirror method from section 4.3, made tactile. Each move uses the mechanic that does that job best (section 8.5).

**Why not a single mechanic?** Swiping alone is fast but writes no CV line. Flipping alone gives everyone the same sentence. The builder alone is slow to start. Together, each one covers another's weak spot.

### 8.2 Recognition over recall: bringing real memories back

| Technique | Evidence | What we do |
|---|---|---|
| **Show, don't ask** | Recognising something is easier than recalling it. It is a core usability principle (Nielsen Norman Group) 🟢 | Every task appears as a card to recognise. Nobody has to type to find a task |
| **Rebuild the scene first** | The Cognitive Interview, used by police, asks people to picture the place before they answer. A meta-analysis of 46 articles found a large rise in correct details and a small rise in errors 🟢 | Each deck opens with one line: *"Picture a busy Saturday at the counter."* The small rise in errors is why every claim is confirmed later |
| **Walk through a typical day** | The Day Reconstruction Method has people rebuild a day as a series of scenes, "like a film", to reduce memory bias 🟢 | An **"I'm stuck"** helper replays a shift: opening, the rush, a quiet moment, closing. Each scene brings up 2 or 3 cards |
| **Specific moments, not traits** | The Critical Incident Technique, a classic job-analysis method, records specific behaviours instead of opinions 🟢 | Cards describe moments (*"Someone was upset and you calmed things down"*), never traits (*"You are patient"*) |
| **Everyday words first, HR words after** | My recommendation, based on the rows above 🟡 | The front of a card is how a friend would say it. The recruiter's term appears only after the flip |

**Where the cards come from.** Canada's official occupation list (NOC 2021) has about 5,600 duty lines for 516 occupations, in English and in French. I downloaded both files and checked them. For cashiers, the duties include "Greet customers" and « accueillir les clients ». The data is free to reuse under the Open Government Licence – Canada. We use it as raw material, not as finished text:

- Its duties describe a job, not what one person did well. We rewrite each one into a card front and a CV line.
- Its French is Québec French: shelves are « tablettes ». In France they are « rayons ».
- A new version, NOC 2026, is in preparation. We record which version each card came from.

### 8.3 Turning "normal work" into value

Our users underrate what they did. Imposter feelings are common: a systematic review found rates from 9% to 82%, depending on how they were measured 🟢. In large experiments, women described their own performance less favourably than men who performed equally well, even with nothing to gain 🟢.

| Technique | How it looks in the app | Evidence |
|---|---|---|
| **Look at it from the outside** | *"Imagine someone else did exactly this. Would you call it a skill?"* | Thinking about yourself from a distance (by name, or as "you") helped people handle stress in a series of studies 🟢. Using it to judge your own skills is my extension 🟡 |
| **Ask what would have gone wrong** | *"If you hadn't been there, what would have gone wrong?"* | My design idea. Not tested 🔴 |
| **Spot trust signals** | Cards such as *"You were given the keys, the till, or new people to train"* | Recruiters read trust as reliability. My recruiter assessment 🟡 |
| **Turn duties into examples** | Chips add who, how often and with what to a plain duty | Job Bank Canada advises giving your best examples and adding numbers where you can 🟢 |
| **Confident by default, never inflated** | The strong, accurate wording comes first. Nothing appears that the user did not pick | The self-promotion study above 🟢. Job Bank also advises against overstating 🟢 |

**The "Not sure it counts" button** sits on the back of every card. It asks the outside-view question above, then lets the user decide. It never pushes for a yes: "Leave it out" is just as big.

### 8.4 Context without metric anxiety

Recruiters like numbers, but our users rarely know sales figures or percentages. They don't need them. A believable line needs **one to three pieces of context**, taken from this list:

| Context | Chips (EN) | Chips (FR) |
|---|---|---|
| How often | Now and then · A few times a week · Every shift | De temps en temps · Plusieurs fois par semaine · À chaque quart de travail (CA) / À chaque service (FR) |
| How many | About 20 · About 50 · 100 or more a day | Environ 20 · Environ 50 · 100 ou plus par jour |
| For whom | Customers · Coworkers · Children · Older people | La clientèle · Des collègues · Des enfants · Des personnes âgées |
| Team | On my own · Team of 2 to 5 · Team of 6 or more | En autonomie · Équipe de 2 à 5 personnes · Équipe de 6 personnes ou plus |
| Tool | Till or card machine · Excel · Canva · Phone and email | Caisse ou terminal de paiement · Excel · Canva · Téléphone et courriel (CA) / e-mail (FR) |
| Conditions | During the rush · At night · In two languages | Pendant l'achalandage (CA) / Aux heures d'affluence (FR) · De nuit · En deux langues |
| Trust | Trusted with keys · Trained new people · Asked back next season | Responsable des clés · Formation des nouvelles recrues · Réembauche la saison suivante |
| Result, in words | Fewer complaints · The line kept moving · Nothing got lost | Moins de plaintes · Service fluide · Aucun oubli |

**Rules**

- **Ranges and "about", never invented precision.** Precise numbers make a speaker seem more confident 🟢. That is exactly why we never invent them. "About 80" is honest and specific. "Lots" is vague.
- **"I don't know" is always a chip.** The line still works without a number.
- **Three chips at most.** A line with every chip becomes a run-on sentence.
- **Points never reward bigger claims.** "Not me" moves the progress bar as much as "Did this a lot!".

### 8.5 Five card mechanics compared

**What I found in Mobbin and UXkin**

| Pattern | What I saw | What we take |
|---|---|---|
| Relatable statement card | [Me+][m18]: an illustrated card with one everyday statement and big **No** and **Yes** buttons | Our card front. Buttons, not gestures |
| Swipe with visible buttons | [Google Photos][m19]: swipe right to keep, plus delete and keep buttons under the photo | Swiping is a shortcut. The buttons always work |
| First-time swipe hint | [Talabat][m20]: "Swipe right to add". [Tinder][m21]: "Left to pass", shown over the first card | One hint, on the first card only |
| Undo | [Plenty of Fish][m22]: an undo button among four choice buttons | **Undo last card**, always |
| Tap to flip, with counters | [Quizlet][m23]: "Tap the card to flip", with a count on each side for *Still learning* and *Know*. [The full flashcard flow][m24] ends with "Way to go!" | Flip for the skill reveal. Show the piles growing |
| Both sides at once | [CapWords][m25]: the French word on top and the English meaning below, on one card | Our **reduced-motion version** of the flip: no turn, both halves visible |
| Tap to reveal | [Deepstash][m26]: "Tap to reveal the idea". [Nibble][m27]: "Tap the card to see the image", with stars and a level | The reveal is a tap, never a timer |
| Illustrated tiles | [Brink][m28]: bright tiles that show a tick when chosen. [Amazon][m29]: illustrated answer tiles, each with a one-line meaning | "Pick your world" and the scenario tiles |
| Playful prompts | [Numo][m30]: "Describe your personality", as fill-in-the-blank prompt cards | Light humour in deck intros |
| Chips with a goal | [Joi][m31]: habit chips with "Add 5 habits" as the goal | "Add 1 to 3 details" above the chips |
| Unlock, then choose | [Swarm][m32]: "You unlocked…", then **Add to my check-in** or **Not now** | "Add to my CV" or "Not now" after the flip |
| Unlock progress | [Duolingo][m33]: a card that unlocks a quest reward | Folio gains a fold for each finished section (section 5.4) |
| This-or-that tiles | [UXkin: Tinder profile quiz][u6]: two emoji tiles at a time, then a results card | Quick soft-skill tiles, then a summary card |

*UXkin again had few matches: "swipe cards" returned payment-card screens, and "flashcards" returned no study flows. Mobbin did most of the work.*

**Scores.** These are my assessments, to test with users 🟡. 1 is poor and 5 is excellent.

| Mechanic | Light on the brain | Fun | Speed to first win | Accessible | Clean to build with Motion | Honest, personal CV lines |
|---|---|---|---|---|---|---|
| **1. Flip cards** | 4 | 4, fades with repetition | 4 | 3 | 5 | 2 |
| **2. Swipe deck**, three choices | 5 with buttons | 5 | 5 | 3 | 4 | 2 |
| **3. Level-up builder** | 3 | 5 | 3 | 5 | 3 | 5 |
| **4. "Pick your superpower" tiles** | 3 | 4 | 3 | 5 | 5 | 2 |
| **5. Day replay** (my addition) | 4 | 3 | 2 | 5 | 5 | 4 |

**Strengths and weaknesses**

- **Flip cards.** Satisfying, and two taps to a result. But the back shows a fixed phrase, so every user gets the same line. A 3D turn can make some people dizzy. Screen readers may also read the hidden side unless we hide it properly. **Best job: the reveal** ("Recruiters call this…").
- **Swipe deck.** The fastest way to build momentum, one decision at a time. It has two risks. First, a swipe drags the card, and the accessibility standard (WCAG 2.2) requires a simple tap alternative to dragging. Second, speed can push people into saying yes too fast, or into rejecting more and more. In an online dating study, people grew more rejecting as they saw more profiles 🟢. **Best job: sorting**, in short rounds of 6 to 10 cards.
- **Level-up builder.** The only mechanic that writes a *personal* CV line. People value what they helped build, but only when they finish it 🟢 (the IKEA effect). So every level-up ends in a finished line. It asks for more thought, so we show one row of chips at a time. **Best job: turning a task into a CV line.**
- **"Pick your superpower" tiles.** Feels like a fun personality quiz. But what someone *would* do is not proof of what they *did*. Under our two-signal rule (section 4.3), a tile counts as one signal and is never enough alone. **Best job: choosing a world, and spotting soft skills.**
- **Day replay.** Built on real episodes, so the answers are honest. But it adds steps before the first win. **Best job: the optional "I'm stuck" helper.**

**Verdict: use all five, each for one job, on the same card.** The swipe deck gives momentum. The builder gives quality. The flip gives the "aha". The tiles give a fun way in, and the replay helps people who are stuck. The user learns one object, the card, not five separate games.

### 8.6 The loop in detail

| Move | What the user does | What we store | Feedback | Without motion or a mouse |
|---|---|---|---|---|
| **1. Pick your world** (tiles) | Taps 1 or 2 worlds, or "Not sure", which opens the universal deck | Chosen decks | Tile shows a tick. Soft click | Tiles are toggle buttons: Tab and Space work |
| **2. Sort** (swipe deck) | 6 cards in the first round, then rounds of 8 to 10 | "Not me", "Did this" or "A lot" for each card | Card slides onto its pile. Pile count goes up. Soft pop | Three buttons, plus the arrow keys. With reduced motion, the card fades and the count updates |
| **3. Level up** (builder) | Picks 1 to 3 chips, one row at a time. "I don't know" is always there | Chosen chips | Chip moves into the card. The text upgrades. A rising tick for each chip | Chips are toggle buttons. Screen readers announce the new line. With reduced motion, the text swaps instantly with a highlight |
| **4. Flip** (flip card) | Reads the skill names, then "Add to my CV", "Not now" or "Not sure it counts" | Confirmed skills, with the signals behind each one | Card turns. A paper sound. The line lands on the CV with the two-note chime | The flip is a real button. The hidden side is hidden from screen readers. With reduced motion, both halves show at once |
| **Help: "I'm stuck"** (day replay) | Replays a typical shift in 4 short scenes | Nothing new. It reorders the deck | None | Plain step-by-step screens |

- **Timing goal:** the first CV line in under two minutes, in about a dozen taps. This is an estimate to test.
- **Points:** a sorted round is one step (+10 XP). A levelled-up card is one step (+10 XP). There is no bonus for "A lot" or for claiming more, so the game never rewards exaggeration.
- **Order inside a deck:** the most common tasks come first, so the first round brings quick yeses. A deck holds 12 to 15 cards. After each round: "Show me more" or "That's enough for now".
- **Sound:** a different soft cue for each pile, never a buzzer for "Not me". Sound stays off until the user turns it on (section 5.5).
- **Building it with Motion.** Swipe: a card dragged sideways that tilts with the finger, decided by distance or speed on release. Flip: a turn on the vertical axis with the back face hidden. Level-up: layout animations as chips join the card. Motion's documentation covers all three. Its site-wide reduced-motion setting is off by default (`reducedMotion: "never"`), so we must set it to follow the device (`"user"`).

### 8.7 Starter decks

Five starter decks and one universal deck. Nobody hits a dead end: if their job is not listed, the universal deck still works.

| Deck (EN / FR) | Covers | Example card (EN) | Example card (FR) |
|---|---|---|---|
| **Shops, cafés and restaurants** / Commerces, cafés et restaurants | Retail, hospitality, food | "Someone was upset, and you calmed things down." | « Une personne était contrariée, et vous avez apaisé la situation. » |
| **Office and admin** / Bureau et administration | Reception, admin, data entry | "You kept everyone's calendar straight." | « C'est vous qui teniez les agendas de tout le monde à jour. » |
| **Digital and creative** / Numérique et création | Social media, design, video, websites, tech help | "Friends or family asked you to fix their tech." | « Vos proches vous demandaient de régler leurs problèmes d'informatique. » |
| **School, clubs and first jobs** / École, clubs et premiers emplois | Group projects, sports, volunteering, summer jobs | "You helped organize an event." | « Vous avez aidé à organiser un événement. » |
| **Caring and family** / Soins et famille | Childcare, older relatives, translating for family | "You filled in forms or translated for your family." | « Vous avez rempli des papiers ou traduit pour votre famille. » |
| **Universal: things almost everyone has done** / Universel : ce que presque tout le monde a fait | Transferable skills | "People came to you when things got chaotic." | « On venait vous voir quand c'était le chaos. » |

**The universal deck starts with:** calming someone who was upset · showing a new person how things work · fixing something that kept going wrong · keeping track of money, stock or schedules · covering for someone at short notice · explaining something complicated simply · translating or helping someone with a language · being trusted with keys, cash or opening up.

**Each card links to skills, both soft and hard.** "You handled payments" points to *Cash handling* (hard) and *Accuracy* (soft). A skill is offered once it has two signals, at least one of them a real action (section 4.3). A sorted card is a real action. A chip that shows repetition or responsibility is proof. A scenario tile is a "what would you do" signal.

**Size for v1:** about 12 cards per starter deck and 16 universal cards, so about 76 cards. Each card has English and French versions, Canada and France variants where needed, and 2 or 3 chip rows. This replaces the "8 life scenes" in the v1 scope (section 9). It also adds Office and Digital decks for people who already have some work history.

### 8.8 From cards to CV lines in two languages, without AI

**The rule:** people write everything in advance. The app only picks and assembles pieces that were written to fit together.

**How a line is built**

- Each card has its own sentence pattern in each language, written by hand. English and French patterns can put the pieces in a different order.
- Each chip stores the few grammatical forms a sentence might need. "Every day" also stores "daily". « Au quotidien » also stores « quotidien » and « quotidienne ».
- The pattern picks the form that fits. The pattern's author knows the main noun, so French agreement is settled in advance: « Gestion **quotidienne** des agendas ».
- Numbers are the only free values, always written as digits: "about 80" / « environ 80 ».
- Tools carry their full phrase in each language: "using Excel" / « au moyen d'Excel ». The app never joins « de » and « Excel » on its own.
- A test produces **every** combination for every card. A French reader checks all of the first deck and a sample of the rest.

This keeps decision 2 of section 7.2, "never glue French words together": pieces are joined only where a person wrote and checked the join.

```ts
// Sketch for discussion. Not application code.
type TaskCard = {
  id: string                         // 'universal.calm-upset-person'
  decks: DeckId[]                    // a card can sit in several decks
  front: Text                        // everyday words: "Someone was upset…"
  chipRows: ChipRowId[]              // the user picks 1 to 3 chips in total
  pattern: { en: { past: string; present: string }; fr: Text }  // "Calmed upset customers{often}{result}"
  skills: { skillId: string; kind: 'soft' | 'hard' }[]
  source?: { list: 'NOC'; version: '2021 v1.0'; code: string }  // e.g. '65100' (cashiers)
}
type Text = { en: string; fr: string | { CA: string; FR: string } }  // Canada/France split only if needed
```

**Writing style for each language**

| | English | French |
|---|---|---|
| Task lines | Past-tense action verb for past roles ("Served"). Present tense for a current role ("Serve") | Noun of action ("Accueil", "Gestion"). It has no tense and no gender agreement |
| People | Plain nouns ("customers") | Gender-neutral nouns where possible: « la clientèle », « les membres de l'équipe », « les personnes » |
| Skills list | Short noun phrases: "Conflict resolution" | Short noun phrases: « Résolution de conflits » |
| Tone | Punchy, no "I" | Natural, no « je », no English words where a common French one exists |

ESCO often writes skill names as actions ("manage…" / « gérer… »), and the NOC writes duties as infinitives (« accueillir les clients »). OQLF accepts both nouns and infinitives in CV lines. For the reasons in section 3.5, we turn both into nouns.

**Canada and France use different words**

| Meaning | Canada (Québec) | France |
|---|---|---|
| Customer service | Service à la clientèle | Relation client |
| Cash handling | Manipulation d'argent | Tenue de caisse |
| Busy periods | Périodes d'achalandage | Heures d'affluence |
| Weekend | Fin de semaine | Week-end |
| Shift | Quart de travail | Poste ou service |
| Shelves | Tablettes | Rayons |
| Email | Courriel | E-mail |

**Sources for the libraries**

| Source | What it gives us | Languages | Licence |
|---|---|---|---|
| NOC 2021 (Canada) | About 5,600 duty lines for 516 occupations, in both languages | English, Québec French | Open Government Licence – Canada |
| ESCO (European Union) | Standard skill names, useful as ATS keywords | 28 languages, including France French | Free reuse, with credit |
| O*NET (United States) | Detailed task statements, to check we haven't missed common tasks | English only | CC BY 4.0 |

**How a claimed card reaches the PDF.** A claimed card is saved as a `moment` in the CvState sketch (section 7.2): the card's id plus the chosen chips. Each time the CV is shown or exported, the line is rebuilt in the CV's language and for its country. So the same taps give an English CV, a Québec French CV and a France French CV. Lines marked "A lot" come first, with at most 4 lines per experience. Confirmed skills go to the Skills section. The PDF then follows the rules in section 3.4.

### 8.9 Three walkthroughs, in English and French

The people are invented. French buttons: « Pas moi », « Je l'ai fait », « Souvent ! ».

**Walkthrough 1: Amina, 19, weekend job in a Montréal café**

| Step | English | Français (Canada) |
|---|---|---|
| Pick a world | Taps **Shops, cafés and restaurants** | Touche **Commerces, cafés et restaurants** |
| Folio sets the scene | "Picture a busy Saturday at the counter." | « Imaginez un samedi achalandé au comptoir. » |
| Sort 6 cards | "Someone was upset, and you calmed things down." → **Did this a lot!** · "You handled cash and card payments." → **Did this a lot!** · "You opened or closed the shop." → **Not me** · three more | « Une personne était contrariée, et vous avez apaisé la situation. » → **Souvent !** · « Vous vous occupiez de la caisse et du terminal de paiement. » → **Souvent !** · « Vous ouvriez ou fermiez le commerce. » → **Pas moi** · trois autres |
| Level up card 1 | How often? **A few times a week** · When? **During the weekend rush** · Result? **The line kept moving** | Fréquence ? **Plusieurs fois par semaine** · Quand ? **Pendant l'achalandage de la fin de semaine** · Résultat ? **Service fluide** |
| CV line | *Calmed upset customers a few times a week during the weekend rush, keeping the line moving* | *Désamorçage de situations tendues avec la clientèle, plusieurs fois par semaine, pendant l'achalandage de la fin de semaine, sans ralentir le service* |
| Level up card 2 | How many? **About 80 a day** | Combien ? **Environ 80 par jour** |
| CV line | *Processed cash and card payments for about 80 customers a day* | *Encaissement des paiements en espèces et par carte pour environ 80 personnes par jour* |
| Flip | "Recruiters call this: **Conflict resolution · Customer service · Cash handling**" → **Add to my CV** | « En recrutement, on appelle ça : **Résolution de conflits · Service à la clientèle · Manipulation d'argent** » → **Ajouter à mon CV** |

**Same taps, France French CV:** *Désamorçage de situations tendues avec la clientèle, plusieurs fois par semaine, aux heures d'affluence du week-end, sans ralentir le service.* Skills: *Résolution de conflits · Relation client · Tenue de caisse.*

About 14 taps and no typing.

**Walkthrough 2: Karim, 34, office assistant who thinks "I just answered emails"**

| Step | English | Français (Canada) |
|---|---|---|
| Pick a world | Taps **Office and admin** | Touche **Bureau et administration** |
| Sort | "You kept everyone's calendar straight." → **Did this a lot!** · "You fixed something that kept going wrong." → **Did this** · more cards | « C'est vous qui teniez les agendas de tout le monde à jour. » → **Souvent !** · « Vous avez réglé un problème qui revenait sans cesse. » → **Je l'ai fait** · d'autres cartes |
| Level up card 1 | For whom? **A team of 8** · With what? **Outlook** · How often? **Every day** | Pour qui ? **Une équipe de 8 personnes** · Avec quoi ? **Outlook** · Fréquence ? **Au quotidien** |
| CV line | *Managed daily calendars and meeting schedules for a team of 8 in Outlook* | *Gestion quotidienne des agendas et des réunions d'une équipe de 8 personnes dans Outlook* |
| Level up card 2 | What was it? **Shared files and folders** · Result? **Fewer lost files** | De quoi s'agissait-il ? **Les dossiers partagés** · Résultat ? **Moins de fichiers égarés** |
| CV line | *Reorganized the office's shared folders, reducing time spent looking for lost files* | *Réorganisation des dossiers partagés du bureau, ce qui a réduit le temps perdu à chercher des fichiers égarés* |
| Flip | "**Organization · Calendar management · Microsoft Outlook**" → Karim taps **Not sure it counts** | « **Sens de l'organisation · Gestion d'agendas · Microsoft Outlook** » → Karim touche **Ça compte vraiment ?** |
| Folio | "Imagine someone else did exactly this. Would you call them organized?" → **Yes, fair** → added | « Imaginez qu'une autre personne ait fait exactement ça. Diriez-vous qu'elle est organisée ? » → **Oui, c'est vrai** → ajouté |

These lines are the same in France French: none of their words differ between the two countries. About 16 taps and no typing.

**Walkthrough 3: Léo, 17, no job yet, plays on the school basketball team**

| Step | English | Français (Canada) |
|---|---|---|
| Pick a world | Taps **School, clubs and first jobs** | Touche **École, clubs et premiers emplois** |
| Sort | "You showed someone new how things work." → **Did this a lot!** · "You helped organize an event." → **Did this** · "You had a summer job." → **Not me** | « Vous avez montré à une nouvelle personne comment les choses fonctionnent. » → **Souvent !** · « Vous avez aidé à organiser un événement. » → **Je l'ai fait** · « Vous avez eu un emploi d'été. » → **Pas moi** |
| Level up card 1 | Who? **New team members** · When? **Each season** | Qui ? **Les nouveaux membres de l'équipe** · Quand ? **À chaque saison** |
| CV line | *Showed new team members the club's drills and routines at the start of each season* | *Initiation des nouveaux membres de l'équipe aux exercices et aux routines du club, en début de saison* |
| Level up card 2 | Which event? **End-of-year party** · How many people? **About 200** | Quel événement ? **Fête de fin d'année** · Combien de personnes ? **Environ 200** |
| CV line | *Helped organize the school's end-of-year party for about 200 people* | *Participation à l'organisation de la fête de fin d'année de l'école, pour environ 200 personnes* |
| Superpower tile | "Your group project is due Friday. Nobody has started. What do you do first?" → **Make a plan and split the work** | « Votre travail d'équipe est à remettre vendredi. Personne n'a commencé. Que faites-vous d'abord ? » → **Faire un plan et répartir le travail** |
| Flip | "**Mentoring · Planning and organization**" → **Add to my CV** | « **Mentorat · Planification et organisation** » → **Ajouter à mon CV** |

Why these two skills: *Mentoring* has a real action (card 1) and proof ("each season"). *Planning* has a real action (the party) and the tile. Léo's lines go under Experience, as "Team member, school basketball team". Unpaid experience counts (section 3.1).

### 8.10 What Checkpoint 2 will define

Following your addendum, the PRD and SDD will set out:

- the exact data schema for decks, cards, chips, sentence patterns, skill links, Canada/France variants and sources;
- the starter taxonomy: every deck, card and skill link, written EN and FR side by side in the content bible;
- the Motion specification for each move (distances, speeds, springs), with its sound cue;
- accessibility fallbacks: keyboard map, screen-reader announcements, reduced-motion versions, and no time limits;
- the path from claimed cards to the live preview and the ATS-friendly PDF, with tests that every combination reads correctly in both languages.

---

## 9. Method recommendation: combine all three, and add a content bible

| Method | Good at | Weak alone because |
|---|---|---|
| **MVP scope** | Saying no | Does not say *how* it should feel or work |
| **PRD** (what we build and for whom) | User journeys, rules, success criteria | Leaves technical gaps, which an AI coder fills with guesses |
| **SDD** (how it is built, precisely) | Data shapes, components, tests | Can describe the wrong product perfectly |

**Recommendation: combine them, but keep them lean.** Claude Code works best with short, exact documents that do not contradict each other. A 60-page PRD would hurt.

I also recommend a **content bible**. This app has two languages, eight lessons and dozens of phrases. If the content is invented during coding, French quality and tone will suffer.

```
docs/
  01-research-and-analysis.md   this file
  02-PRD.md                     users, journey, rules, game economy, MVP in/out list, success criteria
  03-content-bible.md           every lesson, card, chip, phrase, skill and mascot line, EN + FR side by side
  04-SDD.md                     architecture, data schema, components, i18n, sound, PDF, design tokens
  05-build-checklist.md         small tasks, each with a "done when…" test
CLAUDE.md                       house rules for Claude Code (tone, no red, no AI, EN/FR parity)
```

**How they connect:** each PRD rule gets a number (for example `R-12`). The SDD says how it is met. The checklist says how it is tested. Nothing gets lost between documents.

### Proposed v1 scope

| In v1 | Later (v1.1+) | Never |
|---|---|---|
| Full journey in EN and FR | Word (.docx) export | Fear-based messages |
| 8 micro-lessons | More CV styles | Paywall at download |
| 5 starter decks and 1 universal deck, about 76 cards | Tailoring to a job ad | Photo or age fields |
| 24 soft skills, about 60 hard skills | Cover letters | Selling personal data |
| XP, step streak, 4 milestones, sound, calm mode | Accounts and sync | |
| Live preview, one CV layout, PDF, plain-text copy | A third language | |
| Save a copy / Open a copy / Erase | Reminders, if the user asks | |
| Canada and France presets | Other countries | |

**Starter decks** (section 8.7): shops, cafés and restaurants; office and admin; digital and creative; school, clubs and first jobs; caring and family; plus a universal deck. Volunteering, sports and translating for family sit inside these decks.

### Proposed journey

| # | Stage | What appears on the CV | Why here |
|---|---|---|---|
| 0 | Welcome: language, sound, where you apply | Paper size and language | Two easy taps |
| 1 | About you | Name and contact | A visible win in the first minute |
| 2 | What you've done | Experience lines | The heart of the app. Pick a world, sort cards, level up, flip (section 8) |
| 3 | What you're good at | Skills | Mostly *found* in stage 2 already |
| 4 | What you've learned | Education | Simple facts, a rest for the brain |
| 5 | Little extras | Languages, certificates | Short and optional |
| 6 | Your intro | Profile | **Last on purpose.** Built from earlier answers |
| 7 | Ready to fly | Check and download | A friendly checklist, then the PDF |

The CV can be downloaded from stage 2 onwards. Nobody has to "finish the game" to get their document.

**Target:** about 35 short steps, 25 to 40 minutes in total, over one to five sittings. This is a design goal. We must test it.

---

## 10. Decisions for you

If you simply approve, I will use the recommended option for each.

| # | Decision | My recommendation |
|---|---|---|
| 1 | Documents | PRD (with MVP scope) + content bible + SDD + checklist |
| 2 | Streaks | Inside a sitting, plus "days you showed up". Never resets |
| 3 | Mascot | Folio, the blank page that becomes an origami bird |
| 4 | Countries in v1 | Canada (default) and France, chosen separately from language |
| 5 | Sound at first visit | Off, with a visible switch |
| 6 | "Save a copy" file | In v1, because of the Safari risk |
| 7 | Wording | "Small step" / "petit pas" instead of "baby step" |
| 8 | Downloads | PDF and plain-text copy now. Word later |
| 9 | French form of address | "Vous", kept warm and light. It suits adults of every age and both countries |
| 10 | Skill-finding loop | One card, four moves: pick a world, sort with three buttons (swiping optional), level up with chips, flip to see the skill |
| 11 | Starter decks | 5 starter decks plus a universal deck, about 76 cards. Québec wording first, with France wording where words differ |

---

## 11. Risks and open questions

| Risk | Level | Plan |
|---|---|---|
| French sounds translated | High | Written in French first where possible. A test prints every card combination for review. Please plan for a native reader before launch |
| Content volume is underestimated | High | The content bible comes before code. We cut scenes, not quality |
| CVs all sound alike | Medium | Personal details in every line, several wordings |
| People pick things that are not true | Medium | "Is this true for you?", ranges, two-signal rule |
| Fast sorting makes people claim too much, or reject real tasks | Medium | Short rounds, common cards first, no points for bigger claims, undo, and a yes before anything reaches the CV |
| A flip or swipe makes someone dizzy, or needs a mouse | Medium | Buttons always work, reduced-motion versions, full keyboard use (section 8.6) |
| The game distracts from the CV | Medium | Four milestones only, calm mode, download at any time |
| Lost progress | Medium | "Save a copy" and clear messages |
| We cannot measure success, because we track nothing | Medium | Test with 5 or 6 people: at least 2 with ADHD, 2 first-time seekers, 2 non-native speakers. One person can count in two groups |

**How we will know v1 works.** A person who has avoided their CV finishes a downloadable page, says it is true, and did not feel judged.

---

## 12. Sources

**CV rules and ATS**
[Job Bank Canada: write a good resume](https://www.jobbank.gc.ca/findajob/resources/write-good-resume) ·
[Québec.ca: rédiger son CV](https://www.quebec.ca/emploi/trouver-emploi-stage/conseils/preparer-candidature/rediger-curriculum-vitae) ·
[Québec.ca: protect personal information](https://www.quebec.ca/emploi/trouver-emploi-stage/conseils/proteger-renseignements-personnels) ·
[OQLF: CV advice](https://vitrinelinguistique.oqlf.gouv.qc.ca/22593/la-redaction-et-la-communication/redaction-administrative-et-commerciale/curriculum-vitae/conseils-pour-la-redaction-du-curriculum-vitae) ·
[OQLF: chronological CV](https://vitrinelinguistique.oqlf.gouv.qc.ca/22797/la-redaction-et-la-communication/redaction-administrative-et-commerciale/curriculum-vitae/redaction-du-curriculum-vitae-chronologique) ·
[OQLF: useful verbs](https://vitrinelinguistique.oqlf.gouv.qc.ca/24847/la-redaction-et-la-communication/redaction-administrative-et-commerciale/curriculum-vitae/liste-de-verbes-utiles-a-la-redaction-du-curriculum-vitae) ·
[France Travail: ATS advice](https://www.francetravail.fr/candidat/vos-recherches/preparer-votre-candidature/cv-lettre-de-motivation-e-mail/logiciels-de-recrutement-ats-ada.html) ·
[Service-Public.fr: discrimination at work](https://www.service-public.gouv.fr/particuliers/vosdroits/F1642) ·
[Welcome to the Jungle: photo on a CV](https://www.welcometothejungle.com/fr/articles/photo-cv-candidature) ·
[UK National Careers Service: how to write a CV](https://nationalcareers.service.gov.uk/careers-advice/cv-sections) ·
[Greenhouse: unsuccessful resume parse](https://support.greenhouse.io/hc/en-us/articles/200989175-Unsuccessful-resume-parse) ·
[Enhancv: 25 recruiters on ATS rejection](https://enhancv.com/blog/does-ats-reject-resumes/) ·
[Enhancv: two-column test](https://enhancv.com/blog/two-column-resume-ats-test/) ·
[Jobscan: tables and columns](https://www.jobscan.co/blog/resume-tables-columns-ats/) ·
[HR Dive: the 7.4-second study](https://www.hrdive.com/news/eye-tracking-study-shows-recruiters-look-at-resumes-for-7-seconds/541582/) ·
[The origin of the 75% myth](https://blog.theinterviewguys.com/?p=1967)

**Psychology and learning**
[Writing help and hiring (NBER)](https://nber.org/papers/w30886) ·
[Self-compassion and criticism in adults with ADHD](https://link.springer.com/article/10.1007/s12671-020-01464-w) ·
[Broken streaks](https://udspace.udel.edu/items/42ce576b-8e1f-429a-8541-e29e48dbcfbb) ·
[Emergency reserves for goals](https://anderson-review.ucla.edu/emergency-reserves/) ·
[Head-start (endowed progress) effect](https://www.coglode.com/nuggets/endowed-progress-effect) ·
[Choice overload review](https://www.kellogg.northwestern.edu/faculty/research/detail/2015/when-product-assortment-leads-to-choice-overload-a-conceptual) ·
[Learning by comparing cases](https://doi.org/10.1080/00461520.2013.775712) ·
[Worked examples in maths, a review](https://link.springer.com/content/pdf/10.1007/s10648-023-09745-1.pdf) ·
[Expertise reversal effect](https://en.wikipedia.org/wiki/Expertise_reversal_effect) ·
[Serious games and ADHD in children, a review](https://www.frontiersin.org/journals/psychiatry/articles/10.3389/fpsyt.2025.1605744/full) ·
[Shimmer: ADHD and CV writing](https://www.shimmer.care/blog/adhd-job-hunting-cv-cover-letter-tips) ·
[Adult ADHD, perfectionism and procrastination](https://www.psychologytoday.com/gb/blog/rethinking-adult-adhd/202012/adult-adhd-perfectionism-and-procrastination) ·
[W3C cognitive accessibility guide](https://www.w3.org/TR/coga-usable/) ·
[Duolingo: how the streak builds habit](https://blog.duolingo.com/how-duolingo-streak-builds-habit) ·
[Mobbin: a study of 859 streak designs](https://mobbin.com/blog/streaks-are-about-losing-a-study-of-859-streak-designs.md)

**Skill discovery (section 8)**
[Recognition and recall (Nielsen Norman Group)](https://www.nngroup.com/articles/recognition-and-recall/) ·
[Cognitive Interview, a meta-analysis (Memon, Meissner and Fraser, 2010)](https://doi.org/10.1037/a0020518) ·
[Day Reconstruction Method (Kahneman and others, 2004)](https://pubmed.ncbi.nlm.nih.gov/15576620/) ·
[Critical Incident Technique (Flanagan, 1954)](https://pubmed.ncbi.nlm.nih.gov/13177800/) ·
[Critical Incident Technique explained (Nielsen Norman Group)](https://www.nngroup.com/articles/critical-incident-technique/) ·
[Thinking about yourself from a distance (Kross and others, 2014)](https://pubmed.ncbi.nlm.nih.gov/24467424/) ·
[The gender gap in self-promotion (Exley and Kessler, NBER)](https://www.nber.org/papers/w26345) ·
[Imposter feelings, a systematic review (Bravata and others, 2020)](https://pmc.ncbi.nlm.nih.gov/articles/PMC7174434/) ·
[The IKEA effect (Norton, Mochon and Ariely, 2012)](https://dash.harvard.edu/handle/1/12136084) ·
[A rejection mind-set in online dating (Pronk and Denissen)](https://doi.org/10.1177/1948550619866189) ·
[Precise numbers signal confidence (Jerez-Fernandez and others)](https://doi.org/10.1177/0956797613504301)

**Skill and task libraries**
[NOC 2021 version 1.0 data files (Open Canada)](https://open.canada.ca/data/en/dataset/1feee3b5-8068-4dbb-b361-180875837593) ·
[Open Government Licence – Canada](https://open.canada.ca/en/open-government-licence-canada) ·
[ESCO: download and reuse](https://esco.ec.europa.eu/en/use-esco/download) ·
[O*NET database licence](https://www.onetcenter.org/license_db.html)

**Card motion and accessibility**
[Motion: dragging](https://motion.dev/docs/react-drag) ·
[Motion: site-wide settings, including reduced motion](https://motion.dev/docs/react-motion-config) ·
[Motion: accessibility](https://motion.dev/docs/react-accessibility) ·
[WCAG 2.2: dragging movements](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html) ·
[WCAG 2.2: animation from interactions](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html) ·
[City of Calgary design system: rotating cards](https://summit.calgary.ca/components/marketing-and-storytelling/rotating-cards.html)

**Competitors**
[Job Bank Resume Builder](https://www.jobbank.gc.ca/findajob/resume-builder) ·
[Resume.io pricing](https://resume.io/pricing) ·
[Zety review](https://www.wobo.ai/blog/zety-review/) ·
[Canva templates and ATS](https://atsverification.com/blog/canva-templates-workday-test/) ·
[FlowCV](https://flowcv.com/) ·
[Reactive Resume](https://rxresu.me/) ·
[Europass](https://europass.europa.eu/en/create-europass-cv) ·
[CVDesignR](https://cvdesignr.com/fr) ·
[AiElevateCV](https://aielevatecv.com/)

**Technical**
[Safari's 7-day storage limit (WebKit)](https://webkit.org/blog/10218/full-third-party-cookie-blocking-and-more/) ·
[React-pdf: compatibility](https://react-pdf.org/compatibility) ·
[React-pdf: fonts and word splitting](https://react-pdf.org/fonts) ·
[ESCO skills list](https://esco.ec.europa.eu/en/use-esco) ·
[Canada's Skills for Success](https://www.canada.ca/en/services/jobs/training/initiatives/skills-success.html) ·
[Minimum tap size](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)

[m1]: https://mobbin.com/screens/faf99c88-e9a5-44ef-8e7d-3335018c4781?utm_source=claude&utm_medium=ai-assistant&utm_source_platform=mcp
[m2]: https://mobbin.com/screens/ed5fd27f-19fb-48a9-ae0f-4481e5b7671a?utm_source=claude&utm_medium=ai-assistant&utm_source_platform=mcp
[m3]: https://mobbin.com/screens/f5200842-1447-4757-8f2e-90aa72d1d69a?utm_source=claude&utm_medium=ai-assistant&utm_source_platform=mcp
[m4]: https://mobbin.com/screens/ef9d6413-1e91-4f2c-8317-25d63ceee5bf?utm_source=claude&utm_medium=ai-assistant&utm_source_platform=mcp
[m5]: https://mobbin.com/screens/53d96faf-91a1-4af0-a917-53dc15960836?utm_source=claude&utm_medium=ai-assistant&utm_source_platform=mcp
[m6]: https://mobbin.com/screens/30213eac-1f38-4efe-809f-9eb2d7d33008?utm_source=claude&utm_medium=ai-assistant&utm_source_platform=mcp
[m7]: https://mobbin.com/screens/81b520ac-e864-4e64-bc18-f16caca3b124?utm_source=claude&utm_medium=ai-assistant&utm_source_platform=mcp
[m8]: https://mobbin.com/screens/f332bf9f-b059-4b2d-89aa-c9226ace3557?utm_source=claude&utm_medium=ai-assistant&utm_source_platform=mcp
[m9]: https://mobbin.com/screens/f5881118-ee68-4f94-b0fa-c56e9bffb6f0?utm_source=claude&utm_medium=ai-assistant&utm_source_platform=mcp
[m10]: https://mobbin.com/screens/31fdc425-1a41-4b78-b4e6-762bff0b9306?utm_source=claude&utm_medium=ai-assistant&utm_source_platform=mcp
[m11]: https://mobbin.com/screens/d7d7f00a-f59b-4bf2-acfb-8cb35b147154?utm_source=claude&utm_medium=ai-assistant&utm_source_platform=mcp
[m12]: https://mobbin.com/screens/c628f0cf-ff07-470e-9938-014a1293b175?utm_source=claude&utm_medium=ai-assistant&utm_source_platform=mcp
[m13]: https://mobbin.com/screens/3b18d128-382c-4604-9f98-214c7d239779?utm_source=claude&utm_medium=ai-assistant&utm_source_platform=mcp
[m14]: https://mobbin.com/flows/80ef83ef-f872-4825-b18d-6b193d60a9aa?tab=screens&utm_source=claude&utm_medium=ai-assistant&utm_source_platform=mcp
[m15]: https://mobbin.com/screens/97686e1b-415d-4840-80fd-e439fb0a5202?utm_source=claude&utm_medium=ai-assistant&utm_source_platform=mcp
[m16]: https://mobbin.com/screens/ffcca49f-6b5c-4080-a0af-d1f32cb5153a?utm_source=claude&utm_medium=ai-assistant&utm_source_platform=mcp
[m17]: https://mobbin.com/screens/593c6313-c26a-4b64-93f1-72a59a47b2c8?utm_source=claude&utm_medium=ai-assistant&utm_source_platform=mcp
[m18]: https://mobbin.com/screens/06e4245c-4ef3-41ad-9c98-1a7eb1416b5d?utm_source=claude&utm_medium=ai-assistant&utm_source_platform=mcp
[m19]: https://mobbin.com/screens/fe08f11d-55f0-43b7-a506-2acc10e4bc26?utm_source=claude&utm_medium=ai-assistant&utm_source_platform=mcp
[m20]: https://mobbin.com/screens/c9812978-5743-41ad-bbc5-117e71d3c928?utm_source=claude&utm_medium=ai-assistant&utm_source_platform=mcp
[m21]: https://mobbin.com/screens/c413807e-fb8d-4a3c-997a-4942af4f156a?utm_source=claude&utm_medium=ai-assistant&utm_source_platform=mcp
[m22]: https://mobbin.com/screens/fbbbf1e3-56f3-4f56-a8f5-ad411d771a1b?utm_source=claude&utm_medium=ai-assistant&utm_source_platform=mcp
[m23]: https://mobbin.com/screens/a6fa907d-6b71-4ae5-89d8-0c67e196bd09?utm_source=claude&utm_medium=ai-assistant&utm_source_platform=mcp
[m24]: https://mobbin.com/flows/6e6d62b6-eadd-492e-86bc-8e893d074802?tab=screens&utm_source=claude&utm_medium=ai-assistant&utm_source_platform=mcp
[m25]: https://mobbin.com/screens/6a6db198-c314-44a6-bc3d-8d8beac946b8?utm_source=claude&utm_medium=ai-assistant&utm_source_platform=mcp
[m26]: https://mobbin.com/screens/3daab469-5284-4e39-986a-03fe55e8b846?utm_source=claude&utm_medium=ai-assistant&utm_source_platform=mcp
[m27]: https://mobbin.com/screens/fcea425c-5ec6-4ed4-9387-21b7af733f6e?utm_source=claude&utm_medium=ai-assistant&utm_source_platform=mcp
[m28]: https://mobbin.com/screens/7f0c5e57-6802-4ca4-a9a4-5df8c174f177?utm_source=claude&utm_medium=ai-assistant&utm_source_platform=mcp
[m29]: https://mobbin.com/screens/3ac5a105-8990-4b42-abf7-c3021e32da2c?utm_source=claude&utm_medium=ai-assistant&utm_source_platform=mcp
[m30]: https://mobbin.com/screens/6e7f22ad-5ea3-4586-99f7-ca31348b1f36?utm_source=claude&utm_medium=ai-assistant&utm_source_platform=mcp
[m31]: https://mobbin.com/screens/3aa92646-0fd1-4f01-b1c3-e4588902b6f2?utm_source=claude&utm_medium=ai-assistant&utm_source_platform=mcp
[m32]: https://mobbin.com/screens/eb1f539e-8a9f-4447-9b26-d30415fc03d1?utm_source=claude&utm_medium=ai-assistant&utm_source_platform=mcp
[m33]: https://mobbin.com/screens/2e232372-827c-46f4-828e-9ce42af9d4ad?utm_source=claude&utm_medium=ai-assistant&utm_source_platform=mcp
[u1]: https://uxkin.com/web?pack=w_FmZ9MKzoO0Su
[u2]: https://uxkin.com/apps/a_Jtu7_laLBkYY?platform=ios&screen=s_zXhfOqs5gqGt
[u3]: https://uxkin.com/apps/a_Jtu7_laLBkYY?platform=ios&screen=s_QIfR-U-uAudK
[u4]: https://uxkin.com/apps/a_hteG0t5m6gEW?platform=ios&screen=s_hbvZSFZf132n
[u5]: https://uxkin.com/apps/a_B3scJ3-ZOMbr?platform=ios&screen=s_2O73GhM9_nwd
[u6]: https://uxkin.com/apps/a_L64OxrVmpXLb?platform=ios&journey=j_Qo3O2s_QDf79
