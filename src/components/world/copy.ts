/** The walk through the hall, stop by stop. `id` is also the anchor. */
export type Stop = { id: string; name: string; hour: number; title: string[]; body: string[]; alt: string; /** Which picture stands in when there is no 3D, if not its own. */ still?: string };

export const STOPS: Stop[] = [
  {
    id: "gate", name: "Gate", hour: 6.2,
    title: ["We run your content", "like a factory."],
    body: ["You bring the brand. We make the posts, put them out and watch how they do."],
    alt: "A long sunlit factory hall. A sign over the conveyor belt reads Content Factory.",
  },
  {
    id: "intake", name: "Intake", hour: 8,
    title: ["You bring", "the brand."],
    body: ["A lamp, a speaker, a hot sauce, a serum. Whatever you sell goes on the belt and gets its own look."],
    alt: "An orange robot arm sets a bottle of serum on the conveyor belt.",
  },
  {
    id: "press", name: "Press", hour: 11.5,
    title: ["One idea in.", "Every format out."],
    body: ["Each product comes out as a reel, a carousel, an ad and a thumbnail. All of it made here."],
    alt: "Inside a lime green press, a finished post stands under the raised press head.",
  },
  {
    id: "reader", name: "Reader", hour: 15.6,
    title: ["Then we read", "what works."],
    body: ["Which first second stops the thumb. What people finish, and what they replay. When to post, and what is climbing now."],
    alt: "Posts pass through a scanning arch. A board scores hook, format, length, sound, posting time and trend.",
  },
  {
    id: "sorter", name: "Sorter", hour: 18.8,
    title: ["We stop the rest.", "We make more", "of what works."],
    body: ["When a post falls flat, it stops there. When one takes off, three more like it follow. So the next batch starts from what worked."],
    alt: "Weak posts are pushed into a bin marked Stopped. Good ones go on into a machine marked More of this.",
  },
  {
    id: "wall", name: "Wall", hour: 23,
    title: ["Every channel", "you have, 24/7."],
    body: ["Posts leave the belt and go straight up. The line doesn’t clock off."],
    alt: "At night, posts fly from the end of the belt on to a wall of sixty playing screens.",
  },
  {
    id: "dial", name: "Dial", hour: 27.2,
    title: ["Start your", "factory."],
    body: ["Turn it all the way up and see. You get a week of output before you sign anything."],
    alt: "A desk with one large lime dial in front of the wall of screens.",
  },
  {
    id: "book", name: "Call", hour: 30,
    title: ["Bring the brand.", "We’ll start the belt."],
    body: ["Leave a number or an email and our phone rings. We’ll get back to you within a working day."],
    alt: "A huge red telephone hangs from the factory roof in front of the wall of screens. Its keys go down as you type.",
  },
];

/** What they say when you poke them. Each one goes round their own list. */
export const LINES: Record<string, string[]> = {
  pip: ["Morning! Mind the puddles.", "I’m not on the clock. There isn’t one.", "Are you a brand? Hop on."],
  dot: ["This one’s fragile.", "Careful. That’s a whole brand.", "I lift with my wheel."],
  bam: ["Can’t hear you. Pressing.", "Stand back. It goes bang.", "One bottle, four posts. Watch."],
  nerd: ["First second’s weak. Next.", "They watched it twice!", "I’ve seen every post. Every. Post."],
  mop: ["Somebody has to bin the flops.", "I liked that one, actually.", "Wet floor. Still. Again."],
  ziggy: ["Turn it all the way up. Go on.", "It’s 3am and we’re live!", "Best shift there is."],
  boss: ["That’s your dial.", "I just approve things.", "Nice hat? I know."],
  eye0: ["Ow."],
  eye1: ["Hey! That’s my good eye."],
  eye2: ["Rude."],
};

/** The studio's own numbers, as already published on the site. */
export const NUMBERS = [
  { value: "1,200+", label: "videos out the door" },
  { value: "480M", label: "views so far" },
  { value: "40+", label: "channels live" },
];

/** What the press makes out of one bottle of serum. */
export const SET = ["ovvie-drop", "ovvie-carousel", "ovvie-ad", "ovvie-ugc"];
