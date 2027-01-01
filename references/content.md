# Writing

The reader is a buyer with ten minutes and three tabs open. They want to know: do you do what I need, have you done it before, how do I reach you?

## Rules

- **Say what happens.** "We install the machine and start it with you" rather than "a comprehensive turnkey approach".
- **One idea per sentence**, twenty words at most. Two to four sentences per block.
- **The customer's words.** If buyers say "backup power", do not write "energy continuity solutions".
- **No claim without its proof.** "Leader", "number one", "the best", "guaranteed", "24/7": remove, or show the evidence next to it.
- **The competitor test.** Put a competitor's name in the sentence. If it still works, it says nothing about this company: rewrite it.
- **No price**, no "from", no "cheap", no discount.
- **Buttons are verbs** and say what follows: "Request a quote", "Call the workshop". Never "Click here", "Learn more", "Submit".
- **Errors say how to fix it:** "Write the phone number with its code, for example +33 6…". Never "Invalid field".
- **Headings are sentences or names**, without a full stop, without capitals in the middle of words.
- Avoid the long dash as a tic, three adjectives in a row, "not only… but also", "whether you are… or…", and questions nobody asked.

## Lengths that fit the design

| Place | Length |
| --- | --- |
| Opening title | 10 words, ideally 6 |
| Line above it | 6 words |
| Card title | 1 to 4 words |
| Card text | 8 to 14 words |
| Commitment | title 2 to 5 words, text up to 15 |
| Page lead | 1 or 2 sentences |
| Product summary | 2 sentences: what it is for, who chooses it |
| Statement on the accent ground | title 10 words, text 2 or 3 sentences |
| Search title | up to 50 characters, the brand is added |
| Search description | 135 to 158 characters |

## Facts

Keep a list of every fact the site states, with its source: a document, a message from the owner, a photo of the nameplate. What has no source does not go in, or goes in marked:

- contact details: `brand.confirmed.<field>` stays `false`;
- products, projects, articles: `sample: true`, which shows a notice and keeps them out of the figures and of the search data;
- a specification that is missing: leave it out, the table shows a dash;
- a section waiting for material: `Placeholder`, or `null` in `business.ts`, which hides it.

Client names, photos of people and quotes need the agreement of the person or company. Ask, and note the answer.

## Several languages

Write each language, do not translate word for word. Titles are shorter in English than in French; Arabic needs its own phrasing and a native reader before publication. Say in the hand-over which texts still need that reading. Figures, product names and phone numbers stay in Western digits, left to right.

French: a no-break space before `:`, `;`, `?`, `!`, and inside « ». Vouvoiement. English: choose British or American once.

## Articles

Answer first, then explain. A title that is the question customers ask on the phone. Three or four headings, short paragraphs, one list at most, one call at the end. Three real articles are enough to launch; an empty news page is not.

## Checking

`npm run check:text` finds missing languages, sample text and hollow phrases. It cannot judge truth or tone: read every page aloud once, in every language you know.
