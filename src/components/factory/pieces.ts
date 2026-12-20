/**
 * Every content piece on the page, in one list. All of it was made in Sloosh for brands that
 * don't exist; prompts are in research/cf-assets.md.
 */
export type Ratio = "9:16" | "4:5" | "1:1" | "16:9";
export type Format = "Reel" | "Post" | "Carousel" | "Ad" | "Product film" | "Thumbnail" | "UGC";

export type Piece = {
  id: string;
  format: Format;
  ratio: Ratio;
  src: string;
  /** A short silent loop. Loaded only when the piece is on screen; `src` is its first frame. */
  video?: string;
  alt: string;
};

export const RATIO: Record<Ratio, number> = { "9:16": 9 / 16, "4:5": 4 / 5, "1:1": 1, "16:9": 16 / 9 };

const still = (id: string, format: Format, ratio: Ratio, alt: string): Piece => ({ id, format, ratio, src: `/v2/${id}.jpg`, alt });
/** A piece with a film: the still is the film's own first frame, so the hand-over can't jump. */
const film = (...a: Parameters<typeof still>): Piece => ({ ...still(...a), video: `/v2/${a[0]}.mp4` });

export const pieces: Piece[] = [
  film("ovvie-drop", "Reel", "9:16", "A drop of serum sliding down a cheek"),
  still("zubbo-ad", "Ad", "4:5", "Hot sauce poster that says Dinner just woke up"),
  film("norrow-walk", "Reel", "9:16", "Someone walking through heavy rain in a yellow shell"),
  still("hushel-post", "Post", "1:1", "Five glass lamps lined up by height"),
  film("ovvie-fall", "Product film", "16:9", "A serum bottle dropping through water"),
  still("zubbo-ugc", "UGC", "9:16", "A man laughing with a slice of pizza covered in hot sauce"),
  still("blipo-story", "Ad", "9:16", "A speaker on a wobbling tower of jelly: Small. Not quiet."),
  still("ovvie-carousel", "Carousel", "1:1", "First slide of a carousel: The two minute routine"),
  still("zubbo-thumb", "Thumbnail", "16:9", "Video thumbnail: One sauce. Everything."),
  still("norrow-ugc", "UGC", "9:16", "A man trying on a yellow rain shell in his hallway"),
  still("hushel-ad", "Ad", "4:5", "A lamp on a chair beside a slice of cake: Turn the big light off."),
  film("zubbo-pour", "Reel", "9:16", "Chilli sauce poured over dumplings"),
  still("blipo-thumb", "Thumbnail", "16:9", "Video thumbnail: How is it this loud?"),
  film("ovvie-ugc", "UGC", "9:16", "A customer holding up the serum in their bathroom"),
  still("norrow-ad", "Ad", "4:5", "An empty rain shell standing in a puddle: Let it rain"),
  film("hushel-cat", "Reel", "9:16", "A cat asleep beside a glowing lamp on a rainy night"),
  still("zubbo-carousel", "Carousel", "1:1", "Carousel slide: Three ways with Zubbo"),
  film("blipo-powder", "Product film", "16:9", "Pink powder jumping around a speaker"),
  still("norrow-detail", "Post", "1:1", "Water beading on yellow rain fabric"),
  still("blipo-ugc", "UGC", "9:16", "A speaker strapped to a pink bicycle by the sea"),
  still("ovvie-ad", "Ad", "4:5", "Serum bottle on wet pink tiles: Skin, but awake."),
  still("hushel-ugc", "UGC", "9:16", "A woman laughing in a kitchen lit by a glass lamp"),
];

export const byId = Object.fromEntries(
  [...pieces, still("zubbo-lead", "Post", "16:9", "Zubbo hot sauce")].map((p) => [p.id, p]),
) as Record<string, Piece>;

/** The five campaigns on the big stage: one lead picture each, and three of the pieces made from it. */
export type Campaign = { brand: string; kind: string; lead: string; alt: string; set: string[] };
const campaign = (brand: string, kind: string, alt: string, set: string[]): Campaign => ({
  brand,
  kind,
  lead: `/v2/${brand.toLowerCase()}-lead.jpg`,
  alt,
  set,
});
export const campaigns: Campaign[] = [
  campaign("Zubbo", "Food", "A bottle of Zubbo hot sauce on orange", ["zubbo-pour", "zubbo-ad", "zubbo-carousel"]),
  campaign("Ovvie", "Beauty", "An Ovvie serum bottle on pink acrylic", ["ovvie-drop", "ovvie-carousel", "ovvie-ad"]),
  campaign("Norrow", "Fashion", "Someone in a yellow Norrow rain shell", ["norrow-walk", "norrow-ad", "norrow-detail"]),
  campaign("Hushel", "Home", "A tangerine glass Hushel lamp on a shelf", ["hushel-cat", "hushel-post", "hushel-ad"]),
  campaign("Blipo", "Tech", "A violet Blipo speaker above dark water", ["blipo-story", "blipo-powder", "blipo-ugc"]),
];

export type Signal = { title: string; body: string; src: string; video: string };
const signal = (id: string, title: string, body: string): Signal => ({ title, body, src: `/v2/${id}.jpg`, video: `/v2/${id}.mp4` });
export const signals: Signal[] = [
  signal("signal-score", "Hooks and formats", "Which first second stops the thumb."),
  signal("signal-rise", "Lengths and sounds", "What people finish, and what they replay."),
  signal("signal-sort", "Posting times and trends", "When to post, and what is climbing now."),
];
