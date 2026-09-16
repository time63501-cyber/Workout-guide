import { WorkoutMediaItem } from '../types';

// Helper to convert SVG string to data URL
function svgToDataUrl(svgString: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svgString)}`;
}

// 1. Bench Press / Chest Guide Chart SVG
const benchPressSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 450" width="100%" height="100%">
  <rect width="600" height="450" fill="#1c1917" rx="16"/>
  <rect x="20" y="20" width="560" height="410" fill="#292524" rx="12" stroke="#44403c" stroke-width="2"/>
  
  <!-- Header / Badge -->
  <rect x="40" y="40" width="120" height="28" rx="6" fill="#fbbf24"/>
  <text x="50" y="59" fill="#1c1917" font-family="sans-serif" font-weight="bold" font-size="13">GUIDE CHART #01</text>
  <text x="175" y="60" fill="#f5f5f4" font-family="sans-serif" font-weight="700" font-size="20">CHEST &amp; TRICEPS : BENCH PRESS</text>
  
  <!-- Bench Platform -->
  <rect x="120" y="270" width="360" height="20" rx="4" fill="#78716c"/>
  <rect x="150" y="290" width="20" height="80" fill="#57534e"/>
  <rect x="430" y="290" width="20" height="80" fill="#57534e"/>
  <rect x="100" y="370" width="400" height="8" rx="4" fill="#44403c"/>

  <!-- Torso & Body Diagram -->
  <!-- Head -->
  <circle cx="170" cy="250" r="22" fill="#d6d3d1" stroke="#a8a29e" stroke-width="2"/>
  <!-- Torso Arch -->
  <path d="M 192 258 Q 250 240 330 265" fill="none" stroke="#f5f5f4" stroke-width="22" stroke-linecap="round"/>
  <!-- Pelvis & Legs -->
  <circle cx="340" cy="265" r="16" fill="#d6d3d1"/>
  <path d="M 345 270 L 400 330 L 430 370" fill="none" stroke="#d6d3d1" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>
  <!-- Feet Flat Floor Anchor -->
  <path d="M 420 370 L 450 370" stroke="#fbbf24" stroke-width="6" stroke-linecap="round"/>
  <text x="400" y="395" fill="#fbbf24" font-family="sans-serif" font-size="12" font-weight="600">Feet Planted Firmly</text>

  <!-- Arms & Dumbbell/Barbell -->
  <!-- Upper Arm -->
  <path d="M 220 245 L 250 200 L 255 130" fill="none" stroke="#f5f5f4" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>
  <!-- Barbell Bar -->
  <line x1="200" y1="130" x2="310" y2="130" stroke="#fcd34d" stroke-width="8" stroke-linecap="round"/>
  <!-- Weight Plates -->
  <rect x="190" y="105" width="10" height="50" rx="3" fill="#fbbf24"/>
  <rect x="310" y="105" width="10" height="50" rx="3" fill="#fbbf24"/>

  <!-- Form Cue Annotations -->
  <circle cx="220" cy="245" r="5" fill="#fbbf24"/>
  <path d="M 220 245 L 180 180" stroke="#a8a29e" stroke-dasharray="4,4" stroke-width="2"/>
  <text x="110" y="170" fill="#a8a29e" font-family="sans-serif" font-size="12">Scapula Retracted</text>

  <path d="M 255 130 Q 280 170 250 200" fill="none" stroke="#38bdf8" stroke-width="2"/>
  <text x="285" y="185" fill="#38bdf8" font-family="sans-serif" font-size="13" font-weight="bold">45° - 60° Angle</text>
  <text x="285" y="202" fill="#94a3b8" font-family="sans-serif" font-size="11">Avoid Flaring Elbows</text>

  <!-- Key Specs Box -->
  <rect x="40" y="320" width="220" height="90" rx="8" fill="#1c1917" stroke="#44403c"/>
  <text x="55" y="342" fill="#fbbf24" font-family="sans-serif" font-weight="bold" font-size="12">CHEST GUIDE SPECS:</text>
  <text x="55" y="362" fill="#e7e5e4" font-family="sans-serif" font-size="12">• 3 - 4 sets x 8 - 12 reps</text>
  <text x="55" y="380" fill="#e7e5e4" font-family="sans-serif" font-size="12">• Bar touches lower sternum</text>
  <text x="55" y="398" fill="#e7e5e4" font-family="sans-serif" font-size="12">• 90 sec rest between sets</text>
</svg>`;

