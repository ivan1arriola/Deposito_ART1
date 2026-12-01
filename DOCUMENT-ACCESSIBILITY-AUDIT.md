# Document Accessibility Audit

An audit of documents, run on 2026-11-29. Read the executive summary for the verdict, the priorities section for what to do first, and the findings tables for detail.

## Metadata

What was audited, with what, and under which settings.

| Field              | Value                                |
| ------------------ | ------------------------------------ |
| Date               | 2026-11-29                           |
| Scope              | 1 item                               |
| Skills run         | pdf-accessibility                    |
| Tooling            | node v24.20.0, a11y-mcp-server 7.1.0 |
| Scan configuration | defaults, no config file found       |
| Checks counted     | 10                                   |

Audited:

- `public/docs/manual-usuario-final.pdf`

## Executive summary

Fail. Critical or serious findings must be fixed before this ships.

The headline numbers for this run.

| Measure                          | Value         |
| -------------------------------- | ------------- |
| Score                            | 68 out of 100 |
| Grade                            | D             |
| Findings                         | 5             |
| Blocking (critical plus serious) | 3             |
| Verdict                          | Fail          |

## Severity breakdown

Counts by severity, highest impact first.

| Severity | Count | What it means                             |
| -------- | ----: | ----------------------------------------- |
| critical |     0 | Blocks a person from completing the task  |
| serious  |     3 | Major barrier with a difficult workaround |
| moderate |     1 | Real friction, workaround exists          |
| minor    |     1 | Noticeable but rarely blocking            |

## Findings

5 findings, ordered by severity then by rule.

### Serious (3)

Each row names the rule, the criterion it fails, where it is, and what to change.

| Rule                     | WCAG    | Location                                                      | Problem                                                                                                           | Fix                                                                                                                                                                     |
| ------------------------ | ------- | ------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `PDFBP.TEXT.EXTRACTABLE` | 1.1.1 A | manual-usuario-final.pdf: all 10 pages                        | The scan detected no extractable text, which may leave meaningful page content inaccessible to screen readers.    | If the pages contain meaningful text as images, apply OCR and verify its accuracy; preferably rebuild from an accessible source with selectable text and semantic tags. |
| `PDFUA.01.001`           | 1.3.1 A | manual-usuario-final.pdf: document catalog (/StructTreeRoot)  | The PDF has no structure tree, so its semantic content and relationships are unavailable to assistive technology. | Re-export from an accessible source with semantic tags, then verify the tag tree and reading order in Acrobat Pro.                                                      |
| `PDFUA.01.002`           | 1.3.1 A | manual-usuario-final.pdf: document catalog (/MarkInfo/Marked) | The PDF is not marked as tagged, failing a PDF/UA-1 requirement.                                                  | Create a correctly tagged PDF and set its tagged-document marker during export; do not set the marker without adding valid structure.                                   |

### Moderate (1)

Each row names the rule, the criterion it fails, where it is, and what to change.

| Rule           | WCAG    | Location                                           | Problem                                                                                    | Fix                                                                                                                                       |
| -------------- | ------- | -------------------------------------------------- | ------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `PDFUA.06.001` | 3.1.1 A | manual-usuario-final.pdf: document catalog (/Lang) | The document language is not set, so assistive technology may use incorrect pronunciation. | Set the document language to the content’s correct BCP 47 language code in Acrobat Pro document properties or the source export settings. |

### Minor (1)

Each row names the rule, the criterion it fails, where it is, and what to change.

| Rule                        | WCAG | Location                                 | Problem                                                                                     | Fix                                                                                                                   |
| --------------------------- | ---- | ---------------------------------------- | ------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `PDFBP.TEXT.EMBEDDED_FONTS` | n/a  | manual-usuario-final.pdf: font resources | No embedded fonts were detected, which may cause text to render differently across systems. | Enable font embedding in the source application’s PDF export settings and verify the resulting document’s appearance. |

1 of these are low confidence and need a human to confirm: `PDFBP.TEXT.EMBEDDED_FONTS` at manual-usuario-final.pdf: font resources.

## Remediation priorities

Then the 3 remaining blocking findings, in this order:

1. `PDFBP.TEXT.EXTRACTABLE` at manual-usuario-final.pdf: all 10 pages. If the pages contain meaningful text as images, apply OCR and verify its accuracy; preferably rebuild from an accessible source with selectable text and semantic tags.
2. `PDFUA.01.001` at manual-usuario-final.pdf: document catalog (/StructTreeRoot). Re-export from an accessible source with semantic tags, then verify the tag tree and reading order in Acrobat Pro.
3. `PDFUA.01.002` at manual-usuario-final.pdf: document catalog (/MarkInfo/Marked). Create a correctly tagged PDF and set its tagged-document marker during export; do not set the marker without adding valid structure.

The remaining 2 moderate and minor findings can follow in normal work.

