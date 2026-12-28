import { readLanguage, setLanguage, locale, tr, tf, type Language } from './i18n'
import { rankDailyMeals, shoppingNeeds, mealTypes, mealTypeLabels, type MealType } from './mealRecommendations'
import { pageLayout } from './pageLayout'
import { request, ApiError, setKey, getKey, warmBackend, readSnapshot, cacheSnapshot, clearSnapshot, clearCredentials, readRememberedHousehold, rememberHousehold } from './api'
import { AchievementArt } from './AchievementArt'
import { matchIngredient, matchRecipe, type FoodMatch } from './foodArtCatalog'
import { createContext, useContext, useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react'

const paths = {
  home: 'm4.3 10 6.2-5.4a2.3 2.3 0 0 1 3 0l6.2 5.4c.5.5.8 1.1.8 1.8v5.7a3 3 0 0 1-3 3h-11a3 3 0 0 1-3-3v-5.7c0-.7.3-1.3.8-1.8ZM10 20.5v-5a2 2 0 0 1 4 0v5',
  star: 'M12 3.5c1 0 1.5 1.8 2.8 4.8 3.3.3 5.2.4 5.5 1.4.3 1-1.1 2.2-3.7 4.4.7 3.3 1.1 5.2.3 5.8-.9.6-2.4-.4-4.9-2-2.5 1.6-4 2.6-4.9 2-.8-.6-.4-2.5.3-5.8C4.8 11.9 3.4 10.7 3.7 9.7 4 8.7 5.9 8.6 9.2 8.3 10.5 5.3 11 3.5 12 3.5Z',
  calendar: 'M4 9a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v7a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4Zm5-6v4m6-4v4M4 10h16M8 15h2m4 0h2',
  menu: 'M4 15a8 8 0 1 1 16 0M3 16.5h18M6 20h12m-6-16V2.5',
  recipes: 'M12 6c-2-2-5-2.5-8-1v13.5c3-1.5 6-1 8 1 2-2 5-2.5 8-1V5c-3-1.5-6-1-8 1Zm0 0v13.5M7 9l2 .3m6 0 2-.3',
  fridge: 'M5 10h14M8 6v1m0 6v3M6 21v1m12-1v1M5 4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v15a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z',
  shopping: 'M4.2 10a2.4 2.4 0 0 1 2.4-2h10.8a2.4 2.4 0 0 1 2.4 2l1 7a2.6 2.6 0 0 1-2.6 3H5.8a2.6 2.6 0 0 1-2.6-3Zm4.6 0V6a3.2 3.2 0 0 1 6.4 0v4',
  wallet: 'M20 9V7a3 3 0 0 0-3-3H7a4 4 0 0 0 0 8h13m1 0v5a3 3 0 0 1-3 3H7a4 4 0 0 1-4-4V8m18 4h-4a2 2 0 0 0 0 4h4',
  moon: 'M20.8 15A9 9 0 0 1 9 3.2 9 9 0 1 0 20.8 15Z',
  sun: 'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19m0-14-1.5 1.5m-11 11L5 19m12-7a5 5 0 1 1-10 0 5 5 0 0 1 10 0',
  user: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2m12-14a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
  users: 'M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2m9-14a3 3 0 1 1-6 0 3 3 0 0 1 6 0m4-3a3 3 0 0 1 0 6m3 11v-2a4 4 0 0 0-3-4',
  down: 'm6 9 6 6 6-6',
  right: 'm9 6 6 6-6 6',
  left: 'm15 6-6 6 6 6',
  arrow: 'M4 12h15m-6-6 6 6-6 6',
  broom: 'm14 10 6-7 2 2-6 7m-4-2 5 5-4 6c-4 0-8-2-10-5l6-6zM9 15l-2 3m5-1-2 3',
  spark: 'M12 2c0 6-4 10-10 10 6 0 10 4 10 10 0-6 4-10 10-10-6 0-10-4-10-10Z',
  grid: 'M3 6.5a3.5 3.5 0 1 1 7 0 3.5 3.5 0 0 1-7 0Zm11 0a3.5 3.5 0 1 1 7 0 3.5 3.5 0 0 1-7 0ZM3 17.5a3.5 3.5 0 1 1 7 0 3.5 3.5 0 0 1-7 0Zm11 0a3.5 3.5 0 1 1 7 0 3.5 3.5 0 0 1-7 0Z',
  chart: 'M4 4v12a4 4 0 0 0 4 4h12M9 15v-3m5 3V9m5 6V5',
  plant: 'M12 20v-7m0 0C6 13 4 10 4 5c5 0 8 3 8 8Zm0 0c0-5 3-8 8-8 0 5-2 8-8 8ZM7 20h10',
  water: 'M12 3c2.5 4 6 7.6 6 11a6 6 0 1 1-12 0c0-3.4 3.5-7 6-11Z',
  check: 'm5 12 4 4L19 6',
  plus: 'M12 5v14M5 12h14',
  close: 'm6 6 12 12M18 6 6 18',
  trash: 'M3 6h18m-15 0 1 15h10l1-15M9 6V3h6v3',
  edit: 'm4 16-1 5 5-1L20 8l-4-4L4 16Zm10-10 4 4',
  search: 'M20 20l-4-4m2-5a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z',
  settings: 'M4 6h16M4 12h16M4 18h16M8 3v6m8 0v6m-6 0v6',
  shuffle: 'M3 6h3c5 0 7 12 12 12h3m-4-4 4 4-4 4M3 18h3c2 0 3-2 4-4m4-4c1-2 2-4 4-4h3m-4-4 4 4-4 4',
  heart: 'M20.9 5.6a4.6 4.6 0 0 0-6.5 0L12 8l-2.4-2.4a4.6 4.6 0 1 0-6.5 6.5L12 21l8.9-8.9a4.6 4.6 0 0 0 0-6.5Z',
  medal: 'm7 3 5 8 5-8M4 3l5 9m11-9-5 9m3 4a6 6 0 1 1-12 0 6 6 0 0 1 12 0Zm-6-2v4m-2-2h4',
  bolt: 'm13 2-8 12h6l-1 8 9-12h-6l1-8Z',
  lock: 'M7 10V7a5 5 0 0 1 10 0v3M6 10h12a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2Zm6 4v3',
  stamp: 'M5 17h14m-12 3h10m-12-3v-3a2 2 0 0 1 2-2h2l-.5-4.5a3.5 3.5 0 1 1 7 0L15 12h2a2 2 0 0 1 2 2v3',
  note: 'M13 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7M8 10h3m-3 5h8m3-12v6m-3-3h6',
  undo: 'M8 6 4 10l4 4m-4-4h10a5 5 0 0 1 0 10h-2',
  reset: 'M4 12a8 8 0 1 1 2 5.3M4 6v6h6',
}
type Glyph = keyof typeof paths
function Icon({ name, size = 20, className = '' }: { name: Glyph; size?: number; className?: string }) {
  return <svg aria-hidden="true" className={`shrink-0 ${className}`} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]} /></svg>
}

const modules = [
  { id: 'dashboard', title: 'Home', icon: 'home', color: 'bg-blush' },
  { id: 'points', title: 'Points', icon: 'star', color: 'bg-blush' },
  { id: 'calendar', title: 'Calendar', icon: 'calendar', color: 'bg-lavender' },
  { id: 'food', title: 'Food', icon: 'menu', color: 'bg-agenda' },
  { id: 'menu', title: 'Menu', icon: 'menu', color: 'bg-peach' },
  { id: 'recipes', title: 'Recipes', icon: 'recipes', color: 'bg-lavender' },
  { id: 'fridge', title: 'Fridge', icon: 'fridge', color: 'bg-agenda' },
  { id: 'shopping', title: 'Shopping', icon: 'shopping', color: 'bg-peach' },
  { id: 'finance', title: 'Budget', icon: 'wallet', color: 'bg-agenda' },
  { id: 'plants', title: 'Plants', icon: 'plant', color: 'bg-mist' },
] as const
type Tab = typeof modules[number]['id']
const foodTabs = ['menu', 'recipes', 'fridge'] as const
const isFoodTab = (id: Tab): id is typeof foodTabs[number] => foodTabs.some(item => item === id)
type HubModule = Exclude<typeof modules[number], { id: 'dashboard' | typeof foodTabs[number] }>
const hubModules = modules.filter((item): item is HubModule => item.id !== 'dashboard' && !isFoodTab(item.id))
const sectionColors: Record<HubModule['id'], { light: readonly [string, string, string]; dark: readonly [string, string, string] }> = {
  points: { light: ['#f9dce8e8', '#f3c2d6', '#743450'], dark: ['#482d40ed', '#623c56', '#ffd8eb'] },
  calendar: { light: ['#dcecf8e8', '#c2e0f3', '#2e526d'], dark: ['#283c51ed', '#36546d', '#d9efff'] },
  food: { light: ['#f9e0d1e8', '#f4c9b0', '#713d29'], dark: ['#4b342bed', '#634337', '#ffe1cf'] },
  shopping: { light: ['#f7edcbe8', '#eddfa6', '#675019'], dark: ['#473d27ed', '#625334', '#ffefb8'] },
  finance: { light: ['#dfe1fae8', '#ced3fa', '#393d7b'], dark: ['#2f3354ed', '#444a74', '#e0e4ff'] },
  plants: { light: ['#e0eed7e8', '#cde5be', '#365333'], dark: ['#2d4235ed', '#3b5746', '#d9f4d3'] },
}
const shortcuts = ['calendar', 'shopping', 'finance', 'points'] as const
const defaultMembers = [{ id: 'veronika', name: 'Veronika', greeting: 'Veronika', letter: 'V', style: 'bg-[#e7dcfa] text-[#473469]' }, { id: 'dasha', name: 'Dasha', greeting: 'Dasha', letter: 'D', style: 'bg-[#f5ded8] text-[#643d43]' }] as const
type Member = typeof defaultMembers[number]['id']
type Household = { id: 'primary' | 'guest'; names: [string, string]; telegram: boolean }
const peopleFor = (home: Household | null) => defaultMembers.map((person, i) => {
  const name = home?.names[i] || person.name
  return {...person, name, greeting: name, letter: name.slice(0,1).toLocaleUpperCase()}
})
const PeopleContext = createContext(peopleFor(null))
const validHousehold = (value: unknown): value is Household => {
  const h = value as Household | null
  return !!h && (h.id === 'primary' || h.id === 'guest') && Array.isArray(h.names) && h.names.length === 2 && h.names.every(n => typeof n === 'string' && n.trim().length > 0) && typeof h.telegram === 'boolean'
}
const moduleById = (id: Tab) => modules.find(item => item.id === id)!
const href = (id: Tab) => `#${id}`
const getTab = (): Tab => modules.find(item => href(item.id) === location.hash)?.id ?? 'dashboard'
const isEntryRoute = () => !location.hash || location.hash === '#login'
const keyDate = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
const fromKey = (key: string) => new Date(`${key}T12:00:00`)
const shiftDay = (date: Date, offset: number) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + offset, 12)
const mondayOf = (date: Date) => shiftDay(date, -((date.getDay() + 6) % 7))
const formatDate = (date: Date, options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale(), options).format(date)
const money = (amount: number) => `₴${amount.toLocaleString(locale(), { maximumFractionDigits: 2 })}`
const uid = () => crypto.randomUUID()
const liquid = 'border border-sheen bg-panel shadow-liquid supports-[backdrop-filter:blur(1px)]:bg-glass backdrop-blur-md backdrop-saturate-150'
const card = `rounded-card ${liquid}`
const arrive = 'motion-safe:animate-bimi-arrive'
const stagger = (index: number) => ({ animationDelay: `${Math.min(index, 5) * 45}ms` })
const feedback = 'motion-safe:transition-[background-color,border-color,box-shadow,transform] motion-safe:duration-150 motion-safe:ease-touch motion-safe:active:scale-[.975]'
const control = `${feedback} min-h-12 focus-visible:outline-brand`
const pillControl = `${control} inline-flex items-center justify-center gap-2 rounded-full px-4 text-sm font-medium`
const secondary = `${pillControl} border border-line bg-glass text-ink hover:border-brand hover:bg-lavender`
const primary = `${pillControl} bg-graphite text-white hover:bg-[#453764]`
const textAction = `${control} inline-flex w-fit items-center gap-1.5 rounded-lg px-1 text-sm font-extrabold text-brand hover:underline`
const roundControl = `${control} inline-grid w-12 shrink-0 place-items-center rounded-full`
const field = 'min-h-12 w-full min-w-0 rounded-xl border border-line bg-canvas px-3 py-2 text-base text-ink motion-safe:transition-colors hover:border-muted'
const roundLink = `${roundControl} text-ink hover:bg-lavender`
const pageHeading = 'min-w-0 break-words text-[29px] leading-tight font-medium tracking-[-.05em] sm:text-4xl'

type Entry = { id: string; taskId?: string; name: string; done?: boolean; amount?: number; date?: string; time?: string; member?: Member; detail?: string; recipe?: string; instructions?: string; mealType?: MealType }
type List = Exclude<Tab, 'dashboard' | 'food' | 'plants'>
type EditorList = KitchenTab | 'points'
type Data = Record<List | 'chores' | 'logs', Entry[]> & { limit: number }

function Action({ icon, label, onClick, type = 'button', tone = 'plain', dialog = false, text }: { icon: Glyph; label: string; onClick?: () => void; type?: 'button' | 'submit'; tone?: 'plain' | 'strong'; dialog?: boolean; text?: string }) {
  return <button type={type} aria-label={tr(label)} title={text ? undefined : label} aria-haspopup={dialog ? 'dialog' : undefined} className={text ? tone === 'strong' ? primary : secondary : `${roundControl} ${tone === 'strong' ? 'bg-graphite text-white hover:bg-[#453764]' : 'text-ink hover:bg-lavender'}`} onClick={onClick}><Icon name={icon} size={24} />{tr(text)}</button>
}

const choreTemplates = [
  { id: 'p1', name: 'Dust the surfaces', amount: 5, instructions: 'Wipe dust off the shelves, tables, and windowsills with a soft cloth. Lift small objects so you can wipe underneath.' },
  { id: 'p2', name: 'Mop the floor', amount: 10, instructions: 'Sweep or vacuum first. Then wipe the floor with a damp mop, working from the far corner toward the door.' },
  { id: 'p3', name: 'Clean the kitchen', amount: 10, instructions: 'Clear the counters, wipe the counters and stovetop, then rinse the sink and put away the cleaning supplies.' },
]

const emptyData = (): Data => ({ limit: 11000, finance: [], shopping: [], calendar: [], menu: [], fridge: [], points: [], logs: [], recipes: [], chores: [] })
type Snapshot = { household: Household; data: Data; plants: Plant[]; watered: WateringLog; moods: MoodLog }
function Avatar({ id, className = '' }: { id: Member; className?: string }) {
  const members = useContext(PeopleContext)
  const person = members.find(person => person.id === id)!
  return <span aria-hidden="true" className={`inline-grid size-9 shrink-0 place-items-center rounded-full text-sm font-extrabold ${person.style} ${className}`}>{person.letter}</span>
}

const handsetSideInsets = 'handset:px-[max(1rem,env(safe-area-inset-left),env(safe-area-inset-right))]!'

type EntryAppearance = { language: Language; chooseLanguage: (value: Language) => void; dark: boolean; toggleTheme: () => void }

// Reuse the dashboard's own artwork and glass surfaces, not a second visual theme.
function EntryArtwork() {
  return <div aria-hidden="true" className="grid min-w-0 grid-cols-[1.3fr_1fr_1fr] gap-2 md:grid-cols-2 md:grid-rows-[1.45fr_1fr] md:gap-3">
    <div className="grid min-h-24 place-items-center overflow-hidden rounded-card border border-sheen bg-linear-to-br from-lavender/95 via-blush/70 to-peach/75 md:col-span-2 md:min-h-48">
      <HomeArt image="calendar" className="h-24 w-full max-w-64 md:h-48" />
    </div>
    <div className="grid min-h-24 place-items-center overflow-hidden rounded-card border border-sheen bg-agenda/75 md:min-h-36">
      <PlantArt tone="sage" className="h-24 w-full max-w-40 md:h-36" />
    </div>
    <div className="grid min-h-24 place-items-center overflow-hidden rounded-card border border-sheen bg-peach/85 md:min-h-36">
      <FoodArt image="basket" className="h-24 w-full max-w-40 md:h-36" />
    </div>
  </div>
}

function EntryShell({ language, chooseLanguage, dark, toggleTheme, children }: EntryAppearance & { children: ReactNode }) {
  return <main id="main" className={`grid min-h-dvh place-items-center px-4 py-6 sm:py-12 ${handsetSideInsets} handset:pt-[max(1.5rem,calc(env(safe-area-inset-top)_+_1rem))]! handset:pb-[max(1.5rem,env(safe-area-inset-bottom))]!`}>
    <section aria-labelledby="entry-title" className={`${liquid} ${arrive} w-full max-w-[820px] rounded-hero p-4 sm:p-6 md:p-7`}>
      <header className="mb-5 flex flex-wrap items-center justify-between gap-2 sm:mb-6">
        <h1 id="entry-title" tabIndex={-1} className="text-[clamp(2.4rem,7vw,3.25rem)] leading-none font-medium tracking-[-.09em]">bimi.</h1>
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button type="button" className={`${roundLink} border border-line bg-glass`} aria-label={tr(dark ? 'Light mode' : 'Dark mode')} title={tr(dark ? 'Light mode' : 'Dark mode')} onClick={toggleTheme}><Icon name={dark ? 'sun' : 'moon'} size={21}/></button>
          <LanguageSwitch language={language} onChange={chooseLanguage} />
        </div>
      </header>
      <div className="grid min-w-0 gap-4 md:grid-cols-[1fr_1fr] md:items-stretch md:gap-5">
        <EntryArtwork />
        <div className={`min-w-0 rounded-card border border-line bg-glass p-4 sm:p-5 md:flex md:flex-col md:justify-center md:p-6`}>{children}</div>
      </div>
    </section>
  </main>
}

function EntryScreen({ onChoose, onChangeHome, ...appearance }: EntryAppearance & { onChoose: (person: Member) => void; onChangeHome: () => void }) {
  const members = useContext(PeopleContext)
  return <EntryShell {...appearance}>
    <h2 className="mb-4 text-xl font-medium tracking-tight sm:text-2xl">{tr('Choose a profile')}</h2>
    <ul className="grid gap-2.5" aria-label={tr('Choose a profile')}>{members.map(person => <li key={person.id}>
      <button type="button" onClick={() => onChoose(person.id)} aria-label={tf('Sign in as {0}',tr(person.name))} className={`${feedback} group flex min-h-18 w-full items-center gap-3 rounded-[20px] border border-sheen bg-lavender/55 p-3 text-left text-ink hover:border-brand hover:bg-lavender focus-visible:outline-brand`}>
        <Avatar id={person.id} className="size-11 text-base sm:size-12" />
        <span className="min-w-0 flex-1 break-words text-base font-medium">{tr(person.name)}</span>
        <Icon name="right" className="shrink-0 text-brand motion-safe:transition-transform group-hover:translate-x-0.5" size={21}/>
      </button>
    </li>)}</ul>
    <button type="button" className={textAction + " mt-4"} onClick={onChangeHome}>{tr("Change household")}</button>
  </EntryShell>
}

function AccessScreen({ needsKey, failure, onConnect, onRetry, onBack, connecting, ...appearance }: EntryAppearance & { needsKey: boolean; failure: string; onConnect: (key: string) => void; onRetry: () => void; onBack: () => void; connecting?: boolean }) {
  return <EntryShell {...appearance}>
    <div className="space-y-4">
      <h2 className="text-xl font-medium tracking-tight sm:text-2xl">{tr(needsKey ? 'Connect to your household' : 'Connection unavailable.')}</h2>
      {failure && <p role="alert" className="break-words rounded-xl border border-line bg-panel/55 p-3 text-sm text-muted">{tr(failure)}</p>}
      {needsKey ? <form className="grid gap-3" onSubmit={event=>{event.preventDefault();onConnect(String(new FormData(event.currentTarget).get('key')))}} >
        <label className="grid gap-2 text-sm font-medium">{tr('Household access key')}<span className="relative"><Icon name="lock" size={19} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted"/><input name="key" type="password" autoComplete="current-password" required disabled={connecting} className={`${field} pl-10`}/></span></label>
        <p className="text-xs leading-relaxed text-muted">{tr('This device will remember your login. Use only on a trusted device.')}</p>
        <button type="submit" disabled={connecting} className={`${secondary} justify-between border-brand/40 bg-lavender/80 text-brand`}>{tr(connecting ? "Connecting to your household…" : "Connect")}<Icon name="arrow" size={19}/></button>
      </form> : <button type="button" className={`${secondary} w-full justify-between border-brand/40 bg-lavender/80 text-brand`} disabled={connecting} onClick={onRetry}>{tr(connecting ? "Connecting to your household…" : "Try again")}<Icon name="arrow" size={19}/></button>}
      {!needsKey && !connecting && <button type="button" className={textAction} onClick={onBack}><Icon name="left" size={18}/>{tr("Change household")}</button>}
    </div>
  </EntryShell>
}

