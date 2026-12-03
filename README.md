# The Time Machine
*Creative Collisions hackathon plan*

Start with a memory. In the lobby, a visitor can write down any recollection, even if they have no idea when or where it happened. Research subagents look for clues about both time and place. The visitor can review what they find, then explore their memories in a decade room and turn on a layer of recollections shared by other people.

**Planning assumption.** Two builders, one hackathon day, and a three-minute browser demo. Build a lobby and one browsable decade room for the 1990s. The lobby can collect a memory from any era. Use forms, lists, and toggles for the prototype.

## What to build

| Step | Visitor experience | Minimum implementation |
|---|---|---|
| Collect memories in the lobby | Write down whatever comes to mind. A prompt like “What do you remember doing on Friday nights?” can help someone get started. | A text field with optional time and place hints. Save the original words immediately to the visitor’s unsorted list. |
| Research time and place | See a suggested date range and region as evidence becomes available. Review the sources and add or correct details. | Run two background research subagents against a small, curated source collection. One investigates the time period and the other investigates the region. Each can return a supported suggestion or leave its field unknown. |
| Review unsorted and unconfirmed memories | Find memories that are still awaiting research, have suggestions to review, or have too little evidence to place. | Keep unsorted memories in the lobby. Mark research suggestions as unconfirmed until reviewed. Let the visitor accept or revise time and place independently. A memory can appear in a decade room with its location still unknown. |
| Explore a decade room | See all of your memories placed in that decade, with their regions shown where known. Turn on the shared layer to compare experiences from the same decade and from different places. | Render a personal list and an optional shared list in the 1990s room. Label the region or show “Place unknown.” Seed the shared layer with clearly labeled fictional demo recollections. |
| Remember in response to someone else | Open a shared recollection and answer “What do you remember about this?” | Create a new personal memory linked to the prompt that inspired it. Send it through the same research process. Give the visitor the option to share it and add another perspective to the shared collection. |

Keep the visitor’s original words alongside the research evidence. A source can establish when something was available or where it was common. A visitor’s review records where they think their own experience belongs. When sources conflict or a date range spans multiple decades, show the uncertainty and let the visitor leave the memory unsorted.

Use the same time and place fields in the personal and shared collections. A memory starts in the visitor’s own context. Explicit opt-in adds it to the shared context, even if its time or place is unconfirmed. Shared memories without a decade placement stay in the shared unsorted collection until they can be placed. Only memories with a decade placement appear in that decade’s shared layer.

## Divide the work

| Owner | Responsibility |
|---|---|
| **You · Experience engineering** | Build lobby capture, the unsorted list, review controls, and the 1990s room with its shared toggle and response form. Use sample research results to get the full flow working early. |
| **Natalya · Intelligence and data engineering** | Curate dated and regional evidence with source links, write fictional demo recollections, and build the time and place research subagents. Validate source IDs and exercise ambiguous and unmatched inputs. |
| **Together** | Agree on the memory and research result shapes, integrate by midday, and rehearse with a live memory and an unexpected input. |

The app sends the original text and any optional hints to the research subagents. Each returns a proposed value or unknown, a short explanation, and source IDs. Time can be a range and place can be a broad region. Store research suggestions alongside visitor-reviewed placement, plus the sharing choice and an optional link to the memory that prompted the entry. Preload one complete research result so the demo can continue if the model is unavailable.

## Build order

1. **First hour** — Agree on how to represent time ranges, regions, and unknowns. Pick a demo memory and curate evidence for both time and place.
2. **Morning** — Build the full lobby-to-room flow with sample results. In parallel, wire up the research subagents and seed shared recollections.
3. **Early afternoon** — Connect research and review to room placement. Check a memory with no date, an unknown region, and conflicting or insufficient evidence. Verify that a response to a shared memory starts as personal and appears in the shared collection only after opt-in.
4. **Final hour** — Rehearse the three-minute demo and check source links, shared filtering, and the fallback.

Defer 3D rooms, artifact rendering, additional browsable decades, live web research, accounts, and a persistent public archive.

## Demo and finish line

In the lobby, enter “On Fridays my dad let me pick one VHS, and we’d order pizza on the way home,” without choosing a year. Show it saved immediately. Use the evidence to discuss the possible time period, and leave the region unknown unless a place clue supports a suggestion. Accept a 1990s placement, then find the memory in the 1990s room. Turn on the shared layer, open a recollection from someone else, and write a related memory in response. Show how sharing that response adds another perspective.

The prototype is ready when a first-time visitor can collect a memory without knowing its date or place, review sourced suggestions, find placed memories in a decade room, and choose whether to browse or contribute to the shared layer. A memory with insufficient evidence stays available in the lobby.
