
import { Song } from './types';

export const GRID_SIZE = 20;
export const INITIAL_SPEED = 150;
export const SPEED_INCREMENT = 2;
export const MIN_SPEED = 60;

export const SONGS: Song[] = [
  {
    id: 1,
    title: "Cyberpunk Sunrise",
    artist: "Gemini Synth v1",
    duration: 184,
    cover: "https://picsum.photos/seed/cyber/400/400",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3"
  },
  {
    id: 2,
    title: "Neon Rain",
    artist: "Flash Beats AI",
    duration: 215,
    cover: "https://picsum.photos/seed/neon/400/400",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3"
  },
  {
    id: 3,
    title: "Data Stream",
    artist: "Pro Harmony API",
    duration: 142,
    cover: "https://picsum.photos/seed/data/400/400",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3"
  }
];
