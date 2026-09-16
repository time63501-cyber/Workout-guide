import { ResourceFolder, ResourceMediaItem } from '../types';

function svgToDataUrl(svgString: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svgString)}`;
}

// 1. Stretching Guide SVG
const stretchingSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 450" width="100%" height="100%">
  <rect width="600" height="450" fill="#1c1917" rx="16"/>
  <rect x="20" y="20" width="560" height="410" fill="#292524" rx="12" stroke="#44403c" stroke-width="2"/>
  
  <rect x="40" y="40" width="130" height="28" rx="6" fill="#34d399"/>
  <text x="50" y="59" fill="#064e3b" font-family="sans-serif" font-weight="bold" font-size="12">STRETCH PROTOCOL</text>
  <text x="185" y="60" fill="#f5f5f4" font-family="sans-serif" font-weight="700" font-size="19">HAMSTRING &amp; THORACIC MOBILITY</text>

  <!-- Ground Mat -->
  <line x1="80" y1="360" x2="520" y2="360" stroke="#78716c" stroke-width="6"/>

  <!-- Stretching Figure: World's Greatest Stretch / Low Lunge with reach -->
  <!-- Back leg extended -->
  <path d="M 160 360 L 230 330 L 290 280" stroke="#a8a29e" stroke-width="14" stroke-linecap="round" fill="none"/>
  <!-- Front leg bent 90 deg -->
  <path d="M 290 280 L 360 270 L 370 360" stroke="#f5f5f4" stroke-width="16" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
  <!-- Torso twisting open -->
  <path d="M 290 280 L 330 200" stroke="#f5f5f4" stroke-width="20" stroke-linecap="round"/>
  <!-- Head looking up at hand -->
  <circle cx="340" cy="180" r="18" fill="#d6d3d1"/>
  <!-- Reaching Arm pointing to sky -->
  <path d="M 330 200 L 370 120" stroke="#34d399" stroke-width="12" stroke-linecap="round"/>
  <polygon points="365,115 375,115 370,105" fill="#34d399"/>
  <!-- Ground Support Arm -->
  <path d="M 320 220 L 300 360" stroke="#a8a29e" stroke-width="12" stroke-linecap="round"/>

  <!-- Motion Arrow & Angle -->
  <path d="M 300 240 Q 350 220 380 160" fill="none" stroke="#38bdf8" stroke-width="3" stroke-dasharray="4,3"/>
  <text x="390" y="145" fill="#38bdf8" font-family="sans-serif" font-size="12" font-weight="bold">Rotate Thoracic Spine</text>

  <!-- Hip Flexor Cue -->
  <text x="140" y="320" fill="#fbbf24" font-family="sans-serif" font-size="12" font-weight="bold">Sink Hips Forward</text>
  <path d="M 190 325 L 240 335" stroke="#fbbf24" stroke-width="2" stroke-dasharray="3,3"/>

  <!-- Instructions Box -->
  <rect x="40" y="380" width="520" height="40" rx="6" fill="#1c1917" stroke="#44403c"/>
  <text x="55" y="405" fill="#e7e5e4" font-family="sans-serif" font-size="12">
    Hold 30-45 seconds each side • Inhale deeply to expand ribs • Improves squat depth &amp; posture
  </text>
</svg>`;

