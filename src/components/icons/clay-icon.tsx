import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/**
 * Illustrated vinyl sticker icons in Cream Paper (#fffdf8) & Royal Ink (#192482).
 * Every icon uses smooth pure-vector Bezier curves, bold solid-ink graphic accents, and a clean
 * unified die-cut outer border (zero bitmap blur, zero CSS rotation). Decorative only: always hidden
 * from screen readers and always paired with text. Never printed on the CV (R-52).
 */
const PAPER = '#fffdf8';
const INK = '#192482';
const TINT = '#e4eaff';

type StickerSpec = {
  /** Smooth unified outer silhouette stroked in PAPER to create the clean die-cut vinyl border. */
  halo: ReactNode;
  /** Crisp royal-ink vector illustration + solid-ink graphic accents. */
  art: ReactNode;
};

const cuteFace = (cx: number, cy: number) => (
  <g>
    <circle cx={cx - 4.8} cy={cy} r={1.8} fill={INK} />
    <circle cx={cx + 4.8} cy={cy} r={1.8} fill={INK} />
    <path
      d={`M${cx - 3.2} ${cy + 3.6} C${cx - 1.5} ${cy + 6.2} ${cx + 1.5} ${cy + 6.2} ${cx + 3.2} ${cy + 3.6}`}
      fill="none"
      stroke={INK}
      strokeWidth={2.2}
      strokeLinecap="round"
    />
  </g>
);

