# Story review, round 1

Shots: `/private/tmp/claude-502/s/451621519085/scratchpad/qc/r1-story/` (short paths below start there). Code paths start at `src/components/factory/` unless they say otherwise.

## Verdict

Yes, the main story lands in one scroll: a factory, it makes content, it learns the algorithm, it makes more of what works. The order is right, and the copy is mostly short and plain. Three things hold it back. The pictures contradict the words about which posts win. Everything shown as proof belongs to made-up brands that are not marked as samples. The last screen asks for a click without giving a reason, although a good reason is already written on /v2/talk.

No blockers. Six majors.

## What each section says to a first-time visitor

I wrote these from the shots, before reading the code.

| Section | 1440 | 390 |
|---|---|---|
| Hero | A machine prints posts. An AI studio that "dials up" my content. | A machine prints posts. It does not say for whom or what until I scroll. |
| What it is | They run my content nonstop. I can't tell what I do and what they do. | Same |
| Brand stage | They work for a hot sauce called Zubbo. (Other brands come if I wait.) | Same |
| Every format | They make every kind of post. Clear. | Same |
| Floor 1, Posted | Posts sit on a warehouse shelf. The card says they went live. | Same |
| Floor 2, Measured | Some bars are taller. They watch the results. Clear. | Clear |
| Floor 3, Learned | Posts are scored, and some get thrown in a box. | Scored. The box is hidden behind the card. |
| Floor 4, Made again | A machine makes more hot sauce posts. | Same |
| Signal films | Nice green blocks. More on hooks and formats, which I just read. | Same |
| We make more | Winners pile up, losers drop out. The clearest picture on the page. | Same |
| Numbers | Big numbers. They look established. | Same |
| Fresh off the line | More posts, some of which I just saw thrown away. | One post and a bit of the next |
| Close | Start, talk to us. | Same |

## Findings, worst first

### Major

**1. Posts shown as failures come back as the best work. All widths.**
- "How is it this loud?" drops into the reject bin, falls out of the frame in grey under "We stop the rest", then appears in colour as the fourth post in "Fresh off the line".
- "The two minute routine" goes to the bin on the floor, then is the second winning pile, then is in the rail.
- Four of the eight rail posts are binned on the floor: `blipo-thumb`, `hushel-cat`, `ovvie-carousel`, `blipo-story`.
- Evidence: `1440-learn-t1.jpg`, `1440-pile-3.jpg`, `1440/17.jpg`. Code: `floor.tsx` FIRST and WINNERS, `stacks.tsx` PILES and STOPPED, `rail.tsx` ITEMS.
- Fix: a post must be a winner or a loser everywhere.
  - Rail, six posts, none of them binned: `ovvie-fall`, `zubbo-ad`, `norrow-walk`, `blipo-powder`, `hushel-ad`, `zubbo-ugc`.
  - Second winning pile: `zubbo-ad` in place of `ovvie-carousel`. It then matches the winner on the floor.
  - The stopped pair can stay once `blipo-thumb` is out of the rail.

**2. The brands are invented and the page does not say so. All widths.**
- Zubbo, Ovvie, Norrow, Hushel and Blipo are shown as brands on the line, right beside "480M Views so far". A brand owner will take them for clients, search for one and find nothing.
- `research/cf-assets.md:7` says all five are made up. The page never does. The rail also labels a made-up customer "UGC".
- Evidence: `1440-stage0-0.jpg` to `1440-stage0-4.jpg`, `1440/17.jpg`.
- Fix: add one small line under the rail: **"Sample brands, made up to show the range."** Add "Sample" to the stage pill: **"Zubbo  Sample food brand"**. Swap in real client work when it can be shown.

**3. The close gives no reason to click. All widths, worst at 1440.**
- The last full screen at 1440 is one green square that says "Talk to us" between two empty grey frames. The headline has already scrolled away.
- The best line for this moment, about seeing a week of output, is only on /v2/talk. People who never click never see it.
- Evidence: `1440/21.jpg`, `390/17.jpg`. Code: `close.tsx`.
- Fix: put this beside or under the button, so it stays on the last screen: **"A 20-minute call. You see a week of output before you sign anything."**
- The offer is not new. It is on the old booking page (`src/app/book/page.tsx:15`). Please have the client confirm it still stands before it gets more prominent.

**4. The first phone screen never says what this is. 390.**
- The first screen is the name, the machine and posts. "The AI-native studio that dials up your content." sits about 240px below the fold, under the stack.
- Evidence: `390/00.jpg`, `390/01.jpg`.
- Fix: move the line to directly under the name on phones, as on desktop. If it can't fit over the drawing, start the machine lower.

