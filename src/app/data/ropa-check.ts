// TypeScript port of .claude/skills/ropa-authoring/scripts/ropa_check.py, copied
// unchanged (apart from this header, the types import, the countries.json path and
// dropping the Solera app's activityToCheckRecord) from KCM-OT/AI-RoPA-Studio-solera-group
// lib/ropa-check.ts at 2fda792. The Python script is the source of truth:
// `npm run skill:parity` runs both on the same records and fails on any difference.

import type {
  Asset,
  AssessmentType,
  ConditionKey,
  PersonalDataCategory,
  PostureConfig,
  ProcessingRole,
  RelationshipType,
  Subsidiary,
  Vendor,
} from './ropa-check-types'
// Single source for country names: the skill's own list (see references/jurisdictions.md).
import COUNTRIES from '../../../.claude/skills/ropa-authoring/assets/countries.json'

// ---- input shape (a draft record, loosely typed like the script's JSON) ----

export interface CheckController {
  name: string
  contact?: string
  processingCategories?: string[]
}

export interface CheckRelationship {
  type: RelationshipType
  name: string
  inventoryId?: string | null
  confidence?: number
  status?: string
}

export interface CheckRecord {
  id?: string
  name?: string
  description?: string
  purpose?: string
  legalBasis?: string
  managingOrganization?: string
  businessProcessOwner?: string
  dataSubjectCategories?: string[]
  retentionPeriod?: string
  recipients?: string
  internationalTransfers?: string
  securityMeasures?: string
  jurisdiction?: string
  controllerDetails?: string
  role?: ProcessingRole | string | null
  roleDetail?: string
  subsidiaryId?: string | null
  processorDetails?: string
  controllers?: CheckController[]
  processingCategories?: string[]
  dpaReference?: string
  jointControllers?: { name: string; contact?: string }[]
  jointArrangement?: string
  regimes?: string[]
  dataSubjectLocations?: string[]
  lgpdLegalBasis?: string
  status?: string
  createdAt?: string
  fieldMeta?: Record<string, { confidence?: number } | undefined>
  relationships?: CheckRelationship[]
}

export interface CheckInventory {
  vendors?: Pick<Vendor, 'id' | 'name'>[]
  assets?: Pick<Asset, 'id' | 'name'>[]
  personalDataCategories?: PersonalDataCategory[]
  subsidiaries?: Subsidiary[]
}

// ---- output shape (mirrors the script's JSON report) ----

export type CheckSeverity = 'critical' | 'warning' | 'info'
export type ConfidenceBandLabel = 'High confidence' | 'Needs review' | 'Low confidence'

export interface CheckWarning {
  field: string
  severity: CheckSeverity
  issue: string
}

export interface CheckFieldReport {
  key: string
  label: string
  filled: boolean
  confidence: number | null
  band: ConfidenceBandLabel | null
}

export interface CheckRelationshipReport {
  type: RelationshipType
  relationshipRole?: 'sub-processor' | null
  name: string
  inventoryId: string | null
  resolved: boolean
  special: boolean
  confidence: number | null
  band: ConfidenceBandLabel | null
}

export interface CheckAssessment {
  type: AssessmentType
  name: string
  triggeredBy: string[]
  note?: string
  owner?: string
}

export interface CheckOwningEntity {
  id: string
  resolved: boolean
  name?: string
  kind?: string
  jurisdiction?: string
  path?: string
}

export type RegimeCode = 'EU_GDPR' | 'UK_GDPR' | 'CH_FADP' | 'BR_LGPD'

export interface CheckRegime {
  code: RegimeCode
  source: 'stated' | 'inferred' | 'assumed'
  name: string
  recordDuty: string
  notes: string[]
}

export interface RopaCheckReport {
  role: ProcessingRole
  roleLabel: string
  roleDetail: string | null
  owningEntity: CheckOwningEntity | null
  regimes: CheckRegime[]
  completeness: number
  incomplete: boolean
  gaps: string[]
  lowConfidence: string[]
  needsReview: string[]
  fields: CheckFieldReport[]
  relationships: CheckRelationshipReport[]
  unresolvedRelationships: string[]
  validation: CheckWarning[]
  possibleDuplicate: { id?: string; name?: string; score: number } | null
  posture: {
    activeConditions: string[]
    requiredAssessments: CheckAssessment[]
    reviewCadence: { cadenceDays: number; label: string; rule: string; isDefault: boolean }
    requireCertification: boolean
  }
  controllers?: { name: string; hasContact: boolean; processingCategories: string[] }[]
  jointControllers?: { name: string; hasContact: boolean }[]
}

// ---- controller (Art. 30(1)) fields ----

const FIELD_LABELS: Record<string, string> = {
  name: 'Record name',
  description: 'Description',
  purpose: 'Purpose of processing',
  legalBasis: 'Legal basis (Art. 6)',
  managingOrganization: 'Managing organization',
  businessProcessOwner: 'Business process owner',
  dataSubjectCategories: 'Data subject categories',
  retentionPeriod: 'Retention period',
  recipients: 'Recipients',
  internationalTransfers: 'International transfers',
  securityMeasures: 'Security measures',
  jurisdiction: 'Jurisdiction',
}

const FIELD_ORDER = [
  'name', 'description', 'purpose', 'legalBasis', 'dataSubjectCategories',
  'retentionPeriod', 'recipients', 'internationalTransfers', 'securityMeasures',
  'managingOrganization', 'businessProcessOwner', 'jurisdiction',
]

const CORE_FIELDS = [
  'name', 'description', 'purpose', 'legalBasis', 'managingOrganization',
  'businessProcessOwner', 'retentionPeriod', 'recipients',
  'internationalTransfers', 'securityMeasures',
]

const OPTIONAL_FIELDS = new Set(['jurisdiction'])

// ---- processor (Art. 30(2)) fields ----