export function Skeleton({ dashboard = false }: { dashboard?: boolean }) {
  const sweep = "relative overflow-hidden before:pointer-events-none before:absolute before:inset-0 before:bg-linear-to-r before:from-transparent before:via-sheen/65 before:to-transparent before:opacity-0 before:content-[''] motion-safe:before:animate-skeleton-sweep motion-safe:before:opacity-100"
  const placeholder = (layout: string) => <div key={layout} className={`${card} ${sweep} ${layout} space-y-3 p-5`}><div className="h-4 w-1/3 rounded-full bg-line" /><div className="h-7 w-2/3 rounded-lg bg-lavender" /></div>
  return <div className="space-y-6">
    <p className="sr-only" role="status">{tr("Loading data")}</p>
    <div aria-hidden="true" className="space-y-6">
      {dashboard ? <>
        {placeholder('min-h-44')}
        <div className="grid grid-cols-2 gap-3">{['min-h-28', 'min-h-[113px]'].map(placeholder)}</div>
      </> : <div className="grid gap-3">{['min-h-28 rounded-card', 'min-h-32 rounded-card', 'min-h-40 rounded-card'].map(placeholder)}</div>}
    </div>
  </div>
}

export function EmptyState({ icon, title, action, onAction }: { icon: Glyph; title: string; action?: string; onAction?: () => void }) {
  return <div className={`${card} flex min-h-20 items-center gap-3 px-4`}><Icon name={icon} size={22} /><p className="min-w-0 flex-1 break-words text-muted">{tr(title)}</p>{action && <button type="button" className={secondary} onClick={onAction}>{tr(action)}</button>}</div>
}

