# LAW-SPEC: France 2026 Official Mileage Allowance Scale (Barème Kilométrique & +20% EV Bonus) (`fr-frais-km`)

## 1. Metadata & Effective Window
- **App Slug**: `fr-frais-km`
- **Jurisdiction**: France (FR — DGFiP / Impots.gouv.fr)
- **Statute / Scheme**: Code général des impôts (Barème kilométrique voitures 3 CV à 7 CV+ sur 3 tranches <= 5 000 km / 5 001–20 000 km / > 20 000 km & Majoration +20 % véhicules 100 % électriques)
- **Active Law Window**: `2026-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-03-01`
- **Currency & Rounding**: EUR (€); rounded half-up to 2 decimal places (`r2`).
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Direction générale des Finances publiques (Impots.gouv.fr) | Barème kilométrique officiel voitures (3 CV à 7 CV+ & Majoration +20 % véhicules 100 % électriques) | https://www.impots.gouv.fr/simulateur-bareme-kilometrique |
| S2 | Service-Public.fr | Impôt sur le revenu — Frais professionnels : barème kilométrique | https://www.service-public.fr/particuliers/vosdroits/F1989 |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `fiscalPowerCv` | enum | `3` \| `4` \| `5` \| `6` \| `7` | `5` | Fiscal horsepower (`<= 3` uses `3`, `>= 7` uses `7`). |
| `annualBusinessKm` | number | `>= 0` | `8000` | Annual professional distance (`d`, km). |
| `isFullElectric` | boolean | `true` \| `false` | `false` | `100%` electric vehicles receive `+20%` (`× 1.20`) uplift (hybrids excluded). |

### 3.2 Core Statutory Table (DGFiP Cars, S1, S2)
- **3 CV**: `<=5k`: `d × 0.529` | `5,001–20k`: `d × 0.316 + 1,065` | `>20k`: `d × 0.370`
- **4 CV**: `<=5k`: `d × 0.606` | `5,001–20k`: `d × 0.340 + 1,330` | `>20k`: `d × 0.407`
- **5 CV**: `<=5k`: `d × 0.636` | `5,001–20k`: `d × 0.357 + 1,395` | `>20k`: `d × 0.427`
- **6 CV**: `<=5k`: `d × 0.665` | `5,001–20k`: `d × 0.374 + 1,457` | `>20k`: `d × 0.447`
- **7 CV+**: `<=5k`: `d × 0.697` | `5,001–20k`: `d × 0.394 + 1,515` | `>20k`: `d × 0.470`
- **100% EV Bonus**: `total = base × 1.20`.

### 3.3 Exact Calculation Algorithm
```text
baseEur = bareme(fiscalPowerCv, annualBusinessKm)
deductionEur = round2(baseEur * (isFullElectric ? 1.20 : 1.00))
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (5 CV thermal, 4,000 km -> 4,000 × 0.636 = €2,544.00)**: `fiscalPowerCv=5, annualBusinessKm=4000, isFullElectric=false, deductionEur=2544` (S1).
2. **Case 2 (6 CV 100% EV, 4,000 km -> 4,000 × 0.665 × 1.20 = €3,192.00)**: `fiscalPowerCv=6, annualBusinessKm=4000, isFullElectric=true, deductionEur=3192` (S1).
3. **Case 3 (5 CV 100% EV, 12,000 km -> (12,000 × 0.357 + 1,395) × 1.20 = 5,679 × 1.20 = €6,814.80)**: `fiscalPowerCv=5, annualBusinessKm=12000, isFullElectric=true, deductionEur=6814.8` (S1, S2).
4. **Case 4 (3 CV thermal, 25,000 km -> 25,000 × 0.370 = €9,250.00)**: `fiscalPowerCv=3, annualBusinessKm=25000, isFullElectric=false, deductionEur=9250` (S1).
5. **Case 5 (7 CV+ thermal, 10,000 km -> 10,000 × 0.394 + 1,515 = €5,455.00)**: `fiscalPowerCv=7, annualBusinessKm=10000, isFullElectric=false, deductionEur=5455` (S1).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified France DGFiP official barème kilométrique (3-7 CV+ across 3 distance bands + 20% 100% EV uplift) across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | R0 Auditor P2-T4-B5 FR | `verified-enacted-in-force` | MATCH (LOW): calc.js implements exact 2026 CGI 3-7 CV+ mileage brackets and 20% EV uplift matching all 5 spot checks in totalExact. | S1, S2 |
