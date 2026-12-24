import { type ReactNode, useId } from 'react';
import { cn } from '@/lib/utils';

/**
 * Small clay-toy icons (SDD section 17), made the same way as Folio: rounded shapes, soft gradients and a
 * lit rim, no outline. They are decoration: always hidden from screen readers and always next to a word.
 * They never appear on the CV itself (R-52).
 */
const TONES = {
  cream: ['#ffffff', '#fff3e0', '#e9cfae'],
  sunny: ['#fff0a8', '#ffcf3f', '#ee9a1c'],
  coral: ['#ffc3b8', '#ff7f6e', '#dc4c50'],
  sky: ['#c4ecff', '#5cbcf8', '#2c7fdc'],
  mint: ['#c6f8df', '#4fd8a0', '#1fa477'],
  lilac: ['#e8dcff', '#ae8cff', '#7650dc'],
  peach: ['#ffe2c6', '#ffb27c', '#e67f49'],
  brown: ['#dfa878', '#b87647', '#85502d'],
  night: ['#7a80c4', '#4a4f96', '#2d3170'],
} as const;
type Tone = keyof typeof TONES;

const INK = '#2b2140';

type Draw = (paint: (tone: Tone) => string) => ReactNode;

const face = (cx: number, cy: number) => (
  <g>
    <ellipse cx={cx - 4} cy={cy} rx={1.6} ry={2.1} fill={INK} />
    <ellipse cx={cx + 4} cy={cy} rx={1.6} ry={2.1} fill={INK} />
    <path d={`M${cx - 2.2} ${cy + 3} Q${cx} ${cy + 5.4} ${cx + 2.2} ${cy + 3}`} fill="none" stroke={INK} strokeWidth={1.5} strokeLinecap="round" />
  </g>
);

