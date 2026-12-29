const RULES = [
  ["LEFT HAND ONLY", "Use your non-dominant hand when drinking."],
  ["NO FIRST NAMES", "Nobody may call anyone by their first name."],
  ["NO STANDING", "Everyone remains seated."],
  ["NO POINTING", "Nobody may point at anyone."],
  ["NO SWEARING", "Nobody may swear."],
  ["NO YES OR NO", "Nobody may say “yes” or “no”."],
  ["NICKNAMES ONLY", "Refer to each other using nicknames."],
  ["FORBIDDEN WORD", "Choose a common word nobody may say."],
];
const EVENTS = [
  [
    "WORD ASSOCIATION",
    "Take turns saying related words. Hesitate or repeat and you lose.",
    "quick",
  ],
  [
    "CATEGORIES",
    "Name things in a category. Hesitate or repeat and you lose.",
    "quick",
  ],
  [
    "RHYMING CHALLENGE",
    "Choose a word for everyone to rhyme with. Go around the circle.",
    "quick",
  ],
  [
    "BANNED WORD",
    "Pick a forbidden word. Say it and you lose.",
    "quick",
  ],
  [
    "TWO TRUTHS AND A LIE",
    "Share two truths and a lie. Everyone guesses the lie.",
    "quick",
  ],
  [
    "MOST LIKELY TO",
    "Point to the person who best fits the prompt.",
    "quick",
    "Who is most likely to… forget why they walked into a room?",
    "quick"
  ],
  [
    "NEVER HAVE I EVER",
    "Say something you’ve never done. Anyone who has takes the penalty.",
    "quick",
  ],
  [
    "CONFESSION TIME",
    "Confess something or drink",
    "quick"

  ],
  [
    "DON’T LAUGH",
    "Make someone laugh without touching them. They lose.",
    "quick",
  ],
  [
    "TRUTH OR DARE",
    "Choose truth or dare. Everyone chooses one for you",
    "quick",
  ],
  [
    "QUESTION MASTER",
    "Don’t answer the Question Master. Slip up and you lose.",
    "ring",
  ],
  [
    "THUMB MASTER",
    "Copy the Thumb Master. Last to notice loses.",
    "ring",
  ],
  [
    "RULE MAKER",
    "Make up a rule out loud. Everyone follows it for the rest of the game.",
    "ring",
  ],
  [
    "PICK A NUMBER",
    "Guess the secret number. Furthest away loses.",
    "ring",
  ],
  ["WATERFALL", "", "ring"],
  [
    "STARING CONTEST",
    "Staring contest with the person opposite to you.",
    "physical",
  ],
  [
    "NOTHING HAPPENS",
    "Take a breath. Nothing happens.",
    "chaos",
  ],
  [
    "ALL GUYS",
    "All guys take 1 sip.",
    "chaos",
  ],
  [
    "ALL GIRLS",
    "All girls take 1 sip.",
    "chaos",
  ],
  [
    "EVERYBODY",
    "Everyone takes 2 sips.",
    "chaos",
  ],
  [
    "CHOOSE YOUR VICTIM",
    "Choose someone to take 2 sips.",
    "chaos",
    "",
    "Chosen player takes 2 sips.",
  ],
  [
    "NEW RULE",
    "A new rule joins the chaos.",
    "chaos",
  ],
  ["RULE REMOVAL", "Choose a rule to remove.", "chaos"],
  [
    "THE ROUND IS ON US",
    "Raise a glass to the table.",
    "rare",
    "",
    "Everyone takes 1 sip.",
  ],
];
const DEFAULT = {
  sound: false,
  music: false,
  volume: 40,
  penalty: "A sip of any drink, or an agreed alternative",
};
