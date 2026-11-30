# Changelog

## v1.1.0 — Community Update (candidate; validate before release)

- Default camera fixed at 45° azimuth / 30° elevation; one-time migration of existing camera preferences. Manual camera settings remain available.
- Photo Album: latest nine images in a 3×3 gallery, 24-hour lifetime retained, five reactions (one per account/photo), hover/focus/touch counts, cached on-demand image reads. Existing 10th photo is hidden until the next upload prunes overflow.
- Shared Personality types appear next to names and in Character Cards, respecting opt-in visibility.
- Account-specific golden frames for new Photo Album and Post-it entries; persisted seen revisions, arrival-gated reads, existing private Realtime channel and snapshot fallback. No new background API polling.
- Requires community migration; SQL changes are separate from Performance R1 and do not alter movement RPCs. Production validation pending.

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