function Modal({ title, close, children, sheet = false }: { title: string; close: () => void; children: ReactNode; sheet?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  useEffect(() => {
    const dialog = ref.current
    const previous = document.activeElement
    dialog?.showModal()
    dialog?.querySelector<HTMLElement>('[data-initial-focus]')?.focus()
    return () => {
      dialog?.close()
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus()
      else document.getElementById('main')?.focus()
    }
  }, [])
  return <dialog ref={ref} aria-labelledby={titleId} onCancel={e => { e.preventDefault(); close() }} onClick={e => { if (e.target === e.currentTarget) close() }} className={`fixed inset-0 h-full max-h-none w-full max-w-none bg-transparent text-ink backdrop:bg-[#201936]/55 backdrop:backdrop-blur-sm handset:pt-[max(1rem,calc(env(safe-area-inset-top)_+_0.5rem))]! ${sheet ? 'open:grid open:items-end sm:open:place-items-center sm:p-4 handset:pl-[env(safe-area-inset-left)]! handset:pr-[env(safe-area-inset-right)]!' : `open:grid open:place-items-center p-4 ${handsetSideInsets} handset:pb-[max(1rem,env(safe-area-inset-bottom))]!`}`}>
    <div className={`${liquid} w-full max-w-lg space-y-4 overflow-auto p-5 motion-safe:animate-bimi-enter handset:min-h-0 ${sheet ? 'mx-auto max-h-[86dvh] rounded-t-hero pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:rounded-hero handset:max-h-[min(86dvh,calc(100dvh_-_max(1rem,calc(env(safe-area-inset-top)_+_0.5rem))))]!' : 'max-h-[90dvh] rounded-card handset:max-h-[min(90dvh,calc(100dvh_-_max(1rem,calc(env(safe-area-inset-top)_+_0.5rem))_-_max(1rem,env(safe-area-inset-bottom))))]!'}`}>
      <div className="flex items-center justify-between gap-3"><h2 id={titleId} className="min-w-0 break-words text-xl font-medium">{title}</h2><Action icon="close" label={tr("Close")} onClick={close} /></div>{children}
    </div>
  </dialog>
}

export function Navigation({ tab, onNavigate, onMore, expanded, profile }: { tab: Tab; onNavigate: (id: Tab) => void; onMore: () => void; expanded: boolean; profile?: ReactNode }) {
  const item = `${control} flex min-w-0 items-center justify-center gap-1.5 rounded-full px-2 text-center text-sm font-semibold focus-visible:outline-2 focus-visible:-outline-offset-2 sm:gap-2 sm:px-4`
  const selected = 'bg-[color-mix(in_srgb,var(--bimi-brand)_13%,transparent)] text-brand shadow-[inset_0_1px_1px_var(--bimi-sheen)]'
  return <nav aria-label={tr("Main navigation")} className={`pointer-events-none fixed inset-x-0 bottom-[max(0.65rem,env(safe-area-inset-bottom))] z-20 px-4 ${handsetSideInsets}`}>
    <div className={`pointer-events-auto mx-auto grid w-fit max-w-full items-center gap-1 rounded-full border border-sheen bg-panel bg-linear-to-b from-sheen/55 via-transparent to-sheen/20 p-1.5 text-ink shadow-[inset_0_1px_1px_var(--bimi-sheen),inset_0_-1px_2px_var(--bimi-sheen),0_7px_24px_-6px_#30264052] supports-[backdrop-filter:blur(1px)]:bg-[color-mix(in_srgb,var(--bimi-panel)_68%,transparent)] backdrop-blur-2xl backdrop-saturate-150 ${profile ? 'grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]' : 'grid-cols-2'}`}>
      <a href={href('dashboard')} onClick={e => { e.preventDefault(); onNavigate('dashboard') }} aria-current={tab === 'dashboard' ? 'page' : undefined} className={`${item} ${tab === 'dashboard' && !expanded ? selected : 'hover:bg-glass'}`}><Icon name="home" size={22} />{tr("Home")}</a>
      <button type="button" onClick={onMore} aria-haspopup="dialog" aria-expanded={expanded} className={`${item} ${expanded ? selected : 'hover:bg-glass'}`}><Icon name="grid" size={22} />{tr("Sections")}</button>
      {profile && <div className="sm:ml-1">{profile}</div>}
    </div>
  </nav>
}

function CheckRow({ item, onToggle }: { item: Entry; onToggle: () => void }) {
  return <label className="flex min-h-14 min-w-0 cursor-pointer items-center gap-2.5 text-base font-medium"><input type="checkbox" checked={!!item.done} onChange={onToggle} className="peer sr-only" /><span aria-hidden="true" className={`grid size-7 shrink-0 place-items-center rounded-[8px] border motion-safe:transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand ${item.done ? 'border-brand bg-lavender text-brand' : 'border-muted'}`}>{item.done && <Icon name="check" size={20} className="motion-safe:animate-bimi-tick" />}</span><span className={`min-w-0 break-words ${item.done ? 'text-muted line-through' : ''}`}>{item.name}</span></label>
}

function CalendarLandscape() {
  return <svg aria-hidden="true" className="absolute inset-0 size-full" viewBox="0 0 400 440" preserveAspectRatio="xMidYMid slice">
    <path d="M0 0h400v440H0z" fill="#87c2d5" />
    <circle cx="308" cy="119" r="55" fill="#fff0c7" />
    <path d="M0 253 75 219l40-74 37 23 31-57 45 74 34-19 38 71 46-68 54 69v202H0Z" fill="#609cb8" />
    <path d="m0 265 97-53 69 50 51-29 77 46 106-55v216H0Z" fill="#82bba5" />
    <path d="M0 317c37-23 74-23 143-26 36-2 48-16 78-18 74-5 109 32 179 26v141H0Z" fill="#426f6e" />
    <path d="M0 360c68-45 100-10 153-41s90-36 144-12c29 13 57 8 103-1v134H0Z" fill="#5e9782" />
    <path d="M187 440c23-36 78-45 71-70-5-14-52-14-48-34 3-13 38-20 69-29l-18-8c-60 15-78 34-69 47 10 16 49 19 43 32-8 19-102 32-134 62Z" fill="#a1d5cc" />
    <path d="M0 398c45-37 77-34 141-22-39 16-62 42-72 64H0Zm400-40c-47 0-72 11-108 34 39 1 67 13 85 48h23Z" fill="#345c60" />
    <path d="M69 338c29-33 65-47 104-36l34 29-34 41-63 14Z" fill="#326f74" />
    <path d="m98 333 59-22 35 20-47 21-50-3Z" fill="#9ac291" />
    <path d="m153 344 9-4-2 70-8 10Z" fill="#71dbdb" /><path d="m162 340 4-2-2 65-4 7Z" fill="#afece5" />
    <path d="M118 319v-49h36v49Z" fill="#458b91" /><path d="M129 279h14v40h-14Z" fill="#235a70" />
    {[0, 1, 2, 3, 4].map(i => {
      const y = 270 - i * 17, w = 42 - i * 5
      return <path key={i} d={`M${136 - w} ${y}Q${136 - w / 3} ${y - 4} 136 ${y - 22}Q${136 + w / 3} ${y - 4} ${136 + w} ${y}Q136 ${y + 13} ${136 - w} ${y}Z`} fill={i % 2 ? '#387e90' : '#276b83'} />
    })}
    <path d="m136 167 4 19h-8Z" fill="#276b83" />
  </svg>
}

function Calendar({ now, chosen, select, events, add, edit, settings, notice }: { now: Date; chosen: string; select: (date: string) => void; events: Entry[]; add: (date: string) => void; edit: (item: Entry) => void; settings: () => void; notice: string }) {
  const members = useContext(PeopleContext)
  const [view, setView] = useState<'day' | 'week'>('day')
  const [filterBy, setFilterBy] = useState<'all' | 'event' | 'duty'>('all')
  const day = fromKey(chosen), today = keyDate(now)
  const year = day.getFullYear(), month = day.getMonth()
  const start = (new Date(year, month, 1).getDay() + 6) % 7, count = new Date(year, month + 1, 0).getDate()
  const weekStart = shiftDay(day, -((day.getDay() + 6) % 7))
  const week = Array.from({ length: 7 }, (_, i) => shiftDay(weekStart, i))
  const move = (offset: number) => {
    const last = new Date(year, month + offset + 1, 0).getDate()
    select(keyDate(new Date(year, month + offset, Math.min(day.getDate(), last), 12)))
  }
  const onDay = (date: string) => events.filter(item => item.date === date && (filterBy === 'all' || Boolean(item.member) === (filterBy === 'duty'))).sort((a, b) => (a.time || '99:99').localeCompare(b.time || '99:99'))
  const agenda = (view === 'week' ? week : [day]).map(date => ({ date, key: keyDate(date), items: onDay(keyDate(date)) })).filter(group => group.items.length || group.key === chosen)
  const iconButton = `${roundControl} text-ink hover:bg-agenda`
  const longDate = (date: Date) => formatDate(date, { weekday: 'long', day: 'numeric', month: 'long' })
  return <div className="space-y-3 sm:space-y-4">
    <header className="flex items-center justify-between gap-2">
      <h1 className={pageHeading}>{tr("Calendar")}</h1>
      <div className="flex shrink-0 items-center gap-1"><Action icon="settings" label={tr("Calendar settings")} dialog onClick={settings} /><Action icon="plus" label={tr("Add event")} tone="strong" dialog onClick={() => add(chosen)} /></div>
    </header>
    {notice && <p className="rounded-xl bg-agenda p-3 text-sm text-agenda-accent" role="status">{tr(notice)}</p>}
    <div className="grid items-start gap-3 md:grid-cols-[minmax(320px,1fr)_minmax(0,1fr)] xl:grid-cols-[minmax(230px,.85fr)_minmax(320px,1.15fr)_minmax(320px,1fr)] xl:gap-4">
        <section aria-label={tr("Selected day")} className="relative isolate flex min-h-44 items-end overflow-hidden rounded-hero border border-sheen bg-mist p-4 shadow-liquid md:col-span-2 xl:col-span-1 xl:h-full xl:min-h-[385px]">
          <CalendarLandscape />
          <div className={`${liquid} relative w-full rounded-card p-3 sm:p-4`}>
            <time key={chosen} dateTime={chosen} className={`${arrive} inline-block text-2xl font-medium tracking-tight`}>{formatDate(day, { weekday: 'long', day: 'numeric', month: 'short' })}</time>
          </div>
        </section>
        <section aria-label={tr("Month calendar")} className={`${card} py-2 max-[380px]:-mx-4 max-[380px]:px-1 sm:px-3 sm:py-4`}>
          <div className="flex items-center justify-between gap-1 px-2 pb-2 sm:px-0">
            <h2 key={`${year}-${month}`} className={`${arrive} text-lg font-medium tracking-tight`}>{formatDate(day, { month: 'long', year: 'numeric' })}</h2>
            <div className="flex shrink-0"><button type="button" onClick={() => select(today)} aria-label={tr("Today")} title={tr("Today")} className={iconButton}><span className="grid size-7 place-items-center rounded-md border border-current text-base tabular-nums">{now.getDate()}</span></button><button type="button" className={iconButton} aria-label={tr("Previous month")} onClick={() => move(-1)}><Icon name="left" size={26} /></button><button type="button" className={iconButton} aria-label={tr("Next month")} onClick={() => move(1)}><Icon name="right" size={26} /></button></div>
          </div>
          <div className="grid grid-cols-7 justify-items-center text-center">
            {['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map(name => <span key={name} className="py-2 text-sm text-muted">{tr(name)}</span>)}
            {Array.from({ length: start }, (_, i) => <span key={`blank-${i}`} />)}
            {Array.from({ length: count }, (_, i) => {
              const date = new Date(year, month, i + 1, 12), key = keyDate(date), active = key === chosen, current = key === today
              const hasEvents = events.some(item => item.date === key)
              return <button key={key} type="button" aria-current={current ? 'date' : undefined} aria-pressed={active} aria-label={`${longDate(date)}${hasEvents ? ', has events' : ''}`} onClick={() => select(key)} className={`${feedback} grid min-h-12 w-full place-items-center rounded-full hover:bg-agenda focus-visible:-outline-offset-2`}><span className={`relative grid size-10 place-items-center rounded-full text-base tabular-nums ${active ? 'bg-graphite text-white' : current || hasEvents ? 'bg-lavender text-brand' : 'text-ink'}`}>{i + 1}{hasEvents && <span className="absolute bottom-1 size-1 rounded-full bg-current" />}</span></button>
            })}
          </div>
        </section>
      <section aria-labelledby="agenda-title" className={`${card} min-w-0 space-y-3 p-3 sm:p-4`}>
        <header className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="agenda-title" className="text-xl font-medium tracking-tight sm:text-2xl">{tr("Agenda")}</h2>
          <div className="flex gap-0.5 rounded-full bg-glass p-0.5" role="group" aria-label={tr("Agenda period")}>{([['day', 'Day'], ['week', 'Week']] as const).map(([id, label]) => <button type="button" key={id} onClick={() => setView(id)} aria-pressed={view === id} className={`${control} rounded-full px-3 text-sm font-medium ${view === id ? 'bg-lavender text-brand' : 'text-muted hover:bg-lavender'}`}>{tr(label)}</button>)}</div>
        </header>
        {view === 'week' && <div className={`${arrive} flex flex-wrap rounded-2xl bg-glass px-1 py-1`}>
          {week.map(date => {
            const key = keyDate(date), active = key === chosen
            return <button type="button" key={key} aria-label={longDate(date)} aria-pressed={active} aria-current={key === today ? 'date' : undefined} onClick={() => select(key)} className={`${feedback} grid min-h-12 min-w-11 flex-1 place-items-center content-center rounded-xl text-sm leading-tight ${active ? 'bg-lavender font-medium text-brand' : 'text-muted hover:bg-panel'}`}><span>{formatDate(date, { weekday: 'short' }).slice(0, 2)}</span><span className="text-base tabular-nums">{date.getDate()}</span></button>
          })}
        </div>}
        <select aria-label={tr("Event type")} className={`${secondary} max-w-full`} value={filterBy} onChange={e => setFilterBy(e.target.value as typeof filterBy)}><option value="all">{tr("All events")}</option><option value="event">{tr("Events")}</option><option value="duty">{tr("Duty")}</option></select>
        <ul className="space-y-3" aria-label={tr("Agenda")}>
          {agenda.map(group => <li key={group.key} className="grid min-w-0 gap-1.5">
            {view === 'week' && <time dateTime={group.key} className="text-sm font-medium text-muted">{group.key === today ? tr("Today") : formatDate(group.date, { weekday: 'short', day: 'numeric', month: 'short' })}</time>}
            {group.items.length ? <ul className="grid gap-2">{group.items.map((item, index) => <li key={item.id} style={stagger(index)} className={arrive}>
              <button type="button" aria-haspopup="dialog" onClick={() => edit(item)} className={`${feedback} grid min-h-14 w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-card px-4 py-2.5 text-left hover:outline hover:outline-brand ${item.member ? 'bg-agenda text-agenda-accent' : 'bg-lavender text-brand'}`}><span className="min-w-0"><span className="block break-words text-base font-medium">{item.name}</span><span className="text-sm">{[item.time, item.member ? tr(members.find(person => person.id === item.member)?.name) : undefined].filter(Boolean).join(' · ') || tr("All day")}</span></span><Icon name="right" size={20} /></button>
            </li>)}</ul> : <p className="rounded-card bg-panel p-4 text-sm text-muted">{filterBy === 'all' ? tr("Nothing planned") : tr("No matching events")}</p>}
          </li>)}
        </ul>
      </section>
    </div>
  </div>
}

const copy: Record<List | 'chores', { empty: string; add: string; label: string }> = {
  finance: { empty: 'No expenses', add: 'Add expense', label: 'Expense name' },
  shopping: { empty: 'List is empty', add: 'Add item', label: 'What to buy?' },
  calendar: { empty: 'No events yet', add: 'Add event', label: 'Event name' },
  points: { empty: 'No chores yet', add: 'Add chore', label: 'Chore name' },
  menu: { empty: 'No meals planned', add: 'Add meal', label: 'Meal name' },
  recipes: { empty: 'No recipes', add: 'Add recipe', label: 'Recipe name' },
  fridge: { empty: 'Fridge is empty', add: 'Add food', label: 'Food name' },
  chores: { empty: 'No tasks yet', add: 'Add task', label: 'Task name' },
}

const kitchenTabs = ['recipes', 'menu', 'fridge', 'shopping'] as const
type KitchenTab = typeof kitchenTabs[number]
const isKitchenTab = (id: Tab): id is KitchenTab => kitchenTabs.some(item => item === id)
const kitchenChip = `${pillControl} border border-line hover:bg-lavender`

type FoodImage = 'toast' | 'oats' | 'avocado' | 'milk' | 'eggs' | 'basket' | 'plate'
const foodImage = (name: string, dish = false, ingredients = '', instructions = ''): FoodImage | FoodMatch =>
  (dish ? matchRecipe(name, ingredients, instructions) : matchIngredient(name)) ?? (dish ? 'plate' : 'basket')

const foodAtlases = {
  fridge: { url: new URL('./assets/fridge.webp', import.meta.url).href, columns: 6 },
  extra: { url: new URL('./assets/extra.webp', import.meta.url).href, columns: 5 },
  recipes: { url: new URL('./assets/recipes.webp', import.meta.url).href, columns: 5 },
  'home-recipes': { url: new URL('./assets/home-recipes.webp', import.meta.url).href, columns: 4 },
  'wrap-recipes': { url: new URL('./assets/wrap-recipes.webp', import.meta.url).href, columns: 3 },
  'grain-recipes': { url: new URL('./assets/grain-recipes.webp', import.meta.url).href, columns: 2 },
  'world-recipes': { url: new URL('./assets/world-recipes.webp', import.meta.url).href, columns: 4 },
  'full-meals': { url: new URL('./assets/full-meals.webp', import.meta.url).href, columns: 4, rows: 3 },
}
function FoodAtlasArt({ match, className }: { match: FoodMatch; className: string }) {
  const atlas = foodAtlases[match.atlas]
  const { url, columns } = atlas
  const rows = 'rows' in atlas ? atlas.rows : columns
  const cell = 160
  const x = (match.index % columns) * cell
  const y = Math.floor(match.index / columns) * cell
  return <svg aria-hidden="true" viewBox="0 0 160 160" className={className}>
    <svg width={cell} height={cell} viewBox={`${x} ${y} ${cell} ${cell}`} overflow="hidden">
      <image href={url} width={columns * cell} height={rows * cell} preserveAspectRatio="none" />
    </svg>
  </svg>
}
function FoodNameInput({ label, initialName = '', dish = false }: { label: string; initialName?: string; dish?: boolean }) {
  const [name, setName] = useState(initialName)
  return <label className="grid gap-1 text-sm font-medium">{tr(label)}
    <span className="flex items-center gap-2">
      <input className={`${field} min-w-0 flex-1`} name="name" required maxLength={120} value={name} onChange={event => setName(event.target.value)} data-initial-focus="" />
      <FoodArt image={foodImage(name, dish)} className="size-14 shrink-0" />
    </span>
  </label>
}

const kitchenColors = ['bg-[#e1ebcc]', 'bg-[#fbdeda]', 'bg-[#ede5fa]', 'bg-[#f9ebd4]'] as const

function MealTypeSelect({ value, onChange, initial }: { value?: MealType | ''; onChange?: (value: MealType | '') => void; initial?: MealType }) {
  return <label className="grid gap-1 text-sm font-medium">{tr('Meal type')}
    <select name="mealType" className={field} required {...(onChange ? {value: value ?? '', onChange: (event: React.ChangeEvent<HTMLSelectElement>) => onChange(event.target.value as MealType | '')} : {defaultValue: initial ?? ''})}>
      <option value="" disabled>{tr('Choose meal type')}</option>
      {mealTypes.map(type => <option key={type} value={type}>{tr(mealTypeLabels[type])}</option>)}
    </select>
  </label>
}
function MenuMealFields({existing, recipes}: {existing?: Entry | null; recipes: Entry[]}) {
  const [name,setName] = useState(existing?.name ?? '')
  const [recipeId,setRecipeId] = useState(existing?.recipe ?? '')
  const [mealType,setMealType] = useState<MealType | ''>(existing?.mealType ?? recipes.find(recipe=>recipe.id===existing?.recipe)?.mealType ?? '')
  return <>
    <label className="grid gap-1 text-sm font-medium">{tr('Recipe')}<select name="recipe" className={field} value={recipeId} onChange={event=>{
      const selected=recipes.find(recipe=>recipe.id===event.target.value)
      const previous=recipes.find(recipe=>recipe.id===recipeId)
      setRecipeId(event.target.value)
      if (selected && (!name.trim() || name===previous?.name)) setName(selected.name)
      if (selected?.mealType) setMealType(selected.mealType)
    }}><option value="">{tr('No linked recipe')}</option>{recipes.map(recipe=><option key={recipe.id} value={recipe.id}>{recipe.name}{recipe.mealType ? ' · '+tr(mealTypeLabels[recipe.mealType]) : ''}</option>)}</select></label>
    <label className="grid gap-1 text-sm font-medium">{tr('Meal name')}<input className={field} name="name" required maxLength={120} value={name} onChange={event=>setName(event.target.value)} data-initial-focus="" /></label>
    <MealTypeSelect value={mealType} onChange={setMealType} />
  </>
}

function RecipeFields({ existing }: { existing?: Entry | null }) {
  const [name, setName] = useState(existing?.name ?? '')
  const [ingredients, setIngredients] = useState(existing?.detail ?? '')
  const [instructions, setInstructions] = useState(existing?.instructions ?? '')
  return <>
    <label className="grid gap-1 text-sm font-medium">{tr("Recipe name")}<input className={field} name="name" required maxLength={120} value={name} onChange={e => setName(e.target.value)} data-initial-focus="" />
    </label>
    <MealTypeSelect initial={existing?.mealType} />
    {name.trim() && <div aria-label={tr("Automatic recipe illustration")} className={`${kitchenColors[0]} grid h-32 place-items-center rounded-card`}><FoodArt image={foodImage(name, true, ingredients, instructions)} className="size-full" /></div>}
    <label className="grid gap-1 text-sm font-bold">{tr("Ingredients")}<textarea className={field} name="detail" rows={3} placeholder={tr("Separate with commas")} value={ingredients} onChange={e => setIngredients(e.target.value)} /></label>
    <label className="grid gap-1 text-sm font-bold">{tr("Method")}<textarea className={field} name="instructions" rows={3} value={instructions} onChange={e => setInstructions(e.target.value)} /></label>
  </>
}

function FoodArt({ image, className = '' }: { image: FoodImage | FoodMatch; className?: string }) {
  const id = useId()
  if (typeof image !== 'string') return <FoodAtlasArt match={image} className={className} />
  const filled = (tone: string) => `url(#${id}-${tone})`
  const avocado = <><path d="M52 48c14-11 34-9 46 4 13 15 11 33 25 51 12 17 1 33-21 42-30 13-62 1-70-17-8-17 7-29 11-45 3-13 1-28 9-35Z" fill="#456a31"/><path d="M58 48c12-7 26-5 37 7 13 14 11 32 24 50 9 13 0 25-19 33-27 12-55 3-62-12-7-16 7-28 11-43 4-12 1-27 9-35Z" fill={filled('green')}/><path d="M61 58c9-5 20-2 27 6 11 13 9 30 20 44 7 8 0 18-13 23-21 8-42 3-47-8-5-11 5-21 10-35 4-11-2-24 3-30Z" fill="#e2ec94"/><ellipse cx="78" cy="111" rx="19" ry="17" fill={filled('seed')}/><path d="M65 108c2-6 8-10 14-10" stroke="#f5b483" strokeWidth="3" strokeLinecap="round"/></>
  const plate = <><ellipse cx="112" cy="102" rx="79" ry="59" transform="rotate(-12 112 102)" fill="#fff5e5"/><ellipse cx="112" cy="102" rx="65" ry="46" transform="rotate(-12 112 102)" fill="#f6dec6" stroke="#fffdf3" strokeWidth="3"/></>
  const foods: Record<FoodImage, ReactNode> = {
    avocado: <><g transform="translate(78 -4) rotate(22 78 100) scale(.98)">{avocado}</g><g transform="translate(1 5) rotate(-15 78 100)">{avocado}</g></>,
    toast: <>{plate}<g transform="rotate(-20 98 102)"><path d="M55 78c0-16 15-23 44-23 27 0 44 8 44 22 0 7-4 13-9 16l-2 39q-1 8-10 8H74q-9 0-10-8l-2-40c-5-4-7-8-7-14Z" fill={filled('seed')}/><path d="M61 77c0-12 15-17 38-17 22 0 38 5 38 17 0 5-3 9-8 12l-2 38q0 6-6 6H75q-5 0-5-6l-2-39c-4-3-7-7-7-11Z" fill="#ffcb7d"/>{[0, 1, 2, 3].map(i => <path key={i} d={`M${75+i*6} ${94+i*6}c9-17 25-25 43-24-4 15-18 29-39 34Z`} fill={i % 2 ? '#83a743' : '#557b37'} stroke="#b8ce69" strokeWidth="2"/>)}<path d="M92 99c-11-8 1-20 8-19 7 0 9 4 15 7 9 6 6 17-4 18-5 1-15-3-19-6Z" fill="#fff8eb"/><circle cx="106" cy="93" r="8" fill="#edaa32"/><circle cx="79" cy="116" r="2.3" fill="#a9583e"/><circle cx="109" cy="114" r="2" fill="#a9583e"/></g><path d="M145 120c18-10 25-10 29-6-1 12-10 20-27 20Z" fill="#eed56a"/><path d="M147 125l22-9m-19 14 8-8m4 4 1-7" stroke="#fff5a8" strokeWidth="2" strokeLinecap="round"/></>,
    oats: <><path d="m148 68 32-32q5-6 12-2c5 4 3 9-1 13l-36 39Z" fill="#b87552"/><ellipse cx="151" cy="78" rx="12" ry="19" transform="rotate(39 151 78)" fill="#e5a877"/><path d="M39 84c6 50 33 70 77 70 39 0 62-23 67-70Z" fill={filled('pink')}/><ellipse cx="111" cy="83" rx="73" ry="36" fill="#fff5e6"/><ellipse cx="111" cy="84" rx="64" ry="29" fill="#efc887"/><ellipse cx="111" cy="84" rx="55" ry="23" fill="#f4d59e"/>{[[80,77],[91,70],[103,83],[122,71],[138,84],[115,96],[91,91]].map(([x,y]) => <ellipse key={`${x}-${y}`} cx={x} cy={y} rx="6" ry="2.5" transform={`rotate(-22 ${x} ${y})`} fill="#d39a5a"/>)}{[[75,84],[105,68],[126,87],[141,74],[121,77],[99,94]].map(([x,y],i) => <g key={`${x}-${y}`}><circle cx={x} cy={y} r="6" fill={i % 2 ? '#a34773' : '#51416e'}/><circle cx={x-1} cy={y-2} r="1.5" fill="#ecb1d2"/></g>)}<path d="M111 71c8-13 17-13 23-11-2 8-12 12-23 11Z" fill="#648c43"/><path d="M49 110c9 15 28 27 52 30" stroke="#f9b7ad" strokeWidth="4" strokeLinecap="round"/></>,
    milk: <g transform="rotate(-11 111 91)"><path d="m80 32 14-14h48l10 14-3 124H74V47Z" fill="#825baf"/><path d="M80 32h55l-2 124H74V47Z" fill="#fff1dc"/><path d="m80 32 14-14h48l-7 14Z" fill="#efcdf1"/><path d="M75 61h60v63H75Z" fill={filled('pink')}/><path d="M106 73c-4 11-16 19-16 29a16 16 0 0 0 32 0c0-10-12-18-16-29Z" fill="#fff4e5"/><path d="M91 143h28" stroke="#c099c9" strokeWidth="3" strokeLinecap="round"/></g>,
    eggs: <><path d="M48 99h119l-9 40q-2 10-14 10H75q-12 0-15-11Z" fill="#b991d5"/><path d="M58 98c0-20 16-48 28-48 13 0 29 27 29 48a29 29 0 0 1-57 0Z" fill={filled('egg')}/><path d="M106 108c0-17 14-42 25-42 12 0 27 25 27 42a26 26 0 0 1-52 0Z" fill={filled('egg')}/><path d="M49 105h117l-8 24H58Z" fill="#d8b8e9"/><path d="M62 113h87" stroke="#efddf7" strokeWidth="4" strokeLinecap="round"/></>,
    basket: <><path d="M81 97V69a31 31 0 0 1 62 0v28" stroke="#8b5c49" strokeWidth="8" strokeLinecap="round"/><path d="M63 93c-11-19-6-37 8-42 16-7 26 11 28 38" fill={filled('green')}/><path d="M124 95c-2-13 4-28 17-30 15-2 22 11 20 26" fill={filled('pink')}/><path d="M53 86h118l-13 52q-2 11-14 11H80q-11 0-15-11Z" fill={filled('seed')}/><path d="M58 94h108m-102 18h97m-92 17h85m-72-33 7 46m15-46 2 46m20-46-3 46m23-46-8 46" stroke="#f3bd85" strokeWidth="3" strokeLinecap="round" opacity=".75"/></>,
    plate: <>{plate}<path d="M69 103c0-20 30-31 50-25 18-6 37 4 37 18 0 21-32 35-51 34-20-1-36-10-36-27Z" fill="#e3a752"/><path d="M78 102q35-34 69-10m-63 17q40-31 60-11m-49 18q29-24 44-13" stroke="#ffe299" strokeWidth="5" strokeLinecap="round"/><path d="M126 89c12-20 27-21 38-16-7 14-22 19-38 16Z" fill="#5b873c"/><circle cx="92" cy="93" r="6" fill="#cc6657"/><circle cx="114" cy="110" r="6" fill="#cc6657"/></>,
  }
  return <svg aria-hidden="true" viewBox="0 0 224 174" fill="none" className={className}>
    <defs>
      <linearGradient id={`${id}-green`} x1="40" y1="50" x2="112" y2="142" gradientUnits="userSpaceOnUse"><stop stopColor="#c4d878"/><stop offset="1" stopColor="#6f9b50"/></linearGradient>
      <linearGradient id={`${id}-seed`} x1="52" y1="65" x2="123" y2="150" gradientUnits="userSpaceOnUse"><stop stopColor="#eaa16b"/><stop offset="1" stopColor="#9d593c"/></linearGradient>
      <linearGradient id={`${id}-pink`} x1="40" y1="65" x2="172" y2="150" gradientUnits="userSpaceOnUse"><stop stopColor="#f9b4ad"/><stop offset="1" stopColor="#ce6f76"/></linearGradient>
      <linearGradient id={`${id}-egg`} x1="64" y1="52" x2="149" y2="124" gradientUnits="userSpaceOnUse"><stop stopColor="#fff8e9"/><stop offset="1" stopColor="#efc692"/></linearGradient>
    </defs>
    <ellipse cx="112" cy="149" rx="68" ry="13" fill="#543724" opacity=".13"/>
    {foods[image]}
  </svg>
}

function FridgeShelves({ items, onEdit }: { items: Entry[]; onEdit: (item: Entry) => void }) {
  if (!items.length) return <div className={`${arrive} flex w-full max-w-md min-h-24 items-center gap-3 rounded-card bg-agenda p-4 text-agenda-accent`}>
    <Icon name="fridge" size={32} /><p className="text-sm font-medium">{tr("Empty")}<span className="sr-only"> fridge</span></p>
  </div>
  return <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
    {items.map((item, index) => <li key={item.id} style={stagger(index)} className={`${arrive} min-w-0`}>
      <button type="button" aria-haspopup="dialog" onClick={() => onEdit(item)} className={`${feedback} group flex h-full min-h-12 w-full min-w-0 flex-col items-center rounded-2xl bg-agenda/70 px-2 pb-2 text-center text-agenda-accent hover:bg-agenda focus-visible:outline-brand`}>
        <span className="grid w-full place-items-center border-b border-agenda-accent/20">
          <FoodArt image={foodImage(item.name)} className="h-16 w-full max-w-24 motion-safe:transition-transform motion-safe:group-hover:-translate-y-0.5" />
        </span>
        <span className="mt-2 w-full wrap-anywhere text-sm font-medium">{item.name}</span>
        {item.date && <time dateTime={item.date} className="text-sm"><span className="sr-only">{tr("Use by") + " "}</span>{formatDate(fromKey(item.date), { day: 'numeric', month: 'short' })}</time>}
      </button>
    </li>)}
  </ul>
}

type HomeIllustration = 'calendar' | 'finance' | 'points' | 'analytics'
function HomeArt({ image, className = '' }: { image: HomeIllustration; className?: string }) {
  const id = useId()
  const palette = {
    calendar: ['#e4d6ff', '#a687db', '#63459c'],
    finance: ['#d8e9a4', '#83b176', '#456946'],
    points: ['#ffe7a8', '#f2a85f', '#ab5c48'],
    analytics: ['#c7ebfa', '#82b6ea', '#4a6fae'],
  }[image]
  const fill = `url(#${id}-face)`
  return <svg aria-hidden="true" viewBox="0 0 224 174" fill="none" className={className}>
    <defs><linearGradient id={`${id}-face`} x1="0" y1="0" x2="1" y2="1"><stop stopColor={palette[0]} /><stop offset="1" stopColor={palette[1]} /></linearGradient></defs>
    <ellipse cx="113" cy="150" rx="70" ry="10" fill={palette[2]} opacity=".14" />
    {image === 'calendar' && <g transform="rotate(-11 112 90)">
      <rect x="58" y="45" width="114" height="99" rx="21" fill={palette[2]} /><rect x="52" y="38" width="113" height="98" rx="20" fill={fill} />
      <path d="M59 75h99v40q0 14-14 14H73q-14 0-14-14Z" fill="#fff8ec" />
      <path d="M83 34v20m48-20v20" stroke={palette[2]} strokeWidth="8" strokeLinecap="round" />
      <path d="M76 90h9m17 0h9m17 0h9m-61 16h9m17 0h9" stroke="#b7a5cf" strokeWidth="4" strokeLinecap="round" />
      <circle cx="135" cy="107" r="12" fill="#f6bdb1" /><path d="m130 107 4 4 6-8" stroke="#8d4c69" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </g>}
    {image === 'finance' && <>
      <g transform="rotate(15 139 68)"><rect x="105" y="22" width="54" height="88" rx="10" fill="#f6cb85" /><path d="M113 39h39" stroke="#fff1c9" strokeWidth="5" strokeLinecap="round" /><path d="M113 52h22" stroke="#bb784e" strokeWidth="4" strokeLinecap="round" /></g>
      <g transform="rotate(-9 105 100)"><rect x="48" y="61" width="125" height="81" rx="22" fill={palette[2]} /><rect x="44" y="54" width="122" height="81" rx="21" fill={fill} /><rect x="114" y="81" width="61" height="28" rx="13" fill="#517a55" /><circle cx="129" cy="95" r="4.5" fill="#fcf2c1" /><path d="M57 80v27q0 17 17 17h23" stroke="#f4f4bf" strokeWidth="2.5" strokeLinecap="round" /></g>
    </>}
    {image === 'points' && <>
      <path d="m71 87-13 50 26-8 17 16 8-45m27-15 20 50-24-5-17 18-7-49" fill="#c989bc" />
      <g transform="rotate(-12 108 77)"><circle cx="112" cy="82" r="49" fill={palette[2]} /><circle cx="107" cy="76" r="48" fill={fill} /><circle cx="107" cy="76" r="36" stroke="#fff0bf" strokeWidth="3" /><path d="m107 51 8 16 18 3-13 13 3 18-16-9-16 9 3-18-13-13 18-3Z" fill="#fff1c6" stroke="#cb854d" strokeWidth="2.5" strokeLinejoin="round" /></g>
    </>}
    {image === 'analytics' && <>
      <g transform="rotate(-12 104 88)"><rect x="44" y="39" width="128" height="110" rx="26" fill={palette[2]} opacity=".7" /><rect x="40" y="33" width="128" height="109" rx="25" fill={fill} stroke="#ecfaff" strokeWidth="2" /><rect x="51" y="46" width="106" height="82" rx="17" fill="#f4f9f9" />
        {[[64, 90, 26, '#e7adc0'], [91, 76, 40, '#afa0df'], [118, 59, 57, '#7fb2d6']].map(([x, y, height, color]) => <rect key={x} x={x} y={y} width="18" height={height} rx="7" fill={String(color)} />)}
      </g>
      <g transform="rotate(12 165 104)"><circle cx="163" cy="106" r="29" fill="#6689bb" /><circle cx="160" cy="102" r="28" fill="#f4eafb" /><path d="M160 82a20 20 0 1 0 20 20h-20Z" fill="#b9a4e9" /><path d="M163 81v18h18a20 20 0 0 0-18-18Z" fill="#e5a9c4" /></g>
    </>}
  </svg>
}

function SectionArt({ id, className = '' }: { id: Tab; className?: string }) {
  if (id === 'calendar' || id === 'finance' || id === 'points') return <HomeArt image={id} className={className} />
  const image = id === 'shopping' ? 'basket' : id === 'fridge' ? 'avocado' : id === 'recipes' ? 'oats' : 'toast'
  return <FoodArt image={image} className={className} />
}

type PlantTone = 'sage' | 'mint' | 'plum'
type Plant = { id: string; name: string; room: string; firstWatering: string; cycle: number; tone: PlantTone; light: string; tip: string }
type WateringLog = Partial<Record<string, string[]>>
const dayDistance = (a: Date, b: Date) => (Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 86400000

function plantSchedule(plant: Plant, today: Date, watered: WateringLog) {
  const last = watered[plant.id]?.at(-1)
  const next = last ? shiftDay(fromKey(last), plant.cycle) : fromKey(plant.firstWatering)
  const remainingDays = dayDistance(today, next)
  const level = Math.round(100 * Math.max(0, Math.min(1, remainingDays / plant.cycle)))
  return { next, due: remainingDays <= 0, level, wateredToday: last === keyDate(today) }
}

function PlantArt({ tone, className = '' }: { tone: PlantTone; className?: string }) {
  const colors = { sage: ['#34745d', '#87b981', '#e3a58c'], mint: ['#427e58', '#a9c85e', '#ae9bdf'], plum: ['#665072', '#a6809d', '#edb886'] }[tone]
  return <svg aria-hidden="true" viewBox="0 0 180 170" fill="none" className={className}>
    <ellipse cx="89" cy="151" rx="49" ry="9" fill="#54484c" opacity=".15" />
    <path d="M88 117q-4-48 26-75M89 113Q77 72 53 58m37 55q10-35 38-36" stroke={colors[0]} strokeWidth="5" strokeLinecap="round" />
    <path d="M97 67c-9-26 13-49 41-47 1 29-16 46-41 47Z" fill={colors[0]} /><path d="M74 84C47 84 30 65 30 44c26-4 47 14 44 40Z" fill={colors[1]} />
    <path d="M101 96c3-24 27-34 47-22-6 22-24 32-47 22Z" fill={colors[1]} />
    <path d="m101 63 29-34M69 78 39 51m67 42 34-15" stroke="#f1f8d0" strokeOpacity=".65" strokeWidth="2.5" strokeLinecap="round" />
    <path d="m54 111 9 32a13 13 0 0 0 12 10h29a13 13 0 0 0 12-10l9-32Z" fill={colors[2]} />
    <rect x="49" y="102" width="81" height="17" rx="8.5" fill={colors[2]} />
    <path d="M56 109h65m-49 17 4 14" stroke="#ffeed6" strokeOpacity=".8" strokeWidth="3" strokeLinecap="round" />
  </svg>
}

function WaterDrop({ level }: { level: number }) {
  const id = useId()
  const shape = 'M32 4C26 14 9 31 9 43a23 23 0 0 0 46 0C55 31 38 14 32 4Z'
  return <svg aria-hidden="true" viewBox="0 0 64 70" className="size-10 shrink-0 text-indigo-ink handset:size-9">
    <defs>
      <clipPath id={`${id}-drop`}><path d={shape} /></clipPath>
      <linearGradient id={`${id}-water`} x1="0%" y1="0%" x2="0%" y2="100%"><stop stopColor="#8fe2eb" /><stop offset="1" stopColor="#537ac9" /></linearGradient>
    </defs>
    <path d={shape} className="fill-mist" />
    <g clipPath={`url(#${id}-drop)`}>
      <g className="motion-safe:transition-transform motion-safe:duration-700 motion-safe:ease-touch" style={{ transform: `translateY(${69 - .69 * level}px)` }}>
        <path d="M0 6C12 6 18-1 30 2S48 11 64 3v72H0Z" fill={`url(#${id}-water)`} />
        <path d="M0 6C12 6 18-1 30 2S48 11 64 3" fill="none" stroke="#f5fcff" strokeWidth="2" />
      </g>
    </g>
    <path d={shape} fill="none" stroke="currentColor" strokeWidth="2.3" />
    <path d="M16 43q0 9 7 14" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" opacity=".8" />
  </svg>
}

function Plants({ now, records, watered, onWater, onEdit }: { now: Date; records: Plant[]; watered: WateringLog; onWater: (id: string) => void; onEdit: (plant: Plant | null) => void }) {
  const plants = records.map(plant => ({ ...plant, ...plantSchedule(plant, now, watered) }))
  return <section aria-labelledby="plant-title" className="space-y-4">
    <header className="flex items-center justify-between gap-2"><h1 id="plant-title" className={pageHeading}>{tr("Plants")}</h1><Action icon="plus" label={tr("Add plant")} tone="strong" dialog onClick={() => onEdit(null)} /></header>
    <ul className="grid items-start gap-3 md:grid-cols-3">{plants.map((plant, index) => (
      <li key={plant.id} style={stagger(index)} className={`${card} ${arrive} min-w-0 p-3 sm:p-4`}>
        <div className="grid grid-cols-[minmax(64px,88px)_minmax(0,1fr)_auto] items-center gap-2 md:grid-cols-[minmax(0,1fr)_auto]">
          <PlantArt key={String(plant.wateredToday)} tone={plant.tone} className={`w-full rounded-2xl motion-safe:animate-bimi-score md:col-span-2 md:max-h-40 ${plant.due ? 'bg-blush' : 'bg-agenda'}`} />
          <div className="min-w-0">
            <h2 className="min-w-0"><button type="button" onClick={() => onEdit(plant)} aria-label={tf("Edit {0}", plant.name)} aria-haspopup="dialog" className={`${feedback} inline-flex min-h-12 max-w-full items-center gap-1.5 rounded-lg text-left text-lg font-medium hover:text-brand`}><span className="min-w-0 wrap-anywhere">{plant.name}</span><Icon name="edit" size={19} className="text-muted" /></button></h2>{plant.room && <p className="wrap-anywhere text-sm text-muted">{plant.room}</p>}
            <p aria-live="polite" className="text-sm font-medium text-indigo-ink">{plant.wateredToday ? tr("Watered") : plant.due ? tr("Water due") : <time dateTime={keyDate(plant.next)} aria-label={tf("Next watering: {0}", formatDate(plant.next, { day: 'numeric', month: 'long' }))}>{formatDate(plant.next, { day: 'numeric', month: 'short' })}</time>}</p>
          </div>
          <button type="button" onClick={() => onWater(plant.id)} aria-label={plant.wateredToday ? tf("Undo watering {0}", plant.name) : tf("Water {0}", plant.name)} title={plant.wateredToday ? tr("Undo watering") : tr("Water plant")} className={`${roundControl} ${plant.wateredToday ? 'bg-mist' : 'bg-glass'} border border-line hover:bg-mist`}>
            <WaterDrop level={plant.level} />
          </button>
        </div>
      </li>
    ))}</ul>
  </section>
}

function PlantForm({ plant, today, hasHistory, onSave }: { plant: Plant | null; today: string; hasHistory: boolean; onSave: (plant: Plant) => void }) {
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const values = new FormData(event.currentTarget)
    const read = (key: string) => String(values.get(key) ?? '').trim()
    const name = read('name'), cycle = Number(read('cycle'))
    if (!name || !Number.isInteger(cycle) || cycle < 1 || cycle > 365) return
    onSave({ id: plant?.id ?? uid(), name, room: read('room'), cycle, firstWatering: read('firstWatering') || plant?.firstWatering || today, tone: plant?.tone ?? 'sage', light: read('light'), tip: read('tip') })
  }
  return <form onSubmit={submit} className="grid min-w-0 gap-3">
    <label className="grid gap-1 text-sm font-medium">{tr("Plant name")}<input className={field} name="name" required pattern={'.*\\S.*'} maxLength={80} defaultValue={plant?.name} data-initial-focus="" /></label>
    <label className="grid gap-1 text-sm font-medium">{tr("Room") + " "}<span className="sr-only">{tr("(optional)")}</span><input className={field} name="room" maxLength={50} defaultValue={plant?.room} placeholder={tr("e.g. Living room")} /></label>
    <div className="grid min-w-0 gap-3 sm:grid-cols-2">
      <label className="grid min-w-0 gap-1 text-sm font-medium">{tr("Water every (days)")}<input className={field} type="number" name="cycle" min="1" max="365" step="1" required defaultValue={plant?.cycle ?? 7} /></label>
      {!hasHistory && <label className="grid min-w-0 gap-1 text-sm font-medium">{tr("Next watering")}<input className={field} type="date" name="firstWatering" required defaultValue={plant?.firstWatering ?? today} /></label>}
    </div>
    <label className="grid gap-1 text-sm font-medium">{tr("Light") + " "}<span className="sr-only">{tr("(optional)")}</span><input className={field} name="light" maxLength={100} defaultValue={plant?.light} placeholder={tr("e.g. Bright, indirect light")} /></label>
    <label className="grid gap-1 text-sm font-medium">{tr("Care notes") + " "}<span className="sr-only">{tr("(optional)")}</span><textarea className={field} name="tip" rows={2} maxLength={500} defaultValue={plant?.tip} /></label>
    <div className="flex justify-end"><Action icon={plant ? 'check' : 'plus'} type="submit" label={plant ? tr("Save changes") : tr("Add plant")} tone="strong" /></div>
  </form>
}

function LanguageSwitch({ language, onChange }: { language: Language; onChange: (value: Language) => void }) {
  return <div role="group" aria-label={tr('Language')} className="inline-flex rounded-full border border-line bg-glass p-1">{(['en','uk'] as const).map(value => <button key={value} type="button" lang={value} aria-pressed={language === value} onClick={() => onChange(value)} className={`${feedback} rounded-full px-3 py-2 text-xs font-bold ${language === value ? 'bg-lavender text-brand' : 'text-muted'}`}>{value === 'uk' ? 'UA' : 'EN'}</button>)}</div>
}
function MealSuggestions({recipes, fridge, shopping, today, language, onRecipe, onBrowse, onFridge, onShopping, disabled}: {recipes: Entry[]; fridge: Entry[]; shopping: Entry[]; today: string; language: Language; onRecipe: (recipe: Entry) => void; onBrowse: () => void; onFridge: () => void; onShopping: (missing: string[]) => void; disabled: boolean}) {
  const [choices,setChoices] = useState<Partial<Record<MealType,string>>>({})
  const [showSnack,setShowSnack] = useState(false)
  const ranked=rankDailyMeals(recipes,fridge,today,language)
  const types=showSnack ? mealTypes : mealTypes.slice(0,3)
  const available=fridge.some(item=>!item.date || item.date>=today)
  return <section aria-labelledby="meal-suggestions-title" className={`${card} space-y-3 p-3 sm:p-4`}>
    <header className="flex flex-wrap items-center justify-between gap-2"><h2 id="meal-suggestions-title" className="text-xl font-medium tracking-tight">{tr('What to eat today')}</h2><button type="button" className={textAction} onClick={onBrowse}>{tr('All recipes')} <Icon name="arrow" size={17} /></button></header>
    {!available && <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-glass p-3"><p className="text-sm text-muted">{tr('Your fridge has no current ingredients. These ideas need shopping.')}</p><button className={textAction} type="button" onClick={onFridge}>{tr('Open fridge')} <Icon name="arrow" size={17} /></button></div>}
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {types.map((type,index)=>{
        const options=ranked[type]
        if(!options.length) return null
        const current=Math.max(0,options.findIndex(item=>item.recipe.id===choices[type]))
        const suggestion=options[current]
        const {recipe,matched,total,missing,source}=suggestion
        const needs=shoppingNeeds(missing,fridge,shopping,today)
        return <li key={type} className="flex min-w-0 flex-col gap-3 rounded-card border border-line bg-glass p-3 sm:p-4">
          <div className="flex items-center justify-between gap-2"><h3 className="font-medium">{tr(mealTypeLabels[type])}</h3><button type="button" disabled={options.length<2} className={`${textAction} min-h-9`} aria-label={tf('More {0} ideas',tr(mealTypeLabels[type]))} onClick={()=>setChoices(previous=>({...previous,[type]:options[(current+1)%options.length].recipe.id}))}><Icon name="shuffle" size={16}/>{tr('More')}</button></div>
          <button type="button" aria-haspopup="dialog" onClick={()=>onRecipe(recipe)} className={`${feedback} group block w-full min-w-0 text-left focus-visible:outline-brand rounded-xl`}>
            <span className={`${kitchenColors[index]} grid h-36 w-full place-items-center overflow-hidden rounded-xl sm:h-40`}><FoodArt image={foodImage(recipe.name,true,recipe.detail,recipe.instructions)} className="size-full max-w-[210px] motion-safe:transition-transform group-hover:scale-105" /></span>
            <span className="mt-2 flex items-center justify-between gap-2"><span className="min-w-0 break-words font-medium">{recipe.name}</span><Icon name="right" size={18} className="shrink-0 text-muted" /></span>
          </button>
          <div className="flex items-center justify-between gap-1 text-xs text-muted"><span>{source==='saved' ? tr('From your recipes') : tr('New idea')}</span><span className="text-agenda-accent font-semibold">{tf('{0}/{1} ingredients',matched,total)}</span></div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-lavender" aria-hidden="true"><div className="h-full rounded-full bg-agenda-accent" style={{width:`${100*matched/total}%`}} /></div>
          {missing.length ? <div className="space-y-2">
            <p className="text-sm break-words"><span className="font-medium">{tr('Missing:')}</span> <span className="text-muted">{missing.join(', ')}</span></p>
            {needs.length ? <button type="button" disabled={disabled} className={`${secondary} w-full disabled:opacity-50`} onClick={()=>onShopping(missing)}><Icon name="shopping" size={19}/>{tr('Add to shopping')}</button> : <p role="status" className="flex items-center justify-center gap-1.5 rounded-xl bg-agenda p-2 text-sm text-agenda-accent"><Icon name="check" size={17}/>{tr('Already in shopping list')}</p>}
          </div> : <p className="flex items-center gap-1.5 text-sm text-agenda-accent"><Icon name="check" size={17}/>{tr('All ingredients found')}</p>}
        </li>
      })}
    </ul>
    <div className="flex flex-wrap items-center justify-between gap-2"><p className="text-xs text-muted">{tr('Matches ingredient names, not quantities. Check freshness before cooking.')}</p><button type="button" aria-pressed={showSnack} className={textAction} onClick={()=>setShowSnack(value=>!value)}>{tr(showSnack?'Hide snack':'Snack ideas')} <Icon name={showSnack?'down':'plus'} size={16}/></button></div>
  </section>
}

function HomeInsights({ cleaned, chores, bought, shopping, budgetUsed }: { cleaned: number; chores: number; bought: number; shopping: number; budgetUsed: number }) {
  const section = useRef<HTMLElement>(null)
  const [entered, setEntered] = useState(false)
  useEffect(() => {
    if (!section.current || typeof IntersectionObserver === 'undefined') {
      setEntered(true)
      return
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return
      setEntered(true)
      observer.disconnect()
    }, { threshold: 0.25 })
    observer.observe(section.current)
    return () => observer.disconnect()
  }, [])

  const stats = [
    { label: 'Chores', title: 'Chores completed', value: `${cleaned}/${chores}`, percent: chores ? 100 * cleaned / chores : 0, tone: 'bg-agenda/75 text-agenda-accent' },
    { label: 'Shopping', title: 'Shopping items bought', value: `${bought}/${shopping}`, percent: shopping ? 100 * bought / shopping : 0, tone: 'bg-lavender/75 text-brand' },
    { label: 'Budget', title: 'Budget used', value: `${budgetUsed}%`, percent: budgetUsed, tone: 'bg-mist/75 text-indigo-ink' },
  ]
  return <section ref={section} aria-labelledby="insights-title" className={`${card} p-3 sm:p-4`}>
    <h2 id="insights-title" className="text-xl font-medium tracking-tight">{tr("Home analytics")}</h2>
    <dl className="mt-3 grid grid-cols-3 gap-1.5 sm:gap-2">{stats.map((stat, index) => <div key={stat.label} style={{ animationDelay: `${index * 90}ms` }} className={`${stat.tone} flex min-w-0 flex-col items-center gap-1 rounded-2xl py-2 text-center sm:py-3 ${entered ? 'motion-safe:animate-bimi-insight' : ''}`}>
      <dt className="order-2 px-1 text-sm font-medium"><span aria-hidden="true">{tr(stat.label)}</span><span className="sr-only">{tr(stat.title)}</span></dt>
      <dd className="relative grid aspect-square w-[min(100%,4.25rem)] min-w-0 place-items-center tabular-nums sm:w-[min(100%,5.5rem)]">
        <svg aria-hidden="true" viewBox="0 0 80 80" className="absolute inset-0 size-full -rotate-90" fill="none" strokeWidth="5">
          <circle cx="40" cy="40" r="34" stroke="currentColor" strokeOpacity=".2" />
          <circle cx="40" cy="40" r="34" pathLength="100" stroke="currentColor" strokeDasharray={`${Math.min(stat.percent, 100)} 100`} strokeLinecap={stat.percent ? 'round' : 'butt'} data-waiting={!entered} style={{ transitionDelay: `${index * 90}ms` }} className="motion-safe:transition-[stroke-dasharray] motion-safe:duration-700 motion-safe:ease-touch motion-safe:data-[waiting=true]:[stroke-dasharray:0_100] motion-safe:data-[waiting=true]:[stroke-linecap:butt]" />
        </svg>
        <span key={stat.value} className={`relative min-w-0 max-w-[75%] wrap-anywhere text-sm font-semibold leading-tight sm:text-base ${entered ? 'motion-safe:animate-bimi-score' : ''}`} style={{ animationDelay: `${index * 90 + 150}ms` }}>{stat.value}</span>
      </dd>
    </div>)}</dl>
  </section>
}

const moods = [
  { id: 'happy', label: 'Happy', color: '#ffe393', cheeks: '#f5ae5e', mouth: 'M23 31q9 15 18 0' },
  { id: 'loved', label: 'Loved', color: '#ffc9ae', cheeks: '#f0919d', mouth: 'M25 34q7 10 14 0' },
  { id: 'calm', label: 'Calm', color: '#cce8b9', cheeks: '#a0cd91', mouth: 'M26 34q6 5 12 0' },
  { id: 'tired', label: 'Tired', color: '#cfddf4', cheeks: '#aabfe5', mouth: 'M25 35h14' },
  { id: 'sad', label: 'Sad', color: '#dcd2f7', cheeks: '#b9afe5', mouth: 'M24 40q8-12 16 0' },
  { id: 'stressed', label: 'Stressed', color: '#f8bdc8', cheeks: '#eb8e9f', mouth: 'm24 39 5-5 4 3 6-4' },
] as const
type MoodId = typeof moods[number]['id']
type MoodEntry = { mood: MoodId; date: string; note: string; support: boolean }
type MoodLog = Partial<Record<Member, MoodEntry>>

function MoodFace({ mood, className = '' }: { mood: MoodId; className?: string }) {
  const style = moods.find(item => item.id === mood)!
  return <svg aria-hidden="true" viewBox="0 0 64 64" className={className}>
    <rect x="1" y="1" width="62" height="62" rx="16" fill={style.color} />
    <path d="M8 17q0-8 9-8h10" stroke="#fff" strokeOpacity=".55" strokeWidth="2" fill="none" strokeLinecap="round" />
    <ellipse cx="15" cy="34" rx="5.5" ry="3.3" fill={style.cheeks} /><ellipse cx="49" cy="34" rx="5.5" ry="3.3" fill={style.cheeks} />
    {mood === 'loved' ? [22, 42].map(x => <path key={x} d={`M${x} 30c-12-7-5-13 0-8 5-5 12 1 0 8Z`} fill="#a63d58" />)
      : mood === 'tired' || mood === 'calm' ? <path d={mood === 'tired' ? 'M17 25q5 5 10 0m10 0q5 5 10 0' : 'M17 27q5-6 10 0m10 0q5-6 10 0'} fill="none" stroke="#342735" strokeWidth="2.5" strokeLinecap="round" />
        : [22, 42].map(x => <g key={x}><circle cx={x} cy="25" r="5.5" fill="#fff9ee" /><circle cx={x + 1} cy="25.5" r="2.5" fill="#342735" /></g>)}
    {mood === 'sad' && <path d="M43 31c-5 6-5 9 0 9s5-3 0-9Z" fill="#5274b3" />}
    {mood === 'stressed' && <path d="m18 17 8 3m12 0 8-3" stroke="#6f3745" strokeWidth="2.5" strokeLinecap="round" />}
    <path d={style.mouth} fill="none" stroke="#5c3841" strokeWidth="2.7" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
}

function MoodForm({ entry, date, onSave }: { entry?: MoodEntry; date: string; onSave: (value?: MoodEntry) => void }) {
  const [selected, setSelected] = useState<MoodId | undefined>(entry?.mood)
  return <form className="space-y-4" onSubmit={event => {
    event.preventDefault()
    if (!selected) return
    const values = new FormData(event.currentTarget)
    onSave({ mood: selected, date, note: String(values.get('note') ?? '').trim(), support: values.has('support') })
  }}>
    <fieldset>
      <legend className="sr-only">{tr("Choose your mood")}</legend>
      <div className="grid grid-cols-3 gap-2 sm:gap-3">{moods.map(item => <label key={item.id} className="relative block min-w-0 cursor-pointer">
        <input className="peer sr-only" type="radio" name="mood" value={item.id} checked={selected === item.id} onChange={() => setSelected(item.id)} />
        <span className="grid min-h-20 place-items-center gap-1 rounded-2xl border border-line bg-glass p-1.5 text-center text-sm font-medium peer-checked:bg-lavender peer-checked:ring-2 peer-checked:ring-inset peer-checked:ring-brand peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand">
          <MoodFace mood={item.id} className="size-11 sm:size-14" />{tr(item.label)}
        </span>
      </label>)}</div>
    </fieldset>
    <label className="grid gap-1 text-sm font-medium">{tr("Note") + " "}<span className="sr-only">{tr("(optional)")}</span><textarea name="note" rows={2} maxLength={140} defaultValue={entry?.note} className={field} /></label>
    <label className="flex min-h-12 cursor-pointer items-center gap-2 rounded-xl px-1 text-sm font-medium"><input type="checkbox" name="support" defaultChecked={entry?.support} className="size-5 shrink-0 accent-brand" />{tr("I could use some support")}</label>
    <div className="flex flex-wrap justify-end gap-2">
      {entry && <Action icon="trash" label={tr("Clear today’s mood")} onClick={() => onSave()} />}
      <button type="submit" disabled={!selected} aria-label={tr("Save mood")} title={tr("Save mood")} className={`${roundControl} bg-graphite text-white hover:bg-[#453764] disabled:cursor-not-allowed disabled:bg-lavender disabled:text-muted`}><Icon name="check" size={24} /></button>
    </div>
  </form>
}

function MoodCheckIn({ member, date, values, onSave }: { member: Member; date: string; values: MoodLog; onSave: (entry?: MoodEntry) => void }) {
  const members = useContext(PeopleContext)
  const [open, setOpen] = useState<Member | null>(null)
  const todayMood = (id: Member) => values[id]?.date === date ? values[id] : undefined
  const own = todayMood(member)
  const viewed = open ? todayMood(open) : undefined
  const viewedPerson = members.find(person => person.id === open)
  const people = [...members].sort((a, b) => Number(b.id === member) - Number(a.id === member))
  return <section aria-labelledby="mood-title" className={`${card} space-y-3 p-3 sm:p-4`}>
    <div className="flex items-center justify-between gap-2">
      <h2 id="mood-title" className="min-w-0 text-xl font-medium tracking-tight">{tr("Mood check-in")}</h2>
    </div>
    <ul className="grid grid-cols-2 gap-2">{people.map(person => {
      const entry = todayMood(person.id)
      const isOwn = person.id === member
      const mood = moods.find(item => item.id === entry?.mood)?.label ?? (isOwn ? tr("Set mood") : tr("No mood yet"))
      const label = isOwn ? entry ? tr("Edit my mood") : tr("Add my mood") : tf("View {0}’s mood", tr(person.name))
      return <li key={person.id} className="min-w-0"><button type="button" onClick={() => setOpen(person.id)} aria-haspopup="dialog" aria-label={`${label}: ${mood}${entry?.support ? ', could use support' : ''}`} className={`${feedback} group relative grid w-full min-w-0 justify-items-center gap-1 rounded-2xl border border-sheen bg-glass px-2 py-2.5 text-center hover:bg-lavender`}>
        {isOwn && <Icon name={entry ? 'edit' : 'plus'} size={17} className="absolute top-2 right-2 text-muted" />}
        <span className="relative grid size-13 place-items-center">
          {entry ? <MoodFace key={entry.mood} mood={entry.mood} className="size-13 drop-shadow-[0_2px_3px_#2d25412a] motion-safe:animate-bimi-score motion-safe:transition-transform motion-safe:duration-250 motion-safe:group-hover:-rotate-6" /> : <Avatar id={person.id} className="size-12" />}
          {entry?.support && <span className="absolute -right-1 -bottom-0.5 grid size-6 place-items-center rounded-full border border-sheen bg-blush text-brand"><Icon name="heart" size={15} /></span>}
        </span>
        <span className="min-w-0 wrap-anywhere text-sm font-medium">{isOwn ? tr("You") : tr(person.name)}</span>
        <span className="min-w-0 wrap-anywhere text-sm text-muted">{tr(mood)}</span>
      </button></li>
    })}</ul>
    {open === member && <Modal title={tr("How are you feeling today?")} close={() => setOpen(null)} sheet><MoodForm key={date} entry={own} date={date} onSave={entry => { onSave(entry); setOpen(null) }} /></Modal>}
    {viewedPerson && open !== member && <Modal title={`${viewedPerson.name}’s mood`} close={() => setOpen(null)} sheet>
      {viewed ? <div className="space-y-3 rounded-2xl bg-glass p-3">
        <div className="flex items-center gap-2"><MoodFace mood={viewed.mood} className="size-14 shrink-0" /><p className="text-lg font-medium">{tr(moods.find(item => item.id === viewed.mood)?.label)}</p></div>
        {viewed.support && <p className="flex items-center gap-2 text-sm font-medium text-brand"><Icon name="heart" size={20} />{tr("Could use support")}</p>}
        {viewed.note && <p className="wrap-anywhere whitespace-pre-wrap text-base text-muted">{viewed.note}</p>}
      </div> : <p className="text-sm text-muted">{tr("No check-in today.")}</p>}
    </Modal>}
  </section>
}

function SpendingTrend({ expenses, now }: { expenses: Entry[]; now: Date }) {
  const [period, setPeriod] = useState<'week' | 'month'>('month')
  const gradient = useId()
  const days = period === 'week' ? 7 : new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate()
  const start = shiftDay(now, period === 'week' ? -6 : 1 - now.getDate())
  const end = shiftDay(start, days - 1)
  const entriesByDay = new Map<string, number>()
  for (const item of expenses) {
    if (item.date) entriesByDay.set(item.date, (entriesByDay.get(item.date) ?? 0) + (item.amount ?? 0))
  }
  let total = 0
  const series = [0, ...Array.from({ length: days }, (_, index) => total += entriesByDay.get(keyDate(shiftDay(start, index))) ?? 0)]
  const max = Math.max(1, total)
  const points = series.map((value, index) => [12 + 376 * index / days, 129 - 110 * value / max])
  const line = points.map(([x, y]) => `${x},${y}`).join(' ')
  const dayLabel = (date: Date) => formatDate(date, { month: 'short', day: 'numeric' })
  const range = `${dayLabel(start)} – ${dayLabel(end)}`
  return <section aria-labelledby="spending-title" className={`${card} min-w-0 space-y-3 p-4 sm:p-5`}>
    <div className="flex flex-wrap items-center justify-between gap-2"><h2 id="spending-title" className="text-xl font-medium tracking-tight">{tr("Spending trend")}</h2><div className="flex rounded-full bg-glass p-0.5" role="group" aria-label={tr("Spending period")}>{([['week', '7 days'], ['month', 'Month']] as const).map(([key, label]) => <button type="button" key={key} aria-pressed={key === period} onClick={() => setPeriod(key)} className={`${feedback} min-h-12 rounded-full px-3 text-sm font-medium ${key === period ? 'bg-lavender text-indigo-ink' : 'text-muted hover:bg-mist'}`}>{tr(label)}</button>)}</div></div>
    <p key={`${period}-${total}`} className="origin-left break-words text-3xl font-medium tracking-tight text-indigo-ink tabular-nums motion-safe:animate-bimi-score">{money(total)}</p>
    <svg role="img" aria-label={tf("Cumulative spending, {0}: {1}", range, money(total))} viewBox="0 0 400 142" className="block w-full text-indigo-ink">
      <defs><linearGradient id={gradient} x1="0%" y1="0%" x2="0%" y2="100%"><stop stopColor="currentColor" stopOpacity=".32" /><stop offset="1" stopColor="currentColor" stopOpacity=".03" /></linearGradient></defs>
      {[19, 74, 129].map(y => <path key={y} d={`M12 ${y}H388`} className="stroke-line" strokeDasharray="4 6" />)}
      <g key={`${period}-${line}`} className="motion-safe:animate-bimi-plot">
        <polygon points={`12,129 ${line} 388,129`} fill={`url(#${gradient})`} />
        <polyline points={line} fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        <circle cx="388" cy={points.at(-1)?.[1] ?? 129} r="5" fill="currentColor" />
      </g>
    </svg>
    <div className="flex justify-between gap-2 text-sm text-muted"><time dateTime={keyDate(start)}>{dayLabel(start)}</time><time dateTime={keyDate(end)}>{dayLabel(end)}</time></div>
  </section>
}

const kitchenIntro: Record<'recipes' | 'shopping', { image: FoodImage; tone: string }> = {
  recipes: { image: 'toast', tone: 'bg-[#d7c5f5]' },
  shopping: { image: 'basket', tone: 'bg-[#f9ebd4]' },
}

function WeeklyMenu({ start, today, meals, recipes, onWeek, onAdd, onEdit }: {
  start: Date; today: string; meals: Entry[]; recipes: Entry[]
  onWeek: (offset: number) => void; onAdd: (day: string) => void; onEdit: (meal: Entry) => void
}) {
  const end = shiftDay(start, 6)
  const first = keyDate(start), last = keyDate(end)
  const current = today >= first && today <= last
  const year = start.getFullYear() === end.getFullYear() ? undefined : 'numeric'
  const range = `${formatDate(start, { day: 'numeric', month: 'short', year })} – ${formatDate(end, { day: 'numeric', month: 'short', year })}`
  return <section aria-labelledby="weekly-menu" className="space-y-3">
    <div className={`${card} flex flex-wrap items-center justify-between gap-2 px-4 py-2 sm:px-5`}>
      <div>
        <h2 id="weekly-menu" className="sr-only">{tr("Weekly menu")}</h2>
        <p aria-live="polite" className="text-base font-medium">{range}</p>
      </div>
      <div className="flex items-center gap-1">
        <Action icon="left" label={tr("Previous week")} onClick={() => onWeek(-1)} />
        {!current && <Action icon="reset" label={tr("This week")} onClick={() => onWeek(0)} />}
        <Action icon="right" label={tr("Next week")} onClick={() => onWeek(1)} />
      </div>
    </div>
    <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: 7 }, (_, index) => {
        const day = shiftDay(start, index), key = keyDate(day)
        const title = formatDate(day, { weekday: 'long' })
        const items = meals.filter(meal => meal.date === key).sort((a,b)=>(a.mealType ? mealTypes.indexOf(a.mealType) : 4)-(b.mealType ? mealTypes.indexOf(b.mealType) : 4))
        const isToday = key === today
        return <li key={key} style={stagger(index)} className={`${card} ${arrive} flex min-w-0 flex-col gap-2 p-3 sm:min-h-40 ${isToday ? 'ring-1 ring-inset ring-brand' : ''}`}>
          <header className="flex min-h-11 items-center justify-between gap-2">
            <div className="min-w-0">
              <h3 className="break-words text-lg font-medium tracking-tight">{tr(title)}</h3>
              <time dateTime={key} aria-current={isToday ? 'date' : undefined} className="block text-sm text-muted">{formatDate(day, { day: 'numeric', month: 'short' })}{isToday ? ' · Today' : ''}</time>
            </div>
            {items.length > 0 && <Action icon="plus" label={tf("Add meal for {0}", title)} dialog onClick={() => onAdd(key)} />}
          </header>
          {items.length > 0 ? <ul className="space-y-2">{items.map((meal, mealIndex) => {
            const recipe = recipes.find(item => item.id === meal.recipe)
            return <li key={meal.id}>
              <button type="button" aria-haspopup="dialog" onClick={() => onEdit(meal)} className={`${feedback} flex min-h-16 w-full min-w-0 items-center gap-2 rounded-2xl bg-glass p-1.5 text-left hover:bg-lavender`}>
                <FoodArt image={foodImage(recipe?.name ?? meal.name, true, recipe?.detail, recipe?.instructions)} className={`${kitchenColors[(index + mealIndex) % kitchenColors.length]} size-14 shrink-0 rounded-xl`} />
                <span className="min-w-0 flex-1 break-words text-base font-medium">{meal.mealType && <span className="block text-xs text-muted">{tr(mealTypeLabels[meal.mealType])}</span>}{meal.name}</span><Icon name="right" size={21} className="text-muted" />
              </button>
            </li>
          })}</ul> : <button type="button" aria-label={tf("Add meal for {0}", title)} title={tf("Add meal for {0}", title)} aria-haspopup="dialog" onClick={() => onAdd(key)} className={`${feedback} flex min-h-16 flex-1 items-center justify-center rounded-2xl border border-dashed border-muted bg-glass px-3 text-brand hover:bg-lavender focus-visible:outline-brand`}><Icon name="plus" size={24} /></button>}
        </li>
      })}
    </ol>
  </section>
}

