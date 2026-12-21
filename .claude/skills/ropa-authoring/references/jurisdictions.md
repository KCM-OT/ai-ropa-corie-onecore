# Jurisdictions: which law's record rules apply

The skill's baseline is GDPR Article 30 (EU). Three other regimes require a record of processing
activities, or something very close to it. Each has its own content rules, terms and exemptions:

| Code | Regime | Record duty | Who keeps a record |
|---|---|---|---|
| `EU_GDPR` | EU General Data Protection Regulation | Art. 30 | Controllers and processors |
| `UK_GDPR` | UK GDPR, with the Data Protection Act 2018 | Art. 30 UK GDPR | Controllers and processors |
| `CH_FADP` | Swiss Federal Act on Data Protection (revised, in force 1 Sept 2023) | Art. 12 FADP | Controllers and processors |
| `BR_LGPD` | Brazil's General Data Protection Law (Law No. 13.709/2018) | Art. 37 LGPD | Controllers (*controlador*) and operators (*operador*) |

A record can fall under **more than one** regime. Examples: a UK entity whose processing also
targets people in the EU, or a Swiss service with Brazilian users. When several apply, the record
must meet every one of them. Ask for the union of their items, and say which regime needs which.

## Deciding which regimes apply (Step 2)

Record the result as `regimes`: a list of codes, for example `["UK_GDPR", "EU_GDPR"]`. Look at:

1. **The owning group entity's location** (its `jurisdiction` in the group structure). This is usually
   the main regime: a UK entity → `UK_GDPR`, a German entity → `EU_GDPR`.
2. **Where the data subjects are** (`dataSubjectLocations`). All four laws reach organisations
   outside their territory in some cases. Examples: offering goods or services to, or monitoring,
   people in the EU or UK; processing with effects in Switzerland; processing data collected in
   Brazil, or offering goods or services to people there.
3. **The record's `jurisdiction` field**, if the user already gave one.

If none of these points to the EU, UK, Switzerland or Brazil, say so plainly. Use GDPR Article 30 as
the baseline, and ask where the people whose data this is are located. Don't guess a regime. The
checks script infers regimes from the same three inputs when `regimes` isn't set, and reports
whether each one was stated, inferred or assumed.

Extraterritorial reach is a legal judgement. Present an inferred regime as a suggestion for the
privacy team to confirm, not as a finding.

## Field coverage by regime

✓ = required, ◐ = "where possible" or "if possible", — = not required by the record article.

| Field | EU GDPR Art. 30(1) | UK GDPR Art. 30(1) | Swiss FADP Art. 12(2) | Brazil LGPD Art. 37 |
|---|---|---|---|---|
| Controller identity and contact (`controllerDetails`) | ✓ (a) | ✓ (a) | ✓ (a) identity | No content list in the law |
| Purpose (`purpose`) | ✓ (b) | ✓ (b) | ✓ (b) | No content list in the law |
| Data subject and personal data categories | ✓ (c) | ✓ (c) | ✓ (c) | No content list in the law |
| Recipients (`recipients`) | ✓ (d) | ✓ (d) | ✓ (d) | No content list in the law |
| Transfers / disclosures abroad, with destination and safeguard | ✓ (e) | ✓ (e) | ✓ (g), only if disclosed abroad: the State and the Art. 16(2) guarantee | No content list in the law |
| Retention (`retentionPeriod`) | ◐ (f) | ◐ (f) | ◐ (e), period or criteria | No content list in the law |
| Security measures (`securityMeasures`) | ◐ (g) | ◐ (g) | ◐ (f) | No content list in the law |
| Legal basis (`legalBasis`) | — (good practice) | — (good practice) | — (not a record item; see below) | Good practice: record the Art. 7 basis (`lgpdLegalBasis`) |

Processor records: EU and UK Art. 30(2) are covered in `processor-mode.md`. Swiss Art. 12(3)
requires the processor's and controller's identity, the categories of processing carried out for
the controller, and items (f) security and (g) disclosure abroad. It doesn't require retention.
Brazil's Art. 37 applies to the operator in the same way as to the controller.

## EU GDPR (baseline)

Everything else in this skill describes the EU rules. Exemption under Art. 30(5): organisations with
fewer than 250 persons don't need a record unless the processing is likely to result in a risk, is
not occasional, or includes special-category or criminal-offence data. Always draft the record
anyway; the exemption is a matter for the privacy team.