/** `c` groups get the clay rim; anything drawn outside them stays flat (faces, small details). */
const ICONS = {
  wave: {
    tones: ['sunny', 'sky'],
    draw: (p, c) => (
      <>
        {c(
          <g transform="rotate(-14 24 28)">
            <g stroke={p('sunny')} strokeWidth={6.4} strokeLinecap="round">
              <path d="M15.6 25 V13.5" />
              <path d="M22 23 V9.01" />
              <path d="M28.4 23 V10.01" />
              <path d="M34.6 25 V14.5" />
              <path d="M13.5 32.5 L8 26.5" />
            </g>
            <path d="M12.4 24 H37.8 V31 Q37.8 43 25.4 43 Q15.5 43 12.4 33 Z" fill={p('sunny')} />
          </g>,
        )}
        <path d="M41 9 Q44.5 12 44.5 16.5 M5.5 36.5 Q6 41 9.5 43.5" fill="none" stroke={p('sky')} strokeWidth={2.8} strokeLinecap="round" />
      </>
    ),
  },
  badge: {
    tones: ['sky', 'cream', 'coral', 'sunny'],
    draw: (p, c) => (
      <>
        {c(<path d="M18 3 H30 L27.5 15 H20.5 Z" fill={p('coral')} />)}
        {c(<rect x={7} y={11} width={34} height={33} rx={8} fill={p('sky')} />)}
        {c(<circle cx={24} cy={25} r={8.6} fill={p('cream')} />)}
        {face(24, 24)}
        <rect x={14} y={37} width={20} height={3.6} rx={1.8} fill="#ffffff" opacity={0.92} />
      </>
    ),
  },
  briefcase: {
    tones: ['brown', 'peach', 'sunny'],
    draw: (p, c) => (
      <>
        <path d="M17 15 V12 Q17 8 21 8 H27 Q31 8 31 12 V15" fill="none" stroke={p('brown')} strokeWidth={4} strokeLinecap="round" />
        {c(<rect x={5} y={14} width={38} height={28} rx={8} fill={p('peach')} />)}
        {c(<path d="M5 22 Q5 14 13 14 H35 Q43 14 43 22 V24 Q34 30 24 30 Q14 30 5 24 Z" fill={p('brown')} />)}
        {c(<rect x={19.5} y={24.5} width={9} height={10} rx={3.4} fill={p('sunny')} />)}
      </>
    ),
  },
  star: {
    tones: ['sunny'],
    draw: (p, c) => (
      <>
        {c(
          <path
            d="M24 7 L29.4 18 L41.5 19.8 L32.7 28.3 L34.8 40.3 L24 34.6 L13.2 40.3 L15.3 28.3 L6.5 19.8 L18.6 18 Z"
            fill={p('sunny')}
            stroke={p('sunny')}
            strokeWidth={5.5}
            strokeLinejoin="round"
          />,
        )}
        {face(24, 24)}
      </>
    ),
  },
  cap: {
    tones: ['night', 'lilac', 'sunny'],
    draw: (p, c) => (
      <g transform="translate(0 3.5)">
        {c(<path d="M12 22 H36 V33 Q36 40 24 40 Q12 40 12 33 Z" fill={p('night')} />)}
        {c(<path d="M22 8.6 Q24 7.6 26 8.6 L44 17.4 Q46.6 19 44 20.6 L26 29.4 Q24 30.4 22 29.4 L4 20.6 Q1.4 19 4 17.4 Z" fill={p('lilac')} />)}
        <path d="M24 19 L39 22.5 V32" fill="none" stroke={p('sunny')} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
        {c(<rect x={36} y={31} width={6} height={9.5} rx={3} fill={p('sunny')} />)}
      </g>
    ),
  },
  gift: {
    tones: ['mint', 'coral'],
    draw: (p, c) => (
      <>
        <g fill="none" stroke={p('coral')} strokeWidth={4.4} strokeLinejoin="round">
          <path d="M24 15 Q12 14.5 13.5 8.5 Q16.5 3.5 24 15 Z" />
          <path d="M24 15 Q36 14.5 34.5 8.5 Q31.5 3.5 24 15 Z" />
        </g>
        {c(<rect x={8} y={21} width={32} height={23} rx={6} fill={p('mint')} />)}
        {c(<rect x={5} y={14} width={38} height={11} rx={4.6} fill={p('mint')} />)}
        {c(<rect x={20} y={14} width={8} height={30} rx={2} fill={p('coral')} />)}
      </>
    ),
  },
  chat: {
    tones: ['lilac', 'cream'],
    draw: (p, c) => (
      <>
        {c(<path d="M15 7 H33 Q44 7 44 18 V25 Q44 36 33 36 H24 L14.5 43.4 Q12 45 12 42 V35.6 Q4 34 4 25 V18 Q4 7 15 7 Z" fill={p('lilac')} />)}
        <g fill={p('cream')}>
          <circle cx={14.5} cy={21.5} r={3.3} />
          <circle cx={24} cy={21.5} r={3.3} />
          <circle cx={33.5} cy={21.5} r={3.3} />
        </g>
      </>
    ),
  },
  plane: {
    tones: ['cream', 'sky'],
    draw: (p, c) => (
      <>
        {c(<path d="M17 27 L42 7 L22.5 32 L19 42 Q17.6 43.6 17 41 Z" fill={p('sky')} stroke={p('sky')} strokeWidth={2} strokeLinejoin="round" />)}
        {c(<path d="M42 7 L6 21 Q3.6 22.6 6 24 L16.6 28 Z" fill={p('cream')} stroke={p('cream')} strokeWidth={3} strokeLinejoin="round" />)}
        {c(<path d="M42 7 L22.5 31 L34 37 Q36.2 37.8 36.8 35.4 Z" fill={p('cream')} stroke={p('cream')} strokeWidth={3} strokeLinejoin="round" />)}
        <path d="M6 33 L10.5 30.5 M7 41.5 L12 37.5" fill="none" stroke={p('sky')} strokeWidth={2.6} strokeLinecap="round" />
      </>
    ),
  },
  heart: {
    tones: ['coral'],
    draw: (p, c) => (
      <>
        {c(<path d="M24 42 C10 33 4.5 26 4.5 18 C4.5 11 9.5 6.5 15 6.5 C19 6.5 22.3 8.6 24 12 C25.7 8.6 29 6.5 33 6.5 C38.5 6.5 43.5 11 43.5 18 C43.5 26 38 33 24 42 Z" fill={p('coral')} />)}
        {face(24, 21)}
      </>
    ),
  },
  puzzle: {
    tones: ['mint'],
    draw: (p, c) =>
      c(
        <path
          d="M12 14 H18.4 Q19.8 14 19.2 12.4 Q17.2 5.4 23.4 5 Q29.8 5.4 27.8 12.4 Q27.2 14 28.6 14 H33 Q37 14 37 18 V21.4 Q37 22.8 38.4 22.2 Q45 20.4 45 26.6 Q45 32.8 38.4 31 Q37 30.4 37 31.8 V39 Q37 43 33 43 H12 Q8 43 8 39 V33 Q8 31.8 9.6 32.2 Q15.6 33.4 15.6 27.8 Q15.6 22.4 9.6 23.4 Q8 23.8 8 22.4 V18 Q8 14 12 14 Z"
          fill={p('mint')}
        />,
      ),
  },
  cup: {
    tones: ['cream', 'coral', 'brown'],
    draw: (p, c) => (
      <>
        <path d="M18 11.5 Q15.6 8.5 18 5.5 M26 11.5 Q23.6 8.5 26 5.5" fill="none" stroke="#ffffff" opacity={0.75} strokeWidth={2.6} strokeLinecap="round" />
        <path d="M35 21 H37.6 Q43.4 21 43.4 26.6 Q43.4 32.4 35 32.4" fill="none" stroke={p('coral')} strokeWidth={4.2} strokeLinecap="round" />
        {c(<path d="M7 17 H37 V29 Q37 42 25 42 H19 Q7 42 7 29 Z" fill={p('coral')} />)}
        <ellipse cx={22} cy={17.6} rx={15} ry={4.4} fill={p('cream')} />
        <ellipse cx={22} cy={17.9} rx={11.8} ry={2.9} fill={p('brown')} />
        {face(22, 28)}
      </>
    ),
  },
  clipboard: {
    tones: ['sky', 'cream', 'sunny'],
    draw: (p, c) => (
      <>
        {c(<rect x={8} y={8} width={32} height={36} rx={7} fill={p('sky')} />)}
        {c(<rect x={12.5} y={14} width={23} height={25.5} rx={3.6} fill={p('cream')} />)}
        {c(<rect x={16} y={4} width={16} height={9.5} rx={4.4} fill={p('sunny')} />)}
        <g stroke="#2c7fdc" strokeWidth={2.8} strokeLinecap="round" fill="none">
          <path d="M17 22 L18.8 23.8 L22 20" />
          <path d="M26 22 H31" />
          <path d="M17 31 L18.8 32.8 L22 29" />
          <path d="M26 31 H31" />
        </g>
      </>
    ),
  },
  palette: {
    tones: ['peach', 'coral', 'sky', 'mint', 'sunny'],
    draw: (p, c) => (
      <>
        {c(<path d="M24 6 C35.6 6 44 13.4 44 23 C44 30 39 32.4 34.4 31.6 C30 31 27.8 33.4 29 36.8 C30.4 40.6 28 43 23.6 42.6 C12.4 41.6 4 34.6 4 24.4 C4 14 12.6 6 24 6 Z" fill={p('peach')} />)}
        {c(<circle cx={14} cy={20} r={4.1} fill={p('coral')} />)}
        {c(<circle cx={24} cy={14} r={4.1} fill={p('sunny')} />)}
        {c(<circle cx={34.6} cy={19.4} r={4.1} fill={p('mint')} />)}
        {c(<circle cx={14.6} cy={31} r={4.1} fill={p('sky')} />)}
      </>
    ),
  },
  backpack: {
    tones: ['coral', 'sunny', 'night'],
    draw: (p, c) => (
      <>
        <path d="M18.5 10 V8.4 Q18.5 4.6 24 4.6 Q29.5 4.6 29.5 8.4 V10" fill="none" stroke={p('night')} strokeWidth={3.6} strokeLinecap="round" />
        {c(<rect x={4.5} y={24} width={9} height={15} rx={4.4} fill={p('sunny')} />)}
        {c(<rect x={34.5} y={24} width={9} height={15} rx={4.4} fill={p('sunny')} />)}
        {c(<path d="M9 24 Q9 8 24 8 Q39 8 39 24 V37 Q39 44 32 44 H16 Q9 44 9 37 Z" fill={p('coral')} />)}
        {c(<rect x={14} y={27} width={20} height={13} rx={4.6} fill={p('sunny')} />)}
        <path d="M18 19 H30" stroke="#ffffff" opacity={0.9} strokeWidth={2.8} strokeLinecap="round" />
      </>
    ),
  },
  home: {
    tones: ['cream', 'coral', 'lilac'],
    draw: (p, c) => (
      <>
        {c(<path d="M9 21 H39 V37 Q39 43 33 43 H15 Q9 43 9 37 Z" fill={p('cream')} />)}
        {c(<path d="M24 7.5 L42 22 H6 Z" fill={p('lilac')} stroke={p('lilac')} strokeWidth={5} strokeLinejoin="round" />)}
        {c(<path d="M24 39 C18 35 15.6 32.4 15.6 29.4 C15.6 26.8 17.6 25.2 19.8 25.2 C21.8 25.2 23.2 26.2 24 27.6 C24.8 26.2 26.2 25.2 28.2 25.2 C30.4 25.2 32.4 26.8 32.4 29.4 C32.4 32.4 30 35 24 39 Z" fill={p('coral')} />)}
      </>
    ),
  },
  map: {
    tones: ['mint', 'sky', 'coral'],
    draw: (p, c) => (
      <>
        {c(
          <g strokeWidth={3} strokeLinejoin="round">
            <path d="M6 14 L17 9 V37 L6 42 Z" fill={p('mint')} stroke={p('mint')} />
            <path d="M31 14 L42 9 V37 L31 42 Z" fill={p('mint')} stroke={p('mint')} />
            <path d="M17 9 L31 14 V42 L17 37 Z" fill={p('sky')} stroke={p('sky')} />
          </g>,
        )}
        {c(<path d="M24 31 C18 24 15.5 20 15.5 15.5 A8.5 8.5 0 0 1 32.5 15.5 C32.5 20 30 24 24 31 Z" fill={p('coral')} />)}
        <circle cx={24} cy={15.5} r={3.2} fill="#ffffff" />
      </>
    ),
  },
  globe: {
    tones: ['sky', 'mint'],
    draw: (p, c) => (
      <>
        {c(<circle cx={24} cy={24} r={19.5} fill={p('sky')} />)}
        <g fill={p('mint')}>
          <path d="M10 14 Q15 7.4 22 7.6 Q25 10 22 13.4 Q19 14.4 19.4 18 Q17 22 13 20.6 Q9 20 10 14 Z" />
          <path d="M28 19 Q35 15.4 40.4 20 Q42.6 26 38.4 31.6 Q34.4 34 32.6 29.6 Q27 27 28 19 Z" />
          <path d="M13 28.6 Q19 26.6 22.6 31 Q23 37 18.6 39.4 Q11.4 36 13 28.6 Z" />
        </g>
      </>
    ),
  },
  box: {
    tones: ['peach', 'brown', 'sunny'],
    draw: (p, c) => (
      <>
        {c(<rect x={6} y={14} width={36} height={28} rx={7} fill={p('peach')} />)}
        {c(<rect x={4.5} y={10} width={39} height={10} rx={4.5} fill={p('brown')} />)}
        {c(<rect x={19.5} y={10} width={9} height={18} rx={2.5} fill={p('sunny')} />)}
      </>
    ),
  },
  wrench: {
    tones: ['sky', 'sunny'],
    draw: (p, c) => (
      <g transform="rotate(-42 24 24)">
        {c(<rect x={19.5} y={16} width={9} height={27} rx={4.5} fill={p('sky')} />)}
        {c(
          <path
            d="M14 14 A10 10 0 1 0 34 14 L34 9 Q34 6 31 6 L28.5 6 L28.5 13.5 Q28.5 16.5 24 16.5 Q19.5 16.5 19.5 13.5 L19.5 6 L17 6 Q14 6 14 9 Z"
            fill={p('sunny')}
          />,
        )}
      </g>
    ),
  },
  medical: {
    tones: ['cream', 'coral', 'mint'],
    draw: (p, c) => (
      <>
        <path d="M17.5 15 V11.5 Q17.5 8 21 8 H27 Q30.5 8 30.5 11.5 V15" fill="none" stroke={p('mint')} strokeWidth={4} strokeLinecap="round" />
        {c(<rect x={6} y={14} width={36} height={28} rx={8} fill={p('cream')} />)}
        {c(
          <path
            d="M21 20 H27 V25 H32 V31 H27 V36 H21 V31 H16 V25 H21 Z"
            fill={p('coral')}
            stroke={p('coral')}
            strokeWidth={2}
            strokeLinejoin="round"
          />,
        )}
      </>
    ),
  },
  leaf: {
    tones: ['mint', 'sunny'],
    draw: (p, c) => (
      <>
        {c(
          <path
            d="M10 38 C10 18 22 8 40 8 C40 26 30 38 10 38 Z"
            fill={p('mint')}
            stroke={p('mint')}
            strokeWidth={2.5}
            strokeLinejoin="round"
          />,
        )}
        <path d="M9 39 Q21 27 33 15" fill="none" stroke={p('sunny')} strokeWidth={3.2} strokeLinecap="round" />
      </>
    ),
  },
  // For the tool and topic groups (S2.4b, S2.4e, S3.4).
  monitor: {
    tones: ['sky', 'cream', 'night'],
    draw: (p, c) => (
      <>
        {c(<path d="M20 33 H28 V39 H33 Q35 39 35 41 Q35 43 33 43 H15 Q13 43 13 41 Q13 39 15 39 H20 Z" fill={p('cream')} />)}
        {c(<rect x={4} y={6} width={40} height={29} rx={7} fill={p('sky')} />)}
        <rect x={9} y={11} width={30} height={19} rx={3.6} fill={p('night')} />
        <g fill="#ffffff">
          <circle cx={19.5} cy={19} r={2} />
          <circle cx={28.5} cy={19} r={2} />
        </g>
        <path d="M21 23.4 Q24 26.4 27 23.4" fill="none" stroke="#ffffff" strokeWidth={1.9} strokeLinecap="round" />
      </>
    ),
  },
  code: {
    tones: ['lilac', 'night', 'sunny', 'mint'],
    draw: (p, c) => (
      <>
        {c(<rect x={4} y={7} width={40} height={34} rx={8} fill={p('lilac')} />)}
        <rect x={8.5} y={16} width={31} height={20.5} rx={4} fill={p('night')} />
        <g fill="#ffffff" opacity={0.92}>
          <circle cx={11.5} cy={11.8} r={1.7} />
          <circle cx={17} cy={11.8} r={1.7} />
        </g>
        <g fill="none" strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round">
          <path d="M18.5 21.5 L13.8 26.3 L18.5 31 M29.5 21.5 L34.2 26.3 L29.5 31" stroke={p('mint')} />
          <path d="M26 20.5 L22 32" stroke={p('sunny')} />
        </g>
      </>
    ),
  },
  database: {
    tones: ['mint', 'cream'],
    draw: (p, c) => (
      <>
        {[31, 20, 9].map((y) => (
          <g key={y}>
            {c(<path d={`M7 ${y} Q7 ${y - 5} 24 ${y - 5} Q41 ${y - 5} 41 ${y} V${y + 6.5} Q41 ${y + 12.5} 24 ${y + 12.5} Q7 ${y + 12.5} 7 ${y + 6.5} Z`} fill={p('mint')} />)}
            <circle cx={13.5} cy={y + 6.4} r={1.9} fill={p('cream')} />
          </g>
        ))}
        <ellipse cx={24} cy={9} rx={14} ry={3.2} fill={p('cream')} opacity={0.75} />
      </>
    ),
  },
  cloud: {
    tones: ['cream', 'sky'],
    draw: (p, c) => (
      <>
        {c(<circle cx={34} cy={15} r={8} fill={p('sky')} />)}
        {c(<path d="M14 39 Q4 39 4 30 Q4 22 12 21 Q14 10 24.5 10 Q34 10 36 20 Q44 20.6 44 29.6 Q44 39 34 39 Z" fill={p('cream')} />)}
        {face(24, 27)}
      </>
    ),
  },
  shield: {
    tones: ['sky', 'cream'],
    draw: (p, c) => (
      <>
        {c(<path d="M24 4.5 Q31 9.5 40 10 Q42 10.2 42 12.4 V23 Q42 37 24 44 Q6 37 6 23 V12.4 Q6 10.2 8 10 Q17 9.5 24 4.5 Z" fill={p('sky')} />)}
        <path d="M15.6 24.4 L21.6 30.4 L33 18.6" fill="none" stroke={p('cream')} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
      </>
    ),
  },
  phone: {
    tones: ['coral', 'cream', 'sunny', 'mint', 'sky', 'lilac'],
    draw: (p, c) => (
      <g transform="rotate(7 24 24)">
        {c(<rect x={11} y={3} width={26} height={42} rx={7} fill={p('coral')} />)}
        <rect x={14.6} y={8.4} width={18.8} height={29} rx={3.4} fill={p('cream')} />
        <circle cx={24} cy={41.2} r={1.9} fill="#ffffff" />
        {c(<rect x={17} y={12} width={6} height={6} rx={2} fill={p('sunny')} />)}
        {c(<rect x={25.2} y={12} width={6} height={6} rx={2} fill={p('mint')} />)}
        {c(<rect x={17} y={20.4} width={6} height={6} rx={2} fill={p('sky')} />)}
        {c(<rect x={25.2} y={20.4} width={6} height={6} rx={2} fill={p('lilac')} />)}
      </g>
    ),
  },
  chart: {
    tones: ['cream', 'coral', 'sunny', 'mint'],
    draw: (p, c) => (
      <>
        {c(<rect x={4} y={5} width={40} height={38} rx={8} fill={p('cream')} />)}
        {c(<rect x={10} y={25} width={7.4} height={12.5} rx={2.8} fill={p('coral')} />)}
        {c(<rect x={20.3} y={18} width={7.4} height={19.5} rx={2.8} fill={p('sunny')} />)}
        {c(<rect x={30.6} y={11} width={7.4} height={26.5} rx={2.8} fill={p('mint')} />)}
      </>
    ),
  },
  magnifier: {
    tones: ['sunny', 'sky', 'brown'],
    draw: (p, c) => (
      <>
        {c(<path d="M31.5 31.5 L41 41" fill="none" stroke={p('brown')} strokeWidth={7.6} strokeLinecap="round" />)}
        {c(<circle cx={20.5} cy={20.5} r={16.5} fill={p('sunny')} />)}
        <circle cx={20.5} cy={20.5} r={11.4} fill={p('sky')} />
        <path d="M13.6 18.4 Q15 14 19.4 13" fill="none" stroke="#ffffff" strokeWidth={2.8} strokeLinecap="round" opacity={0.9} />
      </>
    ),
  },
  bug: {
    tones: ['coral', 'night'],
    draw: (p, c) => (
      <>
        <g fill="none" stroke={p('night')} strokeWidth={3.2} strokeLinecap="round">
          <path d="M18 10 Q17 5 13 4.6 M30 10 Q31 5 35 4.6" />
          <path d="M10 22 L4.5 19 M9 30 H3.5 M11.5 37 L7 41 M38 22 L43.5 19 M39 30 H44.5 M36.5 37 L41 41" />
        </g>
        {c(<circle cx={24} cy={15} r={9.4} fill={p('night')} />)}
        {c(<ellipse cx={24} cy={29} rx={15.4} ry={15} fill={p('coral')} />)}
        <path d="M24 15.4 V43" stroke={p('night')} strokeWidth={2.4} strokeLinecap="round" />
        <g fill={p('night')}>
          <circle cx={16.4} cy={25} r={2.9} />
          <circle cx={31.6} cy={25} r={2.9} />
          <circle cx={17.4} cy={34.4} r={2.5} />
          <circle cx={30.6} cy={34.4} r={2.5} />
        </g>
        <circle cx={20.4} cy={11.6} r={1.8} fill="#ffffff" />
        <circle cx={27.6} cy={11.6} r={1.8} fill="#ffffff" />
      </>
    ),
  },
  gear: {
    tones: ['lilac', 'cream'],
    draw: (p, c) => (
      <>
        {c(
          <g fill={p('lilac')}>
            {[0, 45, 90, 135].map((a) => (
              <rect key={a} x={19} y={3.5} width={10} height={41} rx={4} transform={`rotate(${a} 24 24)`} />
            ))}
            <circle cx={24} cy={24} r={15.6} />
          </g>,
        )}
        {c(<circle cx={24} cy={24} r={9} fill={p('cream')} />)}
        {face(24, 23.2)}
      </>
    ),
  },
  robot: {
    tones: ['sky', 'cream', 'sunny', 'coral'],
    draw: (p, c) => (
      <>
        <path d="M24 13 V7" stroke={p('sky')} strokeWidth={3.4} strokeLinecap="round" />
        {c(<circle cx={24} cy={6} r={3.8} fill={p('sunny')} />)}
        {c(<rect x={2.5} y={22} width={8} height={12} rx={4} fill={p('coral')} />)}
        {c(<rect x={37.5} y={22} width={8} height={12} rx={4} fill={p('coral')} />)}
        {c(<rect x={6.5} y={12} width={35} height={31} rx={11} fill={p('sky')} />)}
        {c(<rect x={12} y={18.5} width={24} height={17.5} rx={8} fill={p('cream')} />)}
        {face(24, 26)}
      </>
    ),
  },
  people: {
    tones: ['sunny', 'mint', 'lilac', 'peach'],
    draw: (p, c) => (
      <>
        {c(<path d="M2.5 40 Q2.5 26.5 13 26.5 Q23.5 26.5 23.5 40 Q23.5 42.5 21 42.5 H5 Q2.5 42.5 2.5 40 Z" fill={p('mint')} />)}
        {c(<path d="M24.5 40 Q24.5 26.5 35 26.5 Q45.5 26.5 45.5 40 Q45.5 42.5 43 42.5 H27 Q24.5 42.5 24.5 40 Z" fill={p('lilac')} />)}
        {c(<circle cx={13.4} cy={16.4} r={9.6} fill={p('sunny')} />)}
        {c(<circle cx={34.6} cy={16.4} r={9.6} fill={p('peach')} />)}
        {face(13.4, 15.6)}
        {face(34.6, 15.6)}
      </>
    ),
  },
  bulb: {
    tones: ['sunny', 'night'],
    draw: (p, c) => (
      <>
        {c(<rect x={17} y={33} width={14} height={11.5} rx={4.4} fill={p('night')} />)}
        {c(<path d="M24 3.5 C33.6 3.5 40 10.4 40 18.8 C40 25.6 35.6 28.4 33.4 32.2 Q32 35 29.4 35 H18.6 Q16 35 14.6 32.2 C12.4 28.4 8 25.6 8 18.8 C8 10.4 14.4 3.5 24 3.5 Z" fill={p('sunny')} />)}
        {face(24, 18.6)}
        <path d="M20.5 39.4 H27.5" stroke="#ffffff" opacity={0.7} strokeWidth={2.2} strokeLinecap="round" />
      </>
    ),
  },
  layers: {
    tones: ['coral', 'sunny', 'sky'],
    draw: (p, c) => (
      <g strokeWidth={4} strokeLinejoin="round">
        {c(<path d="M24 23 L41 32 L24 41 L7 32 Z" fill={p('sky')} stroke={p('sky')} />)}
        {c(<path d="M24 15 L41 24 L24 33 L7 24 Z" fill={p('sunny')} stroke={p('sunny')} />)}
        {c(<path d="M24 7 L41 16 L24 25 L7 16 Z" fill={p('coral')} stroke={p('coral')} />)}
      </g>
    ),
  },
  picture: {
    tones: ['cream', 'sky', 'mint', 'sunny'],
    draw: (p, c) => (
      <>
        {c(<rect x={4} y={7} width={40} height={34} rx={8} fill={p('cream')} />)}
        <rect x={8.6} y={11.6} width={30.8} height={24.8} rx={4.4} fill={p('sky')} />
        <circle cx={31.4} cy={18.6} r={3.8} fill={p('sunny')} />
        <path d="M8.6 31 L17 21.4 Q18.6 19.8 20.2 21.4 L27 29 L30 26.2 Q31.4 25 32.8 26.2 L39.4 32 Q39.4 36.4 35 36.4 H13 Q8.6 36.4 8.6 32 Z" fill={p('mint')} />
      </>
    ),
  },
  calendar: {
    tones: ['cream', 'coral', 'night', 'sky', 'mint'],
    draw: (p, c) => (
      <>
        {c(<rect x={5} y={8} width={38} height={36} rx={8} fill={p('cream')} />)}
        {c(<path d="M5 20 V16 Q5 8 13 8 H35 Q43 8 43 16 V20 Z" fill={p('coral')} />)}
        {c(<rect x={13} y={3.5} width={5} height={10} rx={2.5} fill={p('night')} />)}
        {c(<rect x={30} y={3.5} width={5} height={10} rx={2.5} fill={p('night')} />)}
        <g fill={p('sky')}>
          <rect x={11.5} y={24.5} width={6} height={5.4} rx={1.8} />
          <rect x={21} y={24.5} width={6} height={5.4} rx={1.8} />
          <rect x={30.5} y={24.5} width={6} height={5.4} rx={1.8} />
          <rect x={11.5} y={33.4} width={6} height={5.4} rx={1.8} />
        </g>
        <path d="M22 35.6 L26 39 L34.4 32.6" fill="none" stroke={p('mint')} strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" />
      </>
    ),
  },
  mail: {
    tones: ['cream', 'sunny', 'coral'],
    draw: (p, c) => (
      <>
        {c(<rect x={4} y={10} width={40} height={30} rx={8} fill={p('sunny')} />)}
        {c(<path d="M6 14.4 Q8 10 13 10 H35 Q40 10 42 14.4 L27.4 26.4 Q24 29 20.6 26.4 Z" fill={p('cream')} />)}
        {c(<circle cx={24} cy={26.4} r={4.4} fill={p('coral')} />)}
      </>
    ),
  },
  calculator: {
    tones: ['mint', 'night', 'cream', 'sunny'],
    draw: (p, c) => (
      <>
        {c(<rect x={8} y={3.5} width={32} height={41} rx={8} fill={p('mint')} />)}
        <rect x={13} y={8.6} width={22} height={9.4} rx={3} fill={p('night')} />
        <path d="M27 13.3 H31" stroke="#ffffff" strokeWidth={2.4} strokeLinecap="round" />
        {[23, 32].map((y) => [13, 21, 29].map((x) => <g key={`${x}-${y}`}>{c(<rect x={x} y={y} width={6} height={6} rx={2.2} fill={p(x === 29 ? 'sunny' : 'cream')} />)}</g>))}
      </>
    ),
  },
  coin: {
    tones: ['sunny', 'peach'],
    draw: (p, c) => (
      <>
        {c(<circle cx={24} cy={24} r={19.5} fill={p('peach')} />)}
        {c(<circle cx={24} cy={24} r={14.4} fill={p('sunny')} />)}
        {face(24, 23)}
      </>
    ),
  },
} satisfies Record<string, { tones: Tone[]; draw: (paint: Parameters<Draw>[0], clay: (shape: ReactNode) => ReactNode) => ReactNode }>;