const levels = [
  { name: 'Seed', min: 0, colors: ['#f0d3a6', '#ba7b56', '#784732'], shape: 'M77 29C55 22 32 45 32 64c0 16 15 24 29 17 16-8 18-32 16-52Z', detail: 'M45 70q16-10 24-29' },
  { name: 'Spark', min: 15, colors: ['#ffe59a', '#ef9d67', '#925037'], shape: 'M56 19c5 23 13 32 34 37-21 4-29 13-34 37-5-24-13-33-34-37 21-5 29-14 34-37Z', detail: 'M45 55q8-3 11-13' },
  { name: 'Glow', min: 50, colors: ['#fff2ba', '#eca373', '#9b5352'], shape: 'M32 61a24 24 0 1 1 48 0 24 24 0 1 1-48 0Z', detail: 'M42 56a15 15 0 0 1 15-12m0-20v6m32 31h6m-78 0h6m10-23-5-5m51 5 5-5' },
  { name: 'Sunbeam', min: 100, colors: ['#ffe696', '#eea459', '#956036'], shape: 'm56 23 7 12 13-5 1 14 14 3-7 12 8 11-14 4-1 14-13-5-8 12-8-12-13 5-1-14-14-4 8-11-7-12 14-3 1-14 13 5Z', detail: 'M42 59a14 14 0 1 1 28 0 14 14 0 1 1-28 0Z' },
  { name: 'Bloom', min: 150, colors: ['#fcd3e0', '#d679a3', '#904669'], shape: 'M56 39c-16-22-35-8-23 10-23 9-16 31 7 25-1 23 24 25 28 2 23 8 33-14 12-24 13-18-8-33-24-13Z', detail: 'M47 59a9 9 0 1 1 18 0 9 9 0 1 1-18 0Z' },
  { name: 'Golden Hour', min: 225, colors: ['#ffe0a0', '#da885d', '#98573e'], shape: 'M21 66h70q-2 22-35 22T21 66Zm11-7a24 24 0 0 1 48 0Z', detail: 'M37 75h38M56 26v6m-20 1 4 6m36-6-4 6' },
  { name: 'Daybreak', min: 300, colors: ['#fff0b6', '#f0ac82', '#986058'], shape: 'M29 54a27 27 0 1 1 54 0Zm-11 27 25-23 13 13 13-13 25 23q-38 13-76 0Z', detail: 'm42 69-10 9m37-9 10 9' },
  { name: 'Evergreen', min: 400, colors: ['#d4e8b3', '#75ab83', '#3e6a55'], shape: 'm56 21 19 23h-8l14 17H71l16 18H61v11H51V79H25l16-18H31l14-17h-8Z', detail: 'M56 38v39m-11-9 11 6 12-6' },
  { name: 'Radiance', min: 525, colors: ['#ffe8ac', '#ee98a3', '#a2586a'], shape: 'm56 21 25 19 6 24-31 28-31-28 6-24Z', detail: 'm31 40 25 52 25-52M25 64h62M31 40h50m-25-19v19' },
  { name: 'Aurora', min: 650, colors: ['#c6f2d5', '#a999e6', '#625090'], shape: 'M21 67c28 2 31-37 66-36-9 8-12 14-11 19-23-2-27 34-55 32 4-5 4-10 0-15Z', detail: 'M31 74c20-7 25-29 43-31M32 48v10m-5-5h10m46 12v10m-5-5h10' },
  { name: 'North Star', min: 800, colors: ['#fff3c4', '#c1a4f0', '#684f99'], shape: 'm56 16 7 31 19-8-9 18 23 5-23 5 9 18-19-8-7 22-7-22-19 8 9-18-23-5 23-5-9-18 19 8Z', detail: 'M56 43v38M38 62h36' },
  { name: 'Home Legend', min: 1000, colors: ['#ffe5a1', '#d48969', '#884862'], shape: 'M29 84V54H21l35-28 35 28h-8v30q-27 10-54 0Z', detail: 'M56 77c-25-15-12-25 0-15 12-10 25 0 0 15ZM49 21l7-6 7 6' },
] as const
const pointsLabel = (value: number) => value.toLocaleString(locale())