**5. The same few posts keep coming back, and Zubbo takes over. All widths.**
- 22 posts fill nine places. Eight of them appear in five or more places. `zubbo-carousel` is in six places and seven slots. `zubbo-pour` and `zubbo-ad` each fill six slots.
- Someone who does not stop sees Zubbo in the hero, on the stage, in the feed, as the floor winner, as the winning pile and in the rail. `blipo-powder` is used once, `ovvie-fall` and `zubbo-thumb` twice.
- Evidence: `count.mjs` in the shots folder prints the full table.
- Fix: Zubbo should stay the winner on the floor and in the piles, because that repeat tells the story. Cut it elsewhere.
  - Hero: swap `zubbo-carousel` for `ovvie-fall` and `zubbo-pour` for `blipo-powder`.
  - Stage: open on Blipo or Norrow, not Zubbo. Most people will only see the first one or two brands, at 4 seconds each.
  - Shelf: swap `hushel-post` and `norrow-detail`, which are also piles, for `norrow-ad` and `ovvie-ad`. (The wide 16:9 posts are too wide for the shelf's spacing.)

**6. Two of the four floor steps do not show what the card says. All widths.**
- *Posted.* The picture is posts stored on a shelf beside a trolley of boxes. That reads as stock waiting, the opposite of live. The page also never names a single channel, although it says "every channel" twice. Evidence: `1440-floor-00.jpg`. Fix: label the shelf bays with channel names, the way the score board is labelled. The client needs to give the list.
- *Made again.* The card says the winner "goes back to the start" and becomes "ten new posts". In the picture it moves forward into a second machine, and the same three posts come out twice. Evidence: `1440-made-t0.jpg`, `1440-made-t3.jpg`; `floor.tsx` AGAIN has five different posts in eight slots. Fix: change the copy to **"The winner goes back in, and comes out as new posts."** Ideally also make new Zubbo variants so nothing on that belt repeats.

### Minor

**7. "Learned" leaves out the best part of its picture. All widths.**
- Posts visibly get pushed into a reject bin, and the card does not mention it. At 1440 the board's top labels (Hook, Format, Length) are cut off or under the menu at this stop. At 390 the card hides the bin.
- Evidence: `1440-learn-t1.jpg`, `390-learn-t1.jpg`.
- Fix, copy: **"Every post gets a score. The good ones move on. The rest come off the line."** Aim the camera a little higher so the whole board shows.

**8. The signal films repeat the step before them. All widths.**
- Hook, format, length, sound, posting time and trend are listed on the "Learned" card, on the board, and again here. The films also have no lead-in, so the first one reads as an abstract picture.
- Evidence: `1440-stage1-0.jpg` to `1440-stage1-2.jpg`.
- Fix: the new "Learned" copy in finding 7 removes one of the three. Then make the film titles say what is happening: **"We read hooks and formats"**, **"We read lengths and sounds"**, **"We read times and trends"**. Keep the lines under them. They are good.

**9. "Nonstop" is said four times in two sections. All widths.**
- "It runs 24/7", "New posts every day", "every day" and "the line does not stop". Meanwhile nothing says what the brand owner gives and what they get back. "Many pages" is also unclear: web pages or accounts?
- Fix, "What it is": **"You bring the brand. We make the posts, put them out and watch how they do."** then **"24/7, on every channel you have."**
- Fix, "Every format", second paragraph: **"Food, beauty, fashion, home or tech. Each brand gets its own line and its own look."** This also answers the first worry about a content factory, that everything will look the same.

**10. Two promises the page cannot back up. All widths.**
- "So reach climbs, and it keeps climbing." is a guarantee. Nobody controls that. Fix: **"So the next batch starts from what worked."**
- "We make ten more like it" and "ten new posts" give an exact number twice. Fix, unless the client confirms ten: **"When a post takes off, we make more like it. When one falls flat, it stops there."**

**11. Two headlines in a row use the same phrase. All widths.**
- "What has come off the line" is followed directly by "Fresh off the line". The seven formats are also listed in full twice, and the card lead repeats the hero line almost word for word.
- Evidence: `1440/15.jpg` to `1440/17.jpg`.
- Fix: keep the numbers headline. Change the rail headline to **"A closer look"**. Drop the format chips from the numbers card, which also brings its button closer to the numbers. Change the card lead to **"One studio. Every post, start to finish."**

**12. /v2/talk is thin. All widths.**
- "Twenty minutes." does not say of what. Nothing says what happens next. At 1440 the left column is empty below that one line.
- The button says "Talk to us" but opens an email draft. The person only finds out after pressing it. The address is a known placeholder, so I am not counting that.
- Evidence: `talk-1440.png`, `talk-390.png`; `talk-form.tsx`.
- Fix, line: **"A 20-minute call. You see a week of output before you sign anything."**
- Fix, three steps below it, shortened from the old booking page: **"1. We look at what you post now." "2. We pick the formats." "3. You see a week of output."**
- Fix, button, while it still opens email: **"Write the email"**. Change it to **"Send"** once there is a real inbox.

### Nit

**13. The losing piles grow too. All widths.** Under "We stop the rest", the two white piles still rise to two and three layers (`1440-pile-3.jpg`, `stacks.tsx` PILES). Keep both at one layer, so only winners grow.

**14. "UGC. All of it made here." argues with itself. All widths.** UGC means customers made it. Fix: **"creator-style videos"** in the sentence. The short "UGC" tag can stay on posts.

## Questions only the client can answer

1. Which channels do they post to?
2. Is "a week of output before you sign anything" still the offer?
3. Is "ten more" a real number?

## What works and must not be lost

- The hero drawing. Blank frames go in and posts come out. It explains the business without words.
- "We run your content like a factory" and "It learns what the algorithm rewards". Both are clear, plain and specific to this company.
- The order of the sections. Nothing is in the wrong place.
- One idea per floor step, and one card to read at a time.
- The growing piles and the grey posts falling out of the frame. The words and picture say the same thing.
- "Which first second stops the thumb." and "What people finish, and what they replay." are the best small lines on the page.
- One call to action with the same words everywhere, always in view.
- "Made on the night shift." in the footer.
- No em dashes and almost no hype anywhere. The hero line is eight words.