export type ClayIconName = keyof typeof ICONS;
export const CLAY_ICONS = Object.keys(ICONS) as ClayIconName[];

export function ClayIcon({ name, className }: { name: ClayIconName; className?: string }) {
  const id = `clay${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const icon = ICONS[name];
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" focusable="false" data-icon={name} className={cn('size-10 shrink-0 overflow-visible', className)}>
      <defs>
        {icon.tones.map((tone) => (
          // userSpaceOnUse, so straight strokes (which have an empty box) still get their colour.
          <radialGradient key={tone} id={`${id}-${tone}`} gradientUnits="userSpaceOnUse" cx={16} cy={11} r={38}>
            <stop offset="0" stopColor={TONES[tone][0]} />
            <stop offset="0.42" stopColor={TONES[tone][1]} />
            <stop offset="1" stopColor={TONES[tone][2]} />
          </radialGradient>
        ))}
        <filter id={`${id}-rim`} x="-20%" y="-20%" width="140%" height="140%" colorInterpolationFilters="sRGB">
          <feGaussianBlur in="SourceAlpha" stdDeviation="1.6" result="blur" />
          <feOffset in="blur" dx="-1.4" dy="-2.2" result="up" />
          <feComposite in="SourceAlpha" in2="up" operator="out" result="low" />
          <feFlood floodColor="#2b1140" floodOpacity="0.34" />
          <feComposite in2="low" operator="in" result="shade" />
          <feOffset in="blur" dx="1.1" dy="1.5" result="down" />
          <feComposite in="SourceAlpha" in2="down" operator="out" result="high" />
          <feFlood floodColor="#ffffff" floodOpacity="0.7" />
          <feComposite in2="high" operator="in" result="light" />
          <feMerge>
            <feMergeNode in="SourceGraphic" />
            <feMergeNode in="shade" />
            <feMergeNode in="light" />
          </feMerge>
        </filter>
      </defs>
      {icon.draw(
        (tone) => `url(#${id}-${tone})`,
        (shape) => (
          <g filter={`url(#${id}-rim)`}>{shape}</g>
        ),
      )}
    </svg>
  );
}
