'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "ph-vat-ewt",
  "revision": "1.1.0",
  "mode": "production",
  "templates": [
    "A",
    "B",
    "D"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "PH",
    "jurisdiction": "Philippines — Bureau of Internal Revenue (BIR)",
    "taxYear": 2026,
    "effectiveFrom": "2018-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-15",
    "authority": "Bureau of Internal Revenue (BIR) — NIRC Sec. 106/108 (EOPT Act RA 11976), RR 2-98 & RR 11-2018",
    "officialUrl": "https://www.bir.gov.ph/index.php/tax-information/value-added-tax.html",
    "checkedAt": "2026-12-31",
    "timeZone": "Asia/Manila",
    "sources": [
      "Bureau of Internal Revenue (BIR) — Value-Added Tax (NIRC Sec. 106/108): 12% standard VAT rate on VAT-registered taxpayers (PHP 3,000,000 annual threshold), VAT-inclusive extraction = Gross / 1.12.",
      "Bureau of Internal Revenue (BIR) — Expanded Withholding Tax (RR 2-98 & RR 11-2018, Form 2307 / 1601-EQ): EWT computed strictly on VAT-exclusive net base: 1% goods (WC158/WI158), 2% services/contractors (WC157/WI157), 5% rentals (WC100/WI100) & ind. prof. <= PHP 3M (WI010), 10% ind. prof. > PHP 3M / corp. prof. <= PHP 720k (WC010/WI011), 15% corp. prof. > PHP 720k (WC011)."
    ],
    "exclusions": [
      "Does not compute 3% Percentage Tax (BIR Form 2551Q) or 8% optional flat income tax regime for Non-VAT taxpayers.",
      "Does not cover zero-rated (0%) VAT export transactions, VAT-exempt mixed sales apportionment, or special documentary stamp taxes."
    ],
    "assumptions": [
      "All PHP amounts are computed in exact integer centavos (1 PHP = 100 centavos) with HALF_UP rounding to 2 decimal places.",
      "Zero-centavo conservation is guaranteed: Net Sales + VAT === Gross Invoice, and Gross Invoice - EWT === Net Cash Payable."
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "ruleSets": [
    {
      "id": "ph-vat-ewt-2026",
      "from": "2018-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "ph2026"
    }
  ],
  "format": {
    "currency": "PHP",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "amountPhp",
      "type": "money",
      "min": "0",
      "max": "100000000000",
      "default": "100000.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "vatStatus",
      "type": "enum",
      "options": [
        "vat12",
        "nonvat"
      ],
      "default": "vat12",
      "privacy": "private",
      "required": true
    },
    {
      "id": "priceBasis",
      "type": "enum",
      "options": [
        "excl",
        "incl"
      ],
      "default": "excl",
      "privacy": "private",
      "required": true
    },
    {
      "id": "ewtTier",
      "type": "enum",
      "options": [
        "none0",
        "goods1",
        "svc2",
        "rent5",
        "prof5",
        "prof10",
        "prof15"
      ],
      "default": "prof5",
      "privacy": "private",
      "required": true
    }
  ],
  "params": {
    "ph2026": {
      "zero": "0",
      "one": "1",
      "twelve": "12",
      "fifteen": "15",
      "hundred": "100",
      "oneTwelve": "112",
      "tenThousand": "10000",
      "validVatStatusTable": {
        "vat12": "1",
        "nonvat": "1"
      },
      "isVatRegisteredTable": {
        "vat12": "1",
        "nonvat": "0"
      },
      "validPriceBasisTable": {
        "excl": "1",
        "incl": "1"
      },
      "isVatInclusiveTable": {
        "excl": "0",
        "incl": "1"
      },
      "validEwtTierTable": {
        "none0": "1",
        "goods1": "1",
        "svc2": "1",
        "rent5": "1",
        "prof5": "1",
        "prof10": "1",
        "prof15": "1"
      },
      "ewtRatePctTable": {
        "none0": "0",
        "goods1": "1",
        "svc2": "2",
        "rent5": "5",
        "prof5": "5",
        "prof10": "10",
        "prof15": "15"
      }
    }
  },
  "nodes": [
    {
      "id": "guardAmount",
      "op": "round.clamp",
      "args": [
        "$in.amountPhp"
      ],
      "hardMin": "0",
      "hardMax": "100000000000",
      "errorField": "amountPhp"
    },
    {
      "id": "vatValidRaw",
      "op": "lookup.exact",
      "args": [
        "$p.validVatStatusTable",
        "$in.vatStatus"
      ]
    },
    {
      "id": "guardVatStatus",
      "op": "round.clamp",
      "args": [
        "$n.vatValidRaw"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "vatStatus"
    },
    {
      "id": "basisValidRaw",
      "op": "lookup.exact",
      "args": [
        "$p.validPriceBasisTable",
        "$in.priceBasis"
      ]
    },
    {
      "id": "guardPriceBasis",
      "op": "round.clamp",
      "args": [
        "$n.basisValidRaw"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "priceBasis"
    },
    {
      "id": "ewtValidRaw",
      "op": "lookup.exact",
      "args": [
        "$p.validEwtTierTable",
        "$in.ewtTier"
      ]
    },
    {
      "id": "guardEwtTier",
      "op": "round.clamp",
      "args": [
        "$n.ewtValidRaw"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "ewtTier"
    },
    {
      "id": "zeroVal",
      "op": "math.add",
      "args": [
        "$p.zero",
        "$p.zero"
      ]
    },
    {
      "id": "isVatNum",
      "op": "lookup.exact",
      "args": [
        "$p.isVatRegisteredTable",
        "$in.vatStatus"
      ],
      "requires": [
        "$n.guardVatStatus"
      ]
    },
    {
      "id": "isVatRegistered",
      "op": "logic.eq",
      "args": [
        "$n.isVatNum",
        "$p.one"
      ]
    },
    {
      "id": "isInclNum",
      "op": "lookup.exact",
      "args": [
        "$p.isVatInclusiveTable",
        "$in.priceBasis"
      ],
      "requires": [
        "$n.guardPriceBasis"
      ]
    },
    {
      "id": "isVatInclusive",
      "op": "logic.eq",
      "args": [
        "$n.isInclNum",
        "$p.one"
      ]
    },
    {
      "id": "ewtRatePctRaw",
      "op": "lookup.exact",
      "args": [
        "$p.ewtRatePctTable",
        "$in.ewtTier"
      ],
      "requires": [
        "$n.guardEwtTier"
      ]
    },
    {
      "id": "ewtRatePct",
      "op": "math.add",
      "args": [
        "$n.ewtRatePctRaw",
        "$p.zero"
      ]
    },
    {
      "id": "isCorpProf15",
      "op": "logic.eq",
      "args": [
        "$n.ewtRatePct",
        "$p.fifteen"
      ]
    },
    {
      "id": "vatRatePctRaw",
      "op": "logic.if",
      "args": [
        "$n.isVatRegistered",
        "$p.twelve",
        "$p.zero"
      ]
    },
    {
      "id": "vatRatePct",
      "op": "math.add",
      "args": [
        "$n.vatRatePctRaw",
        "$p.zero"
      ]
    },
    {
      "id": "isVatAndIncl",
      "op": "logic.and",
      "args": [
        "$n.isVatRegistered",
        "$n.isVatInclusive"
      ]
    },
    {
      "id": "netFromIncl",
      "op": "math.mulDivRound",
      "args": [
        "$in.amountPhp",
        "$p.hundred",
        "$p.oneTwelve"
      ],
      "requires": [
        "$n.guardAmount"
      ]
    },
    {
      "id": "netSalesPhp",
      "op": "logic.if",
      "args": [
        "$n.isVatAndIncl",
        "$n.netFromIncl",
        "$in.amountPhp"
      ],
      "requires": [
        "$n.guardAmount"
      ]
    },
    {
      "id": "vatFromIncl",
      "op": "math.sub",
      "args": [
        "$in.amountPhp",
        "$n.netFromIncl"
      ],
      "requires": [
        "$n.guardAmount"
      ]
    },
    {
      "id": "vatFromExcl",
      "op": "math.mulDivRound",
      "args": [
        "$in.amountPhp",
        "$p.twelve",
        "$p.hundred"
      ],
      "requires": [
        "$n.guardAmount"
      ]
    },
    {
      "id": "vatIfRegistered",
      "op": "logic.if",
      "args": [
        "$n.isVatInclusive",
        "$n.vatFromIncl",
        "$n.vatFromExcl"
      ]
    },
    {
      "id": "vatAmountPhp",
      "op": "logic.if",
      "args": [
        "$n.isVatRegistered",
        "$n.vatIfRegistered",
        "$n.zeroVal"
      ]
    },
    {
      "id": "grossInvoicePhp",
      "op": "math.add",
      "args": [
        "$n.netSalesPhp",
        "$n.vatAmountPhp"
      ]
    },
    {
      "id": "ewtAmountPhp",
      "op": "math.mulDivRound",
      "args": [
        "$n.netSalesPhp",
        "$n.ewtRatePct",
        "$p.hundred"
      ]
    },
    {
      "id": "netCashPayablePhp",
      "op": "math.sub",
      "args": [
        "$n.grossInvoicePhp",
        "$n.ewtAmountPhp"
      ]
    },
    {
      "id": "hasPositiveGross",
      "op": "logic.gt",
      "args": [
        "$n.grossInvoicePhp",
        "$p.zero"
      ]
    },
    {
      "id": "safeGrossDivisor",
      "op": "logic.if",
      "args": [
        "$n.hasPositiveGross",
        "$n.grossInvoicePhp",
        "$p.one"
      ]
    },
    {
      "id": "rawEffEwtBps",
      "op": "math.mulDivRound",
      "args": [
        "$n.ewtAmountPhp",
        "$p.tenThousand",
        "$n.safeGrossDivisor"
      ]
    },
    {
      "id": "effectiveEwtOnGrossBps",
      "op": "logic.if",
      "args": [
        "$n.hasPositiveGross",
        "$n.rawEffEwtBps",
        "$n.zeroVal"
      ]
    }
  ],
  "outputs": [
    {
      "id": "netSalesPhp",
      "ref": "$n.netSalesPhp",
      "type": "money",
      "primary": false
    },
    {
      "id": "vatAmountPhp",
      "ref": "$n.vatAmountPhp",
      "type": "money",
      "primary": false
    },
    {
      "id": "grossInvoicePhp",
      "ref": "$n.grossInvoicePhp",
      "type": "money",
      "primary": false
    },
    {
      "id": "ewtAmountPhp",
      "ref": "$n.ewtAmountPhp",
      "type": "money",
      "primary": false
    },
    {
      "id": "netCashPayablePhp",
      "ref": "$n.netCashPayablePhp",
      "type": "money",
      "primary": true
    },
    {
      "id": "vatRatePct",
      "ref": "$n.vatRatePct",
      "type": "integer",
      "primary": false
    },
    {
      "id": "ewtRatePct",
      "ref": "$n.ewtRatePct",
      "type": "integer",
      "primary": false
    },
    {
      "id": "effectiveEwtOnGrossBps",
      "ref": "$n.effectiveEwtOnGrossBps",
      "type": "integer",
      "primary": false
    },
    {
      "id": "isVatRegistered",
      "ref": "$n.isVatRegistered",
      "type": "boolean",
      "primary": false
    },
    {
      "id": "isVatInclusive",
      "ref": "$n.isVatInclusive",
      "type": "boolean",
      "primary": false
    },
    {
      "id": "isCorpProf15",
      "ref": "$n.isCorpProf15",
      "type": "boolean",
      "primary": false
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
        "type": "advanced"
      },
      {
        "type": "kpi"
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
    ]
  },
  "oracles": {
    "file": "tools/oracles/index.json"
  },
  "acceptance": {
    "desktopMaxWidth": 1280,
    "mobileMinWidth": 360,
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ]
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
