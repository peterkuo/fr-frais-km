'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "fr-frais-km",
  "revision": "1.0.0",
  "mode": "production",
  "templates": [
    "A",
    "D",
    "E"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "FR",
    "jurisdiction": "FR-National",
    "taxYear": "2026 (revenus 2025)",
    "effectiveFrom": "2026-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-03-01",
    "authority": "DGFiP (Impots.gouv.fr) / Service-Public.fr",
    "officialUrl": "https://www.impots.gouv.fr/simulateur-bareme-kilometrique",
    "checkedAt": "2026-12-31",
    "timeZone": "Europe/Paris",
    "sources": [
      "DGFiP / Impots.gouv.fr — Barème kilométrique voitures (3 CV à 7 CV+, arrêté du 27 mars 2023 non revalorisé pour revenus 2025 / déclaration 2026) et majoration +20 % véhicules 100 % électriques",
      "Service-Public.fr (F1989) — Frais professionnels : barème kilométrique et règle générale des 40 km domicile-travail",
      "Impots.gouv.fr — Abattement forfaitaire de 10 % sur les traitements et salaires (revenus 2025, déclaration 2026 : plancher 509 €, plafond 14 555 €)"
    ],
    "exclusions": [
      "Voitures uniquement (3 CV à 7 CV+) ; les motos et cyclomoteurs sont hors périmètre",
      "Les véhicules hybrides ne bénéficient pas de la majoration de +20 % réservée aux véhicules 100 % électriques"
    ],
    "assumptions": [
      "Salaire net imposable individuel avant abattement (cases 1AJ à 1DP)",
      "Arrondi final à l'euro le plus proche (0,50 € compté pour 1 €) pour le comparatif fiscal ; montant barème exact au centime également exposé"
    ]
  },
  "ruleSets": [
    {
      "id": "fr-frais-km-2026-rev2025",
      "from": "2026-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "fr2026"
    }
  ],
  "format": {
    "currency": "EUR",
    "moneyDigits": 2,
    "decimal": ",",
    "group": ".",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "salary",
      "type": "money",
      "min": "0",
      "max": "1000000000",
      "default": "35000",
      "allowGrouping": false,
      "allowSpaceGrouping": true,
      "privacy": "private",
      "required": true
    },
    {
      "id": "cv",
      "type": "enum",
      "options": [
        "3",
        "4",
        "5",
        "6",
        "7"
      ],
      "default": "5",
      "privacy": "private",
      "required": true
    },
    {
      "id": "isElectric",
      "type": "boolean",
      "default": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "distanceMode",
      "type": "enum",
      "options": [
        "trip",
        "annual"
      ],
      "default": "trip",
      "privacy": "private",
      "required": true
    },
    {
      "id": "oneWayKm",
      "type": "decimal",
      "scale": 2,
      "min": "0",
      "max": "50000",
      "default": "25",
      "allowGrouping": false,
      "allowSpaceGrouping": true,
      "privacy": "private",
      "required": true
    },
    {
      "id": "workDays",
      "type": "integer",
      "min": "0",
      "max": "366",
      "default": "215",
      "allowGrouping": false,
      "allowSpaceGrouping": true,
      "privacy": "private",
      "required": true
    },
    {
      "id": "capAt40",
      "type": "boolean",
      "default": true,
      "privacy": "private",
      "required": true
    },
    {
      "id": "annualKm",
      "type": "integer",
      "min": "0",
      "max": "300000",
      "default": "10750",
      "allowGrouping": false,
      "allowSpaceGrouping": true,
      "privacy": "private",
      "required": true
    },
    {
      "id": "otherExpenses",
      "type": "money",
      "min": "0",
      "max": "10000000",
      "default": "0",
      "allowGrouping": false,
      "allowSpaceGrouping": true,
      "privacy": "private",
      "required": true
    },
    {
      "id": "tmiRate",
      "type": "enum",
      "options": [
        "0",
        "11",
        "30",
        "41",
        "45"
      ],
      "default": "0",
      "privacy": "private",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "default-5cv-commute",
      "kind": "synthetic",
      "values": {
        "salary": "35000",
        "cv": "5",
        "isElectric": false,
        "distanceMode": "trip",
        "oneWayKm": "25",
        "workDays": "215",
        "capAt40": true,
        "annualKm": "10750",
        "otherExpenses": "0",
        "tmiRate": "0"
      }
    }
  ],
  "params": {
    "fr2026": {
      "deductionFloorCents": "50900",
      "deductionFloorMilliEur": "509000",
      "deductionCeilingMilliEur": "14555000",
      "commuteCapX100": "4000",
      "bracket1MaxKm": "5000",
      "bracket2MaxKm": "20000",
      "evMultiplierPct": "120",
      "baremeByCv": {
        "3": {
          "tiers": [
            {
              "upTo": "5000",
              "rateNum": "529",
              "fixedMinor": "0"
            },
            {
              "upTo": "20000",
              "rateNum": "316",
              "fixedMinor": "1065000"
            },
            {
              "upTo": null,
              "rateNum": "370",
              "fixedMinor": "0"
            }
          ]
        },
        "4": {
          "tiers": [
            {
              "upTo": "5000",
              "rateNum": "606",
              "fixedMinor": "0"
            },
            {
              "upTo": "20000",
              "rateNum": "340",
              "fixedMinor": "1330000"
            },
            {
              "upTo": null,
              "rateNum": "407",
              "fixedMinor": "0"
            }
          ]
        },
        "5": {
          "tiers": [
            {
              "upTo": "5000",
              "rateNum": "636",
              "fixedMinor": "0"
            },
            {
              "upTo": "20000",
              "rateNum": "357",
              "fixedMinor": "1395000"
            },
            {
              "upTo": null,
              "rateNum": "427",
              "fixedMinor": "0"
            }
          ]
        },
        "6": {
          "tiers": [
            {
              "upTo": "5000",
              "rateNum": "665",
              "fixedMinor": "0"
            },
            {
              "upTo": "20000",
              "rateNum": "374",
              "fixedMinor": "1457000"
            },
            {
              "upTo": null,
              "rateNum": "447",
              "fixedMinor": "0"
            }
          ]
        },
        "7": {
          "tiers": [
            {
              "upTo": "5000",
              "rateNum": "697",
              "fixedMinor": "0"
            },
            {
              "upTo": "20000",
              "rateNum": "394",
              "fixedMinor": "1515000"
            },
            {
              "upTo": null,
              "rateNum": "470",
              "fixedMinor": "0"
            }
          ]
        }
      },
      "tmiByCode": {
        "0": {
          "ratePct": "0"
        },
        "11": {
          "ratePct": "11"
        },
        "30": {
          "ratePct": "30"
        },
        "41": {
          "ratePct": "41"
        },
        "45": {
          "ratePct": "45"
        }
      }
    }
  },
  "nodes": [
    {
      "id": "isTripMode",
      "op": "logic.eq",
      "args": [
        "$in.distanceMode",
        {
          "literal": "trip"
        }
      ]
    },
    {
      "id": "clampedOneWayX100",
      "op": "math.min",
      "args": [
        "$in.oneWayKm",
        "$p.commuteCapX100"
      ]
    },
    {
      "id": "effectiveOneWayX100",
      "op": "logic.if",
      "args": [
        "$in.capAt40",
        "$n.clampedOneWayX100",
        "$in.oneWayKm"
      ]
    },
    {
      "id": "isOneWayOver40",
      "op": "logic.gt",
      "args": [
        "$in.oneWayKm",
        "$p.commuteCapX100"
      ]
    },
    {
      "id": "exceeded40",
      "op": "logic.and",
      "args": [
        "$n.isTripMode",
        "$n.isOneWayOver40"
      ]
    },
    {
      "id": "tripRoundX100",
      "op": "math.mul",
      "args": [
        "$n.effectiveOneWayX100",
        {
          "int": "2"
        }
      ]
    },
    {
      "id": "tripRawX100",
      "op": "math.mul",
      "args": [
        "$n.tripRoundX100",
        "$in.workDays"
      ]
    },
    {
      "id": "tripCountedKm",
      "op": "math.divRound",
      "args": [
        "$n.tripRawX100",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "countedKm",
      "op": "logic.if",
      "args": [
        "$n.isTripMode",
        "$n.tripCountedKm",
        "$in.annualKm"
      ]
    },
    {
      "id": "cvTiers",
      "op": "lookup.exact",
      "args": [
        "$p.baremeByCv",
        "$in.cv"
      ],
      "field": "tiers"
    },
    {
      "id": "baseMilliEur",
      "op": "tier.whole",
      "args": [
        "$n.countedKm",
        "$n.cvTiers"
      ],
      "rateDenominator": 1
    },
    {
      "id": "isUpTo5k",
      "op": "logic.lte",
      "args": [
        "$n.countedKm",
        "$p.bracket1MaxKm"
      ]
    },
    {
      "id": "isUpTo20k",
      "op": "logic.lte",
      "args": [
        "$n.countedKm",
        "$p.bracket2MaxKm"
      ]
    },
    {
      "id": "bracketMidOrHigh",
      "op": "logic.if",
      "args": [
        "$n.isUpTo20k",
        {
          "literal": "mid"
        },
        {
          "literal": "over20k"
        }
      ]
    },
    {
      "id": "bracket",
      "op": "logic.if",
      "args": [
        "$n.isUpTo5k",
        {
          "literal": "upTo5k"
        },
        "$n.bracketMidOrHigh"
      ]
    },
    {
      "id": "evMultiplierPct",
      "op": "logic.if",
      "args": [
        "$in.isElectric",
        "$p.evMultiplierPct",
        {
          "int": "100"
        }
      ]
    },
    {
      "id": "kmScale5",
      "op": "math.mul",
      "args": [
        "$n.baseMilliEur",
        "$n.evMultiplierPct"
      ]
    },
    {
      "id": "deductionCents",
      "op": "math.divRound",
      "args": [
        "$n.kmScale5",
        {
          "int": "1000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "deductionWholeEur",
      "op": "math.divRound",
      "args": [
        "$n.kmScale5",
        {
          "int": "100000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "otherExpensesScale5",
      "op": "math.mul",
      "args": [
        "$in.otherExpenses",
        {
          "int": "1000"
        }
      ]
    },
    {
      "id": "realTotalScale5",
      "op": "math.add",
      "args": [
        "$n.kmScale5",
        "$n.otherExpensesScale5"
      ]
    },
    {
      "id": "realTotalCents",
      "op": "math.divRound",
      "args": [
        "$n.realTotalScale5",
        {
          "int": "1000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "realTotalWholeEur",
      "op": "math.divRound",
      "args": [
        "$n.realTotalScale5",
        {
          "int": "100000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "isSalaryZero",
      "op": "logic.eq",
      "args": [
        "$in.salary",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "isSalaryBelowFloor",
      "op": "logic.lt",
      "args": [
        "$in.salary",
        "$p.deductionFloorCents"
      ]
    },
    {
      "id": "salaryMilliEur",
      "op": "math.mul",
      "args": [
        "$in.salary",
        {
          "int": "10"
        }
      ]
    },
    {
      "id": "tenRawMilliEur",
      "op": "math.mul",
      "args": [
        "$in.salary",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "isRawBelowFloor",
      "op": "logic.lt",
      "args": [
        "$n.tenRawMilliEur",
        "$p.deductionFloorMilliEur"
      ]
    },
    {
      "id": "isRawAboveCeiling",
      "op": "logic.gt",
      "args": [
        "$n.tenRawMilliEur",
        "$p.deductionCeilingMilliEur"
      ]
    },
    {
      "id": "tenStatusCeilOrStd",
      "op": "logic.if",
      "args": [
        "$n.isRawAboveCeiling",
        {
          "literal": "ceiling"
        },
        {
          "literal": "standard"
        }
      ]
    },
    {
      "id": "tenStatusNonCap",
      "op": "logic.if",
      "args": [
        "$n.isRawBelowFloor",
        {
          "literal": "floor"
        },
        "$n.tenStatusCeilOrStd"
      ]
    },
    {
      "id": "tenStatusNonZero",
      "op": "logic.if",
      "args": [
        "$n.isSalaryBelowFloor",
        {
          "literal": "salaryCap"
        },
        "$n.tenStatusNonCap"
      ]
    },
    {
      "id": "tenStatus",
      "op": "logic.if",
      "args": [
        "$n.isSalaryZero",
        {
          "literal": "zero"
        },
        "$n.tenStatusNonZero"
      ]
    },
    {
      "id": "tenMilliCeilOrStd",
      "op": "logic.if",
      "args": [
        "$n.isRawAboveCeiling",
        "$p.deductionCeilingMilliEur",
        "$n.tenRawMilliEur"
      ]
    },
    {
      "id": "tenMilliNonCap",
      "op": "logic.if",
      "args": [
        "$n.isRawBelowFloor",
        "$p.deductionFloorMilliEur",
        "$n.tenMilliCeilOrStd"
      ]
    },
    {
      "id": "tenMilliNonZero",
      "op": "logic.if",
      "args": [
        "$n.isSalaryBelowFloor",
        "$n.salaryMilliEur",
        "$n.tenMilliNonCap"
      ]
    },
    {
      "id": "tenFinalMilliEur",
      "op": "logic.if",
      "args": [
        "$n.isSalaryZero",
        {
          "int": "0"
        },
        "$n.tenMilliNonZero"
      ]
    },
    {
      "id": "tenRawCents",
      "op": "math.divRound",
      "args": [
        "$n.tenRawMilliEur",
        {
          "int": "10"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "tenDeductionCents",
      "op": "math.divRound",
      "args": [
        "$n.tenFinalMilliEur",
        {
          "int": "10"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "tenDeductionWholeEur",
      "op": "math.divRound",
      "args": [
        "$n.tenFinalMilliEur",
        {
          "int": "1000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "diffEur",
      "op": "math.sub",
      "args": [
        "$n.realTotalWholeEur",
        "$n.tenDeductionWholeEur"
      ]
    },
    {
      "id": "isRealWinner",
      "op": "logic.gt",
      "args": [
        "$n.diffEur",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "isTenWinner",
      "op": "logic.lt",
      "args": [
        "$n.diffEur",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "winnerTenOrTie",
      "op": "logic.if",
      "args": [
        "$n.isTenWinner",
        {
          "literal": "ten"
        },
        {
          "literal": "tie"
        }
      ]
    },
    {
      "id": "winner",
      "op": "logic.if",
      "args": [
        "$n.isRealWinner",
        {
          "literal": "real"
        },
        "$n.winnerTenOrTie"
      ]
    },
    {
      "id": "negDiffEur",
      "op": "math.sub",
      "args": [
        {
          "int": "0"
        },
        "$n.diffEur"
      ]
    },
    {
      "id": "absDiffEur",
      "op": "logic.if",
      "args": [
        "$n.isTenWinner",
        "$n.negDiffEur",
        "$n.diffEur"
      ]
    },
    {
      "id": "tmiRatePct",
      "op": "lookup.exact",
      "args": [
        "$p.tmiByCode",
        "$in.tmiRate"
      ],
      "field": "ratePct"
    },
    {
      "id": "taxDeltaNumerator",
      "op": "math.mul",
      "args": [
        "$n.absDiffEur",
        "$n.tmiRatePct"
      ]
    },
    {
      "id": "estimatedTaxDeltaEur",
      "op": "math.divRound",
      "args": [
        "$n.taxDeltaNumerator",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "salaryWholeEur",
      "op": "math.divRound",
      "args": [
        "$in.salary",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "rawTaxableReal",
      "op": "math.sub",
      "args": [
        "$n.salaryWholeEur",
        "$n.realTotalWholeEur"
      ]
    },
    {
      "id": "taxableBaseRealEur",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.rawTaxableReal"
      ]
    },
    {
      "id": "rawTaxableTen",
      "op": "math.sub",
      "args": [
        "$n.salaryWholeEur",
        "$n.tenDeductionWholeEur"
      ]
    },
    {
      "id": "taxableBaseTenEur",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.rawTaxableTen"
      ]
    },
    {
      "id": "taxableBaseComparison",
      "op": "compare.cost",
      "args": [
        "$n.taxableBaseRealEur",
        "$n.taxableBaseTenEur"
      ],
      "planIds": [
        "real",
        "ten"
      ]
    }
  ],
  "outputs": [
    {
      "id": "countedKm",
      "ref": "$n.countedKm",
      "type": "integer",
      "unit": "km"
    },
    {
      "id": "effectiveOneWayX100",
      "ref": "$n.effectiveOneWayX100",
      "type": "decimal",
      "scale": 2,
      "unit": "km"
    },
    {
      "id": "exceeded40",
      "ref": "$n.exceeded40",
      "type": "boolean"
    },
    {
      "id": "bracket",
      "ref": "$n.bracket",
      "type": "text"
    },
    {
      "id": "baseMilliEur",
      "ref": "$n.baseMilliEur",
      "type": "decimal",
      "scale": 3,
      "unit": "EUR"
    },
    {
      "id": "evMultiplierPct",
      "ref": "$n.evMultiplierPct",
      "type": "integer",
      "unit": "%"
    },
    {
      "id": "deductionCents",
      "ref": "$n.deductionCents",
      "type": "money"
    },
    {
      "id": "deductionWholeEur",
      "ref": "$n.deductionWholeEur",
      "type": "integer",
      "unit": "EUR"
    },
    {
      "id": "realTotalCents",
      "ref": "$n.realTotalCents",
      "type": "money"
    },
    {
      "id": "realTotalWholeEur",
      "ref": "$n.realTotalWholeEur",
      "type": "integer",
      "unit": "EUR"
    },
    {
      "id": "tenRawCents",
      "ref": "$n.tenRawCents",
      "type": "money"
    },
    {
      "id": "tenDeductionCents",
      "ref": "$n.tenDeductionCents",
      "type": "money"
    },
    {
      "id": "tenDeductionWholeEur",
      "ref": "$n.tenDeductionWholeEur",
      "type": "integer",
      "unit": "EUR"
    },
    {
      "id": "tenStatus",
      "ref": "$n.tenStatus",
      "type": "text"
    },
    {
      "id": "diffEur",
      "ref": "$n.diffEur",
      "type": "integer",
      "unit": "EUR"
    },
    {
      "id": "absDiffEur",
      "ref": "$n.absDiffEur",
      "type": "integer",
      "unit": "EUR"
    },
    {
      "id": "winner",
      "ref": "$n.winner",
      "type": "text"
    },
    {
      "id": "estimatedTaxDeltaEur",
      "ref": "$n.estimatedTaxDeltaEur",
      "type": "integer",
      "unit": "EUR"
    },
    {
      "id": "taxableBaseRealEur",
      "ref": "$n.taxableBaseRealEur",
      "type": "integer",
      "unit": "EUR"
    },
    {
      "id": "taxableBaseTenEur",
      "ref": "$n.taxableBaseTenEur",
      "type": "integer",
      "unit": "EUR"
    },
    {
      "id": "taxableBaseComparison",
      "ref": "$n.taxableBaseComparison",
      "type": "comparison"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "kpi",
        "refs": [
          "realTotalWholeEur",
          "tenDeductionWholeEur",
          "absDiffEur",
          "countedKm"
        ]
      },
      {
        "type": "compare",
        "refs": [
          "taxableBaseComparison"
        ]
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "result",
      "input"
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "FR-KM-LAW-SPEC-01",
      "FR-KM-LAW-SPEC-02",
      "FR-KM-LAW-SPEC-03",
      "FR-KM-LAW-SPEC-04",
      "FR-KM-LAW-SPEC-05",
      "FR-KM-DEFAULT-35K-5CV-TRIP",
      "FR-KM-BRACKET-5000-5CV",
      "FR-KM-BRACKET-5001-5CV",
      "FR-KM-BRACKET-20000-5CV",
      "FR-KM-BRACKET-20001-5CV",
      "FR-KM-4CV-EV-3000KM-OTHER",
      "FR-KM-TEN-SALARY-CAP-300",
      "FR-KM-TEN-FLOOR-4000",
      "FR-KM-TEN-CEILING-200000",
      "FR-KM-TIE-26450-3CV-5000",
      "FR-KM-COMMUTE-CAP-60KM",
      "FR-KM-ZERO-ALL",
      "FR-KM-TMI-30-HIGH-SALARY",
      "FR-KM-FLOAT-FIX-7CV-EV-5000",
      "FR-KM-FLOAT-FIX-4CV-EV-53325"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "comparison",
      "field"
    ],
    "print": false,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