function LevelArt({ level, className }: { level: typeof levels[number]; className: string }) {
  const gradient = useId()
  const [light, shade, ink] = level.colors
  return <svg aria-hidden="true" className={className} viewBox="0 0 112 112">
    <defs><linearGradient id={gradient} x1="15%" y1="0%" x2="80%" y2="100%"><stop stopColor={light} /><stop offset="1" stopColor={shade} /></linearGradient></defs>
    <circle cx="56" cy="55" r="45" fill={light} opacity=".32" />
    <ellipse cx="56" cy="93" rx="34" ry="6" fill={ink} opacity=".14" />
    <path d={level.shape} fill={`url(#${gradient})`} stroke={ink} strokeWidth="2.2" strokeLinejoin="round" />
    <path d={level.detail} fill="none" stroke={ink} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M20 28q4-1 5-5 1 4 5 5-4 1-5 5-1-4-5-5Zm65-4q4-1 5-5 1 4 5 5-4 1-5 5-1-4-5-5Z" fill={shade} />
  </svg>
}

const achievementTracks = [
  { id: 'chores', title: 'Chores', art: 'whisk', tone: 'bg-lavender', unit: 'chores', milestones: [
    [1, 'First Spark'], [3, 'Helping Hand'], [5, 'Little Wins'], [10, 'On a Roll'], [20, 'Go-To Helper'], [35, 'House Rhythm'], [50, 'Steady Hands'], [75, 'Make It Shine'], [100, 'Chore Century'], [150, 'Home MVP'],
  ] },
  { id: 'points', title: 'Points', art: 'ribbon', tone: 'bg-peach', unit: 'pts', milestones: [
    [50, 'Glowing Home'], [100, 'House Hero'], [150, 'In Full Bloom'], [225, 'Golden Glow'], [300, 'Triple Hundred'], [400, 'Bright Side'], [525, 'Past Halfway'], [650, 'Home Aurora'], [800, 'Almost Legendary'], [1000, 'The Big 1,000'],
  ] },
  { id: 'days', title: 'Active days', art: 'berry', tone: 'bg-blush', unit: 'active days', milestones: [
    [2, 'Back Again'], [5, 'Showing Up'], [10, 'Small Steps'], [20, 'Good Habit'], [40, 'Everyday Hero'], [60, 'Quiet Momentum'], [90, 'Part of the Routine'],
  ] },
  { id: 'weeks', title: 'Active weeks', art: 'jam', tone: 'bg-agenda', unit: 'active weeks', milestones: [
    [2, 'Week by Week'], [4, 'Four in the Books'], [8, 'Finding Your Pace'], [16, 'Keeping It Going'], [24, 'Home Season'],
  ] },
] as const