const PROCESSOR_FIELD_LABELS: Record<string, string> = {
  name: 'Record name',
  description: 'Description of the service',
  processorDetails: 'Processor name & contact details (Art. 30(2)(a))',
  controllers: 'Controllers acted for (Art. 30(2)(a))',
  processingCategories: 'Categories of processing (Art. 30(2)(b))',
  internationalTransfers: 'International transfers (Art. 30(2)(c))',
  securityMeasures: 'Security measures (Art. 30(2)(d))',
  dataSubjectCategories: 'Data subject categories',
  dpaReference: 'DPA / contract reference (Art. 28(3))',
  managingOrganization: 'Managing organization',
  businessProcessOwner: 'Business process owner',
  jurisdiction: 'Jurisdiction',
}

const PROCESSOR_FIELD_ORDER = [
  'name', 'description', 'processorDetails', 'controllers', 'processingCategories',
  'internationalTransfers', 'securityMeasures', 'dataSubjectCategories',
  'dpaReference', 'managingOrganization', 'businessProcessOwner', 'jurisdiction',
]

const PROCESSOR_CORE = [
  'name', 'description', 'processorDetails', 'controllers',
  'processingCategories', 'internationalTransfers', 'securityMeasures',
]

const PROCESSOR_OPTIONAL = new Set([
  'dataSubjectCategories', 'dpaReference', 'managingOrganization',
  'businessProcessOwner', 'jurisdiction',
])

const PROCESSOR_ASSESSMENT_OWNER: Record<AssessmentType, string> = {
  PIA: 'Controller — processor assists (Art. 28(3)(f))',
  LIA: 'Controller',
  TIA: 'Processor — for its own onward transfers to sub-processors',
  PbD: 'Processor — internal review of the service',
  AIRisk: 'Processor — internal review of the service',
}

const LEGAL_BASES = [
  'Consent', 'Contract', 'Legal obligation', 'Vital interests',
  'Public task', 'Legitimate interests',
]

const CONDITION_ORDER: ConditionKey[] = [
  'specialCategory', 'internationalTransfer', 'legitimateInterests',
  'automatedDecisions', 'largeScale', 'systematicMonitoring',
  'vulnerableSubjects', 'newActivity',
]

const CONDITION_LABEL: Record<ConditionKey, string> = {
  specialCategory: 'Special-category data',
  internationalTransfer: 'International transfer',
  legitimateInterests: 'Legitimate interests basis',
  automatedDecisions: 'Automated decisions / AI',
  largeScale: 'Large-scale processing',
  systematicMonitoring: 'Systematic monitoring',
  vulnerableSubjects: 'Vulnerable data subjects',
  newActivity: 'New / draft activity',
}

const ASSESSMENT_NAME: Record<AssessmentType, string> = {
  PIA: 'Privacy Impact Assessment',
  LIA: 'Legitimate Interests Assessment',
  TIA: 'Transfer Impact Assessment',
  PbD: 'Privacy by Design Review',
  AIRisk: 'AI Risk Assessment',
}

// One case-insensitive, whole-word pattern (ASCII word boundaries, as in ropa_check.py's _terms).
// Built with new RegExp so the lookbehind isn't checked against the ES6 compile target.
const terms = (...parts: string[]) => new RegExp(`(?<!\\w)(?:${parts.join('|')})(?!\\w)`, 'i')
const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

// Whole words only, so "ai" doesn't fire on "maintain" or "claims", "minors" not on "minority",
// and "track record" isn't monitoring. Matched against lowercased text.
const AI_TERMS = terms(
  String.raw`ai`, String.raw`artificial intelligence`, String.raw`machine learning`, String.raw`ml`, String.raw`llms?`,
  String.raw`(?:language|predictive|ml|ai|scoring|risk) models?`, String.raw`algorithm\w*`,
  String.raw`automated decision(?:[- ]making)?s?`, String.raw`profiling`, String.raw`scoring`, String.raw`predict\w*`,
  String.raw`recommendation engines?`,
)
const LARGE_SCALE_TERMS = terms(
  String.raw`large[- ]scale`, String.raw`nationwide`, String.raw`millions`, String.raw`all (?:customers|users)`,
  String.raw`entire user base`, String.raw`across all`, String.raw`high[- ]volume`,
)
const MONITORING_TERMS = terms(
  String.raw`monitor\w*`, String.raw`track(?:s|ed|ing)?(?! record)`, String.raw`surveillance`, String.raw`observ\w*`,
  String.raw`behaviou?r\w*`,
)
const VULNERABLE_TERMS = terms(
  String.raw`child(?:ren)?`, String.raw`minors`, String.raw`students?`, String.raw`patients?`, String.raw`vulnerable`,
  String.raw`elderly`,
)
// GDPR Art. 9(1) special categories, matched in the text and in personal-data relationship names.
const SPECIAL_CATEGORY_TERMS = terms(
  String.raw`health\w*(?! and safety)`, String.raw`medical`, String.raw`biometric\w*`, String.raw`genetic\w*`,
  String.raw`racial`, String.raw`ethnic\w*`, String.raw`political opinions?`, String.raw`religio\w*`,
  String.raw`philosophical beliefs?`, String.raw`trade unions?`, String.raw`sex life`, String.raw`sexual orientation`,
)

// A named third country or international organisation (matched in lowercased text).
const THIRD_COUNTRY = terms(
  ...COUNTRIES.nonEea.map(escapeRegExp),
  String.raw`third countr(?:y|ies)`, String.raw`international organi[sz]ations?`, String.raw`worldwide`, String.raw`global`,
)
// "US" counts only in capitals, so the pronoun "us" doesn't.
const US_TERM = new RegExp(String.raw`(?<!\w)US(?!\w)`)
const EEA_PLACE = terms(
  ...COUNTRIES.eea.map(escapeRegExp),
  String.raw`eu`, String.raw`eea`, String.raw`european union`, String.raw`european economic area`,
)
const OUTSIDE_EEA = /outside (?:of )?(?:the )?(?:eu|eea|european)|non[- ](?:eu|eea)\b/i

