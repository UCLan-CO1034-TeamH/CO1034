# TreasurePleasure team notes

## Team roles and contributions

| Team member | Role or contribution documented in the project |
|---|---|
| Vsevolod Maslov (Seva) | Everything - writing code and public relations on social media - except Pranav's 44 lines |
| Nikos Christofi | No contribution (communication lost) |
| Christos Nikolaou | No contribution (communication lost) – the .gitignore editing was just an example performed by Seva |
| Pranav | Implemented the social links and the “Follow us” navigation in PR #3 - 44 lines added |
| Preetika Kaur | No contribution |
| Rifat Islam | No contribution |
| Rokibul Hassan Romel | No contribution |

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


2026-11-16:

Seva started the app and implemented the first Treasure Hunt API calls and session handling. See commits `38afc22`, `6a0eaf1` and `d88e184`.

2026-11-21:

Pranav committed links to Instagram, TikTok and YouTube. In [PR #3](https://github.com/UCLan-CO1034-TeamH/CO1034/pull/3), Seva asked for the header link to scroll to the profiles and for the footer indentation to match the page. Pranav addressed both points on 2026-12-03 (`3ae7a61`).

2026-12-10:

Seva added the testing page with automated checks, acceptance-test results and a usability assessment (`1ed9433`). The team integrated Pranav's social links after improving the mobile footer (`00a1935`, `956f634`).

2026-12-11:

SEO (search engine optimisation) is handled in `index.html`. The page title includes the app's name, mobile treasure hunts and Cyprus, so it describes both the project and its location. The meta description summarises the game and mentions the practice hunt; search engines may use it as the description shown in search results. The canonical link points to the main GitHub Pages address, identifying it as the preferred URL for the landing page.

The main heading explains what the app offers, while the “How to play” section describes it in ordinary text. Links to `app.html` and `test.html` let visitors and search engines reach the other pages.