function Points({ member, scores, tasks, history, onProfile, onAdd, onDetails, onEarn, onTemplate, onRemove, onReset }: {
  member: Member; scores: Record<Member, number>; tasks: Entry[]; history: Entry[]
  onProfile: (person: Member) => void; onAdd: () => void; onDetails: (task: Entry) => void; onEarn: (task: Entry) => void
  onTemplate: () => void; onRemove: (id: string) => void; onReset: () => void
}) {
  const members = useContext(PeopleContext)
  const score = scores[member], logs = history.filter(item => item.member === member)
  const level = levels.reduce((index, item, i) => score >= item.min ? i : index, 0)
  const current = levels[level], next = levels[level + 1]
  const percent = next ? 100 * (score - current.min) / (next.min - current.min) : 100
  const [historyOpen, setHistoryOpen] = useState(false)
  const [taskQuery, setTaskQuery] = useState('')
  const normalizedTaskQuery = taskQuery.normalize('NFKC').toLocaleLowerCase().trim()
  const filteredTasks = tasks.filter(task =>
    [task.name, task.instructions ?? '', String(task.amount ?? 0)].some(value => value.normalize('NFKC').toLocaleLowerCase().includes(normalizedTaskQuery)))
  const [open, setOpen] = useState<'levels' | 'achievements' | null>(null)
  const dates = new Set(logs.flatMap(item => item.date ? [item.date] : []))
  const values = { points: score, chores: logs.length, days: dates.size, weeks: new Set([...dates].map(day => keyDate(mondayOf(fromKey(day))))).size }
  const tracks = achievementTracks.map(track => ({
    ...track,
    value: values[track.id],
    badges: track.milestones.map(([target, title]) => ({ title, target, earned: values[track.id] >= target })),
  }))
  const total = tracks.reduce((sum, track) => sum + track.badges.length, 0)
  const unlocked = tracks.reduce((sum, track) => sum + track.badges.filter(item => item.earned).length, 0)
  const badgeProgress = (value: number, target: number, unit: string) => `${pointsLabel(value)}/${pointsLabel(target)} ${tr(target === 1 && unit === 'chores' ? 'chore' : unit)}`
  return <div className="min-w-0 space-y-3 sm:space-y-5">
    <header className="flex min-w-0 flex-wrap items-center justify-between gap-2 sm:gap-3">
      <h1 className={pageHeading}>{tr("Points")}</h1>
      <div role="group" aria-label={tr("Active profile")} className={`${liquid} grid min-w-0 grid-cols-2 gap-1 rounded-card p-1 sm:flex sm:rounded-full`}>
        {members.map(person => <button key={person.id} type="button" aria-pressed={member === person.id} onClick={() => onProfile(person.id)} className={`${control} flex min-w-0 items-center justify-center gap-1.5 rounded-full px-2 text-sm font-medium ${person.id === member ? 'bg-lavender text-brand' : 'hover:bg-glass'}`}><span className="hidden sm:inline-flex"><Avatar id={person.id} className="size-7" /></span><span className="min-w-0 wrap-anywhere">{tr(person.name)}</span></button>)}
      </div>
    </header>
    <div className="grid items-start gap-3 md:grid-cols-[minmax(0,1.08fr)_minmax(0,1fr)] md:gap-4">
      <section aria-label={tr("Points and level")} className={`${liquid} min-w-0 space-y-2 rounded-hero bg-linear-to-br from-peach/75 via-blush/60 to-lavender/75 p-3 motion-safe:animate-bimi-enter md:col-start-1 md:row-start-1 md:flex md:flex-col md:justify-between md:self-stretch md:space-y-4 md:p-5`}>
        <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_minmax(0,84px)] items-center gap-2 px-1 md:grid-cols-[minmax(0,1fr)_minmax(0,.9fr)] md:rounded-card md:bg-glass md:p-3">
          <div className="min-w-0" aria-live="polite" aria-atomic="true">
            <p className="text-sm font-medium text-brand">{tr("Level") + " "}{level + 1} · {tr(current.name)}</p>
            <p key={`${member}-${score}`} className="mt-2 origin-left wrap-anywhere text-[clamp(2rem,7vw,3.5rem)] leading-none font-semibold tracking-[-.06em] tabular-nums motion-safe:animate-bimi-score">{pointsLabel(score)} <span className="text-sm font-medium tracking-normal text-muted"><span aria-hidden="true">{tr("pts")}</span><span className="sr-only">{tr("points")}</span></span></p>
          </div>
          <LevelArt key={`${member}-${level}`} level={current} className="mx-auto w-full max-w-48 motion-safe:animate-bimi-spark" />
        </div>
        <div className="space-y-2 px-1">
          <div className="flex flex-wrap items-center justify-between gap-x-2">
            <p className="text-sm font-medium text-ink">{next ? tf("{0} pts to {1}", pointsLabel(next.min - score), tr(next.name)) : tr("Max level")}</p>
            <button type="button" aria-haspopup="dialog" onClick={() => setOpen('levels')} className={textAction}>{tr("Levels")}<Icon name="right" size={18} /></button>
          </div>
          <div role="progressbar" aria-label={tr("Level progress")} aria-valuenow={Math.round(percent)} className="h-2.5 overflow-hidden rounded-full bg-glass ring-1 ring-line">
            <div className="h-full rounded-full bg-brand motion-safe:transition-[width] motion-safe:duration-500 motion-safe:ease-touch" style={{ width: `${percent}%` }} />
          </div>
        </div>
      </section>
      <section aria-labelledby="points-chores" className={`${card} min-w-0 p-3 md:col-span-2 md:col-start-1 md:row-start-2 md:p-4`}>
        <div className="flex items-center justify-between gap-2"><h2 id="points-chores" className="text-xl font-medium tracking-tight">{tr("Chores")}</h2><Action icon="plus" label={tr("Add chore")} tone="strong" dialog onClick={onAdd} /></div>
        {tasks.length > 0 && <label className="relative mt-3 mb-2 block sm:max-w-md"><span className="sr-only">{tr("Search chores")}</span><Icon name="search" size={19} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted" /><input type="search" value={taskQuery} onChange={e => setTaskQuery(e.target.value)} placeholder={tr("Search chores")} className="min-h-11 w-full rounded-full border border-line bg-canvas pr-3 pl-10 text-base placeholder:text-muted" /></label>}
        {tasks.length ? filteredTasks.length ? <ul aria-label={tr("Point-earning chores")} className="grid gap-2 md:grid-cols-2 xl:grid-cols-3">{filteredTasks.map((task, index) => <li key={task.id} style={stagger(index)} className={`${arrive} flex min-w-0 items-center gap-2 rounded-xl border border-line p-1.5`}>
          <button type="button" onClick={() => onDetails(task)} aria-haspopup="dialog" aria-label={tf("Details for {0}, {1} points", task.name, pointsLabel(task.amount ?? 0))} className={`${feedback} flex min-h-12 min-w-0 flex-1 items-center justify-between gap-2 rounded-xl px-2 text-left hover:bg-lavender`}><span className="min-w-0"><span className="block wrap-anywhere font-medium">{task.name}</span><span className="wrap-anywhere text-sm text-muted">+{pointsLabel(task.amount ?? 0)}{" " + tr("pts")}</span></span><Icon name="right" size={20} className="text-muted" /></button>
          <span className="max-md:[&_button]:bg-lavender max-md:[&_button]:text-brand"><Action icon="stamp" label={tf("Log {0} for {1} points", task.name, task.amount ?? 0)} tone="strong" onClick={() => onEarn(task)} /></span>
        </li>)}</ul> : <p role="status" className="py-4 text-sm text-muted">{tr("No matching chores.") + " "}<button type="button" className={textAction} onClick={() => setTaskQuery('')}>{tr("Clear search")}</button></p> : <EmptyState icon="broom" title={tr(copy.points.empty)} action={tr("Use template")} onAction={onTemplate} />}
      </section>
      <section aria-label={tr("Achievements")} className={`${card} min-w-0 p-2 motion-safe:animate-bimi-enter md:col-start-2 md:row-start-1 md:p-5`}>
        <button type="button" aria-haspopup="dialog" onClick={() => setOpen('achievements')} className={`${feedback} flex min-h-12 w-full items-center gap-2 rounded-xl px-2 text-left hover:bg-glass md:hidden`}><span className="min-w-0 flex-1 wrap-anywhere font-medium">{tr("Achievements")}</span><span className="text-sm text-muted">{unlocked}/{total}</span><Icon name="right" size={22} /></button>
        <div className="hidden flex-wrap items-baseline justify-between gap-x-2 gap-y-1 md:flex">
          <h2 id="achievements-heading" className="min-w-0 wrap-anywhere text-xl font-medium tracking-tight">{tr("Achievements")}</h2>
          <button type="button" aria-label={tf("View all achievements, {0} of {1} unlocked", unlocked, total)} aria-haspopup="dialog" onClick={() => setOpen('achievements')} className={`${control} inline-flex items-center gap-1 rounded-full px-2 text-sm text-muted hover:bg-glass`}>{unlocked}/{total}<Icon name="right" size={18} /></button>
        </div>
        <ul className="mt-3 hidden grid-cols-2 gap-3 md:grid">
          {tracks.map(track => {
            const item = track.badges.find(badge => !badge.earned) ?? track.badges[track.badges.length - 1]
            return <li key={track.id} className="min-w-0 rounded-2xl border border-line bg-glass p-3">
              <div className={`grid place-items-center rounded-xl ${track.tone}`}>
                <AchievementArt key={`${member}-${item.target}-${item.earned}`} title={item.title} earned={item.earned} className="w-full max-w-17 motion-safe:animate-bimi-spark" />
              </div>
              <h3 className="mt-2 wrap-anywhere text-base font-medium">{tr(item.title)}</h3>
              <p className="mt-0.5 text-sm text-muted">{item.earned ? tr("Unlocked") : badgeProgress(track.value, item.target, track.unit)}</p>
            </li>
          })}
        </ul>
      </section>
      <section aria-label={tr("Points history")} className={`${card} min-w-0 p-2 md:col-span-2 md:col-start-1 md:row-start-3 md:p-4`}>
        <button type="button" aria-expanded={historyOpen} aria-controls="points-history" onClick={() => setHistoryOpen(value => !value)} className={`${feedback} flex min-h-12 w-full items-center justify-between gap-2 rounded-xl px-2 text-left font-medium hover:bg-glass md:hidden`}>{tr("Points history")}<Icon name="down" size={22} className={historyOpen ? 'rotate-180' : ''} /></button>
        <div id="points-history" className={`${historyOpen ? 'block' : 'hidden'} md:block`}>
        <div className="flex items-center justify-end gap-2 md:min-h-14 md:justify-between"><h2 id="history-heading" className="hidden min-w-0 wrap-anywhere text-xl font-medium tracking-tight md:block">{tr("Points history")}</h2>{history.length > 0 && <Action icon="reset" label={tr("Reset household points")} dialog onClick={onReset} />}</div>
        {logs.length ? <ul className="divide-y divide-line">{logs.map(item => <li key={item.id} className={`${arrive} flex min-w-0 items-center gap-2 py-1.5`}>
          <div className="min-w-0 flex-1"><p className="wrap-anywhere font-medium">{item.name}</p><p className="wrap-anywhere text-sm text-muted">{item.date && <><time dateTime={item.date}>{formatDate(fromKey(item.date), { day: 'numeric', month: 'short' })}</time> · </>}<span className="font-medium text-brand">+{pointsLabel(item.amount ?? 0)}{" " + tr("pts")}</span></p></div>
          <Action icon="undo" label={tf("Remove points for {0}", item.name)} onClick={() => onRemove(item.id)} />
        </li>)}</ul> : <p className="py-2 text-sm text-muted">{tr("No points earned yet.")}</p>}
        </div>
      </section>
    </div>
    {open === 'levels' && <Modal title={tr("Levels")} close={() => setOpen(null)} sheet>
      <ol className="space-y-1">
        {levels.map((item, i) => <li key={item.min} aria-current={i === level ? 'step' : undefined} className={`grid min-w-0 grid-cols-[3rem_minmax(0,1fr)_auto] items-center gap-2 rounded-xl p-2 text-sm ${i === level ? 'bg-lavender text-brand' : 'bg-glass'}`}>
          <LevelArt level={item} className={`size-12 ${i > level ? "grayscale opacity-60" : ""}`} /><span className="min-w-0 wrap-anywhere font-medium">{item.name}</span><span className="tabular-nums">{pointsLabel(item.min)}{" " + tr("pts")}</span>
        </li>)}
      </ol>
    </Modal>}
    {open === 'achievements' && <Modal title={tf("Achievements · {0}/{1}", unlocked, total)} close={() => setOpen(null)} sheet>
      {tracks.map(track => <section key={track.id} aria-label={tr(track.title)} className="space-y-2">
        <h3 className="font-medium">{tr(track.title)}</h3>
        <ul className="grid gap-2 sm:grid-cols-2">{track.badges.map(item => <li key={item.target} className="flex min-w-0 items-center gap-2 rounded-xl bg-glass p-2">
          <AchievementArt title={item.title} earned={item.earned} className={`size-11 shrink-0 rounded-xl ${item.earned ? track.tone : 'bg-panel grayscale'}`} />
          <div className="min-w-0 flex-1"><p className="wrap-anywhere text-sm font-medium">{tr(item.title)}</p><p className="wrap-anywhere text-sm text-muted">{item.earned ? tf("Unlocked · {0} {1}", pointsLabel(item.target), tr(item.target === 1 ? 'chore' : track.unit)) : badgeProgress(track.value, item.target, track.unit)}</p></div>
        </li>)}</ul>
      </section>)}
    </Modal>}
  </div>
}

