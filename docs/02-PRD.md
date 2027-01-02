# Checkpoint 2a: Product Requirements (PRD)

**Product:** Petit Pas (working name), a playful web app that helps people build a recruiter-ready CV, one small step at a time.
**Date:** 21 December 2026. **Status:** waiting for your review.
**Read with:** [01 Research](01-research-and-analysis.md) (the evidence) · [03 Content bible](03-content-bible.md) (every word) · [04 SDD](04-SDD.md) (how it is built) · [05 Build checklist](05-build-checklist.md) (how it is tested).

**How this document works.** Every rule has a number, such as `R-24`. The SDD says how each rule is met, and the checklist says how it is tested. If two documents disagree, this order wins: PRD for *what*, content bible for *words*, SDD for *how*.

---

## 1. Summary

**The problem.** Writing a CV freezes many people. They face a blank page, forget what they did, and think "that was just my job". Most CV builders hand them a template gallery and a long form.

**Our answer.** A Duolingo-style path of short steps. Short lessons teach what recruiters want. Then people answer by tapping, never by writing essays. Fun cards help them recognise their own tasks and skills. Each answer becomes a real CV line in front of them. At the end they download a clean PDF that recruiting software (ATS, applicant tracking systems) can read, in English or French.

**What makes it different** (research report, section 6.1): lessons before writing, tap-only answers, English and French, no account and no AI.

---

## 2. Who it is for

| Audience | What they need most |
|---|---|
| People with ADHD or executive dysfunction | One small decision at a time, quick wins, no shame, safe breaks |
| First-time job seekers | To learn what counts, and to see that school, clubs and family help count |
| Non-native speakers | Ready, natural sentences, with the meaning shown in their own UI language |

**Four people we design for.** All are invented.

| Person | Situation | Language set-up | What success looks like |
|---|---|---|---|
| **Amina**, 19, Montréal | Weekend café job. Has ADHD. Has started her CV three times | App in French, CV in French, Canada | A one-page CV in one evening, every line true |
| **Karim**, 34, Laval | Office assistant who thinks "I just answered emails" | App in English, CV in French, Canada | Sees his work as skills, and says yes to them |
| **Léo**, 17, Sherbrooke | No paid job yet. Basketball team, school events | App in French, CV in English, Canada | A real CV built from school and club life |
| **Rosa**, 41, Lyon | Back to work after six years caring for family. Spanish is her first language | App in English, CV in French, France | French lines she trusts, with the English meaning under each |

---

## 3. Goals, non-goals and success

**Goals for v1**
1. A person who has avoided their CV finishes a downloadable page, says every line is true, and does not feel judged.
2. The first CV line appears within two minutes of reaching the "Work Experience" stage.
3. One journey gives an English CV and a French CV, for Canada and for France.

**Non-goals for v1:** AI writing, accounts, cover letters, tailoring to a job ad, Word export, more than two languages.

**How we will measure success**

| Check | Target | When |
|---|---|---|
| User test with 5 or 6 people (at least 2 with ADHD, 2 first-time seekers, 2 non-native speakers; one person can count in two groups) | At least 5 finish a one-page CV with one experience (3 or more lines) and 5 or more skills | Before launch |
| Same test: time to first CV line in stage 2 | Median 2 minutes or less | Before launch |
| Same test: "Every line is true for me" | At least 5 say yes | Before launch |
| Same test: "I felt judged at some point" | Nobody says yes | Before launch |
| English/French parity | 100% of content in both languages | Checkpoint 4 |
| PDF text check | All test CVs pass in 2 languages and 4 markets | Checkpoint 4 |
| Accessibility | Keyboard-only journey passes. No serious automated issues. Lighthouse accessibility 95 or more | Checkpoint 4 |
| Speed | Lighthouse performance 90 or more on mobile, for the journey page | Checkpoint 4 |

We track nothing about real users (R-62), so these checks happen in tests and user sessions, not analytics.

---

## 4. Screen rules

| ID | Rule |
|---|---|
| R-01 | One decision per screen |
| R-02 | Each step is designed to take under 60 seconds |
| R-03 | Every question has ways out. Always "Back" and "Skip for now". Choice questions also have "None of these" or "I'm not sure" |
| R-04 | No timers, countdowns or time limits anywhere |
| R-05 | The current part of the progress bar fills as the person goes. Screen readers hear what is left in small numbers ("3 small steps left"), never a total step count |
| R-06 | Typing only for names, places, contact details and an optional custom job title. Never "describe…" questions. Dates use pickers |
| R-07 | The CV preview is never blank. Beside a question, every part of the CV shows from the start, the empty ones too (R-79) |
| R-08 | Tone is warm, light and adult. No baby talk, fear or guilt. We say "small step" and « petit pas » |
| R-09 | No red for mistakes. "Not quite" uses the amber panel with "Try again" and "See answer" |
| R-10 | Folio, the mascot, is never sad, angry or disappointed |
| R-11 | Leaving is always safe. We say "All saved. See you soon!" and never warn about lost progress |
| R-12 | On return, one line says what was done last and what comes next |

---

## 5. The journey

### 5.1 Overview

```
 0 Start  →  1 Name and contact  →  2 Work Experience  →  3 Skills
     →  4 Education  →  5 Languages and Certifications  →  6 Profile  →  7 Download
```

