# Posture rules: assessments and review cadence

Source: `lib/posture.ts` and `DEFAULT_POSTURE` in `lib/seed.ts`. `scripts/ropa_check.py`
implements these exactly. This file explains them so you can describe the outcome to the user.

In the prototype these rules stand in for a future integration with a separate risk/posture
product. They're configurable: pass a different `--posture` JSON to change them.

## Risk conditions
The **text corpus** is: name + description + purpose + data subject categories, lowercased.
Keywords match **whole words only**, so "ai" doesn't match "email", "maintain" or "claims", and
"minor" doesn't match "minority". This whole-word matching, the full Art. 9 list and EEA-aware
transfers were adopted from the ropa-agent's checks (oneagent-builder, branch `task/AA-61508`).

| Condition | Label | Triggered when |
|---|---|---|
| `specialCategory` | Special-category data | A non-rejected personal-data relationship is a special category in the inventory, **or** its name or the corpus contains an Art. 9 term: health (not "health and safety"), medical, biometric, genetic, racial, ethnic, political opinion, religion, philosophical belief, trade union, sex life, sexual orientation |
| `internationalTransfer` | International transfer | `internationalTransfers` describes a transfer abroad. Not triggered by none / no / n/a / not applicable / domestic / within…. Triggered by "outside the EU/EEA" or a named third country (from `assets/countries.json`; "US" only in capitals). For a record under EU GDPR only, text naming only EEA places ("EU only", "hosted in Ireland") is not a transfer; under UK, Swiss or Brazilian rules it is. Text with no known place counts as a transfer |
| `legitimateInterests` | Legitimate interests basis | `legalBasis` = Legitimate interests |
| `automatedDecisions` | Automated decisions / AI | AI, artificial intelligence, machine learning, ML, LLM, language / predictive / ML / AI / scoring / risk model, algorithm…, automated decision(-making), profiling, scoring, predict…, recommendation engine |
| `largeScale` | Large-scale processing | large-scale, nationwide, millions, all customers, all users, entire user base, across all, high volume |
| `systematicMonitoring` | Systematic monitoring | monitor…, track / tracks / tracked / tracking (not "track record"), surveillance, observ…, behaviour / behavioral… |
| `vulnerableSubjects` | Vulnerable data subjects | child, children, minors, student(s), patient(s), vulnerable, elderly |
| `newActivity` | New / draft activity | Status is draft, or created within the last 90 days |

Keyword hits are signals, not findings. Confirm `automatedDecisions` and `systematicMonitoring`
hits with the user.

The prototype's posture panel (`lib/posture.ts`) uses the same keyword matchers as the checks
(`lib/ropa-check.ts`). Its transfer rule is still the simpler one: it doesn't treat EEA-only
destinations differently.

## Assessment triggers (default)
| Assessment | Required when any of |
|---|---|
| **PIA / DPIA** (Art. 35) | specialCategory, largeScale, systematicMonitoring, automatedDecisions, vulnerableSubjects |
| **LIA** — Legitimate Interests Assessment | legitimateInterests |
| **TIA** — Transfer Impact Assessment | internationalTransfer |
| **PbD** — Privacy by Design Review | newActivity, specialCategory, automatedDecisions |
| **AI Risk Assessment** | automatedDecisions |

## Review cadence (default)
Rules are evaluated in order, and the first match wins:
1. **High-risk activities**: specialCategory, automatedDecisions or systematicMonitoring → every 180 days
2. **Elevated (transfers / large-scale)**: internationalTransfer, largeScale or vulnerableSubjects → every 270 days
3. Otherwise the **default cadence** applies → 365 days (annually)

Certification is required at each review (`requireCertification: true`).

## Processor records
The same rules run for processor records, with two differences (see `processor-mode.md`):
- `legitimateInterests` never fires, because a processor has no lawful basis of its own. This
  differs from the prototype's `lib/posture.ts`, which still applies it to processor records.
- Each required assessment is given an **owner**. For example, a PIA/DPIA is the controller's,
  with the processor assisting under Art. 28(3)(f).

## Joint-controller records
Evaluated exactly as controller records. The prototype's posture rules don't look at `role` either.