## United Kingdom (UK GDPR)

- **Record contents:** Art. 30 UK GDPR has the same items as the EU text. Security measures may
  instead be "the security measures referred to in section 28(3) of the 2018 Act" (Data Protection
  Act 2018), as appropriate.
- **Form and access:** "in writing, including in electronic form" (Art. 30(3)). It must be made
  available to the UK regulator on request (Art. 30(4); the current text says "the Commission").
- **Exemption (Art. 30(5)):** the same as the EU's. Fewer than 250 persons is exempt, unless the
  processing is likely to result in a risk, is not occasional, or includes special-category data
  (Art. 9(1)) or criminal conviction and offence data (Art. 10).
- **Transfers:** "third country" in a UK record means a country outside the UK. A transfer from a UK
  entity to the EU or EEA is a restricted transfer under UK law, even though it isn't one under EU
  law. Name the destination and the safeguard the organisation relies on (for example a UK adequacy
  regulation or a UK transfer agreement).
- **Not verified:** the ICO's guidance on what to document beyond Article 30, and the ICO's names for
  UK transfer mechanisms, could not be checked (the ICO site was under maintenance on 11 Dec 2026).
  Don't present them as ICO requirements until they've been checked.

## Switzerland (FADP)

- **Record contents (Art. 12(2), controller):** "as a minimum":
  - a. the identity of the controller
  - b. the purpose of processing
  - c. the categories of data subjects and of personal data
  - d. the categories of recipients
  - e. *if possible*, the retention period or the criteria for setting it
  - f. *if possible*, a general description of the data security measures (Art. 8)
  - g. if data are disclosed abroad, the State concerned and the guarantees under Art. 16(2)
- **Processor record (Art. 12(3)):** the processor's and controller's identity, the categories of
  processing carried out for the controller, and items f and g above.
- **Representatives** of foreign controllers keep a record with the Art. 12(2) items (Art. 15).
  **Federal bodies** must notify the FDPIC of their records (Art. 12(4)). Private companies have no
  such duty.
- **No legal-basis field.** The FADP doesn't require a legal basis for private processing. Processing
  is lawful unless it unlawfully breaches personality rights. A breach can be justified by consent,
  an overriding private or public interest, or the law (Arts. 30–31). The record doesn't need a
  legal basis, but explicit consent is required for sensitive personal data and for high-risk
  profiling by a private person (Art. 6(7)).
- **Sensitive personal data (Art. 5(c))** is wider than GDPR Art. 9. As well as religious,
  philosophical, political or trade-union views, health, intimate sphere, race or ethnicity,
  genetic data and identifying biometric data, it includes:
  - data on **administrative and criminal proceedings or sanctions**
  - data on **social assistance measures**
- **High-risk profiling (Art. 5(g)):** profiling that poses a high risk to personality or fundamental
  rights by combining data that allow an assessment of essential aspects of a person's personality.
- **Disclosure abroad:** the FADP says "disclosure abroad", not "transfer". It's allowed to countries
  on the Federal Council's adequacy list (Annex 1 of the Data Protection Ordinance). Otherwise one of
  these guarantees is needed (Art. 16(2)):
  - an international treaty
  - contract clauses notified to the FDPIC beforehand
  - specific guarantees of a federal body, notified beforehand
  - standard data protection clauses approved, issued or recognised by the FDPIC (it recognises the
    EU SCCs)
  - binding corporate rules approved by the FDPIC or by an authority in an adequate country

  Art. 17 lists exceptions, such as explicit consent or disclosure directly connected with a
  contract. The record must name the State and the guarantee.
- **Exemption (Ordinance Art. 24):** private organisations with fewer than 250 employees on
  1 January, and natural persons, are exempt unless they process a large volume of sensitive
  personal data or carry out high-risk profiling. FADP Art. 12(5) also refers to "negligible risk",
  which the Ordinance doesn't repeat; that difference needs legal review. Always draft the record
  anyway.

## Brazil (LGPD)

- **Record duty (Art. 37):** "O controlador e o operador devem manter registro das operações de
  tratamento de dados pessoais que realizarem, especialmente quando baseado no legítimo interesse."
  The controller and the operator must keep a record of the processing operations they carry out,
  *especially* when based on legitimate interest. The law gives **no list of contents**, so use the
  Art. 30 fields as the structure, and add the LGPD legal basis.