// 2. Lat Pulldown & Back Guide Chart SVG
const backPullSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 450" width="100%" height="100%">
  <rect width="600" height="450" fill="#1c1917" rx="16"/>
  <rect x="20" y="20" width="560" height="410" fill="#292524" rx="12" stroke="#44403c" stroke-width="2"/>
  
  <!-- Header -->
  <rect x="40" y="40" width="120" height="28" rx="6" fill="#38bdf8"/>
  <text x="50" y="59" fill="#0f172a" font-family="sans-serif" font-weight="bold" font-size="13">GUIDE CHART #02</text>
  <text x="175" y="60" fill="#f5f5f4" font-family="sans-serif" font-weight="700" font-size="20">BACK &amp; BICEPS : LAT PULLDOWN</text>
  
  <!-- Cable Machine Frame -->
  <rect x="340" y="90" width="20" height="300" fill="#57534e"/>
  <rect x="200" y="90" width="160" height="12" fill="#78716c"/>
  <!-- Pulley wheel -->
  <circle cx="240" cy="96" r="16" fill="#a8a29e" stroke="#1c1917" stroke-width="4"/>
  <!-- Cable -->
  <line x1="240" y1="96" x2="240" y2="150" stroke="#cbd5e1" stroke-width="4"/>
  <!-- Wide Lat Bar -->
  <path d="M 140 160 Q 240 148 340 160" fill="none" stroke="#fcd34d" stroke-width="8" stroke-linecap="round"/>

  <!-- Seated Athlete Form -->
  <!-- Seat & Thigh Pad -->
  <rect x="210" y="290" width="70" height="15" rx="4" fill="#78716c"/>
  <rect x="185" y="245" width="40" height="12" rx="4" fill="#fbbf24"/>
  <!-- Head -->
  <circle cx="215" cy="180" r="18" fill="#d6d3d1"/>
  <!-- Torso slight 10° lean -->
  <path d="M 215 198 L 225 290" stroke="#f5f5f4" stroke-width="22" stroke-linecap="round"/>
  <!-- Thighs locked under pad -->
  <path d="M 225 290 L 195 255 L 195 340" fill="none" stroke="#a8a29e" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>
  
  <!-- Arms Pulling to Upper Chest -->
  <path d="M 215 205 L 180 185 L 165 160" fill="none" stroke="#f5f5f4" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M 225 205 L 290 185 L 315 160" fill="none" stroke="#f5f5f4" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>

  <!-- Pull Direction Arrows -->
  <path d="M 240 155 L 240 195" stroke="#38bdf8" stroke-width="4" stroke-linecap="round"/>
  <polygon points="235,195 245,195 240,205" fill="#38bdf8"/>
  <text x="250" y="190" fill="#38bdf8" font-family="sans-serif" font-size="12" font-weight="bold">Pull to Clavicle</text>

  <!-- Form Cue Points -->
  <text x="360" y="210" fill="#a8a29e" font-family="sans-serif" font-size="13">✓ Drive elbows DOWN &amp; BACK</text>
  <text x="360" y="235" fill="#a8a29e" font-family="sans-serif" font-size="13">✓ Squeeze shoulder blades 1 sec</text>
  <text x="360" y="260" fill="#a8a29e" font-family="sans-serif" font-size="13">✓ Control negative return 2-3 sec</text>
  
  <!-- Specs Card -->
  <rect x="40" y="330" width="260" height="80" rx="8" fill="#1c1917" stroke="#44403c"/>
  <text x="55" y="352" fill="#38bdf8" font-family="sans-serif" font-weight="bold" font-size="12">BACK PROTOCOL:</text>
  <text x="55" y="372" fill="#e7e5e4" font-family="sans-serif" font-size="12">• 4 sets x 10 - 12 reps</text>
  <text x="55" y="392" fill="#e7e5e4" font-family="sans-serif" font-size="12">• Supersetted with DB Hammer Curls</text>