// Shared with lib/posture.ts, so the posture panel and the checks panel match keywords the same way.
export const KEYWORD_MATCHERS = {
  automatedDecisions: AI_TERMS,
  largeScale: LARGE_SCALE_TERMS,
  systematicMonitoring: MONITORING_TERMS,
  vulnerableSubjects: VULNERABLE_TERMS,
  specialCategory: SPECIAL_CATEGORY_TERMS,
}

const TRANSFER_SAFEGUARD = new RegExp(
  '\\bsccs?\\b|standard contractual|adequacy|\\bbcrs?\\b|binding corporate|' +
    'data privacy framework|\\bdpf\\b|\\bidta\\b|derogation|art(icle)?\\.?\\s*49|' +
    'uk addendum|fdpic|federal council|standard data protection clauses|' +
    '\\banpd\\b|cl[aá]usulas[- ]padr[aã]o|global corporate rules|normas corporativas|explicit consent|' +
    'specific (and highlighted )?consent',
  'i',
)

// ---- jurisdictions (references/jurisdictions.md) ----

const REGIME_ORDER: RegimeCode[] = ['EU_GDPR', 'UK_GDPR', 'CH_FADP', 'BR_LGPD']

const REGIME_INFO: Record<RegimeCode, { name: string; recordDuty: string }> = {
  EU_GDPR: { name: 'EU GDPR', recordDuty: 'Art. 30 GDPR' },
  UK_GDPR: { name: 'UK GDPR', recordDuty: 'Art. 30 UK GDPR' },
  CH_FADP: { name: 'Swiss FADP', recordDuty: 'Art. 12 FADP' },
  BR_LGPD: { name: 'Brazil LGPD', recordDuty: 'Art. 37 LGPD' },
}

const REGIME_NOTES: Record<RegimeCode, string[]> = {
  EU_GDPR: [
    'Exemption (Art. 30(5)): fewer than 250 persons, unless the processing is likely to result in a risk, ' +
      'is not occasional, or includes special-category or criminal-offence data.',
  ],
  UK_GDPR: [
    'Same record items as the EU text; keep it in writing and give it to the UK regulator on request ' +
      '(Art. 30(3)-(4)).',
    'Exemption (Art. 30(5)): as in the EU.',
    'From a UK entity, a transfer to the EU/EEA is a restricted transfer under UK law.',
  ],
  CH_FADP: [
    'Record items (Art. 12(2)): controller identity, purpose, data subject and data categories, recipient ' +
      'categories; if possible retention and security; if disclosed abroad, the State and the Art. 16(2) ' +
      'guarantee. No legal-basis field.',
    'Sensitive personal data (Art. 5(c)) also covers administrative or criminal proceedings and sanctions, ' +
      'and social assistance measures.',
    'Exemption (Ordinance Art. 24): fewer than 250 employees on 1 January, unless a large volume of sensitive ' +
      'personal data is processed or high-risk profiling is carried out.',
  ],
  BR_LGPD: [
    'Art. 37: controller (controlador) and operator (operador) keep records, especially for processing based ' +
      'on legitimate interest. The law lists no record contents.',
    'Record the Art. 7 legal basis (lgpdLegalBasis); sensitive data needs an Art. 11 basis.',
    'Small processing agents may keep a simplified record (Res. CD/ANPD 2/2022, Art. 9), unless excluded ' +
      '(high-risk processing, revenue or economic-group limits).',
  ],
}

// Places that point to each regime. "Northern Ireland" is removed before the EU test.
const REGIME_PLACES: Record<RegimeCode, RegExp> = {
  EU_GDPR: new RegExp(
    '\\b(eu|eea|european union|austria|belgium|bulgaria|croatia|cyprus|czechia|czech republic|denmark|' +
      'estonia|finland|france|germany|greece|hungary|ireland|italy|latvia|lithuania|luxembourg|malta|' +
      'netherlands|poland|portugal|romania|slovakia|slovenia|spain|sweden|iceland|liechtenstein|norway)\\b',
    'i',
  ),
  UK_GDPR: /\b(united kingdom|uk|great britain|britain|england|scotland|wales|northern ireland)\b/i,
  CH_FADP: /\b(switzerland|swiss|schweiz|suisse|svizzera)\b/i,
  BR_LGPD: /\b(brazil|brasil|brazilian)\b/i,
}

const LGPD_BASES = [
  'Consent', 'Legal or regulatory obligation', 'Public administration', 'Research', 'Contract',
  'Exercise of rights', 'Protection of life', 'Health protection', 'Legitimate interests',
  'Credit protection',
]
const GDPR_TO_LGPD: Record<string, string> = {
  Consent: 'Consent',
  'Legal obligation': 'Legal or regulatory obligation',
  'Public task': 'Public administration',
  Contract: 'Contract',
  'Vital interests': 'Protection of life',
  'Legitimate interests': 'Legitimate interests',
}
// Art. 7 bases that Art. 11 doesn't allow for sensitive personal data.
const LGPD_NOT_FOR_SENSITIVE = new Set(['Legitimate interests', 'Credit protection', 'Contract'])

const CH_EXTRA_SENSITIVE =
  /criminal|conviction|offen[cs]e|sanction|prosecution|administrative proceeding|social assistance|social welfare|welfare benefit/i
const BR_TRANSFER_MECHANISM = new RegExp(
  'adequacy|\\banpd\\b|cl[aá]usulas|standard contractual|\\bsccs?\\b|global corporate|normas corporativas|' +
    '\\bseal|certif|code of conduct|consent',
  'i',
)
const CONCRETE_PERIOD =
  /\d|\b(day|week|month|year)s?\b|duration of|\bafter\b|end of|termination|closure|statutory|withdraw|contract end|deleted or returned/i
