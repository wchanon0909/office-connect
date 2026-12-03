# v1.4.2 Fix 4 — Race Redesign (candidate)

- Match office camera, remove NPC caption, compact vertical HUD.
- Authoritative cheer timeline, named avatar speech, five boosts, Agi Up and finish floor ranks.
- Bookshelf cabinet return and animated playground scenery.
- Guarded SQL migration and rollback; cache version bump; 5 viewport mock tests and deterministic race tests. Production runtime pending.

# v1.4.2 Fix 2 — Park UX & SQL hotfix

- Fix arena cleanup DELETE predicates; no schema migration.
- Remove bottom toolbar; return through portal with pathfinding; retain shared world chat and fixed-angle zoom.
- Move Admin practice/model tools into NPC dialog.

# v1.4.2 Fix 1 — Park camera & NPC

- Side-on camera, zoom, close spawn view; NPC-only room menu and cache busting.
- No database changes.

# Changelog

## v1.4.2 RC1 — Storybook Racing Rooms
- Open Storybook access for members via walk-to-bookshelf; preserve the independent reward switch.
- Add a clickable robot NPC, one waiting room, host-only start, park-only invites and explicit acceptance.
- Keep movement and shared world chat available during competition.
- Add synchronized server-generated pace variance and pause/slow events; preserve wallet settlement and care debits.
- Test deterministic paths, upset simulation and five Chromium mock layouts; SQL and live WebGL not executed.

## v1.4.1 RC1 — Community Update
- Retain latest nine photos without time-based deletion; retain existing reaction, compression and Admin controls.
- Add bounded photo comments, member authorization and cascading cleanup.
- Move public speech composer to lower-right with six-message history and collapse control; reuse existing member channel.
- Require arrival at the secret bookshelf before interaction; retain Admin test shortcut.
- Chromium mock UI, route-selection mock, syntax and static SQL checks completed; live SQL and WebGL pending.

## v1.4.0 RC1 — Storybook World & Pet Racing
- Integrated release: rounded procedural pets, smooth deterministic course trajectories, curved tunnels, scenery, compact HUD, pose inspector and renderer metrics.
- One server-authoritative arena, 2–6 members, queue expiry, scoped shared park presence and secret bookshelf access. Practice is local and free.
- Care, fatigue, energy debit, Bangkok daily quota, private race records, wallet/ledger settlement and Admin switches. Both world and rewards default off.
- Existing office models/map unchanged; world location is not a replacement for office presence. Payout waits for a post-finish authorized request.
- Syntax, 330,330 path samples, 10,000 care cases, 144 paths and five Chromium mock UI viewports tested; production WebGL and SQL runtime pending.

## v1.4.0-preview2-ui1 — Park control layout
- Dedicated responsive bottom strip, separate canvas area; camera choices consolidated and Cheer shown only during races.
- Hide unrelated office controls while in preview; restore original controls and camera sizing on exit. No database or racing changes.

## v1.4.0-preview2 — Secret bookshelf & Pet Model V2
- Expanded local park and collision-aware perimeter walking.
- Admin-only storybook confirmation at the existing bookshelf nearest the printer; Admin fallback retained.
- Eleven rounded procedural pet variants, selectable close-up inspection, shared prototype geometry and articulated legs, head and tail.
- Existing office pet renderer unchanged; no SQL, new polling, rewards or multiplayer teleport.
- Mock and mathematical tests passed; live WebGL visual quality and FPS remain unverified.

## v1.4.0-preview1 — Admin Pet Park sandbox
- Lazy-loaded adjacent island, six lanes with hurdles, tunnel, bridge and weave poles; local demo and overview using existing renderer.
- Admin session guard and teardown on access loss. No SQL, shared teleport, official racing or rewards. Existing pet models retained.
- Pure race sampling and mocked lifecycle tests passed; live WebGL and production integration pending.


## v1.3.5 — Admin Coin Management (candidate)

- Add, subtract and set coins for all eligible employees, online members or selected accounts. Floor at zero, preview and reason required.
- New private batch audit and authenticated admin-checked RPC; original wallet/ledger reused, no changes to prior RPCs. Retry uses the same request ID; stale preview aborts.
- Compact adjustment, recipient selection, review and history views. No additional background polling. Local Chromium mock integration passed; Supabase runtime pending.

## v1.3.4 — Visual Polish & Optimization
- Local portraits for 11 species, pet card and silhouette polish, admin categories and theme placement report.

## v1.3.3 — Pets, Events & Admin
- Eleven pet varieties, theme placement checks, photo album administration, monthly employee voting.

## v1.3.2 — Compact Panels
- Compact pet care, dress and collection panels; categorized admin navigation.

## v1.3.1 — Accessories
- Pet accessories and friend-pet interaction; Thai praise labels.