function App() {
  const [language, updateLanguage] = useState<Language>(readLanguage)
  const chooseLanguage = (value: Language) => { setLanguage(value); updateLanguage(value) }
  const [storeSending, setStoreSending] = useState(false)
  const [storeNotice, setStoreNotice] = useState('')
  const [tab, setTab] = useState(getTab)
  const [entryOpen, setEntryOpen] = useState(() => isEntryRoute() || !sessionStorage.getItem('bimi-profile'))
  const [initialCache] = useState(() => {
    const cache = readSnapshot<Snapshot>()
    return validHousehold(cache?.snapshot.household) ? cache : null
  })
  const [household, setHousehold] = useState<Household | null>(() => {
    const remembered = readRememberedHousehold<Household>()
    return initialCache?.snapshot.household ?? (validHousehold(remembered) ? remembered : null)
  })
  const [connecting, setConnecting] = useState(false)
  const [sessionFailure, setSessionFailure] = useState('')
  const members = peopleFor(household)
  const connectHousehold = async (key?: string) => {
    if (connecting) return
    if (key !== undefined) {
      setKey(key.trim()); sessionStorage.removeItem('bimi-profile'); setEntryOpen(true); location.hash = 'login'; setFailure('')
    }
    setConnecting(true); setSessionFailure('')
    try {
      const home = await request<Household>('/session')
      if (!validHousehold(home)) throw new Error('Connection unavailable.')
      rememberHousehold(home); setHousehold(home)
    } catch (e) {
      setHousehold(null)
      setSessionFailure(e instanceof Error ? e.message : 'Connection unavailable.')
    } finally { setConnecting(false) }
  }
  useEffect(() => { if (getKey() && !household) void connectHousehold() }, [])
  const [data, setData] = useState(() => initialCache?.snapshot.data ?? emptyData())
  const [watered, setWatered] = useState<WateringLog>(() => initialCache?.snapshot.watered ?? {})
  const [plants, setPlants] = useState<Plant[]>(() => initialCache?.snapshot.plants ?? [])
  const [plantEdit, setPlantEdit] = useState<Plant | null>(null)
  const [member, setMember] = useState<Member>(() => sessionStorage.getItem('bimi-profile') === 'dasha' ? 'dasha' : 'veronika')
  const [moodLog, setMoodLog] = useState<MoodLog>({})
  const [dark, setDark] = useState(() => localStorage.getItem("bimi-theme") === "dark")
  const [now, setNow] = useState(() => new Date())
  const [selected, setSelected] = useState(() => keyDate(now))
  const [menuWeekKey, setMenuWeekKey] = useState<string | null>(null)
  const [mealDate, setMealDate] = useState('')
  const [updateReady, setUpdateReady] = useState(false)
  useEffect(() => {
    const update = () => setUpdateReady(true)
    window.addEventListener('bimi-update-ready', update)
    return () => window.removeEventListener('bimi-update-ready', update)
  }, [])
  const [dialog, setDialog] = useState<'more' | 'profile' | 'chores' | 'expense' | 'limit' | 'event' | 'editor' | 'choreDetails' | 'calendarSettings' | 'plantEditor' | null>(null)
  const [editorList, setEditorList] = useState<EditorList>('menu')
  const [notice, setNotice] = useState('')
  const [editing, setEditing] = useState<Entry | null>(null)
  const [filter, setFilter] = useState<'all' | 'open' | 'done'>('all')
  const [recipeQuery, setRecipeQuery] = useState('')
  const [recipeTypeFilter,setRecipeTypeFilter] = useState<MealType | 'all' | 'uncategorized'>('all')
  const [confirmList, setConfirmList] = useState<List | 'logs' | null>(null)
  const [viewRecipe, setViewRecipe] = useState<Entry | null>(null)
  useEffect(() => {
    const change = () => { setTab(getTab()); setEntryOpen(isEntryRoute() || !sessionStorage.getItem('bimi-profile')); setEditing(null); setDialog(null); setViewRecipe(null); setConfirmList(null) }
    window.addEventListener('hashchange', change)
    const tick = window.setInterval(() => setNow(new Date()), 30000)
    return () => { window.removeEventListener('hashchange', change); window.clearInterval(tick) }
  }, [])
  useEffect(() => { document.documentElement.dataset.theme = dark ? 'dark' : 'light';  localStorage.setItem('bimi-theme', dark ? 'dark' : 'light') }, [dark])
  useEffect(() => { document.documentElement.lang = language }, [language])
  const name = members.find(item => item.id === member)!
  const date = keyDate(now)
  const plantsDue = plants.filter(plant => plantSchedule(plant, now, watered).due).length
  const [loading, setLoading] = useState(true)
  const [hasSnapshot, setHasSnapshot] = useState(Boolean(initialCache))
  const [syncedAt, setSyncedAt] = useState(initialCache?.timestamp ?? 0)
  const [slow, setSlow] = useState(false)
  const [failure, setFailure] = useState('')
  const [needsKey, setNeedsKey] = useState(false)
  const [busy, setBusy] = useState(false)
  const ready = useRef(false)
  const inFlight = useRef<Promise<void> | null>(null)
  const pending = useRef(false)
  const latest = useRef<Data>(initialCache?.snapshot.data ?? emptyData())
  useEffect(() => { warmBackend() }, [])
  useEffect(() => {
    if (!loading) { setSlow(false); return }
    const timer = window.setTimeout(() => setSlow(true), 2500)
    return () => window.clearTimeout(timer)
  }, [loading])
  const refresh = () => {
    if (inFlight.current) return inFlight.current
    const run = async () => {
      const state = await request<Snapshot>(`/state?day=${keyDate(new Date())}`)
      if (!validHousehold(state.household)) throw new Error('Connection unavailable.')
      rememberHousehold(state.household); setHousehold(state.household)
      latest.current = state.data; setData(state.data); setPlants(state.plants); setWatered(state.watered); setMoodLog(state.moods)
      cacheSnapshot(state); setSyncedAt(Date.now()); setHasSnapshot(true)
      ready.current = true; setNeedsKey(false); setLoading(false)
    }
    inFlight.current = run().finally(() => { inFlight.current = null })
    return inFlight.current
  }
  const report = (error: unknown) => {
    const unauthorized = error instanceof ApiError && [401,403].includes(error.status)
    if (unauthorized) { setHousehold(null); clearSnapshot(); setHasSnapshot(false); setData(emptyData()); setPlants([]); setWatered({}); setMoodLog({}); ready.current = false }
    setNeedsKey(unauthorized); setFailure(error instanceof Error ? error.message : 'Connection unavailable.')
  }
  const load = () => {
    if (!getKey()) { setNeedsKey(true); setLoading(false); setFailure('Enter your household access key.'); return }
    if (pending.current) return
    ready.current = false; setNeedsKey(false); setLoading(true); setFailure('')
    void refresh().catch(error => { report(error); setLoading(false) })
  }
  useEffect(() => { if (!entryOpen && household) load() }, [entryOpen, date, household?.id])
  useEffect(() => {
    const online = () => { if (!entryOpen && household && !pending.current) load() }
    // Only update when a human returns to the app or the connection comes back.
    const visible = () => { if (document.visibilityState === 'visible' && Date.now() - syncedAt > 60000) online() }
    window.addEventListener('online', online); document.addEventListener('visibilitychange', visible)
    return () => { window.removeEventListener('online', online); document.removeEventListener('visibilitychange', visible) }
  }, [entryOpen, syncedAt])
  const write = (operation: () => Promise<unknown>) => {
    if (!ready.current || pending.current) { setFailure('Wait for synchronization before making changes.'); return }
    pending.current = true; setBusy(true); setFailure('')
    void (async () => {
      try { await operation(); await refresh() }
      catch (error) { ready.current = false; report(error); try { await refresh() } catch { /* retain last confirmed state */ } }
      finally { pending.current = false; setBusy(false) }
    })()
  }
  const logWatering = (plant: string) => write(() => request('/water', 'POST', { plant, date, watered: !watered[plant]?.includes(date) }))
  const menuWeek = menuWeekKey ? fromKey(menuWeekKey) : mondayOf(now)
  const weekStart = keyDate(menuWeek), weekEnd = keyDate(shiftDay(menuWeek, 6))
  const weekMeals = data.menu.filter(item => item.date && item.date >= weekStart && item.date <= weekEnd)
  const monthExpenses = data.finance.filter(item => item.date?.slice(0, 7) === date.slice(0, 7))
  const total = monthExpenses.reduce((sum, item) => sum + (item.amount ?? 0), 0)
  const percent = Math.round(total / data.limit * 100)
  const pointsFor = (person: Member) => data.logs.reduce((sum, item) => sum + (item.member === person ? item.amount ?? 0 : 0), 0)
  const remaining = data.shopping.filter(item => !item.done).length
  const cleaned = data.chores.filter(item => item.done).length
  const duty = data.calendar.find(item => item.date === date && item.member)?.member
  const go = (id: Tab) => {
    if (tab !== id) location.hash = id
    setTab(id); setDialog(null); setEditing(null); setNotice('')
    if (!(tab === 'food' || isFoodTab(tab)) || !isFoodTab(id)) window.scrollTo(0, 0)
    if (dialog === 'more') requestAnimationFrame(() => document.getElementById('main')?.focus())
  }
  const closeEvent = () => { setDialog(null); setEditing(null) }
  const openEvent = (day: string, item: Entry | null = null) => {
    setSelected(day); setEditing(item); setDialog('event')
  }
  const openEditor = (list: EditorList, item: Entry | null = null, day = '') => {
    if (list === 'menu') setMealDate(day || (date >= weekStart && date <= weekEnd ? date : weekStart))
    setEditorList(list); setEditing(item); setDialog('editor')
  }
  const selectProfile = (id: Member) => {
    sessionStorage.setItem('bimi-profile', id); setMember(id); setTab('dashboard'); setEntryOpen(false)
    location.hash = 'dashboard'
    requestAnimationFrame(() => document.getElementById('main')?.focus())
  }
  const forgetDevice = () => {
    clearCredentials(); sessionStorage.removeItem('bimi-profile')
    location.hash = 'login'; location.reload()
  }
  const returnToEntry = () => {
    setDialog(null); setEntryOpen(true)
    location.hash = 'login'
    window.scrollTo(0, 0)
    requestAnimationFrame(() => document.getElementById('entry-title')?.focus())
  }
  const mutate = (list: List | 'chores' | 'logs', fn: (items: Entry[]) => Entry[]) => write(async () => {
    const before = latest.current[list], after = fn(before)
    const previous = new Map(before.map(item => [item.id,item]))
    const remaining = new Set(after.map(item => item.id))
    const deleted = before.filter(item => !remaining.has(item.id))
    const added = after.filter(item => !previous.has(item.id))
    if (deleted.length > 1) {
      for (let i=0;i<deleted.length;i+=100) await request(`/entries/${list}/batch`, 'POST', {delete: deleted.slice(i,i+100).map(item => item.id)})
    } else if (deleted.length) await request(`/entries/${list}/${deleted[0].id}`, 'DELETE')
    if (added.length > 1 && list !== 'logs') {
      for (let i=0;i<added.length;i+=100) await request(`/entries/${list}/batch`, 'POST', {create: added.slice(i,i+100)})
    } else for (const item of added) await request(`/entries/${list}`, 'POST', item)
    for (const item of after) {
      const old = previous.get(item.id)
      if (old && JSON.stringify(old) !== JSON.stringify(item)) await request(`/entries/${list}/${item.id}`, 'PUT', item)
    }
  })
  const toggle = (list: List | 'chores', id: string) => mutate(list, items => items.map(item => item.id === id ? { ...item, done: !item.done } : item))
  const remove = (list: List | 'chores' | 'logs', id: string) => mutate(list, items => items.filter(item => item.id !== id))
  const template = (list: 'points' | 'chores') => mutate(list, items => [...items, ...choreTemplates.filter(task => !items.some(item => item.name === task.name)).map(task => list === 'points' ? { ...task, id: uid() } : { id: uid(), name: task.name })])
  const earnPoints = (item: Entry) => mutate('logs', logs => [{ ...item, id: uid(), taskId: item.id, member, date }, ...logs])
  const schedule = (mode: 'daily' | 'three' | 'weekly' | 'saturday') => {
    const start = fromKey(selected)
    const days = Array.from({ length: 28 }, (_, i) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + i, 12))
      .filter((day, i) => mode === 'saturday' ? day.getDay() === 6 : i % (mode === 'daily' ? 1 : mode === 'three' ? 3 : 7) === 0)
    mutate('calendar', items => [...items, ...days.map((day, i): Entry => ({ id: uid(), name: 'Duty', date: keyDate(day), member: members[i % members.length].id })).filter(day => !items.some(item => item.member && item.date === day.date))])
    setNotice('')
    setDialog(null)
  }
  const save = (e: FormEvent<HTMLFormElement>, list: List | 'chores', existing?: Entry | null) => {
    e.preventDefault()
    const form = e.currentTarget, values = new FormData(form)
    const text = String(values.get('name') ?? '').trim()
    if (!text) return
    const recipe = String(values.get('recipe') || '')
    const mealType = values.get('mealType') as MealType | null
    if ((list==='recipes' || list==='menu') && (!mealType || !mealTypes.includes(mealType))) return
    const item: Entry = { id: existing?.id ?? uid(), name: text, date: String(values.get('date') ?? (list === 'calendar' ? selected : date)) || undefined, time: String(values.get('time') || '') || undefined, member: (values.get('member') as Member | null) || (list === 'calendar' ? undefined : member), detail: String(values.get('detail') ?? '').trim(), instructions: String(values.get('instructions') ?? '').trim(), recipe, ...(mealType && mealTypes.includes(mealType) ? {mealType} : {}), amount: Number(values.get('amount') ?? 0), done: existing?.done }
    mutate(list, items => existing ? items.map(other => other.id === item.id ? item : other) : [...items, item])
    if (list === 'calendar') setSelected(item.date!)
    if (list === 'menu' && item.date && (item.date < weekStart || item.date > weekEnd)) {
      setMenuWeekKey(keyDate(mondayOf(fromKey(item.date))))
      setNotice('')
    }
    form.reset(); setEditing(null); if (dialog === 'expense' || dialog === 'event' || dialog === 'editor') setDialog(null)
  }
  const addMissingToShopping = (missing: string[]) => mutate('shopping', items => {
    const needed=shoppingNeeds(missing,latest.current.fridge,items,date)
    return [...items,...needed.map(name=>({id:uid(),name}))]
  })
  const generateShopping = () => {
    const ingredients = weekMeals.flatMap(item => data.recipes.find(recipe => recipe.id === item.recipe)?.detail?.split(/(?<!\d),|,(?!\d)|[;\n]+/) ?? []).map(item => item.trim()).filter(Boolean)
    const needed=shoppingNeeds(ingredients,data.fridge,data.shopping,date)
    if(needed.length) addMissingToShopping(needed)
    setNotice(needed.length ? '' : 'No new ingredients to add.')
  }
  const form = (list: List | 'chores', existing?: Entry | null) => <form key={`${list}-${existing?.id ?? (list === 'calendar' ? selected : 'new')}`} onSubmit={e => save(e, list, existing)} className="grid gap-4">
    {list === 'recipes' ? <RecipeFields existing={existing} /> : list === 'menu' ? <MenuMealFields existing={existing} recipes={data.recipes} /> : list === 'fridge' || list === 'shopping' ? <FoodNameInput label={tr(copy[list].label)} initialName={existing?.name} /> : <label className="grid gap-1 text-sm font-medium">{tr(copy[list].label)}<input className={field} name="name" required maxLength={120} defaultValue={existing?.name} data-initial-focus={list === 'chores' ? undefined : ''} /></label>}
    {(list === 'finance' || list === 'points') && <label className="grid gap-1 text-sm font-bold">{list === 'finance' ? tr("Amount (₴)") : tr("Points")}<input className={field} type="number" name="amount" min={list === 'finance' ? '0.01' : '1'} step={list === 'finance' ? '0.01' : '1'} max="1000000" required defaultValue={existing?.amount} /></label>}
    {list === 'points' && <label className="grid gap-1 text-sm font-medium">{tr("Notes (optional)")}<textarea className={field} name="instructions" rows={3} maxLength={500} defaultValue={existing?.instructions} /></label>}
    {(['calendar', 'menu', 'fridge', 'finance'] as string[]).includes(list) && <label className="grid gap-1 text-sm font-bold">{list === 'fridge' ? tr("Use by") : tr("Date")}<input className={field} type="date" name="date" required={list !== 'fridge'} defaultValue={existing?.date || (list === 'calendar' ? selected : list === 'menu' ? mealDate : list === 'fridge' ? '' : date)} /></label>}
    {list === 'calendar' && <label className="grid gap-1 text-sm font-medium">{tr("Time")}<input className={field} type="time" name="time" defaultValue={existing?.time} /></label>}
    {(list === 'calendar' || list === 'finance') && <label className="grid gap-1 text-sm font-bold">{list === 'calendar' ? tr("Duty") : tr("Paid by")}<select className={field} name="member" defaultValue={existing?.member ?? (list === 'calendar' ? '' : member)}>{list === 'calendar' && <option value="">{tr("No duty assigned")}</option>}{members.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>}
    <div className="flex flex-wrap justify-between gap-2">
      {existing && <Action icon="trash" label={tf("Delete: {0}", existing.name)} onClick={() => { remove(list, existing.id); closeEvent() }} />}
      {list === 'menu' && data.recipes.filter(item => item.id === existing?.recipe).map(recipe => <Action key={recipe.id} icon="recipes" label={tf("View recipe: {0}", recipe.name)} dialog onClick={() => { closeEvent(); setViewRecipe(recipe) }} />)}
      <div className="ml-auto"><Action type="submit" tone="strong" icon={existing ? 'check' : 'plus'} label={existing ? tr("Save") : tr(copy[list].add)} /></div>
    </div>
  </form>
  const notifyStore = async () => {
    if (!household?.telegram || storeSending || !ready.current) return
    setStoreSending(true); setStoreNotice('')
    try {
      await request('/store-alert/' + member, 'POST')
      setStoreNotice('Telegram notification sent.')
    } catch (error) {
      setStoreNotice(error instanceof Error ? error.message : 'Could not send the Telegram notification.')
    } finally { setStoreSending(false) }
  }
  const kitchen = (list: KitchenTab) => {
    const grouped = isFoodTab(list)
    const items = list === 'recipes'
      ? data.recipes.filter(item => (recipeTypeFilter==='all' || (recipeTypeFilter==='uncategorized' ? !item.mealType : item.mealType===recipeTypeFilter)) && `${item.name} ${item.detail ?? ''}`.toLowerCase().includes(recipeQuery.trim().toLowerCase()))
      : list === 'shopping' ? data.shopping.filter(item => filter === 'all' || !!item.done === (filter === 'done')) : data[list]
    const edit = (item: Entry) => openEditor(list, item)
    const resetFilter = list === 'recipes' && (!!recipeQuery.trim() || recipeTypeFilter!=='all') && !!data.recipes.length
      ? () => {setRecipeQuery('');setRecipeTypeFilter('all')}
      : list === 'shopping' && filter !== 'all' && !!data.shopping.length ? () => setFilter('all') : undefined
    const randomRecipe = () => {
      if (data.recipes.length) setViewRecipe(data.recipes[Math.floor(Math.random() * data.recipes.length)])
      else openEditor('recipes')
    }
    return <section>
      <div className="mb-3 flex items-center justify-between gap-2 sm:mb-5">
        <h1 className={pageHeading}>{grouped ? tr("Food") : tr(moduleById(list).title)}</h1>
        <div className="flex shrink-0 items-center gap-1">
          {list === 'shopping' && household?.telegram && <button type="button" className={roundLink} aria-label={tr('I’m at the store')} title={tr('I’m at the store')} disabled={storeSending || !ready.current} aria-busy={storeSending} onClick={notifyStore}><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-6"><path d="m3 10 18-7-5 18-5-8-8-3Zm8 3 10-10"/></svg></button>}
          {list === 'recipes' && data.recipes.length > 0 && <Action icon="shuffle" label={tr("Surprise me")} dialog onClick={randomRecipe} />}
          {list === 'menu' && weekMeals.some(meal => data.recipes.some(recipe => recipe.id === meal.recipe && recipe.detail)) && <Action icon="shopping" label={tr("Add this week’s ingredients to shopping")} onClick={generateShopping} />}
          <Action icon="plus" label={tr(copy[list].add)} tone="strong" dialog onClick={() => openEditor(list)} />
        </div>
      </div>
      {grouped && <nav aria-label={tr("Food sections")} className="mb-4 flex flex-wrap gap-1.5 sm:mb-6">
        {foodTabs.map(id => <a key={id} href={href(id)} aria-current={list === id ? 'page' : undefined} onClick={e => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; e.preventDefault(); go(id) }} className={`${feedback} inline-flex min-h-12 items-center gap-1.5 rounded-full px-3 text-sm font-medium ${list === id ? 'bg-graphite text-white focus-visible:outline-brand' : `${liquid} hover:bg-agenda`}`}>{id === 'fridge' && <Icon name="fridge" size={17} />}{tr(moduleById(id).title)}</a>)}
      </nav>}
      <section aria-label={tr(moduleById(list).title)} className="space-y-3">
        {list === 'recipes' && <label className="relative block sm:max-w-sm"><span className="sr-only">{tr("Search recipes")}</span><Icon name="search" size={19} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted" /><input type="search" value={recipeQuery} onChange={e => setRecipeQuery(e.target.value)} placeholder={tr("Search recipes")} className="min-h-11 w-full rounded-full border border-line bg-canvas pr-3 pl-10 text-base placeholder:text-muted" /></label>}
        {list === 'recipes' && <div role="group" aria-label={tr('Meal type')} className="flex flex-wrap gap-1.5">{(['all',...mealTypes,'uncategorized'] as const).map(type=><button key={type} type="button" className={`${secondary} min-h-9 px-3 ${recipeTypeFilter===type?'border-brand bg-lavender text-brand':''}`} aria-pressed={recipeTypeFilter===type} onClick={()=>setRecipeTypeFilter(type)}>{tr(type==='all'?'All':type==='uncategorized'?'Uncategorized':mealTypeLabels[type])}</button>)}</div>}
        {list === 'shopping' && <div className="flex flex-wrap gap-1.5" role="group" aria-label={tr("Shopping filter")}>{([['all', 'All'], ['open', 'To buy'], ['done', 'Bought']] as const).map(([id, label]) => <button key={id} type="button" className={`${kitchenChip} ${filter === id ? 'border-transparent bg-lavender text-brand' : ''}`} aria-pressed={filter === id} onClick={() => setFilter(id)}>{tr(label)}</button>)}</div>}
        {list === 'shopping' && storeNotice && <p role="status" className="rounded-xl bg-glass p-2 text-sm text-muted">{tr(storeNotice)}</p>}
        {notice && <p className="rounded-xl bg-lime-glass p-3 text-sm font-semibold" role="status">{tr(notice)}</p>}
        {list === 'fridge' ? <FridgeShelves items={items} onEdit={edit} /> : list === 'menu' ? <WeeklyMenu start={menuWeek} today={date} meals={weekMeals} recipes={data.recipes} onWeek={offset => { setMenuWeekKey(offset === 0 ? null : keyDate(shiftDay(menuWeek, offset * 7))); setNotice('') }} onAdd={day => openEditor('menu', null, day)} onEdit={edit} /> : !items.length ? <div key={`empty-${list}-${filter}`} className={`${kitchenIntro[list].tone} ${arrive} flex items-center gap-3 rounded-card p-3 text-[#262323] sm:p-4`}>
          <FoodArt image={kitchenIntro[list].image} className="size-20 shrink-0 sm:size-24" />
          <p className="min-w-0 flex-1 break-words text-base font-medium">{resetFilter ? tr("No matches") : tr(copy[list].empty)}</p>
          {resetFilter && <Action icon="close" label={tr("Reset filter")} onClick={resetFilter} />}
        </div> : list === 'recipes' ? <ul className="grid grid-cols-2 gap-3 sm:gap-5">
          {items.map((item, index) => <li key={item.id} style={stagger(index)} className={`${arrive} min-w-0`}>
            <button type="button" onClick={() => setViewRecipe(item)} aria-haspopup="dialog" className={`${feedback} group block w-full rounded-[20px] text-left`}>
              <span className={`${kitchenColors[index % kitchenColors.length]} grid aspect-[1.18] place-items-center rounded-card sm:aspect-[1.65]`}><FoodArt image={foodImage(item.name, true, item.detail, item.instructions)} className="size-[95%] motion-safe:transition-[scale,rotate] motion-safe:duration-300 motion-safe:ease-touch motion-safe:group-hover:scale-105 motion-safe:group-hover:-rotate-2 motion-safe:group-focus-visible:scale-105" /></span>
              <span className="mt-2 block break-words px-1 text-base font-medium sm:text-xl">{item.name}</span>{item.mealType && <span className="block px-1 text-xs text-muted">{tr(mealTypeLabels[item.mealType])}</span>}
            </button>
          </li>)}
        </ul> : <ul key={`${list}-${filter}`} className="grid gap-2.5 sm:gap-3">
          {items.map((item, index) => {
            const tone = kitchenColors[(index + 3) % kitchenColors.length]
            return <li key={item.id} style={stagger(index)} className={`${tone} ${arrive} flex min-w-0 items-center gap-2 rounded-[20px] p-2 text-[#27212b] sm:gap-3 sm:p-3`}>
              <div className="grid h-[68px] w-16 shrink-0 place-items-center rounded-2xl bg-white/45 sm:h-[82px] sm:w-[100px]"><FoodArt image={foodImage(item.name)} className="size-full" /></div>
              <div className="min-w-0 flex-1 [&_label_span:first-of-type]:border-[#62516c] [&_label_span:last-child]:text-[#332639]"><CheckRow item={item} onToggle={() => toggle('shopping', item.id)} /></div><span className="[&_button]:text-[#382a45] [&_button:hover]:bg-white/65"><Action icon="trash" label={tf("Delete: {0}", item.name)} onClick={() => remove(list, item.id)} /></span>
            </li>
          })}
        </ul>}
        {list === 'shopping' && data.shopping.length > 0 && <div className="flex justify-end border-t border-line pt-3">
          <button type="button" aria-haspopup="dialog" aria-label={tr("Clear all shopping items")} title={tr("Clear all shopping items")} onClick={() => setConfirmList('shopping')} className={`${roundControl} border ${dark ? 'border-rose-400/35 bg-rose-950 text-rose-100 hover:bg-rose-900' : 'border-rose-200 bg-rose-50 text-rose-900 hover:bg-rose-100'}`}>
            <Icon name="trash" size={24} />
          </button>
        </div>}
        {list === 'menu' && data.menu.length > 0 && <div className="flex justify-end"><Action icon="trash" label={tr("Clear all planned meals")} dialog onClick={() => setConfirmList('menu')} /></div>}
      </section>
    </section>
  }
  const budgetOverview = () => <div className="space-y-3">
    <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">{([
      { label: 'Spent', value: total, icon: 'wallet' },
      { label: 'Monthly limit', value: data.limit, icon: 'settings' },
      { label: total > data.limit ? tr("Over budget") : tr("Remaining"), value: Math.abs(data.limit - total), icon: 'chart' },
    ] as const).map((stat, index) => <div key={stat.label} className={`${card} min-w-0 p-3 sm:p-4 ${index === 2 ? 'col-span-2 sm:col-span-1' : ''}`}><span className="mb-2 grid size-11 place-items-center rounded-2xl bg-lavender text-indigo-ink"><Icon name={stat.icon} size={24} /></span><dt className="text-sm text-muted">{tr(stat.label)}</dt><dd className="mt-1 break-words text-2xl font-medium tracking-tight text-indigo-ink tabular-nums sm:text-3xl">{money(stat.value)}</dd></div>)}</dl>
    <div className="grid items-start gap-3 md:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
      <SpendingTrend expenses={data.finance} now={now} />
      <div className="space-y-3">
        <section className="grid grid-cols-[minmax(0,1fr)_6rem] items-center gap-2 rounded-card border border-sheen bg-linear-to-br from-[#343e85]/95 to-[#182353]/95 p-4 text-white shadow-liquid">
          <div><p className="text-sm text-[#e0e5ff]">{formatDate(now, { month: 'long' })}</p><h2 className="mt-1 text-xl font-medium">{tr("Budget used")}</h2></div>
          <div role="progressbar" aria-label={tr("Budget used")} aria-valuenow={Math.min(percent, 100)} aria-valuetext={`${percent}%`} className="relative grid size-24 place-items-center">
            <svg aria-hidden="true" viewBox="0 0 96 96" className="absolute inset-0 size-full -rotate-90" fill="none" strokeWidth="8"><circle cx="48" cy="48" r="41" stroke="#ffffff42" /><circle cx="48" cy="48" r="41" pathLength="100" stroke="#bbc2ff" strokeDasharray={`${Math.min(percent, 100)} 100`} strokeLinecap={percent > 0 ? 'round' : 'butt'} /></svg>
            <span key={percent} className="relative max-w-[70px] break-all px-1 text-center text-sm font-medium tabular-nums motion-safe:animate-bimi-score">{percent}%</span>
          </div>
        </section>
        <section className={`${card} space-y-2 p-4`}><h2 className="text-base font-medium">{tr("Contributions")}</h2>{members.map(person => <div key={person.id} className="flex items-center gap-2 text-sm"><Avatar id={person.id} /><span>{tr(person.name)}</span><strong className="ml-auto break-words text-right">{money(monthExpenses.filter(item => item.member === person.id).reduce((sum, item) => sum + (item.amount ?? 0), 0))}</strong></div>)}</section>
      </div>
    </div>
  </div>
  const currentModule = moduleById(tab)
  const entryAppearance = {language, chooseLanguage, dark, toggleTheme: () => setDark(value=>!value)}
  if (!household || needsKey) return <AccessScreen {...entryAppearance} needsKey={!getKey() || needsKey || connecting && !household && !sessionFailure} failure={sessionFailure || failure} connecting={connecting} onConnect={key=>{setNeedsKey(false);void connectHousehold(key)}} onRetry={()=>void connectHousehold()} onBack={forgetDevice} />
  if (entryOpen) return <PeopleContext.Provider value={members}><EntryScreen onChoose={selectProfile} onChangeHome={forgetDevice} {...entryAppearance} /></PeopleContext.Provider>
  if (!hasSnapshot && !loading && failure) return <AccessScreen {...entryAppearance} needsKey={false} failure={failure} onConnect={()=>{}} onRetry={load} onBack={forgetDevice} />
  const profileButton = <button type="button" onClick={() => setDialog('profile')} aria-haspopup="dialog" aria-label={tf("Profile — {0}", name.name)} title={tr("Profile")} className={roundLink}><Avatar id={member} className="size-12 text-base" /></button>
  return <PeopleContext.Provider value={members}><div className="min-h-dvh" aria-busy={busy}>
    <main id="main" tabIndex={-1} className={`mx-auto w-full ${pageLayout(tab)} space-y-4 px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-[calc(6rem+env(safe-area-inset-bottom))] sm:space-y-5 sm:px-6 sm:pt-[max(1.5rem,env(safe-area-inset-top))] ${handsetSideInsets} handset:pt-[max(3rem,calc(env(safe-area-inset-top)_+_1.25rem))]!`}>
        {updateReady && <p role="status" className="rounded-xl bg-lavender p-3 text-sm">{tr("Bimi has a new version.") + " "}<button type="button" className={textAction} onClick={() => location.reload()}>{tr("Reload")}</button></p>}
        {loading && <p role="status" className="rounded-xl bg-lavender p-3 text-sm">{hasSnapshot ? tf("Last synced {0}. Updating — read only.", new Date(syncedAt).toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'})) : slow ? tr("Connecting to the server. The free server may need about a minute to wake up.") : tr("Connecting to your household…")}</p>}
        {!loading && hasSnapshot && !ready.current && <p role="status" className="rounded-xl bg-lavender p-3 text-sm">{tr("Last confirmed data · read only until the server reconnects.")}</p>}
        {failure && <p role="alert" className="rounded-xl bg-blush p-3">{tr(failure)} <button className={textAction} onClick={load}>{tr("Refresh")}</button></p>}{busy && <p role="status" className="text-sm text-muted">{tr("Saving…")}</p>}
        {loading && !hasSnapshot ? <Skeleton dashboard={tab === 'dashboard'} /> : tab === 'dashboard' ? <>
          <h1 className="min-w-0 text-[clamp(1.35rem,6vw,2.25rem)] leading-snug font-medium tracking-tight">{tr("Hi,") + " "}<span className="break-words">{tr(name.greeting)}!</span></h1>
          <div className={`${arrive} grid gap-3 md:grid-cols-2 md:items-stretch`}>
            <a href={href('food')} onClick={e => { e.preventDefault(); go('food') }} className={`${feedback} grid min-h-[156px] grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)] items-center rounded-hero border border-sheen bg-linear-to-br from-lavender/90 via-blush/70 to-peach/75 px-5 shadow-liquid hover:outline hover:outline-brand sm:px-7`}>
              <span className="grid justify-items-start gap-2 text-3xl font-medium tracking-tight sm:text-4xl">{tr("Food")}<Icon name="arrow" size={28} /></span>
              <FoodArt image="toast" className="mx-auto h-[156px] max-w-full sm:h-[204px]" />
            </a>
            <a href={href('plants')} onClick={e => { e.preventDefault(); go('plants') }} className={`${feedback} ${card} grid min-h-28 grid-cols-[minmax(0,1fr)_minmax(90px,34%)] items-center gap-1 px-4 hover:outline hover:outline-brand sm:px-6`}>
              <span className="space-y-1"><span className="flex flex-wrap items-center gap-2 text-xl font-medium">{tr("Plants")}<Icon name="arrow" size={25} /></span>{plantsDue > 0 && <span className="flex items-center gap-1 text-sm text-muted"><Icon name="water" size={16} />{plantsDue}{" " + tr("to water")}</span>}</span>
              <PlantArt tone="sage" className="ml-auto h-28 max-w-full sm:h-32" />
            </a>
          </div>
          <nav aria-label={tr("Quick access")} className="grid gap-3">
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">{shortcuts.map(moduleById).map((item, index) => {
              const value = item.id === 'calendar' ? formatDate(now, { day: 'numeric', month: 'short' }) : item.id === 'shopping' ? remaining : item.id === 'finance' ? money(total) : pointsFor(member)
              return <li key={item.id} style={stagger(index)} className={`${arrive} min-w-0`}><a href={href(item.id)} onClick={e => { e.preventDefault(); go(item.id) }} className={`${feedback} ${liquid} group flex h-full flex-col gap-2 rounded-card p-2 hover:outline hover:outline-brand sm:p-2.5`}>
                <SectionArt id={item.id} className={`${item.color} aspect-[1.5] w-full rounded-2xl motion-safe:transition-transform motion-safe:duration-250 motion-safe:ease-touch motion-safe:group-hover:-translate-y-0.5 sm:aspect-[1.6]`} />
                <span className="px-1 text-sm font-medium">{tr(item.title)}</span>
                <span className="min-w-0 break-words px-1 pb-1 text-xl font-medium tracking-tight tabular-nums sm:text-2xl">{value}</span>
              </a></li>
            })}</ul>
          </nav>
          <button type="button" aria-haspopup="dialog" onClick={() => setDialog('chores')} className={`${feedback} ${card} flex min-h-14 w-full flex-wrap items-center gap-x-2 gap-y-1 px-3 py-2 text-left hover:bg-peach sm:px-4`}>
            <Icon name="broom" size={20} /><span className="mr-auto font-medium">{tr("Checklist")}</span><span className="sr-only">{tr("Duty:") + " "}{tr(members.find(person => person.id === duty)?.name)}</span>{duty && <Avatar id={duty} className="size-6" />}<span className="text-sm text-muted tabular-nums" aria-label={`${cleaned} of ${data.chores.length} done`}>{cleaned}/{data.chores.length}</span><Icon name="right" size={17} />
          </button>
          <HomeInsights cleaned={cleaned} chores={data.chores.length} bought={data.shopping.length - remaining} shopping={data.shopping.length} budgetUsed={percent} />
          {!loading && ready.current && <MoodCheckIn key={member} member={member} date={date} values={moodLog} onSave={entry => write(() => entry ? request('/mood', 'PUT', { ...entry, member }) : request(`/mood/${member}/${date}`, 'DELETE'))} />}
          <MealSuggestions recipes={data.recipes} fridge={data.fridge} shopping={data.shopping} today={date} language={language} onRecipe={setViewRecipe} onBrowse={() => go('recipes')} onFridge={() => go('fridge')} onShopping={addMissingToShopping} disabled={busy || !ready.current} />
        </> : tab === 'plants' ? <Plants now={now} records={plants} watered={watered} onWater={logWatering} onEdit={plant => { setPlantEdit(plant); setDialog('plantEditor') }} /> : tab === 'food' ? kitchen('menu') : isKitchenTab(tab) ? kitchen(tab) : tab === 'calendar' ? <>
          <Calendar now={now} chosen={selected} select={setSelected} events={data.calendar} add={openEvent} edit={item => openEvent(item.date ?? selected, item)} settings={() => setDialog('calendarSettings')} notice={notice} />
        </> : tab === 'points' ? <Points member={member} scores={{ veronika: pointsFor('veronika'), dasha: pointsFor('dasha') }} tasks={data.points} history={data.logs}
          onProfile={setMember} onAdd={() => openEditor('points')} onDetails={item => { setEditing(item); setDialog('choreDetails') }}
          onEarn={earnPoints}
          onTemplate={() => template('points')} onRemove={id => remove('logs', id)} onReset={() => setConfirmList('logs')} />
        : <>
          <header className="flex items-center gap-1"><h1 className={`${pageHeading} mr-auto`}>{tr(currentModule.title)}</h1><Action icon="settings" label={tr("Edit budget limit")} dialog onClick={() => setDialog('limit')} /><Action icon="plus" label={tr("Add expense")} tone="strong" dialog onClick={() => setDialog('expense')} /></header>
          {budgetOverview()}
          {data.finance.length ? <>
            <ul aria-label={tr("Transactions")} className={`${card} divide-y divide-line px-3 sm:px-4`}>{[...data.finance].reverse().map(item => <li key={item.id} className="flex min-h-16 items-center py-2"><div className="min-w-0"><p className="break-words text-base font-medium">{item.name}</p><p className="break-words text-sm text-muted">{money(item.amount ?? 0)} · {tr(members.find(person => person.id === item.member)?.name)}</p></div></li>)}</ul>
            <div className="flex justify-end"><Action icon="trash" label={tr("Clear expenses")} dialog onClick={() => setConfirmList('finance')} /></div>
          </> : <EmptyState icon="wallet" title={tr(copy.finance.empty)} />}
        </>}
      </main>
    <Navigation tab={tab} onNavigate={go} onMore={() => setDialog('more')} expanded={dialog === 'more'} profile={profileButton} />
    {dialog === 'more' && <Modal title={tr("Sections")} close={() => setDialog(null)} sheet><nav aria-label={tr("All Bimi sections")}><ul className="grid grid-cols-2 gap-2">{hubModules.map((item, index) => {
      const active = item.id === tab || (item.id === 'food' && isFoodTab(tab))
      const [fill, chip, accent] = sectionColors[item.id][dark ? 'dark' : 'light']
      return <li key={item.id} style={stagger(index)} className={`${arrive} min-w-0`}><a href={href(item.id)} aria-current={active ? 'page' : undefined} style={{ backgroundColor: `color-mix(in srgb, ${fill} ${active ? 58 : 32}%, transparent)` }} className={`${feedback} flex h-full min-h-14 min-w-0 items-center gap-2 rounded-2xl border px-2 py-1.5 text-sm font-medium text-ink hover:border-brand focus-visible:outline-brand sm:px-3 ${active ? 'border-brand/65' : 'border-line/65'}`} onClick={e => { e.preventDefault(); go(item.id) }}>
        <span className="grid size-9 shrink-0 place-items-center rounded-xl" style={{ backgroundColor: `color-mix(in srgb, ${chip} 30%, transparent)`, color: accent }}><Icon name={item.icon} size={23} /></span>
        <span className="min-w-0 wrap-anywhere">{tr(item.title)}</span>
      </a></li>
    })}</ul></nav></Modal>}
    {dialog === 'profile' && <Modal title={tr("Profile")} close={() => setDialog(null)}><div className="flex items-center justify-between"><span className="text-sm text-muted">{tr("Language")}</span><LanguageSwitch language={language} onChange={chooseLanguage} /></div><div className="grid gap-2">{members.map(person => <button key={person.id} aria-pressed={person.id === member} onClick={() => { sessionStorage.setItem('bimi-profile', person.id); setMember(person.id); setDialog(null) }} className={`${secondary} justify-start`}><Avatar id={person.id} className="size-8" />{tr(person.name)}{person.id === member && <Icon name="check" className="ml-auto text-brand" />}</button>)}</div><div className="flex flex-wrap gap-2"><button type="button" onClick={() => setDark(value => !value)} aria-pressed={dark} className={secondary}><Icon name={dark ? 'sun' : 'moon'} size={19} />{tr("Dark mode")}</button><button type="button" onClick={returnToEntry} className={textAction}>{tr("Switch profile") + " "}<Icon name="arrow" size={16} /></button><button type="button" onClick={forgetDevice} className={textAction}>{tr("Forget this device & sign out")}</button></div></Modal>}
    {dialog === 'calendarSettings' && <Modal title={tr("Calendar")} close={() => setDialog(null)} sheet>
      <h3 className="text-base font-medium">{tr("Duty schedules")}</h3>
      <div className="flex flex-wrap gap-2">{([['daily', 'Daily'], ['three', 'Every 3 days'], ['weekly', 'Weekly'], ['saturday', 'Saturdays']] as const).map(([mode, title]) => <button key={mode} type="button" className={secondary} onClick={() => schedule(mode)}>{tr(title)}</button>)}</div>
      <div className="flex flex-wrap justify-between gap-2 border-t border-line pt-3"><Action icon="broom" label={tr("Checklist")} dialog onClick={() => setDialog('chores')} />{data.calendar.length > 0 && <Action icon="trash" label={tr("Clear calendar")} dialog onClick={() => { setDialog(null); setConfirmList('calendar') }} />}</div>
    </Modal>}
    {dialog === 'chores' && <Modal title={tr("Checklist")} close={() => setDialog(null)}><p className="text-sm text-muted">{tr("Mark done:") + " "}{cleaned}/{data.chores.length}</p>{data.chores.length ? <ul className="divide-y divide-line">{data.chores.map(item => <li key={item.id} className="flex items-center justify-between gap-2"><CheckRow item={item} onToggle={() => toggle('chores', item.id)} /><Action icon="trash" label={tf("Delete: {0}", item.name)} onClick={() => remove('chores', item.id)} /></li>)}</ul> : <EmptyState icon="broom" title={tr(copy.chores.empty)} action={tr("Use template")} onAction={() => template('chores')} />}<form className="flex items-center gap-2" onSubmit={e => save(e, 'chores')}><input className={field} name="name" required maxLength={120} placeholder={tr("New task")} aria-label={tr("Task name")} /><Action type="submit" icon="plus" tone="strong" label={tr(copy.chores.add)} /></form></Modal>}
    {dialog === 'expense' && <Modal title={tr("Add expense")} close={() => setDialog(null)}>{form('finance')}</Modal>}
    {dialog === 'plantEditor' && <Modal title={plantEdit ? tr("Edit plant") : tr("Add plant")} close={() => setDialog(null)} sheet>
      <PlantForm plant={plantEdit} today={date} hasHistory={Boolean(plantEdit && watered[plantEdit.id]?.length)} onSave={plant => {
        write(() => request('/plants', 'PUT', plant))
        setDialog(null)
      }} />
    </Modal>}
    {dialog === 'event' && <Modal title={editing ? tr("Edit event") : tr("New event")} close={closeEvent}>{form('calendar', editing)}</Modal>}
    {dialog === 'editor' && <Modal title={editing ? editorList === 'points' ? tr("Edit chore") : tr("Edit entry") : tr(copy[editorList].add)} close={closeEvent} sheet>{form(editorList, editing)}</Modal>}
    {dialog === 'choreDetails' && editing && <Modal title={editing.name} close={closeEvent} sheet>
      {editing.instructions?.trim() && <p className="wrap-anywhere whitespace-pre-wrap rounded-2xl bg-lavender p-4 text-base text-muted">{editing.instructions}</p>}
      <div className="flex flex-wrap justify-between gap-2">
        <Action icon="edit" label={tr("Edit chore")} dialog onClick={() => openEditor('points', editing)} />
        <Action icon="stamp" label={tf("Log {0} for {1} points", editing.name, pointsLabel(editing.amount ?? 0))} text={`+${pointsLabel(editing.amount ?? 0)} pts`} tone="strong" onClick={() => { earnPoints(editing); closeEvent() }} />
      </div>
    </Modal>}
    {viewRecipe && <Modal title={viewRecipe.name} close={() => setViewRecipe(null)} sheet>
      <div className={`${kitchenColors[0]} grid h-44 place-items-center rounded-[20px] sm:h-52`}><FoodArt image={foodImage(viewRecipe.name, true, viewRecipe.detail, viewRecipe.instructions)} className="size-full" /></div>
      {viewRecipe.mealType && <p className="text-sm text-muted">{tr(mealTypeLabels[viewRecipe.mealType])}</p>}
      {viewRecipe.detail?.trim() && <section className="space-y-1"><h3 className="font-medium">{tr("Ingredients")}</h3><p className="whitespace-pre-wrap break-words text-base text-muted">{viewRecipe.detail}</p></section>}
      {viewRecipe.instructions?.trim() && <section className="space-y-1"><h3 className="font-medium">{tr("Method")}</h3><p className="whitespace-pre-wrap break-words text-base leading-relaxed text-muted">{viewRecipe.instructions}</p></section>}
      {tab === 'recipes' && <div className="flex flex-wrap justify-between gap-2"><Action icon="trash" label={tr("Delete recipe")} onClick={() => { remove('recipes', viewRecipe.id); setViewRecipe(null) }} /><Action icon="edit" label={tr("Edit recipe")} dialog onClick={() => { openEditor('recipes', viewRecipe); setViewRecipe(null) }} /></div>}
    </Modal>}
    {dialog === 'limit' && <Modal title={tr("Budget limit")} close={() => setDialog(null)}><form className="grid gap-3" onSubmit={e => { e.preventDefault(); const limit = Number(new FormData(e.currentTarget).get('limit')); if (limit > 0) write(() => request('/limit', 'PUT', { limit })); setDialog(null) }}><label className="grid gap-2 text-sm font-bold">{tr("Monthly limit (₴)")}<input type="number" name="limit" min="1" max="10000000" required defaultValue={data.limit} className={field} /></label><button className={primary} type="submit">{tr("Save")}</button></form></Modal>}
    {confirmList && <Modal title={confirmList === 'shopping' ? tr("Clear the shopping list?") : confirmList === 'menu' ? tr("Clear all planned meals?") : confirmList === 'logs' ? tr("Reset household points?") : tr("Clear entries?")} close={() => setConfirmList(null)}><p className="text-sm text-muted">{confirmList === 'shopping' ? tr("This removes every item, including items hidden by filters.") : confirmList === 'menu' ? tr("This removes meals from every week. Linked recipes are kept.") : confirmList === 'logs' ? tr("Both profiles lose their points, levels, and achievements. Chores are kept.") : tr("This can’t be undone.")}</p><div className="flex flex-wrap gap-2"><button className={secondary} data-initial-focus={confirmList === 'shopping' ? '' : undefined} onClick={() => setConfirmList(null)}>{tr("Cancel")}</button><button className={confirmList === 'shopping' ? `${pillControl} bg-rose-800 text-white hover:bg-rose-900` : primary} onClick={() => { mutate(confirmList, () => []); setConfirmList(null) }}>{confirmList === 'shopping' ? tr("Clear all") : confirmList === 'logs' ? tr("Reset points") : tr("Clear")}</button></div></Modal>}
  </div></PeopleContext.Provider>
}

export default App
