# நுவல் (Nuval)

![Nuval](assets/brand/banner-light.png)

நுவல் (Nuval) teaches Dutch up to B2 in Tamil or English, on phone and web. I built it for my mom, a native Tamil speaker who knows a few English words, so she can share my life in the Netherlands. Made for older learners in rural Tamil Nadu: reading lessons, audio pronunciation, large clear text. Learning a language gives new eyes.

<p>
  <img src="docs/screenshots/02-home-tamil.png" width="200" alt="Home screen in Tamil with the lesson list">
  <img src="docs/screenshots/03-lesson-tamil.png" width="200" alt="A lesson in Tamil: picture, Dutch phrase, Listen button, pronunciation and meaning">
  <img src="docs/screenshots/04-lesson-tip-english.png" width="200" alt="A lesson in English with a clock picture and an open tip">
  <img src="docs/screenshots/07-home-dark.png" width="200" alt="Home screen in English in dark mode">
</p>

## What's inside

The A1 (beginner) course has 26 short lessons with 236 words and phrases: greetings, about me, polite words, words of love, numbers to 100, family, the body, food, drinks and meals, fruit and vegetables, colours, days, today and tomorrow, telling the time, months, home, clothes, weather, shopping, getting around, finding the way, feelings and health, everyday actions and asking for help.

Every word or phrase has a picture, its meaning in Tamil or English, a guide to saying it in Tamil letters, and a Listen button.

## How to use

This guide is for the learner and for the family member who sets the app up. Each screen has one main button, at the bottom of the screen.

### 1. Choose a language

<img src="docs/screenshots/01-choose-language.png" width="220" align="right" alt="Language screen with Tamil and English buttons">

The first time the app opens, tap **தமிழ்** (Tamil) or **English**. All instructions, meanings and tips then appear in that language. The Dutch words stay in Dutch.

You can change the language later in Settings.

<br clear="right">

### 2. Pick a lesson

<img src="docs/screenshots/02-home-tamil.png" width="220" align="right" alt="Home screen in Tamil: three lessons done, the fourth marked Start here">

The home screen lists all the lessons in order.

- The bar at the top shows how many lessons are done, for example "3 of 26 lessons done".
- Finished lessons have a green tick.
- The lesson with the orange border is the next one to learn. Tap the big button at the bottom to start it.
- To learn or repeat any other lesson, tap its card.

<br clear="right">

### 3. Learn the words

<img src="docs/screenshots/03-lesson-tamil.png" width="220" align="right" alt="Lesson screen in Tamil for the phrase Hoe heet je?">

A lesson shows one word or phrase at a time:

1. **The picture** shows what it means.
2. **The Dutch word** is in large letters.
3. **Listen** (கேளுங்கள்) says the word in Dutch. Each word is said once by itself when it appears. Tap Listen to hear it again, as often as you like.
4. **Say it like this** (இப்படிச் சொல்லுங்கள்) shows how to say the word, written in Tamil letters. In English mode, it is also written in Latin letters.
5. **Meaning** (பொருள்) gives the meaning in your language.

Tap **Next** (அடுத்து) to go to the next word, and **Previous** to go back. The counter at the top, for example "1 of 8", shows where you are. **Lessons** (பாடங்கள்) at the top left returns to the lesson list.

<br clear="right">

### 4. Read the tips

<img src="docs/screenshots/04-lesson-tip-english.png" width="220" align="right" alt="A lesson in English showing the tip for half vier">

Some words have a tip. Tap **Show tip** (குறிப்பைக் காட்டு) to read it. Tips explain Dutch sounds that are new to Tamil speakers, like the soft "g" from the throat, and Dutch habits, for example that "half vier" means 3:30.

<br clear="right">

### 5. Finish the lesson

<img src="docs/screenshots/05-lesson-complete.png" width="220" align="right" alt="Lesson complete screen with a star">

After the last word, the app shows a star and how many words you learned. Tap **Next lesson** to go on, or **Repeat this lesson** to practise again.

Progress is saved on the phone automatically. You don't need an account or the internet.

<br clear="right">

### 6. Change the settings

<img src="docs/screenshots/06-settings.png" width="220" align="right" alt="Settings screen with language, text size and colours">

Tap **Settings** (அமைப்புகள்) at the top of the home screen.

- **Language:** switch between Tamil and English.
- **Text size:** drag the slider, or tap **Smaller** and **Larger**. The sample line shows the new size before you leave the screen.
- **Colours:** **Light**, **Dark** (easier on the eyes at night), or **Same as phone**.

<br clear="right">

### For the family member setting it up

- **No sound?** If the lesson says "Sound not available", the phone has no Dutch voice. Add one, then open the lesson again:
  - **Android:** Settings → Accessibility → Text-to-speech → the settings of the speech engine → Install voice data → **Nederlands (Dutch)**. The menu names vary a little between phones.
  - **iPhone:** Settings → Accessibility → Spoken Content → Voices → **Nederlands**. The menu names can differ a little between iOS versions.
  - **Computer:** Chrome and Edge usually have a Dutch voice already.
- **Offline:** on a phone, all lessons, pictures and sounds are inside the app, so it works without internet after it is installed.
- **Large text:** set the text size together with the learner, while they hold the phone at their usual distance.

## Run it

Requires Node 20 or later.

```bash
npm install
npm start          # then press a (Android), i (iOS) or w (web)
npm run web        # web only
```

`npm start` first rebuilds lesson content from `content/` (`npm run content`).

## Test

```bash
npm test           # all tests with coverage (fails below 90%)
npm run typecheck
```

## Add or edit lessons

All lessons are plain files in [`content/`](content/): JSON for text, SVG for pictures and MP3 for recordings. Add a lesson folder, list it in the course's `course.json`, then run `npm run content`. No code changes are needed. The format is described in the [solution design](docs/solution-design.md#5-lesson-data-format).

## Design

See [docs/solution-design.md](docs/solution-design.md).