// 2. Eye Exercises Guide SVG
const eyeExerciseSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 450" width="100%" height="100%">
  <rect width="600" height="450" fill="#1c1917" rx="16"/>
  <rect x="20" y="20" width="560" height="410" fill="#292524" rx="12" stroke="#44403c" stroke-width="2"/>
  
  <rect x="40" y="40" width="130" height="28" rx="6" fill="#38bdf8"/>
  <text x="50" y="59" fill="#0c4a6e" font-family="sans-serif" font-weight="bold" font-size="12">VISION PROTOCOL</text>
  <text x="185" y="60" fill="#f5f5f4" font-family="sans-serif" font-weight="700" font-size="19">EYE MUSCLE TRACKING &amp; 20-20-20</text>

  <!-- Large Stylized Eye Diagram in Center -->
  <g transform="translate(180, 130)">
    <!-- Eye Contour -->
    <path d="M 10 90 Q 120 10 230 90 Q 120 170 10 90 Z" fill="#1c1917" stroke="#94a3b8" stroke-width="4"/>
    <!-- Iris -->
    <circle cx="120" cy="90" r="42" fill="#0284c7"/>
    <circle cx="120" cy="90" r="42" fill="none" stroke="#38bdf8" stroke-width="4"/>
    <!-- Pupil -->
    <circle cx="120" cy="90" r="20" fill="#0f172a"/>
    <!-- Light Reflection -->
    <circle cx="112" cy="80" r="6" fill="#ffffff"/>
  </g>

  <!-- 8-Point Clockwise Tracking Directions -->
  <circle cx="300" cy="220" r="120" fill="none" stroke="#475569" stroke-dasharray="4,6" stroke-width="2"/>
  
  <!-- Directional Dots & Labels -->
  <!-- Top -->
  <circle cx="300" cy="100" r="7" fill="#fbbf24"/>
  <text x="290" y="90" fill="#fbbf24" font-family="sans-serif" font-size="11" font-weight="bold">12:00 UP</text>

  <!-- Right -->
  <circle cx="420" cy="220" r="7" fill="#38bdf8"/>
  <text x="435" y="225" fill="#38bdf8" font-family="sans-serif" font-size="11" font-weight="bold">RIGHT</text>

  <!-- Bottom -->
  <circle cx="300" cy="340" r="7" fill="#fbbf24"/>
  <text x="280" y="360" fill="#fbbf24" font-family="sans-serif" font-size="11" font-weight="bold">DOWN</text>

  <!-- Left -->
  <circle cx="180" cy="220" r="7" fill="#38bdf8"/>
  <text x="135" y="225" fill="#38bdf8" font-family="sans-serif" font-size="11" font-weight="bold">LEFT</text>

  <!-- Rule Specs Panel -->
  <rect x="40" y="110" width="130" height="180" rx="8" fill="#1c1917" stroke="#44403c"/>
  <text x="52" y="135" fill="#38bdf8" font-family="sans-serif" font-weight="bold" font-size="12">THE 20-20-20 RULE</text>
  <text x="52" y="160" fill="#e7e5e4" font-family="sans-serif" font-size="11">• Every 20 mins</text>
  <text x="52" y="180" fill="#e7e5e4" font-family="sans-serif" font-size="11">• Look 20 ft away</text>
  <text x="52" y="200" fill="#e7e5e4" font-family="sans-serif" font-size="11">• For 20 seconds</text>
  <text x="52" y="235" fill="#fbbf24" font-family="sans-serif" font-weight="bold" font-size="11">BENEFITS:</text>
  <text x="52" y="255" fill="#94a3b8" font-family="sans-serif" font-size="10">• Relieves eye strain</text>
  <text x="52" y="272" fill="#94a3b8" font-family="sans-serif" font-size="10">• Strengthens retina</text>

  <!-- Instruction footer -->
  <rect x="40" y="380" width="520" height="40" rx="6" fill="#1c1917" stroke="#44403c"/>
  <text x="55" y="405" fill="#e7e5e4" font-family="sans-serif" font-size="12">
    Slowly track eyes around perimeter without moving head • 5 circles clockwise, then 5 counter-clockwise
  </text>
