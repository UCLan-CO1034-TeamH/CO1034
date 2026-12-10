# TreasurePleasure team notes

## Team roles and contributions

| Team member | Role or contribution documented in the project |
|---|---|
| Vsevolod Maslov (Seva) | App development, API integration, testing, landing-page development and social account setup |
| Nikos Christofi | Assigned to the landing-page team section (APN-001) |
| Christos Nikolaou | Assigned to social links (APN-002); set up the repository's ignore rules in PRs #1 and #2 |
| Pranav | Implemented the social links and the “Follow us” navigation in PR #3 |
| Preetika Kaur | On the project roster; role to be confirmed |
| Rifat Islam | On the project roster; role to be confirmed |
| Rokibul Hassan Romel | On the project roster; role to be confirmed |

## Meeting notes

From now on, the ISO-8601 (yyyy-mm-dd) format will be used.
2026-10-26:
- Seva, Nikos, Christos met in CY114. Romel, which these three met a week ago, is absent. The remaining 3 (Pranav, Preetika, Rifat) have never been seen by anyone.
- Everyone (among the ones present) agreed that in `plan.md`, the landing page, Seva does `PAG-002`, Nikos does `APN-001` after that, while Christos does `APN-002`. Also, Seva does `PR-002`.

From now on, by "everyone" only those who show up are meant. Unless explicitly asserted, everyone except Seva, Nikos, Christos are treated as missing, because that's what happens during labs.

2026-11-02:
We met in the lab, and Seva taught Nikos and Christos how to work with a remote git repository using JetBrains' IDEs (WebStorm to be exact). Christos and Nikos are going to start working APN-002 and APN-001 respectively, according to the plan. Seva is yet to outline the next tasks for implementing the app.

2026-11-09:
Nikos didn't show up due to overlapping networking with other coursemates outside the building. Christos and Seva discussed the current progress of Nikos's and Christos's tasks, including barriers related to the lack of experience with multi-branch version control.

## Progress reports from Git and GitHub

### 2026-11-16

Seva started the app and implemented the first Treasure Hunt API calls and session handling. See commits `38afc22`, `6a0eaf1` and `d88e184`.

### 2026-11-21

Pranav committed links to Instagram, TikTok and YouTube. In [PR #3](https://github.com/UCLan-CO1034-TeamH/CO1034/pull/3), Seva asked for the header link to scroll to the profiles and for the footer indentation to match the page. Pranav addressed both points on 2026-12-03 (`3ae7a61`).

### 2026-12-10

Seva added the testing page with automated checks, acceptance-test results and a usability assessment (`1ed9433`). The team integrated Pranav's social links after improving the mobile footer (`00a1935`, `956f634`).

## Landing page SEO

- The page title and description name the app and describe mobile treasure hunts in Cyprus.
- The canonical URL points to the [public landing page](https://uclan-co1034-teamh.github.io/CO1034/).
- The landing page uses a descriptive heading, readable links, responsive CSS and no JavaScript. The QR decoder loads only when someone uses the scanner in the app.

## QR code scanning

The scanner uses [jsQR 1.4.0](https://www.npmjs.com/package/jsqr/v/1.4.0). The distribution and its Apache 2.0 licence are in `js/vendor/`.
