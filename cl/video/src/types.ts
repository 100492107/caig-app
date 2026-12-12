export type Who = 'cara' | 'lila';
export type Speaker = Who | 'both' | 'none';

export type Light = 'day' | 'night' | 'warm' | 'night>warm';

export type BeatKind =
  | 'hook' // the problem in one line, big caption
  | 'say' // a character talks
  | 'product' // product photo + price tag
  | 'beforeAfter' // wipe from before to after
  | 'versus' // Cara's pick vs Lila's pick
  | 'text' // a text message on screen (Dev)
  | 'keyword' // "Comment FIX for the link"
  | 'vote'; // "Who wins?"

export type Beat = {
  kind?: BeatKind; // default 'say'
  seconds: number;
  speaker?: Speaker;
  line?: string; // spoken words (voice)
  caption?: string; // on-screen words, defaults to line
  pose?: string; // cut-out under cl/assets, e.g. "cara/point.png"
  poseTalk?: string; // same pose with mouth open, for mouth swaps
  audio?: string; // voice file under cl/, e.g. "assets/voice/<id>/01.mp3"
  product?: number; // index into products, default 0
  before?: string; // image under cl/
  after?: string;
  from?: string; // text sender, default "Dev"
  text?: string; // text message body
  // Story mode (used when scene is set)
  scene?: string; // a drawn scene, e.g. "hallway"
  light?: Light;
  camera?: { zoom?: [number, number]; focus?: [number, number] };
  shake?: boolean;
  fx?: string[]; // scene states, e.g. ["draught", "candleOut"]
  cast?: Who[]; // who is on screen (default: the speaker)
  enter?: Who[]; // who slides in this beat
  showProduct?: boolean; // price tag on the product in the scene
  tag?: [number, number]; // where the price tag sits
  captionY?: number;
  face?: string; // expression bubble for the speaker: neutral, laugh, talk, unimpressed, surprised, thinking, wince, proud
  faceOf?: Who; // whose face, if not the speaker's
  cta?: string; // soft call to action lead line, e.g. "Door breathing too?"
};

export type Product = {
  name: string;
  variant?: string;
  price_gbp: number;
  date_checked: string; // YYYY-MM-DD
  retailer: string;
  link: string;
  image?: string; // under cl/, e.g. "assets/products/x.png"
  pick?: Who; // for Format B
};

export type VideoProps = {
  id: string;
  format: 'A' | 'B' | 'C';
  date: string;
  is_ad: boolean;
  background?: string;
  keyword?: string;
  products: Product[];
  beats: Beat[];
};

export const FPS = 30;
export const totalFrames = (p: VideoProps) =>
  Math.max(1, p.beats.reduce((n, b) => n + Math.round(b.seconds * FPS), 0));