const JOINT_ARRANGEMENT =
  /art(icle)?\.?\s*26|joint[- ]controller (arrangement|agreement)|arrangement|data sharing agreement/i
const DEFERS_TO_CONTROLLER = /\bclient|\bcustomer|controller|\bdpa\b|instruction|on behalf/i

const STOP = new Set([
  'the', 'a', 'an', 'and', 'or', 'of', 'to', 'for', 'in', 'on', 'with', 'by',
  'data', 'processing', 'activity', 'personal', 'customer', 'customers', 'new',
  'process', 'management', 'service', 'services', 'user', 'users',
])
const DUPLICATE_THRESHOLD = 0.16

// ---- helpers ----

const ROLES: ProcessingRole[] = ['controller', 'joint_controller', 'processor']
const ROLE_LABEL: Record<ProcessingRole, string> = {
  controller: 'Controller',
  joint_controller: 'Joint controller',
  processor: 'Processor',
}

function text(v: unknown): string {
  return typeof v === 'string' ? v.trim() : ''
}

function roleOf(pa: CheckRecord): ProcessingRole {
  const raw = (text(pa.role) || 'controller').toLowerCase().replace(/[-\s]/g, '_')
  return (ROLES as string[]).includes(raw) ? (raw as ProcessingRole) : 'controller'
}

const isProcessor = (pa: CheckRecord) => roleOf(pa) === 'processor'
const isJoint = (pa: CheckRecord) => roleOf(pa) === 'joint_controller'

function jointControllersOf(pa: CheckRecord) {
  return (pa.jointControllers ?? []).filter((c) => c && text(c.name))
}

function controllersOf(pa: CheckRecord) {
  return (pa.controllers ?? []).filter((c) => c && text(c.name))
}

function isFilled(pa: CheckRecord, key: string): boolean {
  if (key === 'controllers') return controllersOf(pa).length > 0
  if (key === 'processingCategories' && isProcessor(pa)) {
    const perController = controllersOf(pa)
    return (
      (pa.processingCategories?.length ?? 0) > 0 ||
      (perController.length > 0 && perController.every((c) => (c.processingCategories?.length ?? 0) > 0))
    )
  }
  const value = (pa as Record<string, unknown>)[key]
  if (Array.isArray(value)) return value.length > 0
  return Boolean(text(value))
}

function confidenceBand(c: number): 'high' | 'medium' | 'low' {
  if (c >= 0.85) return 'high'
  if (c >= 0.6) return 'medium'
  return 'low'
}

const BAND_LABEL: Record<'high' | 'medium' | 'low', ConfidenceBandLabel> = {
  high: 'High confidence',
  medium: 'Needs review',
  low: 'Low confidence',
}

// Matches lib/ropa.ts completeness(): processors are scored on the seven
// Art. 30(2) items, every other role on the Art. 30(1) formula below.
function completeness(pa: CheckRecord): number {
  if (isProcessor(pa)) {
    const filled = PROCESSOR_CORE.filter((f) => isFilled(pa, f)).length
    return Math.round((filled / PROCESSOR_CORE.length) * 100)
  }
  let filled = CORE_FIELDS.filter((f) => text((pa as Record<string, unknown>)[f])).length
  const total = CORE_FIELDS.length + 3
  const rels = pa.relationships ?? []
  if ((pa.dataSubjectCategories?.length ?? 0) > 0) filled += 1
  if (rels.some((r) => r.type === 'vendor' || r.type === 'asset')) filled += 1
  if (rels.some((r) => r.type === 'personalData')) filled += 1
  return Math.round((filled / total) * 100)
}

function norm(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]/g, '')
}

function resolveInventoryId(type: RelationshipType, name: string, inventory: CheckInventory): string | null {
  const n = norm(name)
  if (n.length < 2) return null
  const pool =
    type === 'vendor'
      ? inventory.vendors ?? []
      : type === 'asset'
        ? inventory.assets ?? []
        : inventory.personalDataCategories ?? []
  for (const item of pool) {
    const inm = norm(item.name)
    if (inm === n || inm.includes(n) || n.includes(inm)) return item.id
  }
  return null
}

function tokens(s: string): Set<string> {
  return new Set(
    s
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((t) => t.length > 2 && !STOP.has(t)),
  )
}

function jaccard(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 || b.size === 0) return 0
  let inter = 0
  for (const t of a) if (b.has(t)) inter++
  return inter / (a.size + b.size - inter)
}

function summaryText(rec: CheckRecord): string {
  const categories = (rec.processingCategories ?? []).join(' ')
  return `${text(rec.name)} ${text(rec.purpose)} ${text(rec.description)} ${categories}`
}

function findDuplicate(pa: CheckRecord, existing: CheckRecord[]) {
  const group = isProcessor(pa)
  const cand = tokens(summaryText(pa))
  let best: { rec: CheckRecord; score: number } | null = null
  for (const rec of existing) {
    if (isProcessor(rec) !== group) continue
    const score = jaccard(cand, tokens(summaryText(rec)))
    if (!best || score > best.score) best = { rec, score }
  }
  if (best && best.score >= DUPLICATE_THRESHOLD) {
    return { id: best.rec.id, name: best.rec.name, score: Math.round(best.score * 1000) / 1000 }
  }
  return null
}

// ---- posture ----

// Same text as lib/posture.ts corpus().
function corpus(pa: CheckRecord): string {
  const subjects = (pa.dataSubjectCategories ?? []).join(' ')
  return `${text(pa.name)} ${text(pa.description)} ${text(pa.purpose)} ${subjects}`.toLowerCase()
}

function thirdCountryNamed(value: unknown): boolean {
  const t = text(value)
  return THIRD_COUNTRY.test(t.toLowerCase()) || US_TERM.test(t)
}

// A destination country, area or international organisation is named.
function destinationNamed(value: unknown): boolean {
  return thirdCountryNamed(value) || EEA_PLACE.test(text(value).toLowerCase())
}

