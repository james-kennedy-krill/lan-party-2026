# The Time Machine
*Creative Collisions hackathon plan*

Build one 1990s room that changes when a visitor shares a memory. In a three-minute demo, the visitor recalls a Friday night renting movies and ordering pizza, sees a piece of historical context with a source, and gets a new artifact in their room. They can then choose to share the memory and discover how someone else experienced the same decade.

**Planning assumption.** Two builders, one hackathon day, and a browser demo. The 1990s and Friday-night prompt give you one complete experience to finish.

## What to build

| Step | Visitor experience | Minimum implementation |
|---|---|---|
| Enter the decade | Open a door into a 1990s room and inspect a VHS case or another period object. | One entry screen, one room, and one interactive object. |
| Share a memory | The decade guide asks, “What do you remember doing on Friday nights?” The visitor writes a short recollection. | One prompt and one text field. Save the original wording in the visitor’s session. |
| Enrich it | The guide reflects a detail from the memory and offers related historical context. | One model call extracts themes and selects relevant entries from a small, pre-verified source collection. If there’s no match, the guide says so. |
| Change the room | A rental case, pizza box, or other object appears. Opening it reveals the visitor’s original memory and any sourced context. | Map themes to a handful of prepared objects and use a generic keepsake for unmatched themes. |
| Explore shared memories | The visitor chooses to share their recollection and sees a related story from a different perspective. | Use labeled fictional demo recollections for the initial collection. Add the visitor’s own text to the shared view only after explicit opt-in. |

The artifact view should make all three layers visible in a single interaction. **Your memory** preserves the visitor’s words, including uncertain dates. **From the archive** links to the source for a historical claim. **Shared memories** shows individual recollections, with fictional demo entries clearly labeled. If a source gives a different date, present it alongside the recollection and preserve the visitor’s account.

## Divide the work

| Owner | Responsibility |
|---|---|
| **You · Experience engineering** | Build the decade entrance, room, memory interaction, artifact reveal, and sharing control. Start with a sample response so the complete experience can run while Natalya builds the guide. |
| **Natalya · Intelligence and data engineering** | Curate historical entries with source links, write fictional demo recollections, and build the 1990s guide. Validate its output against known source IDs and artifact types. |
| **Together** | Agree on the data contract first, integrate by midday, and rehearse the demo with a live memory and an unexpected input. |

The contract can be small. The experience sends the original memory and decade. The guide returns a short reflection, themes, source IDs, and an artifact type. The app resolves source IDs to curated entries and controls sharing independently of the guide. Preload one complete example as a fallback if the model is unavailable during the demo.

## Build order

1. **First hour** — Agree on the demo memory, three artifact types, and the response contract. Sketch the room before building it.
2. **Morning** — Get the full visitor flow working with sample data. In parallel, prepare the source collection and wire up the guide.
3. **Early afternoon** — Connect the guide to the room. Check a matching memory, an unmatched memory, an uncertain date, and both sharing choices.
4. **Final hour** — Rehearse the three-minute demo and verify the source links and fallback. Spend any remaining time polishing the artifact reveal.

Defer additional decades, live web research, generated room assets, accounts, and a persistent public archive. If time runs short, cut the door animation first and use one reusable keepsake. Keep the visible room change, the sourced context, and the visitor’s sharing choice.

## Demo and finish line

Use a live entry such as “On Fridays my dad let me pick one VHS, and we’d order pizza on the way home.” Open the resulting artifact and show the original quote beside its sourced context. Then opt in to sharing and open a related recollection that gives a different perspective on Friday nights.

The prototype is ready when a fresh visitor can complete that flow without coaching, an unfamiliar memory still produces a keepsake, and the shared view only includes the visitor’s text after opt-in.