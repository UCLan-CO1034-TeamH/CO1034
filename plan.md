The rules:
1. Naming an ID:
    1. PAG must be used if the (sub)task involves creating a previously non-existent page, or heavily modify an exisitng page's layout;
    2. APN must be used for appending an existing page with additional elements;
    3. CLN is for deleting unused code, getting rid of unnecessary complications, and cleaning up in general;
    4. PUB must be used for activity related to Public Relations;
    5. EAS stands for making team members' lives easier, including introducing automation tools.
2. Status:
    1. ⛔ – Blocked by an incomplete subtask it depends on;
    2. 😴 – is not blocked, but not in progress yet;
    3. 🔩 – in progress;
    4. ✅ – done.

"Social media" stands for Instagram, TikTok, YouTube. For TikTok, the username is "treasure.pleasure.app", and for the other two it's "TreasurePleasureApp".
2026-12-11: a vlog video has been uploaded to all three, and profile images have been replaced.

UPDATE: the table below has been deprecated due to Seva remaining the only developer for a while, with Pranav making a tiny contribution only once.

| ID      | Task title                 | Subtask title                           | Assigned member | Depends on      | Status |
|---------|----------------------------|-----------------------------------------|-----------------|-----------------|--------|
| PUB-001 | Keep promoting the project | ∅                                      | ∅              | ∅              | 🔩     |
| PUB-002 | ∅                         | Create accounts on social media         | Seva            | ∅              | ✅     |
| PAG-001 | Create a landing page      | ∅                                      | ∅              | ∅              | 🔩     |
| PAG-002 | ∅                         | Make the landing page explain the scope | Seva            | ∅              | ✅     |
| CLN-001 | ∅                         | Move CSS code to a separate file        | Seva            | PAG-002         | ✅     |
| CLN-002 | ∅                         | Clean up CSS                            | Seva            | PAG-002         | ✅     |
| APN-001 | ∅                         | List the team members and their roles   | Nikos           | PAG-002         | 🔩     |
| APN-002 | ∅                         | Refer to accounts on social media       | Christos        | PAG-002, PR-002 | 🔩     |
| EAS-001 | Introduce config for Bruno | ∅                                      | Seva            | ∅              | ✅     |