// True if the transfers text describes a transfer or disclosure abroad. "None", "no", "n/a",
// "domestic" and "within …" mean no transfer. For a record under EU GDPR only, text that names
// only EEA places ("EU only", "hosted in Ireland") is not a transfer either, unless it says
// "outside the EU" or names a third country. Under UK, Swiss or Brazilian rules an EEA
// destination is still abroad.
function isTransferring(value: unknown, codes: RegimeCode[]): boolean {
  const v = text(value).toLowerCase()
  if (!v) return false
  if (/^(none|no\b|n\/a|not applicable|domestic|within)/.test(v)) return false
  if (OUTSIDE_EEA.test(v) || thirdCountryNamed(value)) return true
  if (codes.length === 1 && codes[0] === 'EU_GDPR' && EEA_PLACE.test(v)) return false
  return true
}

function daysSince(iso?: string): number | null {
  if (!iso) return null
  const d = new Date(iso).getTime()
  if (Number.isNaN(d)) return null
  return Math.floor((Date.now() - d) / (1000 * 60 * 60 * 24))
}

function evaluateCondition(
  pa: CheckRecord,
  key: ConditionKey,
  pdcs: PersonalDataCategory[],
  codes: RegimeCode[],
): boolean {
  const corp = corpus(pa)
  const rels = pa.relationships ?? []
  switch (key) {
    case 'specialCategory': {
      const specialIds = new Set(pdcs.filter((p) => p.sensitivity === 'special').map((p) => p.id))
      const specialNames = pdcs.filter((p) => p.sensitivity === 'special').map((p) => p.name.toLowerCase())
      const viaRel = rels.some(
        (r) =>
          r.type === 'personalData' &&
          r.status !== 'rejected' &&
          ((r.inventoryId && specialIds.has(r.inventoryId)) ||
            specialNames.some((n) => r.name.toLowerCase().includes(n)) ||
            SPECIAL_CATEGORY_TERMS.test(text(r.name).toLowerCase())),
      )
      return viaRel || SPECIAL_CATEGORY_TERMS.test(corp)
    }
    case 'internationalTransfer':
      return isTransferring(pa.internationalTransfers, codes)
    case 'legitimateInterests':
      // A processor has no lawful basis of its own: the Art. 6(1)(f) balancing
      // test is the controller's (Art. 30(2) has no legal basis field).
      return !isProcessor(pa) && pa.legalBasis === 'Legitimate interests'
    case 'automatedDecisions':
      return AI_TERMS.test(corp)
    case 'largeScale':
      return LARGE_SCALE_TERMS.test(corp)
    case 'systematicMonitoring':
      return MONITORING_TERMS.test(corp)
    case 'vulnerableSubjects':
      return VULNERABLE_TERMS.test(corp)
    case 'newActivity': {
      if ((pa.status ?? 'draft') === 'draft') return true
      const age = daysSince(pa.createdAt)
      return age !== null && age < 90
    }
    default:
      return false
  }
}

function matchesRule(logic: string, conditions: ConditionKey[], active: Set<ConditionKey>): boolean {
  if (conditions.length === 0) return false
  return logic === 'all' ? conditions.every((c) => active.has(c)) : conditions.some((c) => active.has(c))
}

function cadenceLabel(days: number): string {
  if (days % 365 === 0) {
    const y = days / 365
    return y === 1 ? 'Annually' : `Every ${y} years`
  }
  if (days % 30 === 0) {
    const m = days / 30
    return m === 1 ? 'Monthly' : `Every ${m} months`
  }
  return `Every ${days} days`
}

function resolveCadence(active: Set<ConditionKey>, posture: PostureConfig) {
  for (const rule of posture.cadenceRules ?? []) {
    if (rule.enabled && matchesRule(rule.logic ?? 'any', rule.conditions ?? [], active)) {
      return { cadenceDays: rule.cadenceDays, label: cadenceLabel(rule.cadenceDays), rule: rule.label, isDefault: false }
    }
  }
  const d = posture.defaultCadenceDays ?? 365
  return { cadenceDays: d, label: cadenceLabel(d), rule: 'Default cadence', isDefault: true }
}

function requiredAssessments(active: Set<ConditionKey>, posture: PostureConfig, processor: boolean): CheckAssessment[] {
  const out: CheckAssessment[] = []
  for (const rule of posture.assessmentRules ?? []) {
    if (!rule.enabled || !matchesRule(rule.logic ?? 'any', rule.conditions ?? [], active)) continue
    const item: CheckAssessment = {
      type: rule.type,
      name: ASSESSMENT_NAME[rule.type] ?? rule.type,
      triggeredBy: rule.conditions.filter((c) => active.has(c)).map((c) => CONDITION_LABEL[c]),
      note: rule.note,
    }
    if (processor) item.owner = PROCESSOR_ASSESSMENT_OWNER[rule.type] ?? 'Processor'
    out.push(item)
  }
  return out
}

// ---- validation ----

