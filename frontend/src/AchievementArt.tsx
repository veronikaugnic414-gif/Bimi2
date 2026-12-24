import { useId } from 'react'
// Each named milestone has its own hand-drawn silhouette and detail.
const motifs: Record<string, [string, string]> = {
 'First Spark': ['M56 16Q62 47 94 56Q62 62 56 95Q50 62 18 56Q50 47 56 16Z','M43 55q10-5 13-16'],
 'Helping Hand': ['M35 77 24 54q-5-11 4-14l18 17V30q0-13 9-13t8 12v21l9-12q12-8 15 6l-6 27q-4 17-23 18Z','M48 62q16-5 23 3'],
 'Little Wins': ['M22 44q32-30 68 0l-9 40q-24 14-50 0Z','M39 59l10 10 23-25M30 45q24 10 52 0'],
 'On a Roll': ['M29 74 38 27q5-10 15-7l31 8-7 49q-9 16-24 10Z','M38 35q25 10 44 0M35 70q25 10 43 0'],
 'Go-To Helper': ['M24 45h64l-6 41H30Z M40 44V33a16 16 0 0 1 32 0v11','M40 61h32m-21 9h10'],
 'House Rhythm': ['M22 51 56 23l34 28v38H22Z','M36 67h8l5-13 9 25 8-16h12'],
 'Steady Hands': ['M17 63 33 40l22 17 24-17 16 23-28 24H45Z','M34 54 52 70m10-1 16-15'],
 'Make It Shine': ['M35 20h28l7 20 14 7v43H28V47l14-7Z','M38 55h36M48 66l8-10 8 10-8 10Z'],
 'Chore Century': ['M31 29h50l-4 56H35Z M42 22h28v15H42Z','M44 51h24m-24 12h24m-24 12h15'],
 'Home MVP': ['M24 30h64l-9 35-16 13v12H49V78L33 65Z','M24 40H14q0 22 21 23m53-23h10q0 22-21 23M44 90h24'],
 'Glowing Home': ['M20 54 56 22l36 32h-9v35H29V54Z','M44 65q12-17 24 0v18H44Z'],
 'House Hero': ['M56 17 86 30v34Q78 85 56 96 34 85 26 64V30Z','m56 35 6 13 15 2-11 11 3 15-13-7-13 7 3-15-11-11 15-2Z'],
 'In Full Bloom': ['M56 32Q35 8 29 36 8 36 26 57 14 82 42 80 55 105 69 80 97 82 86 57 103 36 82 36 77 8 56 32Z','M56 47a13 13 0 1 0 0 26 13 13 0 1 0 0-26Z'],
 'Golden Glow': ['M36 81h40L69 49H43ZM55 12q-23 24 1 37 22-15-1-37Z','M38 91h36M49 66h14'],
 'Triple Hundred': ['M21 79V51l18-14 15 14v28ZM45 79V37l18-14 15 14v42ZM69 79V57l11-12 14 12v22Z','M28 89h59'],
 'Bright Side': ['M56 22a34 34 0 1 0 0 68 34 34 0 0 0 0-68Z','M56 7v8m0 82v8M7 56h8m82 0h8M41 59q15 15 30 0'],
 'Past Halfway': ['M24 78V38q0-10 10-10h44q10 0 10 10v40q0 10-10 10H34q-10 0-10-10Z','M32 69h48M56 36v44M39 53l9 9 21-19'],
 'Home Aurora': ['M15 69q37-55 82-45L82 44Q50 40 29 94Z','M21 65Q56 19 88 34M31 77Q58 48 80 44'],
 'Almost Legendary': ['M23 40 41 53 56 22 71 53 89 40 80 84H32Z','M36 72h40M56 50l7 10-7 10-7-10Z'],
 'The Big 1,000': ['M25 31h62v49H25Z M34 22h44v9H34Z M42 80h28v13H42Z','M39 55l9 9 25-23'],
 'Back Again': ['M31 31q25-21 50 1l9 20-18-5-4-15Q44 20 30 52l-12-4Z M81 82q-25 21-50-1l-9-20 18 5 4 15q24 12 38-20l12 4Z','M49 46h14v19H49Z'],
 'Showing Up': ['M26 25h60v63H26Z','M39 17v19m34-19v19M26 44h60m-48 18 9 9 25-19'],
 'Small Steps': ['M27 72q-10-18 3-25 13-7 20 14l-1 23q-16 11-22-12ZM63 52q-10-18 3-25 13-7 20 14l-1 23q-16 11-22-12Z','M23 36l6-6 7 1m23-15 6-6 7 1'],
 'Good Habit': ['M36 20h40v23l-13 14 13 14v21H36V71l13-14-13-14Z','M38 31h36M43 80h26M56 51v9'],
 'Everyday Hero': ['M56 22 89 45 78 83 34 83 23 45Z','M56 36l8 17 18 3-13 12 3 13-16-8-16 8 3-13-13-12 18-3Z'],
 'Quiet Momentum': ['M25 61Q27 23 59 25 45 42 60 59t27 8Q76 96 49 88 28 83 25 61Z','M70 26l6-9 5 9-5 9Z M85 48l5-7 5 7-5 7Z'],
 'Part of the Routine': ['M28 20h56v72H28Z','M38 33h36M38 48h36M38 63h36M38 78h36M47 20v72'],
 'Week by Week': ['M24 30h64v60H24Z','M24 46h64M40 20v20m32-20v20M36 60h10m8 0h10m8 0h7M36 75h10m8 0h10'],
 'Four in the Books': ['M20 28h15v60H20Z M38 23h15v65H38Z M56 32h15v56H56Z M74 25h16v63H74Z','M23 40h9m9 0h9m9 6h9m9-6h10'],
 'Finding Your Pace': ['M56 26a31 31 0 1 0 0 62 31 31 0 1 0 0-62Z M48 17h16v9H48Z','M56 40v18l15 8M31 29l-8 9m58-9 8 9'],
 'Keeping It Going': ['M19 55q0-23 21-17l32 35q20 16 23-12 1-27-23-18L40 78Q18 88 19 55Z','M30 57q3-10 10-7m32 15q10 8 14-4'],
 'Home Season': ['M26 87V46l30-24 30 24v41Z','M56 63V42M56 59q-17-13-19-2 1 11 19 8m0-6q17-13 19-2-1 11-19 8M45 87V72h22v15'],
}
export function AchievementArt({ title, earned, className = '' }: { title: string; earned: boolean; className?: string }) {
  const id = useId()
  const [shape, detail] = motifs[title]
  const palettes = [['#fff0c5','#e8a25f','#8d583d'],['#f7d5e3','#b86f9e','#724763'],['#e0eaca','#83b18b','#416955'],['#e6dcff','#a89bd8','#675488']]
  const [light, shade, ink] = palettes[Object.keys(motifs).indexOf(title) % palettes.length]
  return <svg aria-hidden="true" viewBox="0 0 112 112" className={className + (earned ? '' : ' grayscale opacity-65')}>
    <defs><linearGradient id={id} x2="85%" y2="100%"><stop stopColor={light}/><stop offset="1" stopColor={shade}/></linearGradient></defs>
    <circle cx="56" cy="56" r="46" fill={light} opacity=".45"/>
    <ellipse cx="56" cy="96" rx="34" ry="6" fill={ink} opacity=".15"/>
    <path d={shape} fill={`url(#${id})`} stroke={ink} strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round" fillRule="evenodd"/>
    <path d={detail} fill="none" stroke={ink} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M14 22q4-1 5-5 1 4 5 5-4 1-5 5-1-4-5-5Zm75 3q4-1 5-5 1 4 5 5-4 1-5 5-1-4-5-5Z" fill={shade}/>
  </svg>
}