## Delta tracking

Movement since the previous report.

| Change     | Count |
| ---------- | ----: |
| Fixed      |     0 |
| New        |     0 |
| Persistent |     5 |
| Regressed  |     0 |

Score moved from 68 to 68.

## Needs a human

Items a skill could not decide, or could not check automatically.

- **pdf-accessibility**: veraPDF was unavailable, so independent machine-checkable PDF/UA-1 validation could not be completed.
- **pdf-accessibility**: Visual reading order, image descriptions, contrast, and table or link semantics require human review and were not verified.
- **pdf-accessibility**: The scanner flagged missing bookmarks, but the documented bookmark heuristic applies to documents over 10 pages; this PDF has 10 pages.

## Next steps

1. Fix the 3 blocking findings above, starting with any repeated component.
2. Re-run this audit and check the delta section for regressions.
3. Wire the scan into continuous integration so the next regression is caught before review.

Automated checks find a minority of accessibility barriers. A passing score is a floor, not a guarantee.

## Findings data

The merged findings, embedded so the next run can compute a delta without parsing this document.

```json a11y-findings
{
  "skills": ["pdf-accessibility"],
  "scope": ["public/docs/manual-usuario-final.pdf"],
  "findings": [
    {
      "rule": "PDFBP.TEXT.EXTRACTABLE",
      "wcag": "1.1.1 A",
      "severity": "serious",
      "confidence": "medium",
      "location": "manual-usuario-final.pdf: all 10 pages",
      "summary": "The scan detected no extractable text, which may leave meaningful page content inaccessible to screen readers.",
      "fix": "If the pages contain meaningful text as images, apply OCR and verify its accuracy; preferably rebuild from an accessible source with selectable text and semantic tags.",
      "evidence": "Automated scan: “No text content detected”; image-only content was not visually confirmed.",
      "foundBy": ["pdf-accessibility"]
    },
    {
      "rule": "PDFUA.01.001",
      "wcag": "1.3.1 A",
      "severity": "serious",
      "location": "manual-usuario-final.pdf: document catalog (/StructTreeRoot)",
      "summary": "The PDF has no structure tree, so its semantic content and relationships are unavailable to assistive technology.",
      "fix": "Re-export from an accessible source with semantic tags, then verify the tag tree and reading order in Acrobat Pro.",
      "evidence": "Automated scan: “No structure tree found.”",
      "foundBy": ["pdf-accessibility"]
    },
    {
      "rule": "PDFUA.01.002",
      "wcag": "1.3.1 A",
      "severity": "serious",
      "location": "manual-usuario-final.pdf: document catalog (/MarkInfo/Marked)",
      "summary": "The PDF is not marked as tagged, failing a PDF/UA-1 requirement.",
      "fix": "Create a correctly tagged PDF and set its tagged-document marker during export; do not set the marker without adding valid structure.",
      "evidence": "Automated scan: “PDF is not tagged.”",
      "foundBy": ["pdf-accessibility"]
    },
    {
      "rule": "PDFUA.06.001",
      "wcag": "3.1.1 A",
      "severity": "moderate",
      "location": "manual-usuario-final.pdf: document catalog (/Lang)",
      "summary": "The document language is not set, so assistive technology may use incorrect pronunciation.",
      "fix": "Set the document language to the content’s correct BCP 47 language code in Acrobat Pro document properties or the source export settings.",
      "evidence": "Metadata scan: language not set.",
      "foundBy": ["pdf-accessibility"]
    },
    {
      "rule": "PDFBP.TEXT.EMBEDDED_FONTS",
      "wcag": "n/a",
      "severity": "minor",
      "confidence": "low",
      "location": "manual-usuario-final.pdf: font resources",
      "summary": "No embedded fonts were detected, which may cause text to render differently across systems.",
      "fix": "Enable font embedding in the source application’s PDF export settings and verify the resulting document’s appearance.",
      "evidence": "Automated scan: “No embedded fonts detected.”",
      "foundBy": ["pdf-accessibility"]
    }
  ],
  "passed": [],
  "notes": [
    {
      "skill": "pdf-accessibility",
      "note": "veraPDF was unavailable, so independent machine-checkable PDF/UA-1 validation could not be completed."
    },
    {
      "skill": "pdf-accessibility",
      "note": "Visual reading order, image descriptions, contrast, and table or link semantics require human review and were not verified."
    },
    {
      "skill": "pdf-accessibility",
      "note": "The scanner flagged missing bookmarks, but the documented bookmark heuristic applies to documents over 10 pages; this PDF has 10 pages."
    }
  ],
  "counts": {
    "critical": 0,
    "serious": 3,
    "moderate": 1,
    "minor": 1
  },
  "components": [],
  "score": 68,
  "grade": "D",
  "penalty": 15.9,
  "checks": 10,
  "generated": "2026-11-29",
  "template": "document"
}
```