The start screen has one sentence and one main button. The roadmap has its own screen: one path with one glowing next step (research report, section 6.2). Each screen has one job (the user's decision, 22 Dec 2026). On a wide screen, the menu is on the left and the CV map (R-79) sits beside the question. On a phone, a tiny picture of the CV shows the current part, and a tap opens the map in a panel that slides up.

| ID | Rule |
|---|---|
| R-13 | The first run follows stages 0 to 7 in order. Finished stages can be reopened from the path at any time |
| R-14 | Download (PDF and plain text) is possible as soon as the CV has a name and one experience line. Nobody has to finish the game |
| R-15 | Each lesson takes 60 seconds or less, has at most 3 items, and always shows "I know this, skip" |
| R-16 | Lessons compare two examples, give the reason after the choice, and end on a good example |
| R-17 | The intro (profile) is built last, from earlier answers |
| R-79 | **The CV map** (the user's request, 25 Dec 2026). People always see which part of the CV they are filling. Stages carry the CV's own headings. Below 1024 px, where the map is not beside the question, every question names its part ("On your CV: Skills"), and the map shows all the parts in the CV's real order with that one lit. "You are here" stands outside the page with Folio and slides to the part being filled. Every part has a circle: empty, filling up, then a green check. Done, current and not-yet parts differ in text, circle and words, never in colour alone. It follows where the answer goes: tools asked during a job light Skills. Empty parts say what goes there, and "Optional", "Add later" or "We'll write this last" when that helps. One language alone says why it stays off the CV. An earlier part can be opened from the map, then the person comes back. Beside the question, "Your CV" stands above the page, never on it (the user's request, 25 Dec 2026). None of these notes reach the PDF |
| R-80 | **What is left, and what comes next** (the user's request, 25 Dec 2026). Beside the CV map, the progress bar shows the current section only, and one short line says "3 small steps left · Next: Skills". Work Experience counts in three short chunks: the job, your skills, what you did there. The number stays small and is planned so it doesn't go up. "Next" is left out when it isn't known yet or is already lit on the map. No time, no percentage. Smaller screens keep the eight-part bar and the CV button; screen readers hear the line everywhere |
| R-81 | **A menu that folds** (the user's request, 25 Dec 2026). From 1024 px, a button beside the logo makes the left menu smaller: icons only, and the CV beside the question gets wider. The same button brings the names back. The choice is remembered. Every icon keeps its name for screen readers and when pointed at. Phones keep the top bar |
| R-82 | **More below** (the user's request, 25 Dec 2026). When part of a question is hidden under the bottom bar, a "More below" button floats above the bar, on every screen size. A press moves down most of a screen; it goes away at the end. It doesn't move or count on its own |
| R-83 | **Two short intros** (user tests, 26 Dec 2026: people forgot what the questions were about). Work Experience and Skills, the two longest sections, each start with one screen: what comes next, and a drawing. It asks nothing, gives no points and isn't counted in "small steps left". The first shows only before the first experience, the second until Skills is done |
| R-84 | **Every question makes sense on its own** (user tests, 26 Dec 2026). The section's name is above every question, big, on every screen size. With several experiences it also says which one, where there is room. Questions follow the first answer: "What was your job title?", "What was your role as a volunteer?" |
| R-85 | **Answers fly into the CV** (the user's request, 26 Dec 2026). An answer that writes something on the CV sends a small copy into the lit part, which then lights up once. An answer that only guides the next questions stays where it is (R-109). On phones it goes to the tiny CV above the question. Once per pick, under a second, and nothing waits for it. With reduced motion only the light shows; in calm mode, neither While a job is asked about, a picked card can also fly to the live panel, where it stays (R-110). |
| R-86 | **A CV that folds** (the user's requests, 26 Dec 2026). From 1024 px, a button above the CV folds it into a bar on the right edge, as tall as the window, like the left menu. In the bar, the CV is a small sheet of white paper with one short row for each part: an icon, the name, and one short line of the person's own words once something is written there (R-109; drawn grey lines before 29 Dec 2026), so it is clear that this is the person's CV being built. This question's part is lit and shows how far it is, finished parts have a green check, and parts already reached open with a press. Picked answers still fly to the lit part. The same button brings the CV back. The choice is remembered. It starts folded (R-99). Phones keep the panel While a job is asked about, the live panel (R-110) has its own choice, open or folded. |
| R-87 | **The question comes first** (the user's request, 26 Dec 2026). It is the most important thing to read, so its words are the largest on the page and its bubble is tall, on every screen size. When a window is short, the pictures get smaller before the question does |
| R-88 | **A clear top of the page** (the user's request, 26 Dec 2026). From 1024 px, the section's name stands beside the back arrow, with "2 small steps left" on the right. The bar under them has one piece for each small step of the section, so the empty pieces and the words say the same thing. "Next" goes under the bar, where there is room, and its line keeps its place so the question never jumps. The arrow, the bar, Folio and the answers start on the same left edge, on every screen size |
| R-89 | **Three types of skills** (the user's decision, 29 Dec 2026). Practical skills (what I can do), Knowledge (what I know) and Personal skills (how I work). The same names stand between every question about one type and its answers, on the skill list for everyone, and on the CV, where the first is "Tools and practical skills". "Soft skills" is explained once, because job ads use it |
| R-90 | **Cards fit the kind of experience** (the user's decision, 29 Dec 2026). Some cards are written for helping one's own family. In a paid job or as a volunteer, the same card talks about people in general: "Supported older adults", not "an older relative". Family roles (family caregiver, career break, family helper) keep the family words |
| R-91 | **The path explains itself** (the user's request, 29 Dec 2026). Tapping a stop opens it on the same page: one sentence, then two to four small steps, each only a drawing and a name. The next step starts open, one stop is open at a time, and every stage can be read, even one that can't be started yet |
| R-92 | **The path shows the whole process, simply** (the user's requests, 29 Dec 2026). Tapping a small step shows one example and nothing else. A longer version (what we ask, an example, the CV line, and a hint under each name) was tried the same day and dropped: too much to read. Only the three skill types keep a second line (What I can do). One step is open at a time. The same example person, a babysitter, is used in every stage, and the example is what the app writes |
| R-93 | **Three ideas at a glance** (the user's requests, 29 Dec 2026). Just before the first experience, one sheet of a CV shows a real example, with a note beside each of its three parts: something you've done, where and when, what you did there. Before the first question of Skills, the same sheet shows the three types of skills. A highlighter goes over the parts once. With a mouse, pointing at a part dims the others. Nothing is hidden and nothing can be tapped, so it never looks like answers to choose: the only thing to do is Continue. It asks nothing and isn't counted in "small steps left". Three cards that flipped were tried first and dropped the same day: they looked like the answer cards, and flipping them felt like three more steps. **Both sheets are off for now** (the user's decisions, 29 Dec 2026): each section starts with its first question |
| R-94 | **Eight kinds of experience** (the user's request, 29 Dec 2026). S2.1 offers eight plain choices instead of three: a paid job, an internship or placement, self-employed or odd jobs, volunteering, helping your family, a school project, a team or a club, a personal project. "I'm not sure" stays. The next questions use the words of the answer. For family, school and teams, the place (S2.2) is not asked, because the answer already says it. Self-employment, family, school, teams and personal projects get a few suggested roles at S2.3 |
| R-95 | **Every kind of place** (the user's request, 29 Dec 2026). S2.2 offers 18 clear places instead of 10, one idea each, with "Something else" last. Added: hotels, technology, tutoring and camps, childcare, delivery, cleaning, animals, beauty, security. Only the likely ones are shown: 12 for volunteering, 6 for a personal project. Still one or two. **Each place has its own words in the CV's intro.** Before, warehouses, hotels or babysitting borrowed the words of a bigger group ("customer service in shops, cafés and restaurants", "with children and older adults"), which was not true. **It asks for the type of work, not the place** (user tests, 29 Dec 2026): "Where did you work?" made people think of the company, which S2.4 asks for. It is now "What type of work was it?" / « Dans quel domaine avez-vous travaillé ? » Each place also starts with its own tasks (R-111). |
| R-96 | **Folio stands still** (the user's request, 29 Dec 2026). Folio never moves while people read or answer: no loop, no lean towards the mouse, no jump when tapped. Folio moves for about two seconds, once, only when the person achieves something: a round of cards is done, a CV line is finished, a milestone, the CV is ready. Never with reduced motion or calm mode. The light bulb on Folio and the small white dots in the background are gone. Tapping Folio still opens the tip |
| R-97 | **A party for each finished section** (the user's requests, 29 Dec 2026). When a section from 1 to 7 is finished for the first time, the question area clears for under three seconds: a big Folio jumps three times, with a turn in the air, among pencil stars and bits of paper. Under Folio: a check and the section's name, no other words. It is part of the page: no card, nothing to close. A tap or any key skips it, and the next question is already there with the focus in it. Reduced motion: a still, happy Folio for a second and a half. Calm mode: nothing. When the CV gets its name, only the small Folio moves. After every step, the focus moves on by itself: on computers, a step that is one typed field has the cursor in it. On phones the keyboard doesn't open by itself. A pop-up, then a line above the question, were tried and dropped |
| R-98 | **The three types of skills, drawn** (the user's requests, 29 Dec 2026). Each type has a small flat drawing: a toolbox for Practical skills, a book for Knowledge, a heart for Personal skills. One quiet line under every question about one type (R-89), right above the answers, in Work Experience and in Skills, shows the type asked about in colour with its name, and the two others as small grey drawings. It is a sign, not buttons. The same drawings stand beside the three groups on the skill list. A first version, with big characters, coloured bars and "What I can do", was too distracting |
| R-99 | **A calm first screen** (the user's requests, 29 Dec 2026). On a first visit, the left menu and the CV beside the question are both folded, so the question comes first. One press opens each, and the choice is remembered: people who already have a saved CV keep what they had. In the folded menu, the button that opens it stands where the logo was; the logo comes back with the names. The button of the CV is on the left of "Your CV" |
| R-100 | **One clear place to type** (the user's request, 29 Dec 2026). The job title question has one short line, "Not sure? Type what you did.", and the search field right under it, with a clear outline and two examples: a title and a task. No second title above the field; screen readers still get its name. The way out says "Help me name it later" |
| R-101 | **Often in job ads** (the user's request, 29 Dec 2026). On the tools question, up to 6 tools that job ads for this exact role ask for most have a small star. They come first in their own group, and a closed group names them after its star. Until 30 Dec 2026 they stood in a block above the groups; the user found it heavy, so it is a hint now, not one more list. A picked tool shows its check instead of the star. The star is also on "pick your best" (S2.4f, S3.4b), where it helps most. "Suggest for me" (R-78) takes them first, then a mix. One quiet line says what the star means and keeps it honest: "Often in job ads. Pick only what you've really used." The order comes from real, public numbers, with the source and date in the content bible (8.7) and on the credits page; a role without numbers gets no star. The app never says that a tool gets people hired. UX and UI design first, then software and web development, each with its own list. Topics wait: no source with numbers was found |
| R-102 | **The skills you showed** (the user's request, 29 Dec 2026: the flip and the page after it confused people). One screen replaces both. It asks "Which skills do you want on your CV?", says "We found these in your answers", then lists up to 6. (The first title, "What you did shows these skills", was not clear: it told, but didn't ask.) Each row has the skill's name and, under it, the person's own answer that shows it. One tap adds it to the CV, another takes it off. Nothing is ticked in advance. A skill left without a tick is not lost: it comes back on the skill list, which has the same rows. There, the skills on the CV are put in order like the lines (R-23): grab a card, or use the arrows |
| R-103 | **Certificates for your job** (the user's request, 29 Dec 2026). S5.3 first offers up to 8 certificates that go with the roles the person picked, each job in turn. A role with fewer than 3 of its own also gets the ones for everyone, such as first aid; with no known role, only those. "Show me more" adds the others, 10 at a time. Certificates already chosen always show. The lists are ours (bible 13), and are never called "required" or "most asked for" |
| R-104 | **A gentle spelling check** (the user's request, 29 Dec 2026; research in `10-why-cvs-are-hard.md`). It looks only at what the person typed: job titles, places, schools, programs, tools and languages. Never their name, city or contact details. It asks about a word only when it is not a real English or French word and is very close to one we know. It shows on the last checklist (S7.1) and on the full CV, one row for each word: "Change to …" or "Keep it as is". A kept word is never asked about again. Nothing is changed without a tap, and nothing blocks the download. It works on the device: no request, no AI |
| R-105 | **The United States** (the user's request, 29 Dec 2026; research in `13-cv-rules-by-country.md`). A fourth choice at S0.2. It sets Letter paper, American spelling for everything we write in English, American diplomas and certificates, American examples, and the Social Security number warning. A French CV for the United States uses Québec wording. What the person typed is never respelled. In English, the app then says "resume" instead of "CV", on every screen, in the file name and in the PDF's title; French keeps « CV » |
| R-106 | Replaced by R-116 on 30 Dec 2026. The moments to think back to stay behind "I'm stuck" while the cards are open (R-27): people didn't understand them as a second choice after the cards |
| R-107 | **One real time** (the user's request, 29 Dec 2026; S2 in the same document). When a card gets its details (S2.6), its first question about one event says "Think of one time you did this." Questions about how things usually are ("How often?", "How many a day?") don't, and neither does the optional one about someone's illness |
| R-108 | **Paid or not, it counts** (the user's request, 29 Dec 2026; S3 in the same document). S2.1 says so in one short line, for people who doubt their experience is "real" experience |
| R-109 | **People see what each choice does** (the user's request, 29 Dec 2026: a card flew into the CV, but nobody could tell what it changed). Two kinds of choices must never look the same. **Some guide the next questions:** the kind of experience, the type of work, the tools, topics and strengths picked before the cards. They don't fly, and on the lists where several can be picked, one short line above "Continue" says, after the first pick, what it does and that the person chooses what goes on the CV. **Others write on the CV:** the job title, the tasks, the skills ticked. They fly, and the real words show at once: beside the question, in the open or the folded CV; on a phone, next to the tiny CV, until the next question is answered. A new question always opens at the top of the page, so they are in sight. Screen readers hear them. When a job has more than 4 tasks, the end of the round says that the others are kept In Work Experience, the live panel shows this instead of the line (R-110). |
| R-110 | **The job is built live, beside its questions** (the user's request, 29 Dec 2026: the card you pick should go to the right, stay there, and show how it changes the CV). From the kind of experience to "another one?" (S2.1 to S2.8), a panel opens by itself on the right, even when the CV is folded. **The pick becomes the tab** of a sheet of paper, with its icon and name, and stays. The tab shows only what the person picked, never a guess. Under it is this job only, in the CV's own words. **One spot is lit**: where the next answer goes. A green check marks what the last answer wrote. Before there are tasks, it names the first three this pick leads to, the real ones that come next, and says "You choose what goes on your CV." Skills picked before the cards show there too, as the CV's own lines since 30 Dec 2026 (R-113). They stay until the job is finished. Two words at the top switch between "This job" and "Full CV". It can be folded, and that is remembered for the next jobs only. On phones, the pick takes the place of the tiny CV above the question and stays in sight at S2.1, S2.2 and on the task cards (S2.5); a tap opens the same panel. Work Experience first; other sections only if the user likes it |
| R-111 | **First tasks that fit the type of work** (the user's request, 29 Dec 2026). Fourteen types of work have their own first cards (bible 8.8), so no two start with the same tasks: technology no longer starts like art and design, and warehouses, driving, trades, cleaning, nature and security no longer start with everyday cards. With two types of work, their cards take turns. The role still counts most (R-20), but there a card from another place needs a hands-on skill in common. Nine hands-on skills were added: packing, forklift, deliveries, driving, tools, gardening, animal care, beauty care, and site monitoring |
| R-112 | **A tab for each experience** (the user's request, 30 Dec 2026). With one, the tab is the pick, as in R-110. From two, the live panel has one folder tab for each, named by its job title. A press shows that experience; the question on the page stays, and a green dot marks the one it is about. The next answer brings that one back by itself. While another one is shown, a pencil on each part opens its question. Saving, skipping or Back returns to where the person was. A new role that has its own questions asks them first. What was picked on the page is kept, so nothing is lost by looking elsewhere. From three, only the tab shown has its name in words; the others keep their drawing, with the name for a pointer and for screen readers. On phones, the same tabs are in the sheet |
| R-113 | **Each pick shows its place on the CV** (the user's request, 30 Dec 2026: it wasn't clear how the picked skills change the final CV, and the "pick 8" question seemed gone). In the live panel, tools, topics and people skills are not loose lists any more. They are the CV's own **Skills** section, line by line, in the words the CV will print. The newest pick lights up inside its line. Dots and words under the line say how many places are taken, out of the number in R-78 ("3 of 8 places"). With more picks than places, the line shows a mix that fits, says so, and **"Choose your 8"** opens the R-78 question there and then; stage 3 doesn't ask again unless a later job adds something. The count and the button show only on the line being asked about; the other lines are plain CV text. People can also ignore the button and be asked in stage 3, as before. "I can…" sentences are never printed: the panel shows the task lines they can become, in grey, with "Next, you say which ones you really did." In stage 3, the panel shows the Skills section alone. It stays a preview: only a yes at S3.6 puts a skill on the CV (R-25) |
| R-114 | **A specific title keeps its words and its help** (the user's request, 30 Dec 2026). Before, "DevOps engineer" could stay on the CV and lose the developer questions, or get the questions and lose its words. The title question now holds two answers. **"Your CV will say"** shows the title, live, also in the panel. **"Which job is closest?"** shows up to 5 jobs and "None of these"; it decides the questions, tasks and certificates, never the words on the CV. A real title is kept as typed. A description ("drove a van"), a part of the job's title or a one-word everyday name ("waiter") becomes the job's title, and one tap switches back. The closest job is picked for the person only when there is no doubt ("night nurse", "head chef"), and they can change it. A title the app knows asks nothing more. "None of these" and an answer never given both keep the title, with general questions |
| R-115 | **Specialties** (the user's request, 30 Dec 2026). A more specific title inside a role with a kit. It has the role's questions, tasks and certificates; only the order changes: its own tools and topics, and the groups that hold them, come first, and "Suggest for me" takes them first. Nothing is removed. Its title exists in both languages, with the feminine and masculine in French. Developers first: Android, iOS, mobile, front-end, back-end and games (bible 8.7). The order is our own choice, so **a specialty has no job-ads star** (R-101) until there are real numbers for it. The same goes for a typed title that is not clearly the role itself |
| R-116 | **Did you do anything else?** (the user's request, 30 Dec 2026: the page after the cards was confusing). It asked people to manage the app ("That's a round", "31 cards to go") and offered six buttons. Now it asks one thing about their job: the next five tasks, best fit first, as a list to tick. A tick goes on the CV at once, and a second tap takes it off. "Continue" always works, with nothing ticked too, so there is no "Skip for now" beside it. "Show me more" adds five under the list, so nothing moves under a tap. When the CV has its four tasks, one line says the others are kept. No count of what is left. Coming back opens on this list, with the ticks still there |
| R-117 | **A menu in clear groups** (the user's request, 30 Dec 2026). The menu mixed places, settings and files in one long list, with two identical "English / Français" pairs. Now it has groups with names: the three places, side by side (phones only); **Your CV** (its language, and where the person is applying, which could only be changed by going back to S0.2); **Keep a copy** (save, open, and one line on what a copy is for); **This app** (language, sound, calm mode, motion). On phones "This app" starts closed, because language and sound are already in the top bar; one tap opens it. "Erase everything" stands alone at the end, away from "Save a copy". The volume shows only when sound is on. Calm mode says what it does before it is turned on. When the device itself asks for less motion, the switch says so instead of showing "off". The title and the close button stay in view, and the keyboard starts at the title |
| R-118 | **Made for experienced designers and developers too** (the user's request, 1 Jan 2027, after a simulated test of the UX and software roles). Five changes. **Links**: S2.3c asks once where people can see their work, only for a role of the UX or software kit; portfolio first for designers, GitHub first for developers. All optional. They go under the contact details and can be opened from the PDF. **Results**: every task of these two kits ends with "What got better?", one choice, then a number if the person has one (see R-29). It doesn't count in the 3 details of R-22, so it is always asked, and "I don't know" always works. UX5 and DV3 keep their own result question, without a number. **Tasks that fit**: Android tasks come only for the Android and mobile tracks, or when the person picked them at S2.4c. An all-around developer still finds the Android group there. Stock, keys and cash are never offered in a desk job with a kit. **Picked tools are never lost**: when S3.5 is skipped, they wait on S3.6 to be ticked. **The CV**: a year or more in one job puts work above education (10.1), and the last checklist asks for missing job dates and, for these roles, a link |
| R-119 | **Quick wins from the same test** (the user's request, 1 Jan 2027). S6.1 offers "More than 5", "8" and "10 years", preselected from the dates. The example in the job title field follows the type of work. The tools question says "Pick the ones you could talk about" instead of "Once is enough". S5.2 is skipped with only one language, since that section stays off the CV, and S5.1 says so. The "in a row" badge shows in the top bar, never over the question, the progress bar or the "Next" line |
| R-120 | **More for UX designers** (the user's request, 1 Jan 2027, from the same test). Four new tasks: research that guided decisions (UX12), design system adoption (UX13), workshops (UX14) and design critique (UX15). They come after the first tasks, and first for a senior title ("Senior", "Lead", "Principal", "Staff designer"); the first round is not longer. "What got better?" also offers "More people finished their task" and "More sign-ups" for design tasks, and "We delivered sooner" is for software tasks only. The last checklist asks a designer for the portfolio link itself: LinkedIn alone is not enough |
| R-121 | **More for software engineers** (the user's request, 1 Jan 2027, from the same test). Three new tracks at S2.3b: DevOps, data and machine learning, with their tools and topics. Five tasks for every developer: system design (DV11), incidents (DV12), performance (DV13), migrations (DV14) and ownership (DV15), asked first for a senior title, in a round that is not longer. Three tasks only for the new tracks (DV16 to DV18), so nobody else gets them in the cards. The new tracks are not asked about checking screens (DV5). "What got better?" adds faster responses, fewer outages, more frequent releases and lower costs, each only on tasks where it makes sense, never more than six. In Québec French the new titles avoid « ingénieur », a protected title; a title the person types is kept |
| R-122 | **Titles that start with an "-ed" word are kept** (the user's request, 1 Jan 2027). "Embedded engineer" and "Registered nurse" are job titles, so the CV says them as typed. "Helped a customer" is still read as something the person did |
| R-123 | **An intro that shows the work** (the user's request, 2 Jan 2027: it looked "weak and generic"). It starts with the job title and the years, then one real example from the person's own lines, then up to 3 tools or topics. Personal skills are not in it any more; they stay in the Skills section. The app fills in every part, strongest example first (a number, then a result, then a task done a lot), and the person can change each one. Someone still studying, with no paid job in the field, is called a student. What the person looks for is asked and written only while studying, without a paid job, or with less than a year of experience. "Less than a year" is never written. CVs saved before get the new intro. When the CV is a few lines over a page, the PDF uses smaller margins, never smaller text |
| R-124 | **More for sales representatives** (the user's request, 2 Jan 2027: the same as for UX and software). Five tracks at S2.3b: account executive, sales development, account manager, outside sales and technical sales, with their tools, topics and titles. Seven tasks for everyone in sales: a territory or a list of clients (SA9), account reviews (SA10), coaching (SA11), forecasts (SA12), problems after a sale (SA13), competitors (SA14) and trade shows (SA15). A senior title gets SA9 to SA12 first, in a round that is not longer; "Key account manager" and "Enterprise account executive" count as senior. Two tasks only for one track: displays and stock in stores (SA16, outside sales) and product trials (SA17, technical sales). The tasks were compared with O*NET's lists for 41-4012, 41-3091 and 41-4011. Every sales task asks "What got better?" with sales answers: target met or beaten, sales up, deals won, new clients, meetings, clients kept, repeat sales, referrals, a shorter sales cycle, the team's target. Never an amount of money (R-29), never more than six. The tools ads ask for most have a star (R-101). LinkedIn is asked for, and the last checklist has it |
| R-125 | **No more "Has this happened to you for real?"** (the user's decision, 2 Jan 2027). It came after every situation (S3.1 to S3.3, S3.5c, S3.5d), no longer showed what "this" was, and felt like a test. A situation is now one tap. Its skill is suggested as proven only when a task shows it too (R-24). Otherwise it stands under "You also picked these", and goes on the CV only with a yes (R-25). A "Yes" given before still counts |
| R-126 | **Edit the text yourself** (the user's request, 2 Jan 2027). The app still writes every text from the choices, and the person can now change any sentence of it: the intro at S6.3, a task line once it is finished at S2.6, and both on the full CV, which S7.2 opens with "Read and edit my CV". The field opens in place of the text, each letter is saved as it is typed, and "Use the suggested text" brings ours back. Their words are kept as typed (R-39), for the CV language they wrote them in; the other language keeps our text. Later answers never change them, and the screen says so. The spelling check (R-104) and the insurance number warning (R-59) cover them. Skills stay picked from the list, because job sites look for those exact words |
| R-127 | **A checklist that says what is missing** (the user's request, 2 Jan 2027). Before, an undone item read as if it were done ("Your LinkedIn link is there"). Now it says what is missing, with one button that names the action ("Add a link"), and a job with no dates is named. "Good for now" is gone from the items: it put a check on something that was not there, and "Continue" already does the same |
| R-128 | **Change anything on the CV** (the user's request, 2 Jan 2027: people could not go back to a section, change it or start it again). The full CV has a pencil on every section, job and school. It opens that section in the list under the CV, "Change your CV": closed rows, one open at a time. Inside: one button for each question, so changing a phone number is one screen, not a whole stage; **Start over**, which clears that section alone and asks it again from its first question; and, for a job or a school, **Delete**. "Add an experience" and "Add a school" stand at the end of their group. Leaving a question, by saving, skipping or Back, always returns to that section of the CV. Clearing and deleting ask first, and say the rest of the CV stays. Something added and left empty is not kept. Starting Skills over also asks the tools, topics and strengths of the role again. Only sections already reached are listed. A finished stop on the path has a link to the same place |
| R-129 | **The office tile names real work** (the user's request, 2 Jan 2027: "Office and admin" did not say what kind of job it was). At S2.2 it reads "Reception, accounting and office work". "Office" alone is a place, and "admin" is jargon. Its cards, jobs and saved answers stay the same |
| R-130 | **Student jobs** (the user's request, 2 Jan 2027: where do Dollarama, McDonald's and a grocery store go?). Jobs are sorted by what the person did, not by employer. "Shops, cafés and restaurants" becomes two types of work at S2.2, "Stores and grocery stores" and "Fast food, restaurants and cafés", each with its own first tasks and its own words in the intro. A CV saved with the old one keeps it. "Events, sports and community" becomes "Movies, events and sports", except for volunteers, who look for "community". Two new task cards: bagging purchases, and tickets. Newspapers and flyers can be picked as a delivery. Eight new job titles: movie theatre, amusement park, gas station and car wash attendants, newspaper carrier, telemarketer, brand ambassador, swimming instructor. The job search also understands store and restaurant names (Dollarama, Walmart, McDonald's). A store name alone offers several jobs, since it does not say what the person did, and it never becomes the job title by itself. These names are search words only: the app never shows them |
| R-131 | **Three more job titles** (the user's request, 2 Jan 2027): Social worker, Childcare worker, and Store clerk, for someone who does a bit of everything in a store like Dollarama. "Early childhood educator" stays apart: it asks for a diploma. In France, "Community support worker" becomes « Intervenante sociale », since « Travailleuse sociale » is now its own job |

**Lessons are off for now (the user's decision, 22 Dec 2026):** people come to build a CV, so the journey goes straight to it. R-15 and R-16 apply again if they come back.

### 5.2 Steps

The lessons in this table are not shown for now (see above). Step and lesson IDs match the content bible. Colours are the stage paper colours from the SDD.

| Stage | Steps | What lands on the CV |
|---|---|---|
| **0 Start** (paper) | S0.1 Start screen with the app language, then Folio's hello with the privacy line · S0.2 Where are you applying? (Canada / United States / France / Somewhere else) · S0.3 CV language (English / French) · Lesson L1 | Paper size and CV language |
| **1 Name and contact** (sky) | Lesson L2 · S1.1 Name · S1.2 City · S1.3 Phone · S1.4 Email | Name and contact. Folio moves when the name appears |
| **2 Work Experience** (coral) | Lesson L3 · S2.0 Short intro (R-93), off for now · then for each experience: S2.1 Kind (eight choices, R-94) · S2.2 Pick your world · S2.3 Role · S2.3b Focus · S2.3c Links to your work (R-118), design and software only · S2.4 Place and dates · with a role kit, "Your skills" (R-77): S2.4b Tools, S2.4e Topics, S2.4c What you can do, S2.4d What people count on you for · Lesson L4 (first time) · S2.5 Sort the deck · Lesson L5 (first time) · S2.6 Level up, one step per card · S2.7 The skills this experience shows (R-102) · S2.8 Another experience? | Experience entries and lines. Skills found |
| **3 Skills** (mint) | Lesson L6 · S3.0 Short intro (R-93), off for now · S3.1–S3.3 Superpower tiles (3 scenarios) · S3.4 Tools you've used · S3.5 How well? (a deck of tools) · S3.6 Your skill list. With a role kit (R-76): S3.4, S3.4b Your best tools (R-78), S3.5, S3.5b What you needed to know, S3.5e Your best topics (R-78), S3.5c–S3.5d two situations, S3.6. S3.4 is left out when S2.4b was answered, S3.5b when S2.4e was | Skills |
| **4 Education** (sunny) | S4.1 Level reached · S4.2 School and program · S4.3 Status and year · S4.4 Another? | Education |
| **5 Languages and Certifications** (lilac) | S5.1 Languages · S5.2 How well? (a deck) · S5.3 Certificates | Languages, certifications |
| **6 Profile** (peach) | Lesson L8 · S6.1 Who you are · S6.2 Example and skills · S6.3 Review | Profile |
| **7 Download** (mint tint) | Lesson L7 · S7.1 Friendly checklist · S7.2 Download, copy, save | Confetti, once |

- Each finished section has a short party (R-97).
- **Size:** 33 steps (plus 2 short intros, and 8 lessons when they are on) for a CV with one experience. Each extra experience adds about 8 steps. At 30 to 60 seconds a step, that is 25 to 40 minutes over one to five sittings. This is a design goal to test.

---

## 6. Flagship: finding skills and past tasks

This turns section 8 of the research report into rules.

### 6.1 The loop: one card, four moves

1. **Pick your world** (S2.2). Illustrated tiles, one for each place (R-95). Each place takes its cards from a deck. "Not sure" opens the universal deck.
2. **Sort the deck** (S2.5). One card at a time: "Not me", "Did this" or "Did this a lot!".
3. **Level it up** (S2.6). Tap 1 to 3 chips. The card turns into a CV line in front of you.
4. **See your skills** (S2.7). The skills recruiters would name, each with the answer that shows it. One tap adds it to the CV (R-102).

| ID | Rule |
|---|---|
| R-18 | Each experience runs the loop in this order: world, sort, level up, skills |
| R-19 | Sorting uses three big buttons that are always visible: the same size and colour, side by side, as wide as the card, with their words inside (the user's request, 30 Dec 2026: text floating under round buttons looked messy). Swiping and keyboard keys are shortcuts, never the only way |
| R-20 | The first round has 6 cards and later rounds 8 to 10. A deck has 12 to 16 cards. The most common cards come first. When the user has picked a role from the list, the role counts more than the place: cards from the role's own worlds come first, best fit first, then cards from the place. After the cards comes the list of R-116 |
| R-21 | "Undo last card" is on the corner of the card from the second card on. The number of cards is said once, on the other corner |
| R-22 | Level up shows one row of chips at a time, at most 3 chips in total, plus the result for the UX and software kits (R-118). "I don't know" is always a chip. The finished line is visible after every tap |
| R-23 | At most 4 lines per experience. Cards marked "A lot" are offered first. In the CV view, the user can hide a line, or move it: grab the card and drag it, or use the up and down buttons. The other cards slide out of the way, so the swap is seen. On a touch screen a card is grabbed by its handle, so a swipe still scrolls. Once moved, the lines keep the user's own order, "A lot" or not (the user's request, 29 Dec 2026) |
| R-24 | A skill is suggested only with two signals, and at least one must be a real action. A superpower tile alone is never enough (signal types: SDD section 10). A skill the person picked themselves (R-77) with no example is not suggested as proven: it is shown apart, under "You also picked these" |
| R-25 | Nothing reaches the CV without the user's yes. Nothing is ticked in advance, and leaving a skill without a tick needs no tap (R-102) |
| R-26 | Doubt is answered with the person's own words: under each skill stands what they did that shows it (R-102). The app never pushes |
| R-27 | An "I'm stuck" helper is on the world and sort screens. It replays a typical shift in 4 short scenes and moves matching cards to the front of the deck |
| R-28 | Points never reward bigger claims. "Not me" moves progress as much as "Did this a lot!" |
| R-29 | Numbers are ranges or "about". We never ask for revenue. A percentage only as an optional number after a result the person chose (R-118, the user's decision, 1 Jan 2027), with a reminder to use only a number they could explain. "I don't know" always works |
| R-30 | Tool and language levels use behaviour ladders ("I've shown someone else how"), never self-ratings like "expert" |
| R-31 | When the CV language differs from the app language, every CV line shows its meaning in the app language underneath |

**Role kits** (the user's request, 23 Dec 2026)

| ID | Rule |
|---|---|
| R-76 | Some roles have a kit: 5 task cards for the first round (instead of 6 from the deck), its own tools and topics in named groups, and 2 situations written for that role. In stage 3 the order is tools, how well, knowledge, situations, skill list. Later rounds stay close to the role: cards from the place that share no hands-on skill come last. **Only tools and topics that fit the person's jobs are listed**: a software developer never sees tills or food. A role without a kit gets the groups of its place. The search box finds any other tool. Knowledge is suggested only when the person says they used it **and** said yes to a task that uses it; items with no such task are not shown. The intro (S6.1) names the role's own field. Roles without a kit keep the usual journey. The eight kits: IT support, UX and UI design, web and software development, software testing, data analysis, project coordination, sales (sales representative, 24 Dec 2026), urban planning and environment (eight roles, 26 Dec 2026) |
| R-77 | **Your skills** (the user's request, 24 Dec 2026). A role with a kit gets four short screens before the cards: tools, topics, plain "I can…" sentences, and up to 3 people skills. Tools, topics and the "I can…" sentences come in groups, all closed at first and one open at a time, also after a track or a pick puts a group first (confirmed by the user, 1 Jan 2027), with no limit on how many are picked (then R-78). The search box takes short forms ("k8s"), old names and small typing slips, and lets the person add a tool we don't have (kept as typed in both languages). Nothing is rated here. Tapping a sentence shows the name recruiters use. "None of these" or "I'm not sure" and "Skip for now" are always there. The cards then start with the ones that match the picks. Nothing is asked twice: stage 3 leaves out tools and knowledge once they are answered here, a second job with the same kit skips the first three screens, and a job never changes the tools of another, and people skills are asked once. No pick is lost: one with no example comes back at S3.6 for a yes or no (R-25). Not shown when the role is named after the cards. A tool that belongs to another job is never shown as picked on this job's screen: a developer job added after a café job doesn't start with "Cash handling" |
| R-78 | **Pick your best** (the user's request after a user test, 24 Dec 2026). Picking tools and topics has no limit. Then a separate screen shows only the person's own picks and asks for the best ones for the CV. Since 29 Dec 2026 (the user's request) it comes in stage 3, once all the jobs are in, and the number follows the room on the CV. With one job or none: 8 tools and 8 topics, because skills carry more of the CV. With two: 6 and 6. With three or more: 6 and 4. Up to 3 people skills come on top, so the skills section holds 19, 15 or 13. A job added later never takes off what was chosen; it asks again right after its own picking. The live panel can open it earlier (R-113). The hint says the number and gives a simple test ("the ones you could talk about in an interview") and "Suggest for me" fills the free places with a mix from each group, which can be changed. It never says a pick is good or bad. The chosen ones go on the CV and are the only ones asked about at S3.5. The others stay saved. Not shown when everything fits. Skipped, the suggested mix is used, and nothing goes on the CV until the person says how well they know it |

### 6.2 Where an experience goes on the CV

| Kind chosen at S2.1 | CV section (EN / FR) |
|---|---|
| Paid job, internship or placement, self-employed or odd jobs | Work Experience / Expérience professionnelle |
| Volunteering | Volunteer Experience / Bénévolat |
| Helping your family, a school project, a team or a club, a personal project | Other Experience / Autres expériences |

---

## 7. Bilingual content structure

**Three separate settings:** app language (EN or FR), CV language (EN or FR), and market (Canada, the United States, France, or somewhere else). The market sets paper size, French vocabulary, date style and the keep-or-cut rules.

**What is bilingual:** every screen, button, mascot line, lesson, question, card, chip, skill, role, school level, language name, certificate, PDF heading and notice.

| ID | Rule |
|---|---|
| R-32 | App language, CV language and market are separate. Changing one never loses data |
| R-33 | One journey makes CVs in both languages. Switching the CV language rebuilds every line |
| R-34 | Every content item exists in English and French. The build fails otherwise |
| R-35 | French is written whole by people. The app joins pieces only at the points a writer marked and a test checked. It never joins words like « de » and « le » by itself |
| R-36 | French CV lines start with a noun of action, never « je ». People are named with gender-neutral wording. Skills are nouns |
| R-37 | French uses Québec wording for Canada and the United States, and France wording for France and "somewhere else", where words differ |
| R-38 | French punctuation spacing follows the market (non-breaking spaces before « : » and the like) |
| R-39 | Text the user types stays as typed. If its language differs from the CV language, the CV view marks it and offers to add a second version |
| R-40 | French job titles: the user picks the feminine or masculine form, once per experience, shown with their real title ("caissière / caissier") |
| R-41 | French speaks to the user as « vous » |

**Volume for v1** (all written in the content bible):

| Content | Count |
|---|---|
| Lessons | 8, with 3 items each |
| Decks | 5 starter decks and 1 universal deck |
| Task cards | 76 in decks, 48 in role kits |
| Roles | 34 starter roles, and more in the search box (each with feminine and masculine French forms) |
| Skills | 24 soft, 368 tools and techniques (267 of them only in the role kits and the search box), 156 topics |
| Superpower scenarios | 6 (3 shown, chosen by world), plus 14 written for role kits (2 shown for each) |
| Role kits | 8, for 16 roles |
| School levels, languages, certificates | lists for each market |

---

## 8. Question bank

The full text is in the content bible. This is the inventory, so nothing is missing.

| Type | How it works | Where |
|---|---|---|
| **Tap one** | 2 to 6 big options (8 at S2.1, R-94), plus a way out | S0.2, S0.3, S2.1, S2.3, S4.1, S4.3 |
| **Tiles** | Illustrated tiles, pick 1 or 2 | S2.2 |
| **Short typed field** | One field, with an example underneath | S1.1–S1.4, S2.4 (place), S4.2 |
| **Month and year picker** | Big buttons, plus "I don't remember the month" | S2.4, S4.3 |
| **Sort deck** | One card at a time, 3 buttons | S2.5, S3.5, S5.2 |
| **Chip builder** | 1 to 3 chips build a line | S2.6 |
| **Skill rows** | A skill, the answer behind it, one tap to add | S2.7, S3.6 |
| **Scenario tiles** | "What do you usually do first?", 4 options and "I'm not sure" | S3.1–S3.3 |
| **Recognition grid** | "Tap anything you've used, even once", by everyday group | S3.4, S5.1, S5.3 |
| **Fill the gaps** | A sentence with chips to complete it | S6.1, S6.2 |
| **Lesson items** | Tap to reveal, two-way sort, true or false, A or B, fill the gap, spot the problem, put in order | L1–L8 |

**Discovery prompts** (research report, sections 4.7 and 8.3) appear as Folio's lines on deck screens: "What do people ask you for help with?", "What did you do more of than other people there?", and the outside-view question in R-26.

---

## 9. Game economy

| ID | Rule |
|---|---|
| R-42 | XP: +10 for each finished step, +5 for each lesson (finished or skipped with "I know this"), +25 for each finished stage. XP is never lost. "Skip for now" gives no XP and no penalty |
| R-43 | Step streak counts finished steps in one sitting. It shows at 3, 5 and 10 in a row. After 10 minutes away it quietly resets. It is never shown as broken |
| R-44 | "Days you showed up" counts days with at least one finished step. It only goes up |
| R-45 | Folio gains a fold and a colour for each finished stage from 1 to 6, and becomes an origami bird at stage 7 |
| R-46 | The name on the CV and each finished section are celebrated, once each (R-97). Confetti only at the end (stage 7) |
| R-47 | Calm mode hides XP, streaks, section parties and confetti. The path and the growing CV stay |
| R-48 | Confetti appears once, when the CV is ready, for under 2 seconds |
| R-49 | No hearts, lives, leaderboards, countdowns, guilt messages or paid boosts |
| R-50 | Sound is off at first visit. The switch is always on screen (top bar or left menu) and in the settings. The choice is remembered |
| R-51 | Sounds are made in the browser (no audio files), with one volume control. Never a buzzer |

**Celebration and sound budget:** research report section 5.5. The exact cues are in the SDD.

---

## 10. The CV the user gets

### 10.1 Sections and order

| Order | Section | EN heading | FR heading | Shown when |
|---|---|---|---|---|
| 1 | Name and contact | (name) | (nom) | Always |
| 2 | Profile | Profile | Profil | Written in stage 6 |
| 3 | Education, if little work history | Education | Formation | No paid job, or only 1 experience. Not when that one job is paid and lasted a year or more (dates, the answer at S6.1, or a title such as "Senior") and no studies are in progress (R-118) |
| 4 | Work experience | Work Experience | Expérience professionnelle | Any paid job |
| 5 | Volunteer experience | Volunteer Experience | Bénévolat | Any volunteering |
| 6 | Other experience | Other Experience | Autres expériences | Any "something else" |
| 7 | Education, otherwise | Education | Formation | Otherwise |
| 8 | Skills | Skills | Compétences | 1 or more confirmed skill |
| 9 | Languages | Languages | Langues | More than one language |
| 10 | Certifications | Certifications | Certifications | Any |

Inside each section: most recent first.

### 10.2 Rules

| ID | Rule |
|---|---|
| R-52 | One column. No tables, text boxes, icons, photos, skill bars or stars. Contact details in the page body, never in a header or footer |
| R-53 | The PDF has real, selectable text, made with `@react-pdf/renderer`. Never a screenshot (no `html2canvas`). Word splitting at line ends is off. The font is embedded. The document title, author and language are set |
| R-54 | Paper size follows the market: Letter for Canada and the United States, A4 for France and elsewhere |
| R-55 | Dates follow language and market: "January 2024 – December 2025" · « Janvier 2024 à décembre 2025 » (Québec, and French in the United States) · « Janvier 2024 – Décembre 2025 » (France) |
| R-56 | The file name is safe: `Amina-Diallo-CV-FR.pdf`, or `Amina-Diallo-Resume-EN.pdf` in English for the United States, with no accents or spaces |
| R-57 | We aim for one page. The preview shows the page count and a kind tip if it is over. Download is never blocked |
| R-58 | "Copy as plain text" gives the same content, for job forms |
| R-59 | We never ask for a photo, age, birth date, marital status, religion or social insurance number. A typed field that looks like a social insurance number (Canada), a Social Security number (United States) or a « numéro de sécurité sociale » (France) gets a gentle warning |
| R-60 | The live preview, the PDF and the plain text all come from the same CV model |

---

## 11. Saving and privacy

| ID | Rule |
|---|---|
| R-61 | Everything is saved in the browser after every tap. No account, no server storage |
| R-62 | No tracking, analytics, cookies or third-party requests. The first screen says so in one line |
| R-63 | "Save a copy" downloads a small file. "Open a copy" loads it back. Both are offered after the first finished stage, and are always in the menu |
| R-64 | "Erase everything on this device", with a clear confirmation |
| R-65 | Private browsing or full storage gives a friendly notice, never a silent failure |
| R-66 | With two tabs open, the newest save wins and the other tab updates |
| R-67 | Saved data has a version number and is upgraded automatically. Broken data never crashes the app: it is kept aside and a fresh start is offered |

---

## 12. Accessibility

| ID | Rule |
|---|---|
| R-68 | Meets WCAG 2.2 level AA (the main web accessibility standard) |
| R-69 | Everything works with a keyboard alone, with a visible focus ring |
| R-70 | Motion follows the device's "reduce motion" setting. An in-app switch can also turn motion down |
| R-71 | Tap targets are at least 48 by 48 pixels |
| R-72 | Screen readers hear card states and new CV lines. The hidden side of a flipped card is hidden from them too |
| R-73 | Works from 320 pixels wide to desktop, and with text zoomed to 200% |
| R-74 | Colour is never the only signal. Piles, chips and feedback also use words and icons |

---

## 13. v1 scope

| In v1 | Later (v1.1 or after) | Never |
|---|---|---|
| Full journey, stages 0 to 7, in EN and FR | Word (.docx) export | Fear-based messages |
| 8 lessons | More CV layouts | Paywall at download |
| 6 decks, 76 task cards, the four-move loop | Second wordings for starter-deck cards | Photo, age or similar fields |
| 24 soft skills, 59 hard skills | Tailoring to a job ad | Selling or sharing personal data |
| XP, step streak, days you showed up, section parties, Folio's folds | Cover letters | AI-written text |
| Sound, calm mode, reduce-motion switch | Accounts and sync | Leaderboards |
| Live preview, one CV layout, PDF, plain-text copy | Interests section | |
| Save a copy, open a copy, erase | More languages and countries | |
| Canada, United States and France presets, plus "somewhere else" | Reminders, if users ask for them | |
| Credits page for the data sources (R-75) | | |

| ID | Rule |
|---|---|
| R-75 | A credits page names the data sources and their licences: Canada's occupation list (Open Government Licence – Canada) and ESCO (European Commission) |

---

## 14. Open questions and assumptions

| # | Item | Plan |
|---|---|---|
| 1 | Is the name "Petit Pas" free to use? | Check before launch. The code uses a neutral internal name |
| 2 | App font | Closed 22 Dec 2026: Fredoka headings, Nunito text (SDD section 17) |
| 3 | French quality | A native reader checks all of the universal and café decks, and a sample of the rest, before launch |
| 4 | Real-world timings | The 2-minute and 25-to-40-minute targets are estimates until the user test |
| 5 | Real ATS behaviour | We test text extraction, not a commercial ATS. A test upload to a free ATS trial is a later option |
| 6 | GitHub access | `gh` is not installed. Before Checkpoint 3, install it and sign in, or create an empty repository on github.com |
| 7 | Other ways into the journey | Not decided. The two opening questions, the four paths and the help for each case are ideas to test: `docs/07-paths-to-test.md` |

---

## Appendix: rule index

| Area | Rules |
|---|---|
| Screens | R-01 to R-12 |
| Journey | R-13 to R-17, R-79 to R-117 |
| Discovery | R-18 to R-31, R-76 |
| Bilingual | R-32 to R-41 |
| Game and sound | R-42 to R-51 |
| CV output | R-52 to R-60 |
| Saving and privacy | R-61 to R-67 |
| Accessibility | R-68 to R-74 |
| Credits | R-75 |