</svg>`;

// 3. Deep Squat & Leg Day Guide Chart SVG
const squatSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 450" width="100%" height="100%">
  <rect width="600" height="450" fill="#1c1917" rx="16"/>
  <rect x="20" y="20" width="560" height="410" fill="#292524" rx="12" stroke="#44403c" stroke-width="2"/>
  
  <!-- Header -->
  <rect x="40" y="40" width="120" height="28" rx="6" fill="#34d399"/>
  <text x="50" y="59" fill="#064e3b" font-family="sans-serif" font-weight="bold" font-size="13">GUIDE CHART #03</text>
  <text x="175" y="60" fill="#f5f5f4" font-family="sans-serif" font-weight="700" font-size="20">LEGS &amp; GLUTES : SQUAT DEPTH</text>
  
  <!-- Floor line -->
  <line x1="80" y1="380" x2="520" y2="380" stroke="#78716c" stroke-width="4"/>

  <!-- Center of Gravity Bar-Path Line -->
  <line x1="280" y1="120" x2="280" y2="380" stroke="#fbbf24" stroke-dasharray="6,4" stroke-width="3"/>
  <text x="290" y="140" fill="#fbbf24" font-family="sans-serif" font-size="12" font-weight="bold">Vertical Mid-Foot Line</text>

  <!-- Lifter in Deep Parallel Squat -->
  <!-- Head & Torso -->
  <circle cx="260" cy="180" r="20" fill="#d6d3d1"/>
  <!-- Barbell on Traps -->
  <rect x="235" y="185" width="90" height="12" rx="4" fill="#fcd34d"/>
  <circle cx="280" cy="191" r="24" fill="none" stroke="#fbbf24" stroke-width="8"/>
  
  <!-- Torso Angle -->
  <path d="M 260 200 L 220 280" stroke="#f5f5f4" stroke-width="22" stroke-linecap="round"/>
  <!-- Hip joint to Knee -->
  <path d="M 220 280 L 320 290" stroke="#a8a29e" stroke-width="18" stroke-linecap="round"/>
  <!-- Knee to Ankle -->
  <path d="M 320 290 L 270 375" stroke="#f5f5f4" stroke-width="16" stroke-linecap="round"/>
  <!-- Foot Flat -->
  <path d="M 255 380 L 310 380" stroke="#34d399" stroke-width="8" stroke-linecap="round"/>

  <!-- Depth Marker (Crease of hip below knee top) -->
  <line x1="180" y1="280" x2="350" y2="280" stroke="#f43f5e" stroke-width="2" stroke-dasharray="3,3"/>
  <text x="120" y="275" fill="#f43f5e" font-family="sans-serif" font-size="12" font-weight="bold">Hip Below Knee</text>

  <!-- Knee Tracking Annotation -->
  <path d="M 320 290 L 350 330" stroke="#34d399" stroke-width="2" stroke-dasharray="4,4"/>
  <text x="360" y="325" fill="#34d399" font-family="sans-serif" font-size="13" font-weight="bold">Knee Tracks Over Toes</text>
  <text x="360" y="345" fill="#a8a29e" font-family="sans-serif" font-size="12">Chest proud &amp; brace core</text>

  <!-- Specs Card -->
  <rect x="40" y="310" width="160" height="95" rx="8" fill="#1c1917" stroke="#44403c"/>
  <text x="52" y="332" fill="#34d399" font-family="sans-serif" font-weight="bold" font-size="11">LEG DAY FOCUS:</text>
  <text x="52" y="352" fill="#e7e5e4" font-family="sans-serif" font-size="11">• 4 sets x 6 - 8 reps</text>
  <text x="52" y="370" fill="#e7e5e4" font-family="sans-serif" font-size="11">• Inhale &amp; brace at top</text>
  <text x="52" y="388" fill="#e7e5e4" font-family="sans-serif" font-size="11">• Explosive drive up</text>
</svg>`;