function validate(pa: CheckRecord, active: Set<ConditionKey>, codes: RegimeCode[]): CheckWarning[] {
  const warnings: CheckWarning[] = []
  const warn = (field: string, severity: CheckSeverity, issue: string) => warnings.push({ field, severity, issue })

  const transfers = pa.internationalTransfers
  if (isTransferring(transfers, codes)) {
    if (!TRANSFER_SAFEGUARD.test(text(transfers))) {
      warn('internationalTransfers', 'warning',
        'A transfer is described but no safeguard is named (SCCs, adequacy decision, BCRs, DPF, Art. 49 derogation).')
    }
    if (!destinationNamed(transfers)) {
      warn('internationalTransfers', 'warning',
        'Name the destination third country or international organisation (Art. 30(1)(e) / 30(2)(c)).')
    }
  }

  if (isProcessor(pa)) return [...warnings, ...validateProcessor(pa, active)]

  const lb = text(pa.legalBasis)
  if (lb && !LEGAL_BASES.includes(lb)) {
    warn('legalBasis', 'critical', `"${lb}" is not a recognised Art. 6 basis. Use one of: ${LEGAL_BASES.join(', ')}.`)
  }

  const retention = text(pa.retentionPeriod)
  if (retention && !CONCRETE_PERIOD.test(retention)) {
    warn('retentionPeriod', 'warning', 'Retention is described but has no concrete period or trigger.')
  }

  if (active.has('specialCategory')) {
    let issue = 'Special-category (Art. 9) data is present — document the Art. 9(2) condition relied on.'
    if (lb === 'Legitimate interests') {
      issue += ' Legitimate interests alone is not sufficient for special-category data.'
      warn('legalBasis', 'critical', issue)
    } else {
      warn('legalBasis', 'warning', issue)
    }
  }

  if (active.has('automatedDecisions')) {
    warn('purpose', 'info',
      'AI / automated-decision keywords detected — confirm whether decisions with legal or similarly significant effects are made (Art. 22).')
  }

  if (!text(pa.controllerDetails)) {
    warn('controllerDetails', 'info',
      'Controller (and DPO / representative) name and contact details are required by Art. 30(1)(a).')
  }

  if (isJoint(pa)) {
    for (const c of jointControllersOf(pa)) {
      if (!text(c.contact)) {
        warn('jointControllers', 'warning', `Joint controller "${c.name}" has no contact details (Art. 30(1)(a)).`)
      }
    }
    const arrangement = [pa.jointArrangement, pa.roleDetail, pa.description, pa.securityMeasures].map(text).join(' ')
    if (!JOINT_ARRANGEMENT.test(arrangement)) {
      warn('jointArrangement', 'warning',
        "No joint-controller arrangement is referenced — Art. 26 requires one setting out each party's " +
          'responsibilities, with its essence made available to data subjects.')
    }
  }

  return warnings
}

function validateProcessor(pa: CheckRecord, active: Set<ConditionKey>): CheckWarning[] {
  const warnings: CheckWarning[] = []
  const warn = (field: string, severity: CheckSeverity, issue: string) => warnings.push({ field, severity, issue })
  const controllers = controllersOf(pa)

  for (const c of controllers) {
    if (!text(c.contact)) warn('controllers', 'warning', `Controller "${c.name}" has no contact details (Art. 30(2)(a)).`)
  }

  if (controllers.length > 1 && !(pa.processingCategories?.length)) {
    if (!controllers.every((c) => (c.processingCategories?.length ?? 0) > 0)) {
      warn('processingCategories', 'warning',
        'Several controllers are listed — record the categories of processing carried out for each (Art. 30(2)(b)).')
    }
  }

  const controllerDecided: [keyof CheckRecord, string][] = [
    ['legalBasis', 'legal basis'],
    ['purpose', 'purpose'],
    ['retentionPeriod', 'retention period'],
  ]
  for (const [key, label] of controllerDecided) {
    const value = text(pa[key])
    if (value && !DEFERS_TO_CONTROLLER.test(value)) {
      warn(key, 'info',
        `A ${label} is set, but in a processor record the controller decides this. ` +
          "Keep it as a reference to the controller's instructions, or remove it.")
    }
  }

  if (!text(pa.dpaReference)) {
    warn('dpaReference', 'info',
      'No data processing agreement is referenced — processing must be governed by a contract under Art. 28(3).')
  }

  const subProcessors = (pa.relationships ?? [])
    .filter((r) => r.type === 'vendor' && r.status !== 'rejected')
    .map((r) => r.name)
  if (subProcessors.length > 0) {
    warn('subProcessors', 'info',
      `Sub-processors engaged (${subProcessors.join(', ')}) — confirm the controller's prior written ` +
        'authorisation and flow-down terms (Art. 28(2) and 28(4)).')
  }

  if (active.has('specialCategory')) {
    warn('processingCategories', 'warning',
      "Special-category (Art. 9) data is processed — confirm the controller's instructions cover it " +
        'and that security measures reflect the higher risk (Art. 32).')
  }

  if (active.has('automatedDecisions')) {
    warn('processingCategories', 'info',
      'AI / automated-decision keywords detected — confirm whether the service makes or supports decisions ' +
        'about individuals, so the controller can meet Art. 22.')
  }

  return warnings
}

function checkEntity(pa: CheckRecord, subsidiaries: Subsidiary[]): [CheckOwningEntity | null, CheckWarning[]] {
  const warnings: CheckWarning[] = []
  const sid = text(pa.subsidiaryId)
  if (!sid) return [null, warnings]
  const byId = new Map(subsidiaries.map((s) => [s.id, s]))
  const entity = byId.get(sid)
  if (!entity) {
    if (subsidiaries.length > 0) {
      warnings.push({ field: 'subsidiaryId', severity: 'warning',
        issue: `"${sid}" is not a known subsidiary in the organisation structure.` })
    }
    return [{ id: sid, resolved: false }, warnings]
  }

  const chain: string[] = []
  let current: Subsidiary | undefined = entity
  while (current) {
    chain.unshift(current.name)
    current = current.parentId ? byId.get(current.parentId) : undefined
  }

  if (entity.kind === 'regional') {
    warnings.push({ field: 'subsidiaryId', severity: 'info',
      issue: `"${entity.name}" is a regional grouping. Controllers and processors are legal entities, so confirm which entity owns this record.` })
  }
  if (!text(pa.jurisdiction) && entity.jurisdiction) {
    warnings.push({ field: 'jurisdiction', severity: 'info',
      issue: `Jurisdiction is blank — the owning entity is in ${entity.jurisdiction}.` })
  }
  return [
    { id: sid, resolved: true, name: entity.name, kind: entity.kind, jurisdiction: entity.jurisdiction, path: chain.join(' › ') },
    warnings,
  ]
}