## v1.3.0 — Advanced Pets
- Pet collection, care, shop and recorded animal audio support.

## v1.2.2 — Recognition
- Praise and monthly community awards, with SQL ambiguity hotfix.

## v1.2.1 — Pet Free Roam
- Free roam, pet control dock and animation fixes.

## v1.2.0 — Progression & Starter Pets
- Quest-based XP, starter companions and pet interaction.

## v1.1.0 — Community
- Shared camera default, nine-photo album, reactions, personality badges and unread board notifications.

## v1.0.1 — Performance R1 (optional)
- Candidate reduction of duplicate global signal updates in movement wrappers.

Entries above reconstruct supplied patch history; they do not establish production deployment. Earlier changelog follows.

## v1.0 — Repository organization

- Grouped frontend code by responsibility; moved styles and default layout files into dedicated directories.
- Updated entry-point paths without changing script order, cache query strings or application code.
- Preserved the existing domain, backend configuration, assets and default layout.
- Replaced the long README with a project overview; archived the original release notes verbatim.
- No new SQL or feature changes.

## v1.0 — Personalization & Friendship

Expanded avatar options, outfits, tutorial, friendship EXP, achievements, optional quests and shop catalog.

- Hall-zone hotfix: reserved temporary conversation zones and arrival-gated chat (SQL 41 in historical notes).
- Login and chat dock hotfix: guest Login button, hidden member launchers and aligned speech dock.

## V6.4–V6.7.5

| Version | Main milestone |
|---|---|
| V6.7.5 | Board reset and food-wheel placement hotfix |
| V6.7.4 | Post-it board and food wheel |
| V6.7.3 | Shared moments and admin events |
| V6.7.2 | UI and destination fixes |
| V6.7.1 | Room and switchback stair improvements |
| V6.7.0 | Social life and personalization |
| V6.6.8 | Grid edges and travel status |
| V6.6.7 | Floor shapes |
| V6.6.6.6 | Startup hotfix |
| V6.6.6.5 | Appliance interaction hotfix |
| V6.6.6.2 | Grid-edge walls and office layout |
| V6.6.6.1 | Wall junction fix |
| V6.6.6 | Floor plan editor |
| V6.6.5 | Backend performance and private notifications |
| V6.6.4 / V6.6.3 | Desk Studio and Shop |
| V6.4 FIX1 | Quest Center and social cards |

## Earlier milestones (from original README)

| Version | Main milestone |
|---|---|
| V3.0 | Three.js office, orthographic camera, layout editor |
| V4.0 | Modern office interface |
| V4.1 | Shared layout, employee accounts, desk assignment and Admin |
| V4.2 | Online presence and personal status |
| V4.3 | Direct messages, group chat, invitations, poke |
| V5.0 | Avatars, customization, walking animation |
| V5.1 | Walk-to-poke, door interaction, meeting seating |
| V5.1.1 | Personal camera angle and optional status bubble |
| V5.2 | Expanded avatar customization, emotes and speech bubbles |
| V5.2.1 | Hall huddles |
| V5.2.2 | Status actions, guest privacy and avatar save fix |
| V5.3 | Hall chat requests and return-to-desk behavior |
| V5.3.1 | Compact hall positions, chat deletion, SQL migration 16 |
| V5.3.2 | Minimized chat dock, central notifications, room-only chat list, password wording hotfix |
| V5.3.3 | Hall join/leave system messages (migration 17) |
| V5.3.4 | Default head status, minute reconciliation, direct hall join request |
| V5.4 | Articulated walking, rounded turns, local clearance-aware passing, sitting transitions |
| V6.0 | All-status pokes, announcement board, private desk notes, read receipts |
| V6.1 | Living Environment, interactive props, Bangkok lighting, ambient audio, persistent idea board (migration 19) |
| V6.1.1 | Manual placement, persistent fine-grid standing, facing, physical desk visits (migration 20) |
| V6.1.2 | 3D Layout Studio, wall alignment, edge windows (migration 21) |
| V6.1.3 | Dispenser approach, drinking animation, decoration-only bookshelf (migration 22 FIX1) |
| V6.1.4 | Avatar portrait in the profile panel |
| V6.2 | Social Experience: dance, improved wave, consensual High Five (migration 23) |
| V6.3 | Theme Manager, shared weather and seasonal effects, GFE & GOE branding (migration 24) |
| **V6.3.1** | Forward-facing gestures, keyboard walk, between-door festival placement |
| **V6.3.2** | Four-corner controls, collapsible map, admin-only Settings |
| **V6.3.3** | Admin-only theme menu, nickname and caption, authenticated password change (migration 25) |

See [original release history](docs/RELEASE-HISTORY.md) for complete historical notes and qualifications.