// 4. Shoulder Overhead Press Guide Chart SVG
const shoulderPressSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 450" width="100%" height="100%">
  <rect width="600" height="450" fill="#1c1917" rx="16"/>
  <rect x="20" y="20" width="560" height="410" fill="#292524" rx="12" stroke="#44403c" stroke-width="2"/>
  
  <!-- Header -->
  <rect x="40" y="40" width="120" height="28" rx="6" fill="#f59e0b"/>
  <text x="50" y="59" fill="#451a03" font-family="sans-serif" font-weight="bold" font-size="13">GUIDE CHART #04</text>
  <text x="175" y="60" fill="#f5f5f4" font-family="sans-serif" font-weight="700" font-size="20">SHOULDERS : OVERHEAD PRESS</text>

  <!-- Lifter Standing Front / Side -->
  <line x1="120" y1="390" x2="480" y2="390" stroke="#78716c" stroke-width="4"/>

  <!-- Standing Lifter -->
  <!-- Head pushed through window -->
  <circle cx="280" cy="180" r="22" fill="#d6d3d1"/>
  <!-- Torso & hips braced -->
  <path d="M 280 202 L 280 290" stroke="#f5f5f4" stroke-width="24" stroke-linecap="round"/>
  <!-- Legs straight, glutes squeezed -->
  <path d="M 270 290 L 265 390" stroke="#a8a29e" stroke-width="16" stroke-linecap="round"/>
  <path d="M 290 290 L 295 390" stroke="#a8a29e" stroke-width="16" stroke-linecap="round"/>

  <!-- Lockout Overhead Bar -->
  <line x1="190" y1="110" x2="370" y2="110" stroke="#fcd34d" stroke-width="8" stroke-linecap="round"/>
  <rect x="180" y="85" width="10" height="50" rx="2" fill="#fbbf24"/>
  <rect x="370" y="85" width="10" height="50" rx="2" fill="#fbbf24"/>

  <!-- Arms Locked Directly Over Mid-Foot -->
  <path d="M 280 210 L 230 150 L 230 110" stroke="#f5f5f4" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M 280 210 L 330 150 L 330 110" stroke="#f5f5f4" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>

  <!-- Cue markers -->
  <text x="390" y="125" fill="#fbbf24" font-family="sans-serif" font-size="13" font-weight="bold">Lockout Overhead</text>
  <text x="390" y="145" fill="#a8a29e" font-family="sans-serif" font-size="12">Shrug traps at apex</text>

  <text x="390" y="210" fill="#f59e0b" font-family="sans-serif" font-size="13" font-weight="bold">Head Through Window</text>
  <text x="390" y="230" fill="#a8a29e" font-family="sans-serif" font-size="12">Do not arch lower back</text>

  <!-- Specs Card -->
  <rect x="40" y="280" width="170" height="100" rx="8" fill="#1c1917" stroke="#44403c"/>
  <text x="55" y="304" fill="#f59e0b" font-family="sans-serif" font-weight="bold" font-size="12">SHOULDER SPECS:</text>
  <text x="55" y="326" fill="#e7e5e4" font-family="sans-serif" font-size="11">• 4 sets x 8 - 10 reps</text>
  <text x="55" y="344" fill="#e7e5e4" font-family="sans-serif" font-size="11">• Glutes &amp; abs tight</text>
  <text x="55" y="362" fill="#e7e5e4" font-family="sans-serif" font-size="11">• Finish with Lateral Raises</text>