- **Terms:** controller = *controlador*; processor = *operador*; DPO = *encarregado*; sensitive
  personal data = *dado pessoal sensível*; regulator = ANPD.
- **Legal bases (Art. 7)**, recorded as `lgpdLegalBasis`, one of:

  | `lgpdLegalBasis` | Art. 7 | Closest GDPR basis |
  |---|---|---|
  | Consent | I | Consent |
  | Legal or regulatory obligation | II | Legal obligation |
  | Public administration | III | Public task |
  | Research | IV | — |
  | Contract | V | Contract |
  | Exercise of rights | VI | — |
  | Protection of life | VII | Vital interests |
  | Health protection | VIII | — |
  | Legitimate interests | IX | Legitimate interests |
  | Credit protection | X | — |

  Ask for the LGPD basis directly when Brazil applies. Don't silently copy it from the GDPR basis; the
  mapping above is only a starting suggestion.
- **Sensitive personal data (Art. 5(II))**: racial or ethnic origin, religious belief, political
  opinion, union or religious, philosophical or political organisation membership, health or sex
  life, genetic or biometric data. It can only rest on an **Art. 11** basis: specific and
  highlighted consent; legal or regulatory obligation; public policies; research; exercise of
  rights, including in contracts; protection of life; health protection; or fraud prevention and
  security in identification and authentication. **Legitimate interests and credit protection are
  not available** for sensitive data, and nor is plain contract performance.
- **Legitimate interest (Art. 10):** only strictly necessary data, with transparency measures. The
  ANPD may ask for a data protection impact report (Art. 10 §3). Record why the interest is
  legitimate, and keep the balancing assessment on file.
- **International transfers (Art. 33):** allowed only with a listed mechanism, including:
  - an adequacy decision
  - the ANPD's standard contractual clauses (Resolution CD/ANPD 19/2024)
  - specific contractual clauses
  - global corporate rules
  - seals, certificates or codes of conduct
  - specific and highlighted consent
  - other listed cases

  Under Resolution 19/2024 (23 Aug 2024), organisations using contractual clauses had 12 months to
  adopt the ANPD's standard clauses, which must be used **in full and unaltered** (Arts. 2, 16).
- **Small processing agents (Resolution CD/ANPD 2/2022):** microenterprises, small companies and
  startups may keep a **simplified** record (Art. 9), using a model the ANPD said it would provide.
  The simplification isn't available to agents that:
  - carry out high-risk processing (at least one general criterion, such as large scale or a
    significant effect on rights, plus one specific criterion, such as new technology, public-area
    surveillance, solely automated decisions, or sensitive data or data of children, teenagers or
    older people)
  - exceed the revenue limits
  - belong to an economic group whose combined revenue exceeds them

  A large group's entities are normally excluded.
- **Not verified:** the ANPD's simplified record template wasn't found on the ANPD site.

## Sources (checked 11 Dec 2026)

- UK GDPR Art. 30: https://www.legislation.gov.uk/eur/2016/679/article/30
- Swiss FADP (unofficial English translation; the German, French and Italian texts are binding): https://www.fedlex.admin.ch/filestore/fedlex.data.admin.ch/eli/cc/2022/491/20230901/en/html/fedlex-data-admin-ch-eli-cc-2022-491-20230901-en-html.html
- Swiss Data Protection Ordinance: https://www.fedlex.admin.ch/filestore/fedlex.data.admin.ch/eli/cc/2022/568/20230901/en/html/fedlex-data-admin-ch-eli-cc-2022-568-20230901-en-html.html
- FDPIC on disclosure abroad: https://www.edoeb.admin.ch/en/cross-border-transfer-of-personal-data
- LGPD: https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm
- ANPD Resolution 2/2022: https://www.gov.br/anpd/pt-br/documentos-e-publicacoes/regulamentacoes-da-anpd/resolucao-cd-anpd-no-2-de-27-de-janeiro-de-2022
- ANPD Resolution 19/2024: https://www.gov.br/anpd/pt-br/acesso-a-informacao/institucional/atos-normativos/regulamentacoes_anpd/resolucao-cd-anpd-no-19-de-23-de-agosto-de-2024