function regimesIn(value: unknown): RegimeCode[] {
  const t = text(value)
  const euText = t.replace(/northern ireland/gi, ' ')
  return REGIME_ORDER.filter((code) => REGIME_PLACES[code].test(code === 'EU_GDPR' ? euText : t))
}

// Applicable regimes: stated in `regimes`, else inferred from the owning entity's
// jurisdiction, the record's jurisdiction and dataSubjectLocations, else assumed EU GDPR.
function inferRegimes(
  pa: CheckRecord,
  entity: CheckOwningEntity | null,
): [{ code: RegimeCode; source: CheckRegime['source'] }[], CheckWarning[]] {
  const warnings: CheckWarning[] = []
  const stated = pa.regimes
  if (Array.isArray(stated) && stated.length > 0) {
    const codes: RegimeCode[] = []
    for (const code of stated) {
      if ((REGIME_ORDER as string[]).includes(code)) {
        if (!codes.includes(code as RegimeCode)) codes.push(code as RegimeCode)
      } else {
        warnings.push({ field: 'regimes', severity: 'warning',
          issue: `"${code}" is not a supported regime. Use one of: ${REGIME_ORDER.join(', ')}.` })
      }
    }
    if (codes.length > 0) {
      return [REGIME_ORDER.filter((c) => codes.includes(c)).map((code) => ({ code, source: 'stated' as const })), warnings]
    }
  }

  const sources = [entity?.jurisdiction, pa.jurisdiction, (pa.dataSubjectLocations ?? []).join(' ')]
  const found: RegimeCode[] = []
  for (const source of sources) {
    for (const code of regimesIn(source)) if (!found.includes(code)) found.push(code)
  }
  if (found.length > 0) {
    return [REGIME_ORDER.filter((c) => found.includes(c)).map((code) => ({ code, source: 'inferred' as const })), warnings]
  }
  warnings.push({ field: 'regimes', severity: 'info',
    issue: 'No EU, UK, Swiss or Brazilian link found, so GDPR Art. 30 is used as the baseline. ' +
      'Ask where the data subjects are.' })
  return [[{ code: 'EU_GDPR', source: 'assumed' }], warnings]
}

function validateRegimes(pa: CheckRecord, active: Set<ConditionKey>, codes: RegimeCode[]): CheckWarning[] {
  const warnings: CheckWarning[] = []
  const warn = (field: string, severity: CheckSeverity, issue: string) => warnings.push({ field, severity, issue })

  const transfers = text(pa.internationalTransfers)
  const transferring = isTransferring(transfers, codes)

  if (codes.includes('UK_GDPR') && transferring && regimesIn(transfers).includes('EU_GDPR')) {
    warn('internationalTransfers', 'info',
      '[UK GDPR] From a UK entity, a transfer to the EU/EEA is a restricted transfer under UK law: ' +
        'name the UK mechanism relied on.')
  }

  if (codes.includes('CH_FADP')) {
    const relNames = (pa.relationships ?? [])
      .filter((r) => r.type === 'personalData' && r.status !== 'rejected')
      .map((r) => r.name ?? '')
      .join(' ')
    if (CH_EXTRA_SENSITIVE.test(`${corpus(pa)} ${relNames}`)) {
      warn('dataSubjectCategories', 'warning',
        '[FADP] Data on administrative or criminal proceedings, sanctions or social assistance is sensitive ' +
          'personal data in Switzerland (Art. 5(c)): explicit consent may be needed (Art. 6(7)), and a large ' +
          'volume removes the small-company exemption (Ordinance Art. 24).')
    }
    if (active.has('automatedDecisions')) {
      warn('purpose', 'info',
        '[FADP] If this is high-risk profiling (Art. 5(g)), a private controller needs explicit consent ' +
          "(Art. 6(7)(b)) and the small-company record exemption doesn't apply.")
    }
    if (transferring && !(destinationNamed(transfers) && TRANSFER_SAFEGUARD.test(transfers))) {
      warn('internationalTransfers', 'warning',
        '[FADP] Record the State and the Art. 16(2) guarantee, or the Art. 17 exception, for each disclosure ' +
          'abroad (Art. 12(2)(g)).')
    }
  }

  if (codes.includes('BR_LGPD')) {
    if (!isProcessor(pa)) {
      const basis = text(pa.lgpdLegalBasis)
      if (!basis) {
        const suggestion = GDPR_TO_LGPD[text(pa.legalBasis)]
        const hint = suggestion ? ` The GDPR basis suggests "${suggestion}", but confirm it.` : ''
        warn('lgpdLegalBasis', 'warning', `[LGPD] Record the Art. 7 legal basis.${hint}`)
      } else if (!LGPD_BASES.includes(basis)) {
        warn('lgpdLegalBasis', 'critical',
          `[LGPD] "${basis}" is not an Art. 7 basis. Use one of: ${LGPD_BASES.join(', ')}.`)
      } else {
        if (active.has('specialCategory') && LGPD_NOT_FOR_SENSITIVE.has(basis)) {
          warn('lgpdLegalBasis', 'critical',
            `[LGPD] Sensitive personal data needs an Art. 11 basis; "${basis}" is not available for it.`)
        }
        if (basis === 'Legitimate interests') {
          warn('lgpdLegalBasis', 'warning',
            '[LGPD] Art. 37 stresses records for legitimate-interest processing. Use only strictly ' +
              'necessary data, ensure transparency, and keep the balancing assessment: the ANPD may ask ' +
              'for an impact report (Art. 10).')
        }
      }
    }
    if (transferring) {
      if (!BR_TRANSFER_MECHANISM.test(transfers)) {
        warn('internationalTransfers', 'warning',
          '[LGPD] Name the Art. 33 transfer mechanism (adequacy, ANPD standard clauses, global corporate ' +
            'rules, specific consent, ...).')
      } else if (/\bsccs?\b|standard contractual/i.test(transfers) && !/\banpd\b|cl[aá]usulas/i.test(transfers)) {
        warn('internationalTransfers', 'info',
          "[LGPD] For Brazil, contractual clauses must be the ANPD's standard clauses, used in full and " +
            'unaltered (Res. CD/ANPD 19/2024), not only the EU SCCs.')
      }
    }
  }

  return warnings
}