</svg>`;

// 5. Core Plank & Alignment Guide Chart SVG
const corePlankSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 450" width="100%" height="100%">
  <rect width="600" height="450" fill="#1c1917" rx="16"/>
  <rect x="20" y="20" width="560" height="410" fill="#292524" rx="12" stroke="#44403c" stroke-width="2"/>
  
  <!-- Header -->
  <rect x="40" y="40" width="120" height="28" rx="6" fill="#a78bfa"/>
  <text x="50" y="59" fill="#2e1065" font-family="sans-serif" font-weight="bold" font-size="13">GUIDE CHART #05</text>
  <text x="175" y="60" fill="#f5f5f4" font-family="sans-serif" font-weight="700" font-size="20">CORE &amp; MOBILITY : HOLLOW PLANK</text>

  <!-- Mat & Floor -->
  <rect x="80" y="330" width="440" height="12" rx="4" fill="#6d28d9"/>

  <!-- Neutral Spine Guide Line -->
  <line x1="140" y1="210" x2="440" y2="280" stroke="#34d399" stroke-width="3" stroke-dasharray="6,4"/>
  <text x="240" y="190" fill="#34d399" font-family="sans-serif" font-size="13" font-weight="bold">Straight Line: Ears to Heels</text>

  <!-- Athlete in Forearm Plank -->
  <!-- Head -->
  <circle cx="150" cy="220" r="18" fill="#d6d3d1"/>
  <!-- Forearms on Mat -->
  <path d="M 180 240 L 180 330 L 150 330" stroke="#f5f5f4" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
  <!-- Torso Plank -->
  <path d="M 180 240 L 320 260" stroke="#f5f5f4" stroke-width="20" stroke-linecap="round"/>
  <!-- Legs Ext -->
  <path d="M 320 260 L 440 285 L 440 330" stroke="#a8a29e" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
  <!-- Toes Dug in -->
  <circle cx="440" cy="330" r="6" fill="#fbbf24"/>

  <!-- Core Activation Ring -->
  <circle cx="280" cy="255" r="28" fill="none" stroke="#a78bfa" stroke-width="4" stroke-dasharray="5,3"/>
  <text x="250" y="310" fill="#a78bfa" font-family="sans-serif" font-size="12" font-weight="bold">Pull Navel In</text>

  <!-- Specs Card -->
  <rect x="40" y="360" width="520" height="50" rx="8" fill="#1c1917" stroke="#44403c"/>
  <text x="60" y="390" fill="#e7e5e4" font-family="sans-serif" font-size="13">
    Hold 45 - 60 seconds • 3 sets • Keep glutes contracted, don't let hips sag or pike
  </text>
</svg>`;

export const SAMPLE_WORKOUT_MEDIA: WorkoutMediaItem[] = [
  {
    id: 'sample-chest-press',
    title: 'Bench Press - Form & Angle Guide',
    type: 'image',
    mediaUrl: svgToDataUrl(benchPressSvg),
    days: ['monday', 'thursday'],
    category: 'Chest & Triceps',
    notes: 'Keep elbows tucked at 45-60 degrees. Retract shoulder blades into bench before un-racking.',
    order: 1,
    createdAt: Date.now() - 1000 * 60 * 60 * 24 * 5,
    isSample: true,
  },
  {
    id: 'sample-lat-pulldown',
    title: 'Lat Pulldown - Clavicle Path Guide',
    type: 'image',
    mediaUrl: svgToDataUrl(backPullSvg),
    days: ['tuesday', 'friday'],
    category: 'Back & Biceps',
    notes: 'Initiate by depressing scapula. Drive elbows straight down and slightly back into back pockets.',
    order: 2,
    createdAt: Date.now() - 1000 * 60 * 60 * 24 * 4,
    isSample: true,
  },
  {
    id: 'sample-squat-depth',
    title: 'Squat Depth & Knee Tracking',
    type: 'image',
    mediaUrl: svgToDataUrl(squatSvg),
    days: ['wednesday', 'saturday'],
    category: 'Legs & Lower Body',
    notes: 'Bar stays balanced over mid-foot. Deep parallel depth with hip crease dropping below top of kneecap.',
    order: 3,
    createdAt: Date.now() - 1000 * 60 * 60 * 24 * 3,
    isSample: true,
  },
  {
    id: 'sample-shoulder-press',
    title: 'Overhead Press - Alignment Lockout',
    type: 'image',
    mediaUrl: svgToDataUrl(shoulderPressSvg),
    days: ['monday', 'thursday'],
    category: 'Shoulders',
    notes: 'Push head through window at top lockout. Squeeze glutes and abs to avoid lumbar hyperextension.',
    order: 4,
    createdAt: Date.now() - 1000 * 60 * 60 * 24 * 2,
    isSample: true,
  },
  {
    id: 'sample-core-plank',
    title: 'Hollow Body Plank & Core Tension',
    type: 'image',
    mediaUrl: svgToDataUrl(corePlankSvg),
    days: ['wednesday', 'saturday', 'sunday'],
    category: 'Core & Mobility',
    notes: 'Posterior pelvic tilt. Tension across abs, glutes, quads, and lats for maximum core stability.',
    order: 5,
    createdAt: Date.now() - 1000 * 60 * 60 * 24 * 1,
    isSample: true,
  },
];