</svg>`;

// 3. Height & Spine Decompression SVG
const heightSpineSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 450" width="100%" height="100%">
  <rect width="600" height="450" fill="#1c1917" rx="16"/>
  <rect x="20" y="20" width="560" height="410" fill="#292524" rx="12" stroke="#44403c" stroke-width="2"/>
  
  <rect x="40" y="40" width="140" height="28" rx="6" fill="#a78bfa"/>
  <text x="50" y="59" fill="#2e1065" font-family="sans-serif" font-weight="bold" font-size="12">POSTURE &amp; SPINE</text>
  <text x="195" y="60" fill="#f5f5f4" font-family="sans-serif" font-weight="700" font-size="19">DEAD HANG DECOMPRESSION</text>

  <!-- Pull-Up Bar Rig -->
  <line x1="160" y1="90" x2="440" y2="90" stroke="#fcd34d" stroke-width="8" stroke-linecap="round"/>
  <rect x="150" y="80" width="20" height="40" rx="4" fill="#78716c"/>
  <rect x="430" y="80" width="20" height="40" rx="4" fill="#78716c"/>

  <!-- Suspended Athlete in Full Passive Hang -->
  <!-- Hands on bar -->
  <circle cx="270" cy="90" r="10" fill="#fbbf24"/>
  <circle cx="330" cy="90" r="10" fill="#fbbf24"/>
  <!-- Arms overhead completely stretched -->
  <line x1="270" y1="90" x2="285" y2="170" stroke="#f5f5f4" stroke-width="12" stroke-linecap="round"/>
  <line x1="330" y1="90" x2="315" y2="170" stroke="#f5f5f4" stroke-width="12" stroke-linecap="round"/>
  <!-- Head relaxed between arms -->
  <circle cx="300" cy="175" r="18" fill="#d6d3d1"/>
  <!-- Spine elongated vertically with arrows -->
  <path d="M 300 193 L 300 290" stroke="#f5f5f4" stroke-width="22" stroke-linecap="round"/>
  <!-- Pelvis & Legs Hanging Down -->
  <line x1="290" y1="290" x2="290" y2="390" stroke="#a8a29e" stroke-width="14" stroke-linecap="round"/>
  <line x1="310" y1="290" x2="310" y2="390" stroke="#a8a29e" stroke-width="14" stroke-linecap="round"/>

  <!-- Spine Disc Decompression Arrows -->
  <g transform="translate(330, 200)">
    <path d="M 10 10 L 10 70" stroke="#34d399" stroke-width="3" stroke-linecap="round"/>
    <polygon points="5,70 15,70 10,80" fill="#34d399"/>
    <text x="25" y="30" fill="#34d399" font-family="sans-serif" font-size="12" font-weight="bold">Intervertebral</text>
    <text x="25" y="46" fill="#34d399" font-family="sans-serif" font-size="12" font-weight="bold">Disc Expansion</text>
    <text x="25" y="65" fill="#a8a29e" font-family="sans-serif" font-size="11">Gravity decompresses spine</text>
  </g>

  <!-- Left Info Card -->
  <rect x="40" y="110" width="130" height="200" rx="8" fill="#1c1917" stroke="#44403c"/>
  <text x="52" y="135" fill="#a78bfa" font-family="sans-serif" font-weight="bold" font-size="11">HANG PROTOCOL:</text>
  <text x="52" y="160" fill="#e7e5e4" font-family="sans-serif" font-size="11">• 3 sets x 30-60s</text>
  <text x="52" y="180" fill="#e7e5e4" font-family="sans-serif" font-size="11">• Completely relax</text>
  <text x="52" y="200" fill="#e7e5e4" font-family="sans-serif" font-size="11">• Passive grip</text>
  <text x="52" y="235" fill="#fbbf24" font-family="sans-serif" font-weight="bold" font-size="11">HEIGHT / ALIGN:</text>
  <text x="52" y="255" fill="#94a3b8" font-family="sans-serif" font-size="10">• Relieves spine compression</text>
  <text x="52" y="272" fill="#94a3b8" font-family="sans-serif" font-size="10">• Improves posture height</text>
  <text x="52" y="289" fill="#94a3b8" font-family="sans-serif" font-size="10">• Shoulder mobility</text>

  <!-- Footer -->
  <rect x="40" y="380" width="520" height="40" rx="6" fill="#1c1917" stroke="#44403c"/>
  <text x="55" y="405" fill="#e7e5e4" font-family="sans-serif" font-size="12">
    Breathe slowly. Allow lats and lower back to unlock completely without straining.
  </text>
</svg>`;

export const SAMPLE_RESOURCE_FOLDERS: ResourceFolder[] = [
  {
    id: 'folder-stretching',
    name: 'Stretching Exercises',
    description: 'Flexibility routines, mobility drills, and morning stretches.',
    color: 'emerald',
    createdAt: Date.now() - 1000 * 60 * 60 * 24 * 3,
  },
  {
    id: 'folder-eye-exercises',
    name: 'Eye Exercises',
    description: 'Vision tracking, optical muscle release, and 20-20-20 eye strain reduction.',
    color: 'blue',
    createdAt: Date.now() - 1000 * 60 * 60 * 24 * 2,
  },
  {
    id: 'folder-height-spine',
    name: 'Height & Spine Decompression',
    description: 'Spinal elongation, posture correction, hanging routines, and decompression charts.',
    color: 'purple',
    createdAt: Date.now() - 1000 * 60 * 60 * 24 * 1,
  },
];

export const SAMPLE_RESOURCE_MEDIA: ResourceMediaItem[] = [
  {
    id: 'resource-stretch-1',
    folderId: 'folder-stretching',
    title: "World's Greatest Stretch - Full Mobility",
    type: 'image',
    mediaUrl: svgToDataUrl(stretchingSvg),
    notes: 'Inhale deep into the chest and thoracic spine. Open arm to ceiling for 30s per side.',
    createdAt: Date.now() - 1000 * 60 * 60 * 24 * 3,
    isSample: true,
  },
  {
    id: 'resource-eye-1',
    folderId: 'folder-eye-exercises',
    title: '8-Point Eye Tracking & Strain Relief Chart',
    type: 'image',
    mediaUrl: svgToDataUrl(eyeExerciseSvg),
    notes: 'Keep head steady and move only your eyes. Follow the 8 cardinal points for 5 cycles.',
    createdAt: Date.now() - 1000 * 60 * 60 * 24 * 2,
    isSample: true,
  },
  {
    id: 'resource-height-1',
    folderId: 'folder-height-spine',
    title: 'Dead Hang Spinal Decompression Guide',
    type: 'image',
    mediaUrl: svgToDataUrl(heightSpineSvg),
    notes: 'Full passive hang. Relax shoulders, breathe into lower abdomen, expand intervertebral discs.',
    createdAt: Date.now() - 1000 * 60 * 60 * 24 * 1,
    isSample: true,
  },
];