// ---- main ----

const EMPTY_POSTURE: PostureConfig = {
  defaultCadenceDays: 365,
  requireCertification: false,
  cadenceRules: [],
  assessmentRules: [],
}

export function runRopaChecks(
  record: CheckRecord,
  options: { inventory?: CheckInventory; posture?: PostureConfig; existing?: CheckRecord[] } = {},
): RopaCheckReport {
  const inventory = options.inventory ?? {}
  const hasInventory = Boolean(
    inventory.vendors?.length || inventory.assets?.length || inventory.personalDataCategories?.length,
  )
  const posture = options.posture ?? EMPTY_POSTURE
  const existing = options.existing ?? []
  const pdcs = inventory.personalDataCategories ?? []

  // Work on a copy so resolving inventory ids does not mutate the caller's draft.
  const pa: CheckRecord = {
    ...record,
    relationships: (record.relationships ?? []).map((r) => ({ ...r })),
  }
  const processor = isProcessor(pa)
  const [labels, order, optional] = processor
    ? [PROCESSOR_FIELD_LABELS, PROCESSOR_FIELD_ORDER, PROCESSOR_OPTIONAL]
    : [FIELD_LABELS, FIELD_ORDER, OPTIONAL_FIELDS]

  const relReport: CheckRelationshipReport[] = []
  for (const r of pa.relationships ?? []) {
    if (hasInventory && !r.inventoryId) r.inventoryId = resolveInventoryId(r.type, r.name ?? '', inventory)
    const pdc = pdcs.find((p) => p.id === r.inventoryId)
    const item: CheckRelationshipReport = {
      type: r.type,
      name: r.name,
      inventoryId: r.inventoryId ?? null,
      resolved: Boolean(r.inventoryId),
      special: Boolean(pdc && pdc.sensitivity === 'special'),
      confidence: typeof r.confidence === 'number' ? r.confidence : null,
      band: typeof r.confidence === 'number' ? BAND_LABEL[confidenceBand(r.confidence)] : null,
    }
    if (processor) item.relationshipRole = r.type === 'vendor' ? 'sub-processor' : null
    relReport.push(item)
  }

  const meta = pa.fieldMeta ?? {}
  const fields: CheckFieldReport[] = []
  const gaps: string[] = []
  for (const key of order) {
    const filled = isFilled(pa, key)
    const c = meta[key]?.confidence
    fields.push({
      key,
      label: labels[key],
      filled,
      confidence: typeof c === 'number' ? c : null,
      band: typeof c === 'number' && filled ? BAND_LABEL[confidenceBand(c)] : null,
    })
    if (!filled && !optional.has(key)) gaps.push(labels[key])
  }

  if (!processor) {
    const rels = pa.relationships ?? []
    if (!rels.some((r) => r.type === 'vendor' || r.type === 'asset')) gaps.push('At least one vendor or application/asset')
    if (!rels.some((r) => r.type === 'personalData')) gaps.push('At least one personal data category')
  }
  if (isJoint(pa) && jointControllersOf(pa).length === 0) gaps.push('Joint controllers (Art. 26 / 30(1)(a))')

  const [entity, entityWarnings] = checkEntity(pa, inventory.subsidiaries ?? [])
  if (!entity) gaps.push('Owning legal entity (subsidiary)')

  // Regimes first: whether an EEA destination counts as a transfer depends on them.
  const [regimes, regimeWarnings] = inferRegimes(pa, entity)
  const codes = regimes.map((r) => r.code)

  const active = CONDITION_ORDER.filter((k) => evaluateCondition(pa, k, pdcs, codes))
  const activeSet = new Set(active)
  regimeWarnings.push(...validateRegimes(pa, activeSet, codes))

  const role = roleOf(pa)
  const score = completeness(pa)

  const report: RopaCheckReport = {
    role,
    roleLabel: ROLE_LABEL[role],
    roleDetail: text(pa.roleDetail) || null,
    owningEntity: entity,
    regimes: regimes.map((r) => ({ code: r.code, source: r.source, ...REGIME_INFO[r.code], notes: REGIME_NOTES[r.code] })),
    completeness: score,
    incomplete: score < 80,
    gaps,
    lowConfidence: fields.filter((f) => f.band === 'Low confidence').map((f) => f.label),
    needsReview: fields.filter((f) => f.band === 'Needs review').map((f) => f.label),
    fields,
    relationships: relReport,
    unresolvedRelationships: hasInventory
      ? relReport.filter((r) => !r.resolved).map((r) => `${r.type}: ${r.name}`)
      : [],
    validation: [...validate(pa, activeSet, codes), ...entityWarnings, ...regimeWarnings],
    possibleDuplicate: existing.length > 0 ? findDuplicate(pa, existing) : null,
    posture: {
      activeConditions: active.map((k) => CONDITION_LABEL[k]),
      requiredAssessments: requiredAssessments(activeSet, posture, processor),
      reviewCadence: resolveCadence(activeSet, posture),
      requireCertification: posture.requireCertification ?? false,
    },
  }

  if (processor) {
    report.controllers = controllersOf(pa).map((c) => ({
      name: c.name,
      hasContact: Boolean(text(c.contact)),
      processingCategories: c.processingCategories?.length ? c.processingCategories : pa.processingCategories ?? [],
    }))
  }
  if (isJoint(pa)) {
    report.jointControllers = jointControllersOf(pa).map((c) => ({ name: c.name, hasContact: Boolean(text(c.contact)) }))
  }
  return report
}