const ICONS = {
  wave: {
    halo: (
      <g transform="translate(7 0)">
        <path d="M18 33 L15 28 C13.5 25.5 16 22.8 18.5 24.5 L21 26.8 V15.5 C21 12.8 25 12.8 25 15.5 V25 V13 C25 10.2 29.2 10.2 29.2 13 V25 V14.5 C29.2 11.8 33.4 11.8 33.4 14.5 V26 V18.5 C33.4 15.8 37.5 15.8 37.5 18.5 V35.5 C37.5 44.5 31.5 50 24 50 C18.2 50 14.2 45.8 12.4 40.4 C11.4 37.2 13.8 34.4 16.8 35.6 Z" />
      </g>
    ),
    art: (
      <g transform="translate(7 0)">
        <path
          d="M18 33 L15 28 C13.5 25.5 16 22.8 18.5 24.5 L21 26.8 V15.5 C21 12.8 25 12.8 25 15.5 V25 V13 C25 10.2 29.2 10.2 29.2 13 V25 V14.5 C29.2 11.8 33.4 11.8 33.4 14.5 V26 V18.5 C33.4 15.8 37.5 15.8 37.5 18.5 V35.5 C37.5 44.5 31.5 50 24 50 C18.2 50 14.2 45.8 12.4 40.4 C11.4 37.2 13.8 34.4 16.8 35.6 L19.2 36.8"
          fill={PAPER}
          stroke={INK}
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M25 25 V27.8 M29.2 25 V27.8 M33.4 26 V28.4" stroke={INK} strokeWidth={2.1} strokeLinecap="round" />
        <path d="M18.5 41.2 C21 44.5 26.5 45 30 42" fill="none" stroke={INK} strokeWidth={2.1} strokeLinecap="round" />
      </g>
    ),
  },

  badge: {
    halo: (
      <>
        <rect x={24} y={9} width={16} height={10} rx={4} />
        <rect x={13} y={16} width={38} height={38} rx={9} />
      </>
    ),
    art: (
      <>
        <rect x={13} y={16} width={38} height={38} rx={9} fill={PAPER} stroke={INK} strokeWidth={2.5} />
        <path d="M26 9 H38 L36 19 H28 Z" fill={INK} />
        <circle cx={32} cy={13.5} r={1.6} fill={PAPER} />
        <circle cx={32} cy={32} r={8.5} fill={TINT} stroke={INK} strokeWidth={2.3} />
        <circle cx={29} cy={31.2} r={1.4} fill={INK} />
        <circle cx={35} cy={31.2} r={1.4} fill={INK} />
        <path d="M29.8 34.8 C31 36.4 33 36.4 34.2 34.8" fill="none" stroke={INK} strokeWidth={2} strokeLinecap="round" />
        <line x1={22} y1={46} x2={42} y2={46} stroke={INK} strokeWidth={2.5} strokeLinecap="round" />
      </>
    ),
  },

  briefcase: {
    halo: (
      <>
        <path d="M23 21 V15 C23 12 25.2 10.5 28 10.5 H36 C38.8 10.5 41 12 41 15 V21" />
        <rect x={10} y={19} width={44} height={31} rx={8} />
      </>
    ),
    art: (
      <>
        <path d="M23.5 20 V15 C23.5 12.6 25.4 11 28 11 H36 C38.6 11 40.5 12.6 40.5 15 V20" fill="none" stroke={INK} strokeWidth={2.6} strokeLinecap="round" />
        <rect x={10} y={19} width={44} height={31} rx={8} fill={PAPER} stroke={INK} strokeWidth={2.5} />
        <path d="M10 26.5 C10 22 13 19 18 19 H46 C51 19 54 22 54 26.5 V29 C46 33.5 39 34.5 32 34.5 C25 34.5 18 33.5 10 29 Z" fill={INK} />
        <rect x={28} y={29.5} width={8} height={8} rx={2.4} fill={PAPER} stroke={INK} strokeWidth={2.4} />
      </>
    ),
  },

  star: {
    halo: (
      <path d="M32 11 L38.4 23.2 L51.8 25.4 L42.2 35 L44.4 48.6 L32 42.2 L19.6 48.6 L21.8 35 L12.2 25.4 L25.6 23.2 Z" />
    ),
    art: (
      <>
        <path
          d="M32 11 L38.4 23.2 L51.8 25.4 L42.2 35 L44.4 48.6 L32 42.2 L19.6 48.6 L21.8 35 L12.2 25.4 L25.6 23.2 Z"
          fill={PAPER}
          stroke={INK}
          strokeWidth={2.5}
          strokeLinejoin="round"
        />
        {cuteFace(32, 31)}
      </>
    ),
  },

  cap: {
    halo: (
      <>
        <path d="M32 14 L54 24.5 L32 35 L10 24.5 Z" />
        <path d="M18 29 V41 C18 45.5 24.5 48.5 32 48.5 C39.5 48.5 46 45.5 46 41 V29 Z" />
        <rect x={47} y={36} width={6} height={11} rx={3} />
      </>
    ),
    art: (
      <>
        <path d="M18.5 29 V40.5 C18.5 45 24.5 48 32 48 C39.5 48 45.5 45 45.5 40.5 V29 Z" fill={PAPER} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
        <path d="M32 14 L54 24.5 L32 35 L10 24.5 Z" fill={INK} stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
        <path d="M32 24.5 L50 28 V38" fill="none" stroke={INK} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
        <rect x={47.5} y={37} width={5} height={9.5} rx={2.5} fill={PAPER} stroke={INK} strokeWidth={2.2} />
      </>
    ),
  },

  gift: {
    halo: (
      <>
        <path d="M22 14 C18 14 16.5 18 19 21 H45 C47.5 18 46 14 42 14 C37.5 14 34 17 32 20 C30 17 26.5 14 22 14 Z" />
        <rect x={11} y={20} width={42} height={11} rx={4} />
        <rect x={14} y={29} width={36} height={23} rx={6} />
      </>
    ),
    art: (
      <>
        <path d="M32 20 C29.5 14.5 24.5 12 21 13.5 C18 14.8 18.5 19.5 23 20 Z" fill={PAPER} stroke={INK} strokeWidth={2.4} strokeLinejoin="round" />
        <path d="M32 20 C34.5 14.5 39.5 12 43 13.5 C46 14.8 45.5 19.5 41 20 Z" fill={PAPER} stroke={INK} strokeWidth={2.4} strokeLinejoin="round" />
        <rect x={14} y={29} width={36} height={23} rx={6} fill={PAPER} stroke={INK} strokeWidth={2.5} />
        <rect x={11} y={20} width={42} height={10.5} rx={4} fill={TINT} stroke={INK} strokeWidth={2.5} />
        <rect x={28.5} y={20} width={7} height={32} fill={INK} />
      </>
    ),
  },

  chat: {
    halo: (
      <path d="M12 26 C12 16.5 20.5 11 32 11 C43.5 11 52 16.5 52 26 C52 35.5 43.5 41.5 32 41.5 C28.5 41.5 25.5 41 22.8 40 L14 48.5 L16 37.5 C13.5 34.5 12 30.5 12 26 Z" />
    ),
    art: (
      <>
        <path
          d="M12 26.5 C12 17 20.5 11.5 32 11.5 C43.5 11.5 52 17 52 26.5 C52 36 43.5 41.5 32 41.5 C28.6 41.5 25.5 40.9 22.8 39.8 L14.5 47.5 L16.2 37.2 C13.6 34.3 12 30.7 12 26.5 Z"
          fill={PAPER}
          stroke={INK}
          strokeWidth={2.5}
          strokeLinejoin="round"
        />
        <circle cx={23.5} cy={26.5} r={2.6} fill={INK} />
        <circle cx={32} cy={26.5} r={2.6} fill={INK} />
        <circle cx={40.5} cy={26.5} r={2.6} fill={INK} />
      </>
    ),
  },

  plane: {
    halo: <path d="M10 30 L53 12 L42 51 L29.5 39.5 L23 45.5 L24 35.5 Z" />,
    art: (
      <>
        <path d="M10 30 L53 12 L42 51 L29.5 39.5 L23.5 45 L24 35.5 Z" fill={PAPER} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
        <path d="M24 35.5 L53 12 L29.5 39.5 L23.5 45 Z" fill={INK} stroke={INK} strokeWidth={1.8} strokeLinejoin="round" />
      </>
    ),
  },

  heart: {
    halo: (
      <path d="M32 51 C30.5 51 11 38.2 11 24.2 C11 16.2 16.8 11.5 23.2 11.5 C27.2 11.5 30.2 13.6 32 16.8 C33.8 13.6 36.8 11.5 40.8 11.5 C47.2 11.5 53 16.2 53 24.2 C53 38.2 33.5 51 32 51 Z" />
    ),
    art: (
      <>
        <path
          d="M32 50.5 C30.6 50.5 11.5 38 11.5 24.2 C11.5 16.5 17 12 23.2 12 C27.3 12 30.3 14.1 32 17.4 C33.7 14.1 36.7 12 40.8 12 C47 12 52.5 16.5 52.5 24.2 C52.5 38 33.4 50.5 32 50.5 Z"
          fill={PAPER}
          stroke={INK}
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M18.5 20.5 C19.5 17.5 22 16 24.8 16.2" fill="none" stroke={INK} strokeWidth={2} strokeLinecap="round" />
        {cuteFace(32, 29.5)}
      </>
    ),
  },

  puzzle: {
    halo: (
      <path d="M14 20 H24.5 C24.5 14.5 27.8 11.5 32 11.5 C36.2 11.5 39.5 14.5 39.5 20 H47 V29 C52 29 54.5 32 54.5 36 C54.5 40 52 43 47 43 V51 H14 V41.5 C19 41.5 21.5 38.8 21.5 35.5 C21.5 32.2 19 29.5 14 29.5 Z" />
    ),
    art: (
      <>
        <path
          d="M14 20 H24.5 C24.5 14.8 27.8 12 32 12 C36.2 12 39.5 14.8 39.5 20 H47 V29.5 C51.8 29.5 54 32.3 54 36 C54 39.7 51.8 42.5 47 42.5 V51 H14 V41.5 C18.8 41.5 21.5 38.8 21.5 35.5 C21.5 32.2 18.8 29.5 14 29.5 Z"
          fill={PAPER}
          stroke={INK}
          strokeWidth={2.5}
          strokeLinejoin="round"
        />
        <path d="M32 20 H47 V29.5 C51.8 29.5 54 32.3 54 36 C54 39.7 51.8 42.5 47 42.5 V51 H36 V36 C36 29 34 24 32 20 Z" fill={TINT} />
        <path
          d="M14 20 H24.5 C24.5 14.8 27.8 12 32 12 C36.2 12 39.5 14.8 39.5 20 H47 V29.5 C51.8 29.5 54 32.3 54 36 C54 39.7 51.8 42.5 47 42.5 V51 H14 V41.5 C18.8 41.5 21.5 38.8 21.5 35.5 C21.5 32.2 18.8 29.5 14 29.5 Z"
          fill="none"
          stroke={INK}
          strokeWidth={2.5}
          strokeLinejoin="round"
        />
        {cuteFace(33.5, 34.5)}
      </>
    ),
  },

  cup: {
    halo: (
      <path d="M19 15 C19 10.5 24 9.5 28 11 C31.5 9.5 37 10.5 37 15 C37 18 35.5 20 35.5 22 H44 C46.5 22 47 24.5 47 27 H49.5 C53.2 27 55.5 29.8 55.5 33.5 C55.5 37.2 53.2 40 49.5 40 H44.5 C43.2 46.8 37.5 51.5 29 51.5 C19.5 51.5 13 45.8 13 37.2 V24.5 C13 22.8 14.5 22 17 22 H19 Z" />
    ),
    art: (
      <>
        <path d="M24 18.5 C22.5 15.5 24 12.8 25.8 11.2 M32.5 18.5 C31 15.5 32.5 12.8 34.3 11.2" fill="none" stroke={INK} strokeWidth={2.3} strokeLinecap="round" />
        <path d="M44 28.5 H48.5 C51.5 28.5 53.5 30.8 53.5 33.8 C53.5 36.8 51.5 39 48.5 39 H43.8" fill="none" stroke={INK} strokeWidth={2.6} strokeLinecap="round" />
        <path d="M14 23.5 H44 V37.2 C44 45.2 38 50.5 29 50.5 C20 50.5 14 45.2 14 37.2 Z" fill={PAPER} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
        <ellipse cx={29} cy={23.5} rx={15} ry={3.2} fill={INK} />
        {cuteFace(29, 36.5)}
      </>
    ),
  },

  bag: {
    halo: (
      <>
        <path d="M24 22 V17 C24 12.5 27.5 9.5 32 9.5 C36.5 9.5 40 12.5 40 17 V22" />
        <path d="M16.5 20 H47.5 L51 47 C51.5 51 49 53.5 45 53.5 H19 C15 53.5 12.5 51 13 47 Z" />
      </>
    ),
    art: (
      <>
        <path d="M16.5 20 H47.5 L51 47 C51.5 51 49 53.5 45 53.5 H19 C15 53.5 12.5 51 13 47 Z" fill={PAPER} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
        <path d="M16.5 20 H47.5 L48.3 26.5 H15.7 Z" fill={INK} />
        <path d="M24.5 20 V17 C24.5 12.8 27.8 10 32 10 C36.2 10 39.5 12.8 39.5 17 V20" fill="none" stroke={INK} strokeWidth={2.6} strokeLinecap="round" />
        {cuteFace(32, 37)}
      </>
    ),
  },

  clipboard: {
    halo: (
      <>
        <rect x={22} y={9} width={20} height={10} rx={4} />
        <rect x={13} y={14} width={38} height={40} rx={8} />
      </>
    ),
    art: (
      <>
        <rect x={13} y={14} width={38} height={40} rx={8} fill={PAPER} stroke={INK} strokeWidth={2.5} />
        <rect x={22} y={9.5} width={20} height={8.5} rx={4} fill={INK} />
        <circle cx={32} cy={13.7} r={1.6} fill={PAPER} />
        <path d="M20.5 27.5 L23 30 L27.5 25" fill="none" stroke={INK} strokeWidth={2.3} strokeLinecap="round" strokeLinejoin="round" />
        <line x1={32} y1={28} x2={43.5} y2={28} stroke={INK} strokeWidth={2.5} strokeLinecap="round" />
        <path d="M20.5 36.5 L23 39 L27.5 34" fill="none" stroke={INK} strokeWidth={2.3} strokeLinecap="round" strokeLinejoin="round" />
        <line x1={32} y1={37} x2={43.5} y2={37} stroke={INK} strokeWidth={2.5} strokeLinecap="round" />
        <line x1={21} y1={45.5} x2={38.5} y2={45.5} stroke={INK} strokeWidth={2.5} strokeLinecap="round" />
      </>
    ),
  },

  palette: {
    halo: (
      <path d="M32 11.5 C19.5 11.5 10.5 20.2 10.5 31.5 C10.5 42.5 18.8 51 29.2 51 C33.5 51 36 48.2 36 45 C36 43 34.5 41.5 34.5 39.5 C34.5 37.2 36.5 36 39 36 H44.5 C50 36 53.5 32.2 53.5 27.2 C53.5 17.8 44.5 11.5 32 11.5 Z" />
    ),
    art: (
      <>
        <path
          d="M32 11.5 C19.5 11.5 10.5 20.2 10.5 31.5 C10.5 42.5 18.8 51 29.2 51 C33.5 51 36 48.2 36 45 C36 43 34.5 41.5 34.5 39.5 C34.5 37.2 36.5 36 39 36 H44.5 C50 36 53.5 32.2 53.5 27.2 C53.5 17.8 44.5 11.5 32 11.5 Z"
          fill={PAPER}
          stroke={INK}
          strokeWidth={2.5}
          strokeLinejoin="round"
        />
        <circle cx={22} cy={24.5} r={3.1} fill={INK} />
        <circle cx={32.5} cy={19.8} r={3.1} fill={INK} />
        <circle cx={43} cy={24.8} r={3.1} fill={INK} />
        <circle cx={20.5} cy={34.8} r={3.1} fill={INK} />
        <circle cx={28} cy={43} r={3.4} fill={TINT} stroke={INK} strokeWidth={2.2} />
      </>
    ),
  },

  backpack: {
    halo: (
      <>
        <path d="M25 16 V13 C25 10.5 27.5 9.5 32 9.5 C36.5 9.5 39 10.5 39 13 V16" />
        <rect x={14} y={16} width={36} height={36} rx={12} />
      </>
    ),
    art: (
      <>
        <path d="M25.5 16.5 V13 C25.5 10.8 27.8 9.8 32 9.8 C36.2 9.8 38.5 10.8 38.5 13 V16.5" fill="none" stroke={INK} strokeWidth={2.6} strokeLinecap="round" />
        <rect x={14} y={16} width={36} height={36} rx={12} fill={PAPER} stroke={INK} strokeWidth={2.5} />
        <path d="M14 28 C14 20.5 19.5 16 27 16 H37 C44.5 16 50 20.5 50 28 V29 H14 Z" fill={TINT} stroke={INK} strokeWidth={2.4} />
        <rect x={20.5} y={33} width={23} height={13} rx={4.5} fill={INK} />
        <line x1={26.5} y1={37.5} x2={37.5} y2={37.5} stroke={PAPER} strokeWidth={2.2} strokeLinecap="round" />
      </>
    ),
  },

  home: {
    halo: (
      <>
        <path d="M32 10 L53 27.5 V50 H11 V27.5 Z" />
      </>
    ),
    art: (
      <>
        <path d="M15 27 V49 C15 50.5 16.2 51.5 17.8 51.5 H46.2 C47.8 51.5 49 50.5 49 49 V27 Z" fill={PAPER} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
        <path d="M32 11 L53.5 28 H10.5 Z" fill={INK} stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
        <path
          d="M32 45.5 C31.2 45.5 24 40.6 24 35.6 C24 32.8 26.2 31 28.6 31 C30.2 31 31.3 31.9 32 33.1 C32.7 31.9 33.8 31 35.4 31 C37.8 31 40 32.8 40 35.6 C40 40.6 32.8 45.5 32 45.5 Z"
          fill={INK}
        />
      </>
    ),
  },

  map: {
    halo: (
      <>
        <path d="M11 21 L25 16 L39 21 L53 16 V47 L39 52 L25 47 L11 52 Z" />
        <circle cx={38} cy={17} r={7.5} />
      </>
    ),
    art: (
      <>
        <path d="M11 22 L25 17 L39 22 L53 17 V46 L39 51 L25 46 L11 51 Z" fill={PAPER} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
        <path d="M25 17 L39 22 V51 L25 46 Z" fill={TINT} />
        <path d="M11 22 L25 17 L39 22 L53 17 V46 L39 51 L25 46 L11 51 Z" fill="none" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
        <line x1={25} y1={17} x2={25} y2={46} stroke={INK} strokeWidth={2.2} />
        <line x1={39} y1={22} x2={39} y2={51} stroke={INK} strokeWidth={2.2} />
        <path d="M38 10 C33.8 10 30.8 13 30.8 17 C30.8 22.2 38 28.5 38 28.5 C38 28.5 45.2 22.2 45.2 17 C45.2 13 42.2 10 38 10 Z" fill={INK} />
        <circle cx={38} cy={16.8} r={2.6} fill={PAPER} />
      </>
    ),
  },

  globe: {
    halo: <circle cx={32} cy={32} r={20} />,
    art: (
      <>
        <circle cx={32} cy={32} r={19.5} fill="#dceeff" stroke={INK} strokeWidth={2.5} />
        <ellipse cx={32} cy={32} rx={9.5} ry={19.5} fill="none" stroke={INK} strokeWidth={2.2} />
        <line x1={32} y1={12.5} x2={32} y2={51.5} stroke={INK} strokeWidth={2} />
        <line x1={12.5} y1={32} x2={51.5} y2={32} stroke={INK} strokeWidth={2.2} />
        <path d="M16 22.5 C21.5 25.5 42.5 25.5 48 22.5" fill="none" stroke={INK} strokeWidth={2} strokeLinecap="round" />
        <path d="M16 41.5 C21.5 38.5 42.5 38.5 48 41.5" fill="none" stroke={INK} strokeWidth={2} strokeLinecap="round" />
      </>
    ),
  },

  box: {
    halo: <path d="M32 10 L52 20 V44 L32 54 L12 44 V20 Z" />,
    art: (
      <>
        <path d="M32 11 L52 20.5 V43.5 L32 53 L12 43.5 V20.5 Z" fill={PAPER} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
        <path d="M32 30 L52 20.5 V43.5 L32 53 Z" fill={TINT} />
        <path d="M32 11 L52 20.5 V43.5 L32 53 L12 43.5 V20.5 Z" fill="none" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
        <path d="M12 20.5 L32 30 L52 20.5 M32 30 V53" fill="none" stroke={INK} strokeWidth={2.3} strokeLinejoin="round" />
        <path d="M21 16 L41 25.5 V31.5 L36.5 29.5 V25.5 L16.5 16 Z" fill={INK} />
      </>
    ),
  },

  truck: {
    halo: <path d="M9 19 H38 V25 H47 L55 34 V46 H9 Z M13 46 a6 6 0 1 0 12 0 M39 46 a6 6 0 1 0 12 0" />,
    art: (
      <>
        <path d="M9 19 H38 V46 H9 Z" fill={PAPER} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
        <path d="M38 25 H47 L55 34 V46 H38 Z" fill={TINT} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
        <path d="M42.5 29 H46 L50 34 H42.5 Z" fill={INK} />
        <path d="M15 27 H30 M15 33 H25" stroke={INK} strokeWidth={2.3} strokeLinecap="round" />
        <circle cx={19} cy={46} r={5.5} fill={PAPER} stroke={INK} strokeWidth={2.5} />
        <circle cx={45} cy={46} r={5.5} fill={PAPER} stroke={INK} strokeWidth={2.5} />
        <circle cx={19} cy={46} r={1.6} fill={INK} />
        <circle cx={45} cy={46} r={1.6} fill={INK} />
      </>
    ),
  },

  paw: {
    halo: (
      <>
        <path d="M32 30 C24 30 16 39 17 46 C18 53 26 51 32 51 C38 51 46 53 47 46 C48 39 40 30 32 30 Z" />
        <ellipse cx={15} cy={30} rx={4} ry={5.5} />
        <ellipse cx={25.5} cy={18} rx={4.2} ry={6} />
        <ellipse cx={38.5} cy={18} rx={4.2} ry={6} />
        <ellipse cx={49} cy={30} rx={4} ry={5.5} />
      </>
    ),
    art: (
      <>
        <path d="M32 30 C24 30 16 39 17 46 C18 53 26 51 32 51 C38 51 46 53 47 46 C48 39 40 30 32 30 Z" fill={PAPER} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
        <ellipse cx={15} cy={30} rx={4} ry={5.5} fill={INK} />
        <ellipse cx={25.5} cy={18} rx={4.2} ry={6} fill={INK} />
        <ellipse cx={38.5} cy={18} rx={4.2} ry={6} fill={INK} />
        <ellipse cx={49} cy={30} rx={4} ry={5.5} fill={INK} />
        {cuteFace(32, 41)}
      </>
    ),
  },

  scissors: {
    halo: <path d="M20 12 L38 40 M44 12 L26 40 M22 45 m-7 0 a7 7 0 1 0 14 0 a7 7 0 1 0 -14 0 M42 45 m-7 0 a7 7 0 1 0 14 0 a7 7 0 1 0 -14 0" />,
    art: (
      <>
        <path d="M20 12 L38 40 M44 12 L26 40" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
        <circle cx={22} cy={45} r={7} fill={PAPER} stroke={INK} strokeWidth={3} />
        <circle cx={42} cy={45} r={7} fill={PAPER} stroke={INK} strokeWidth={3} />
        <circle cx={32} cy={30.5} r={1.7} fill={PAPER} />
      </>
    ),
  },

  broom: {
    halo: <path d="M49 11 L34 29 M27 25 L39 35 L33 52 L12 45 Z" />,
    art: (
      <>
        <path d="M49 11 L34 29" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
        <path d="M27 25 L39 35 L33 52 L12 45 Z" fill={PAPER} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
        <path d="M27 25 L39 35 L37 41 L22.5 30 Z" fill={INK} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
        <path d="M23.5 37 L19 46.5 M30 41.5 L26 49" stroke={INK} strokeWidth={2.2} strokeLinecap="round" />
      </>
    ),
  },

  wrench: {
    halo: (
      <path d="M47.8 16.8 L41.5 23 C39.5 25 36.2 22 38.2 20 L44.5 13.8 C40 11.8 34.5 13.4 31.8 17.6 C29.8 20.8 29.8 24.6 31.2 27.6 L14.5 44.2 C12.4 46.3 12.4 49.8 14.5 51.8 C16.6 53.8 20 53.8 22.1 51.8 L38.8 35.2 C41.8 36.6 45.6 36.6 48.8 34.5 C53 31.8 54.4 25.8 51.8 21.2 C50.8 19.3 49.5 17.8 47.8 16.8 Z" />
    ),
    art: (
      <>
        <path
          d="M47.8 16.8 L41.5 23 C39.5 25 36.2 22 38.2 20 L44.5 13.8 C40 11.8 34.5 13.4 31.8 17.6 C29.8 20.8 29.8 24.6 31.2 27.6 L14.5 44.2 C12.4 46.3 12.4 49.8 14.5 51.8 C16.6 53.8 20 53.8 22.1 51.8 L38.8 35.2 C41.8 36.6 45.6 36.6 48.8 34.5 C53 31.8 54.4 25.8 51.8 21.2 C50.8 19.3 49.5 17.8 47.8 16.8 Z"
          fill={PAPER}
          stroke={INK}
          strokeWidth={2.5}
          strokeLinejoin="round"
        />
        <circle cx={18.3} cy={48} r={2.3} fill={INK} />
        <path d="M23.5 42.8 L33.5 32.8" stroke={INK} strokeWidth={2.4} strokeLinecap="round" />
      </>
    ),
  },

  medical: {
    halo: (
      <>
        <path d="M24 20 V14.5 C24 12 26 10.5 28.5 10.5 H35.5 C38 10.5 40 12 40 14.5 V20" />
        <rect x={10} y={19} width={44} height={32} rx={8} />
      </>
    ),
    art: (
      <>
        <path d="M24 19 V14.8 C24 12.5 25.8 11 28.2 11 H35.8 C38.2 11 40 12.5 40 14.8 V19" fill="none" stroke={INK} strokeWidth={2.6} strokeLinecap="round" />
        <rect x={10} y={19} width={44} height={32} rx={8} fill={PAPER} stroke={INK} strokeWidth={2.5} />
        <path d="M29 26.5 H35 V32 H40.5 V38 H35 V43.5 H29 V38 H23.5 V32 H29 Z" fill={INK} />
      </>
    ),
  },

  leaf: {
    halo: (
      <path d="M13 51 C13 31 23 13 50 13 C50 38 35 50 16 50 Z" />
    ),
    art: (
      <>
        <path d="M15 48 C15 29 25 14 50 14 C50 37 36 48 15 48 Z" fill={PAPER} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
        <path d="M15 48 C25 36 37 25 50 14 C50 37 36 48 15 48 Z" fill={TINT} />
        <path d="M15 48 C15 29 25 14 50 14 C50 37 36 48 15 48 Z" fill="none" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
        <path d="M11.5 52 C19 42 30 31 44 20" fill="none" stroke={INK} strokeWidth={2.6} strokeLinecap="round" />
        <path d="M27 36 L26 27 M34 29 L41 31" fill="none" stroke={INK} strokeWidth={2.2} strokeLinecap="round" />
      </>
    ),
  },

  monitor: {
    halo: (
      <>
        <rect x={9} y={13} width={46} height={31} rx={7} />
        <path d="M26 44 H38 L41 52 H23 Z" />
      </>
    ),
    art: (
      <>
        <path d="M27 44 H37 L39.5 51.5 H24.5 Z" fill={INK} />
        <line x1={21} y1={51.5} x2={43} y2={51.5} stroke={INK} strokeWidth={2.8} strokeLinecap="round" />
        <rect x={9} y={13} width={46} height={31} rx={7} fill={PAPER} stroke={INK} strokeWidth={2.5} />
        <rect x={14} y={18} width={36} height={19.5} rx={3.5} fill={TINT} stroke={INK} strokeWidth={2.1} />
        <line x1={19.5} y1={25} x2={34} y2={25} stroke={INK} strokeWidth={2.4} strokeLinecap="round" />
        <line x1={19.5} y1={31} x2={41} y2={31} stroke={INK} strokeWidth={2.4} strokeLinecap="round" />
      </>
    ),
  },

  code: {
    halo: <rect x={9} y={14} width={46} height={36} rx={8} />,
    art: (
      <>
        <rect x={9} y={14} width={46} height={36} rx={8} fill={PAPER} stroke={INK} strokeWidth={2.5} />
        <path d="M9 21.5 C9 17 12 14 17 14 H47 C52 14 55 17 55 21.5 V24 H9 Z" fill={INK} />
        <circle cx={15.5} cy={19} r={1.7} fill={PAPER} />
        <circle cx={21.5} cy={19} r={1.7} fill={PAPER} />
        <circle cx={27.5} cy={19} r={1.7} fill={PAPER} />
        <path d="M23 31.5 L17 37 L23 42.5" fill="none" stroke={INK} strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round" />
        <path d="M41 31.5 L47 37 L41 42.5" fill="none" stroke={INK} strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round" />
        <line x1={34.2} y1={30} x2={29.8} y2={44} stroke={INK} strokeWidth={2.7} strokeLinecap="round" />
      </>
    ),
  },

  database: {
    halo: <rect x={13} y={11} width={38} height={42} rx={14} />,
    art: (
      <>
        <path d="M13.5 18 V45 C13.5 49.4 21.8 52.5 32 52.5 C42.2 52.5 50.5 49.4 50.5 45 V18 Z" fill={PAPER} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
        <ellipse cx={32} cy={18} rx={18.5} ry={6.5} fill={INK} />
        <path d="M13.5 29 C13.5 33.4 21.8 36.5 32 36.5 C42.2 36.5 50.5 33.4 50.5 29" fill="none" stroke={INK} strokeWidth={2.4} />
        <path d="M13.5 39.5 C13.5 43.9 21.8 47 32 47 C42.2 47 50.5 43.9 50.5 39.5" fill="none" stroke={INK} strokeWidth={2.4} />
      </>
    ),
  },

  cloud: {
    halo: (
      <path d="M18.5 47 H46.5 C51.8 47 55 43 55 38 C55 33.2 51.6 29.4 46.8 28.8 C45.8 21.2 39.6 16 32 16 C24.8 16 19.2 21 18 27.6 C12.6 28.5 9 32.8 9 38.2 C9 43.4 13 47 18.5 47 Z" />
    ),
    art: (
      <>
        <path
          d="M18.5 46.5 H46.5 C51.5 46.5 54.5 42.8 54.5 38 C54.5 33.4 51.2 29.8 46.6 29.2 C45.6 21.8 39.6 16.5 32.2 16.5 C25 16.5 19.4 21.4 18.2 28 C12.8 28.8 9.5 33 9.5 38.2 C9.5 43.2 13.2 46.5 18.5 46.5 Z"
          fill={PAPER}
          stroke={INK}
          strokeWidth={2.5}
          strokeLinejoin="round"
        />
        {cuteFace(32, 34)}
      </>
    ),
  },

  shield: {
    halo: (
      <path d="M32 10 L50 16 V29 C50 40.5 41.2 48.2 32 52 C22.8 48.2 14 40.5 14 29 V16 Z" />
    ),
    art: (
      <>
        <path d="M32 10.5 L49.5 16.2 V29 C49.5 40 41 47.8 32 51.5 C23 47.8 14.5 40 14.5 29 V16.2 Z" fill={PAPER} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
        <path d="M32 14.8 L45.2 19.2 V28.8 C45.2 37.5 38.8 43.8 32 47 Z" fill={TINT} />
        <path d="M23.5 31 L29.2 36.8 L41 24.5" fill="none" stroke={INK} strokeWidth={3.1} strokeLinecap="round" strokeLinejoin="round" />
      </>
    ),
  },

  phone: {
    halo: <rect x={18} y={9} width={28} height={46} rx={7} />,
    art: (
      <>
        <rect x={18} y={9.5} width={28} height={45} rx={7} fill={PAPER} stroke={INK} strokeWidth={2.5} />
        <rect x={22} y={16.5} width={20} height={27.5} rx={2.5} fill={TINT} stroke={INK} strokeWidth={2} />
        <line x1={28} y1={13.2} x2={36} y2={13.2} stroke={INK} strokeWidth={2.2} strokeLinecap="round" />
        <circle cx={32} cy={49.2} r={2} fill={INK} />
        <rect x={25.5} y={20.5} width={5.5} height={5.5} rx={1.4} fill={INK} />
        <rect x={33.5} y={20.5} width={5.5} height={5.5} rx={1.4} fill={PAPER} stroke={INK} strokeWidth={1.8} />
        <line x1={25.5} y1={31.5} x2={38.5} y2={31.5} stroke={INK} strokeWidth={2.1} strokeLinecap="round" />
        <line x1={25.5} y1={36.5} x2={34.5} y2={36.5} stroke={INK} strokeWidth={2.1} strokeLinecap="round" />
      </>
    ),
  },

  chart: {
    halo: <rect x={10} y={12} width={44} height={40} rx={8} />,
    art: (
      <>
        <rect x={10} y={12} width={44} height={40} rx={8} fill={PAPER} stroke={INK} strokeWidth={2.5} />
        <rect x={17} y={33} width={7} height={12} rx={2} fill={TINT} stroke={INK} strokeWidth={2.2} />
        <rect x={28.5} y={26} width={7} height={19} rx={2} fill={TINT} stroke={INK} strokeWidth={2.2} />
        <rect x={40} y={19} width={7} height={26} rx={2} fill={INK} />
        <line x1={15} y1={45} x2={49} y2={45} stroke={INK} strokeWidth={2.4} strokeLinecap="round" />
      </>
    ),
  },

  magnifier: {
    halo: (
      <>
        <circle cx={28} cy={27} r={16} />
        <path d="M39.5 38.5 L51.5 50.5" strokeWidth={13} />
      </>
    ),
    art: (
      <>
        <line x1={39} y1={38} x2={51.5} y2={50.5} stroke={INK} strokeWidth={5.5} strokeLinecap="round" />
        <circle cx={28} cy={27} r={15.5} fill={PAPER} stroke={INK} strokeWidth={2.6} />
        <circle cx={28} cy={27} r={10.5} fill={TINT} />
        <path d="M21 24 C22 20.5 25 18.8 28.5 19" fill="none" stroke={INK} strokeWidth={2.2} strokeLinecap="round" />
      </>
    ),
  },

  bug: {
    halo: (
      <>
        <circle cx={32} cy={18} r={9.5} />
        <ellipse cx={32} cy={36.5} rx={18.5} ry={15.5} />
      </>
    ),
    art: (
      <>
        <path d="M13 30 L18.5 32 M12.5 37.5 H18 M14 45 L19.5 42.5 M51 30 L45.5 32 M51.5 37.5 H46 M50 45 L44.5 42.5" fill="none" stroke={INK} strokeWidth={2.5} strokeLinecap="round" />
        <path d="M27.5 14.5 L24.5 11 M36.5 14.5 L39.5 11" fill="none" stroke={INK} strokeWidth={2.3} strokeLinecap="round" />
        <circle cx={32} cy={20.5} r={7.2} fill={INK} />
        <circle cx={29.4} cy={19.4} r={1.3} fill={PAPER} />
        <circle cx={34.6} cy={19.4} r={1.3} fill={PAPER} />
        <ellipse cx={32} cy={36.5} rx={14} ry={14.5} fill={PAPER} stroke={INK} strokeWidth={2.5} />
        <line x1={32} y1={22.5} x2={32} y2={51} stroke={INK} strokeWidth={2.3} />
        <circle cx={25} cy={32} r={2.5} fill={INK} />
        <circle cx={39} cy={32} r={2.5} fill={INK} />
        <circle cx={25.8} cy={41.5} r={2.2} fill={INK} />
        <circle cx={38.2} cy={41.5} r={2.2} fill={INK} />
      </>
    ),
  },

  gear: {
    halo: (
      <path d="M28.5 12 H35.5 L37 16.8 C38.6 17.3 40.1 18.1 41.4 19.1 L46 16.8 L50.8 21.6 L48.5 26.2 C49.5 27.5 50.3 29 50.8 30.6 L55.5 32 V32.1 L50.8 33.5 C50.3 35.1 49.5 36.6 48.5 37.9 L50.8 42.5 L46 47.3 L41.4 45 C40.1 46 38.6 46.8 37 47.3 L35.5 52 H28.5 L27 47.3 C25.4 46.8 23.9 46 22.6 45 L18 47.3 L13.2 42.5 L15.5 37.9 C14.5 36.6 13.7 35.1 13.2 33.5 L8.5 32 V31.9 L13.2 30.5 C13.7 28.9 14.5 27.4 15.5 26.1 L13.2 21.5 L18 16.7 L22.6 19 C23.9 18 25.4 17.2 27 16.7 Z" />
    ),
    art: (
      <>
        <path
          d="M28.5 12 H35.5 L37 16.8 C38.6 17.3 40.1 18.1 41.4 19.1 L46 16.8 L50.8 21.6 L48.5 26.2 C49.5 27.5 50.3 29 50.8 30.6 L55.5 32 V32.1 L50.8 33.5 C50.3 35.1 49.5 36.6 48.5 37.9 L50.8 42.5 L46 47.3 L41.4 45 C40.1 46 38.6 46.8 37 47.3 L35.5 52 H28.5 L27 47.3 C25.4 46.8 23.9 46 22.6 45 L18 47.3 L13.2 42.5 L15.5 37.9 C14.5 36.6 13.7 35.1 13.2 33.5 L8.5 32 V31.9 L13.2 30.5 C13.7 28.9 14.5 27.4 15.5 26.1 L13.2 21.5 L18 16.7 L22.6 19 C23.9 18 25.4 17.2 27 16.7 Z"
          fill={PAPER}
          stroke={INK}
          strokeWidth={2.4}
          strokeLinejoin="round"
        />
        <circle cx={32} cy={32} r={8.5} fill={INK} />
        <circle cx={32} cy={32} r={4.2} fill={PAPER} />
      </>
    ),
  },

  robot: {
    halo: (
      <>
        <circle cx={32} cy={11} r={3.5} />
        <rect x={12} y={18} width={40} height={33} rx={10} />
      </>
    ),
    art: (
      <>
        <line x1={32} y1={18} x2={32} y2={12.5} stroke={INK} strokeWidth={2.5} strokeLinecap="round" />
        <circle cx={32} cy={11.5} r={3} fill={INK} />
        <rect x={12} y={18.5} width={40} height={32} rx={10} fill={PAPER} stroke={INK} strokeWidth={2.5} />
        <rect x={17.5} y={25} width={29} height={13} rx={6.5} fill={INK} />
        <circle cx={26} cy={31.5} r={2.5} fill={PAPER} />
        <circle cx={38} cy={31.5} r={2.5} fill={PAPER} />
        <path d="M27.5 43.5 C30 45.8 34 45.8 36.5 43.5" fill="none" stroke={INK} strokeWidth={2.3} strokeLinecap="round" />
      </>
    ),
  },

  people: {
    halo: (
      <>
        <circle cx={23} cy={22} r={8.5} />
        <circle cx={42} cy={24} r={7.5} />
        <path d="M10 49 C10 38 15.5 33 23 33 C30.5 33 36 38 36 49 Z" />
        <path d="M31 49 C31 40 35.5 35 42 35 C48.5 35 54 40 54 49 Z" />
      </>
    ),
    art: (
      <>
        <path d="M31 49 C31 40 35.5 35 42 35 C48.5 35 53.5 40 53.5 49 Z" fill={INK} />
        <circle cx={42} cy={24} r={7.2} fill={PAPER} stroke={INK} strokeWidth={2.4} />
        <path d="M35.5 21.8 C36.5 15.5 47.5 15.5 48.5 21.8 C45 19.5 39 19.5 35.5 21.8 Z" fill={INK} />
        <path d="M10.5 49 C10.5 38 15.8 33 23 33 C30.2 33 35.5 38 35.5 49 Z" fill={PAPER} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
        <path d="M18.8 34 L23 39.5 L27.2 34" fill="none" stroke={INK} strokeWidth={2.1} strokeLinejoin="round" />
        <circle cx={23} cy={22} r={8.2} fill={PAPER} stroke={INK} strokeWidth={2.5} />
        <path d="M15.2 20 C16 12.8 30 12.8 30.8 20 C27 17.2 19 17.2 15.2 20 Z" fill={INK} />
        <circle cx={20.5} cy={23} r={1.3} fill={INK} />
        <circle cx={25.5} cy={23} r={1.3} fill={INK} />
        <path d="M21.2 26.2 C22.3 27.6 23.7 27.6 24.8 26.2" fill="none" stroke={INK} strokeWidth={1.9} strokeLinecap="round" />
        <circle cx={40} cy={24.8} r={1.2} fill={INK} />
        <circle cx={44.2} cy={24.8} r={1.2} fill={INK} />
      </>
    ),
  },

  bulb: {
    halo: (
      <>
        <circle cx={32} cy={26} r={15.5} />
        <rect x={24} y={39} width={16} height={14} rx={5} />
      </>
    ),
    art: (
      <>
        <path
          d="M24 38.5 C19.5 35.5 17 31 17 25.8 C17 17.6 23.7 11 32 11 C40.3 11 47 17.6 47 25.8 C47 31 44.5 35.5 40 38.5 L38.8 43.5 H25.2 Z"
          fill={PAPER}
          stroke={INK}
          strokeWidth={2.5}
          strokeLinejoin="round"
        />
        <rect x={25.5} y={43.5} width={13} height={8.5} rx={3.5} fill={INK} />
        <line x1={27.5} y1={47.5} x2={36.5} y2={47.5} stroke={PAPER} strokeWidth={1.9} strokeLinecap="round" />
        <path d="M28.5 36 V28.5 L32 25 L35.5 28.5 V36" fill="none" stroke={INK} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
        <path d="M23.5 22 C24.5 18.5 27.5 16.5 31 16.5" fill="none" stroke={INK} strokeWidth={2} strokeLinecap="round" />
      </>
    ),
  },

  layers: {
    halo: (
      <>
        <polygon points="32,11 53,21.5 32,32 11,21.5" />
        <polygon points="32,29 53,39.5 32,50 11,39.5" />
      </>
    ),
    art: (
      <>
        <polygon points="32,29.5 52,39.5 32,49.5 12,39.5" fill={TINT} stroke={INK} strokeWidth={2.4} strokeLinejoin="round" />
        <polygon points="32,20.5 52,30.5 32,40.5 12,30.5" fill={PAPER} stroke={INK} strokeWidth={2.4} strokeLinejoin="round" />
        <polygon points="32,11.5 52,21.5 32,31.5 12,21.5" fill={INK} stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
      </>
    ),
  },

  picture: {
    halo: <rect x={11} y={13} width={42} height={38} rx={7} />,
    art: (
      <>
        <rect x={11} y={13} width={42} height={38} rx={7} fill={PAPER} stroke={INK} strokeWidth={2.5} />
        <circle cx={23.5} cy={24} r={3.6} fill={INK} />
        <path d="M13 44 L24.5 31.5 L33.5 40 L41 32 L51 44 Z" fill={INK} stroke={INK} strokeWidth={2} strokeLinejoin="round" />
      </>
    ),
  },

  calendar: {
    halo: (
      <>
        <rect x={11} y={14} width={42} height={38} rx={8} />
        <path d="M22 10 V17 M42 10 V17" strokeWidth={10} />
      </>
    ),
    art: (
      <>
        <rect x={11} y={14.5} width={42} height={37.5} rx={8} fill={PAPER} stroke={INK} strokeWidth={2.5} />
        <path d="M11 22 C11 17.5 14 14.5 19 14.5 H45 C50 14.5 53 17.5 53 22 V25.5 H11 Z" fill={INK} />
        <line x1={22} y1={10.5} x2={22} y2={18.5} stroke={INK} strokeWidth={3.2} strokeLinecap="round" />
        <line x1={42} y1={10.5} x2={42} y2={18.5} stroke={INK} strokeWidth={3.2} strokeLinecap="round" />
        <circle cx={22} cy={34} r={2.3} fill={INK} />
        <circle cx={32} cy={34} r={2.3} fill={INK} />
        <circle cx={42} cy={34} r={2.3} fill={INK} />
        <circle cx={22} cy={43} r={2.3} fill={INK} />
        <rect x={28.5} y={39.5} width={7} height={7} rx={2} fill={INK} />
        <circle cx={42} cy={43} r={2.3} fill={INK} />
      </>
    ),
  },

  mail: {
    halo: <rect x={9} y={16} width={46} height={32} rx={7} />,
    art: (
      <>
        <rect x={9.5} y={16.5} width={45} height={31} rx={7} fill={PAPER} stroke={INK} strokeWidth={2.5} />
        <path d="M11.5 18.5 L32 34.5 L52.5 18.5" fill="none" stroke={INK} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={32} cy={34} r={4.2} fill={INK} />
      </>
    ),
  },

  calculator: {
    halo: <rect x={15} y={10} width={34} height={44} rx={7} />,
    art: (
      <>
        <rect x={15} y={10} width={34} height={44} rx={7} fill={PAPER} stroke={INK} strokeWidth={2.5} />
        <rect x={20} y={15.5} width={24} height={9.5} rx={3} fill={INK} />
        <circle cx={23.5} cy={32} r={2.3} fill={INK} />
        <circle cx={32} cy={32} r={2.3} fill={INK} />
        <circle cx={40.5} cy={32} r={2.3} fill={INK} />
        <circle cx={23.5} cy={40} r={2.3} fill={INK} />
        <circle cx={32} cy={40} r={2.3} fill={INK} />
        <rect x={38} y={37.5} width={5} height={11} rx={2.2} fill={INK} />
        <circle cx={23.5} cy={47} r={2.3} fill={INK} />
        <circle cx={32} cy={47} r={2.3} fill={INK} />
      </>
    ),
  },

  coin: {
    halo: <circle cx={32} cy={32} r={20} />,
    art: (
      <>
        <circle cx={32} cy={32} r={20} fill={PAPER} stroke={INK} strokeWidth={2.5} />
        <circle cx={32} cy={32} r={14.5} fill={TINT} stroke={INK} strokeWidth={2} />
        <path d="M32 21.5 L34.8 29.2 L42.5 32 L34.8 34.8 L32 42.5 L29.2 34.8 L21.5 32 L29.2 29.2 Z" fill={INK} />
      </>
    ),
  },
} as const satisfies Record<string, StickerSpec>;

export type ClayIconName = keyof typeof ICONS;
export const CLAY_ICONS = Object.keys(ICONS) as ClayIconName[];

export function ClayIcon({ name, className }: { name: ClayIconName; className?: string }) {
  const spec = ICONS[name];
  return (
    <svg
      viewBox="0 0 64 64"
      aria-hidden="true"
      focusable="false"
      shapeRendering="geometricPrecision"
      className={cn('size-10 shrink-0 drop-shadow-[0_3px_5px_rgb(0_0_0/0.35)]', className)}
    >
      {/* Clean unified cream-paper die-cut sticker border */}
      <g fill={PAPER} stroke={PAPER} strokeWidth={8.5} strokeLinejoin="round" strokeLinecap="round">
        {spec.halo}
      </g>
      {/* Crisp royal-ink vector artwork */}
      {spec.art}
    </svg>
  );
}
