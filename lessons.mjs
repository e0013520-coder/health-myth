// Facts were checked on the linked official pages on 27 December 2026.
// Every activity is one of: order (tap steps in order), sort (one card at a time),
// pick (choose all that help), dial (slide to a healthy range).
import { t } from './i18n.mjs';

const nhs = (name, path) => ({ name: `NHS: ${name}`, url: `https://www.nhs.uk/${path}/` });

export const lessons = [
  {
    id: 'teeth',
    item: 'Teeth',
    title: 'Clean your teeth so it lasts',
    activities: [
      {
        kind: 'order',
        ask: 'It is bedtime. Tap the steps in order',
        steps: [
          { text: 'Floss between your teeth', why: 'Flossing is best done before brushing.' },
          { text: 'Brush for about 2 minutes with fluoride toothpaste', why: 'Do it twice a day. One of those times is last thing at night.' },
          { text: 'Spit out the extra toothpaste', why: 'Spit, and leave the thin layer that stays on your teeth.' },
        ],
        decoys: [{ text: 'Rinse your mouth with water', why: 'Rinsing right after brushing washes the fluoride away.' }],
      },
      {
        kind: 'pick',
        ask: 'Which of these help your teeth?',
        options: [
          { text: 'Brushing twice a day', good: true, why: 'Last thing at night, and one other time.' },
          { text: 'One long brush on Sunday', why: 'Teeth need cleaning every day, twice.' },
          { text: 'Checking the pack for fluoride', good: true, why: 'Fluoride is what you want to leave on your teeth. The pack shows how much there is.' },
          { text: 'Rinsing straight after brushing', why: 'That washes the fluoride off.' },
        ],
      },
    ],
    post: 'rinse',
    keep: 'Twice a day, about 2 minutes, then spit and do not rinse.',
    source: nhs('How to keep your teeth clean', 'live-well/healthy-teeth-and-gums/how-to-keep-your-teeth-clean'),
  },
  {
    id: 'cuts',
    item: 'Cuts',
    title: 'Look after a cut',
    activities: [
      {
        kind: 'order',
        ask: 'Your friend cut a finger. Tap the steps in order',
        steps: [
          { text: 'Wash your hands and check nothing is stuck in the cut', why: 'Clean hands first, then look.' },
          { text: 'Press on it with a clean cloth', why: 'Pressure stops the bleeding. Raise the hand if you can.' },
          { text: 'When the bleeding stops, rinse the cut with water', why: 'Tap water or bottled water is fine.' },
          { text: 'Pat it dry and put on a plaster', why: 'A clean, dry cut is ready to be covered.' },
        ],
        decoys: [{ text: 'Pull out a piece of glass that is stuck in it', why: 'Never pull it out. Something stuck in a cut needs emergency care.' }],
      },
      {
        kind: 'sort',
        ask: 'Is a plaster enough?',
        bins: ['A plaster is enough', 'Get medical help'],
        cards: [
          { text: 'A small graze that stopped bleeding', bin: 0, why: 'Clean it, dry it, cover it.' },
          { text: 'It is swollen, red and hurts more each day', bin: 1, why: 'These can be signs of infection. Get an urgent appointment.' },
          { text: 'The bleeding will not stop', bin: 1, why: 'This is an emergency. Keep pressing while someone calls.' },
          { text: 'A dog bite that broke the skin', bin: 1, why: 'Bites from animals or people need to be checked quickly.' },
          { text: 'A paper cut you rinsed under the tap', bin: 0, why: 'Small and clean, so a plaster will do.' },
        ],
      },
    ],
    post: 'glass',
    keep: 'Press, rinse, dry, cover. If something is stuck in it, leave it there and get help.',
    source: nhs('Cuts and grazes', 'conditions/cuts-and-grazes'),
  },
  {
    id: 'sleep',
    item: 'Sleep',
    title: 'Plan a full night of sleep',
    activities: [
      {
        kind: 'dial',
        look: 'night',
        ask: 'You get up at 7:00. When do you go to bed?',
        label: 'Bedtime',
        min: 0, max: 330, step: 15, start: 300,
        good: (v) => sleepHours(v) >= 8 && sleepHours(v) <= 10,
        text: (v) => t('In bed at {time}. That is {sleep} of sleep.', { time: clock(v), sleep: sleepText(v) }),
        right: 'Good plan. Ages 13 to 17 need 8 to 10 hours.',
        wrong: (v) => (sleepHours(v) < 8 ? 'Too short. Ages 13 to 17 need 8 to 10 hours. Go to bed earlier.' : 'That is more than the 8 to 10 hours you need. Try a little later.'),
      },
      {
        kind: 'pick',
        ask: 'What helps you fall asleep?',
        options: [
          { text: 'Screens off 30 minutes before bed', good: true, why: 'At least 30 minutes, phone included.' },
          { text: 'An energy drink with dinner', why: 'Avoid caffeine in the afternoon and evening.' },
          { text: 'The same bedtime every day', good: true, why: 'Get up at the same time every day too.' },
          { text: 'A quiet, cool room', good: true, why: 'Quiet, relaxing and cool works best.' },
          { text: 'A huge meal right before bed', why: 'The CDC says to avoid large meals before bed.' },
        ],
      },
    ],
    post: 'sleep',
    keep: 'Ages 13 to 17 need 8 to 10 hours, at the same time every day.',
    source: { name: 'CDC: About sleep', url: 'https://www.cdc.gov/sleep/about/index.html' },
  },
  {
    id: 'mood',
    item: 'Mood',
    title: 'Notice when a low mood needs help',
    note: 'If you feel unsafe or think about hurting yourself, tell an adult you trust right now or call your emergency number.',
    activities: [
      {
        kind: 'pick',
        ask: 'What can help when you feel low?',
        options: [
          { text: 'Talking to someone you trust', good: true, why: 'A friend, a parent, a teacher or a school nurse.' },
          { text: 'Moving your body regularly', good: true, why: 'Regular exercise can lift your mood.' },
          { text: 'Fixing every problem this week', why: 'Trying to do everything at once makes it harder. Pick one small thing.' },
          { text: 'Eating at regular times', good: true, why: 'Regular meals help, even when you do not feel like it.' },
          { text: 'Drinking or smoking to forget', why: 'The NHS says to avoid using alcohol, cigarettes or drugs to cope.' },
        ],
      },
      {
        kind: 'sort',
        ask: 'Self-care for now, or time to ask for help?',
        bins: ['Self-care for now', 'Ask for help'],
        cards: [
          { text: 'Sad for two days after losing a match', bin: 0, why: 'A low mood often gets better after a few days or weeks.' },
          { text: 'Low for more than 2 weeks', bin: 1, why: 'This could be a sign of depression. A doctor can help.' },
          { text: 'Struggling to cope with normal days', bin: 1, why: 'You do not have to wait 2 weeks if you cannot cope.' },
          { text: 'You tried things that usually help and nothing changed', bin: 1, why: 'When self-help is not working, it is time to see a doctor.' },
        ],
      },
    ],
    post: 'talk',
    keep: 'Low for more than 2 weeks, or not coping? Tell an adult and see a doctor.',
    source: nhs('Low mood, sadness or depression', 'mental-health/feelings-symptoms-behaviours/feelings-and-symptoms/low-mood-sadness-depression'),
  },
  {
    id: 'flu',
    item: 'Cold or flu',
    title: 'Tell a cold from the flu',
    activities: [
      {
        kind: 'sort',
        ask: 'Cold or flu?',
        bins: ['Cold', 'Flu'],
        cards: [
          { text: 'It hit me within a few hours', bin: 1, why: 'Flu appears quickly. A cold builds up gradually.' },
          { text: 'It is mostly my nose and throat', bin: 0, why: 'A cold mainly affects your nose and throat.' },
          { text: 'My whole body aches and I am too exhausted to get up', bin: 1, why: 'Flu affects more than your nose and throat, and you cannot carry on as normal.' },
          { text: 'I feel unwell, but I can still do normal things', bin: 0, why: 'With a cold you can usually carry on.' },
          { text: 'It got a bit worse day by day', bin: 0, why: 'A cold appears gradually.' },
        ],
      },
      {
        kind: 'pick',
        ask: 'You are 14 and at home with a cold. What helps?',
        options: [
          { text: 'Rest', good: true, why: 'Rest and sleep help you recover.' },
          { text: 'Plenty to drink', good: true, why: 'Fluids stop you getting dehydrated.' },
          { text: 'Leftover antibiotics', why: 'Antibiotics do not work on colds or flu.' },
          { text: 'Aspirin', why: 'Do not take aspirin if you are under 16. Ask an adult or a pharmacist what is safe.' },
          { text: 'Staying home with a high temperature', good: true, why: 'You rest, and others do not catch it.' },
        ],
      },
    ],
    post: 'flu',
    keep: 'Flu is sudden and knocks you out. See a doctor if a high temperature lasts more than 3 days.',
    source: nhs('Common cold', 'conditions/common-cold'),
  },
  {
    id: 'water',
    item: 'Water',
    title: 'Spot dehydration early',
    activities: [
      {
        kind: 'dial',
        look: 'jar',
        ask: 'Your pee shows if you drink enough. Slide to the colour to aim for',
        label: 'How much you drink',
        min: 0, max: 100, step: 5, start: 0,
        good: (v) => v >= 75,
        text: (v) => (v < 35 ? 'Dark yellow' : v < 75 ? 'Yellow' : 'Pale'),
        right: 'Yes, aim for pale. Dark yellow, strong-smelling pee is a sign of dehydration.',
        wrong: () => 'Still too dark. Drink a bit more.',
      },
      {
        kind: 'pick',
        ask: 'After sports, which signs mean you need to drink?',
        options: [
          { text: 'Dry mouth and lips', good: true, why: 'A common sign.' },
          { text: 'Headache and feeling dizzy', good: true, why: 'If the dizziness does not go away, get medical help.' },
          { text: 'Peeing less than usual', good: true, why: 'Your body is saving water.' },
          { text: 'Pale pee', why: 'Pale is good. It is the dark colour that warns you.' },
          { text: 'Feeling tired', good: true, why: 'Tiredness is on the list too.' },
        ],
      },
    ],
    post: 'dark',
    keep: 'Aim for pale pee. Confused, or very hard to wake? That is an emergency.',
    source: nhs('Dehydration', 'conditions/dehydration'),
  },
  {
    id: 'emergency',
    item: 'Emergency',
    title: 'Know when to call for help',
    activities: [
      {
        kind: 'sort',
        ask: 'What do you do?',
        bins: ['Care at home', 'See a doctor', 'Call emergency now'],
        cards: [
          { text: 'Their tongue swells up after eating nuts', bin: 2, why: 'Sudden swelling of the lips, mouth, throat or tongue can be a severe allergic reaction.' },
          { text: 'A blocked nose and sneezing', bin: 0, why: 'That sounds like a cold. Rest and drink.' },
          { text: 'A rash that does not fade when you press a glass on it', bin: 2, why: 'This can be meningitis. Not everyone gets a rash, so never wait for one.' },
          { text: 'A high temperature for more than 3 days', bin: 1, why: 'It is time for a doctor to check it.' },
          { text: 'Still struggling to breathe after the maximum inhaler puffs', bin: 2, why: 'An asthma attack that does not get better is an emergency.' },
          { text: 'A stiff neck, a very painful headache and confusion', bin: 2, why: 'These can be signs of meningitis. Call straight away.' },
        ],
      },
      {
        kind: 'order',
        ask: 'A severe allergic reaction. Tap the steps in order',
        steps: [
          { text: 'Use their adrenaline auto-injector if they have one', why: 'It comes first. The instructions are on the side.' },
          { text: 'Call your emergency number and say it may be anaphylaxis', why: 'Say the word, so they know what to send.' },
          { text: 'Help them lie down', why: 'If breathing is hard, raise their shoulders or let them sit up slowly.' },
          { text: 'No better after 5 minutes? Use a second injector', why: 'Only if they have a second one.' },
        ],
        decoys: [{ text: 'Walk them outside for fresh air', why: 'They should not stand or walk, even if they feel better.' }],
      },
    ],
    post: 'seizure',
    keep: 'Trouble breathing, sudden swelling, confusion or a rash that does not fade: call now.',
    source: nhs('Anaphylaxis', 'conditions/anaphylaxis'),
    more: [nhs('Meningitis', 'conditions/meningitis'), nhs('Asthma', 'conditions/asthma')],
  },
];

// The sleep dial counts minutes after 20:00, and the alarm is at 7:00.
export const sleepHours = (v) => (660 - v) / 60;
const clock = (v) => `${(20 + Math.floor(v / 60)) % 24}:${String(v % 60).padStart(2, '0')}`;
const sleepText = (v) => t(v % 60 ? '{h} h {m} min' : '{h} h', { h: Math.floor(sleepHours(v)), m: 60 - (v % 60) });
