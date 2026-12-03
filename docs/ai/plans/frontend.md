# Frontend ideas

A running list of frontend ideas for The Time Machine. These are potential hackathon stretch goals.

## Easter eggs

### Today

- **Discovery.** Hide a tiny, hard-to-spot button on the hallway wall behind the visitor's starting position. When they get close enough or aim the cursor at it, show “Today” using the same indicator as the decade doors.
- **Reveal.** Pressing the button makes part of the wall fold and slide away in a Transformers-style mechanical reveal. A brief puff of smoke and a hydraulic sound could sell the effect.
- **Inside.** A dark, neon-lit room with the feel of a 2026 streamer's setup. A single desk holds a Mac mini with an AI model label nearby, a small screen displaying a prompt, and a keyboard.
- **Interaction.** Using the keyboard opens a memory prompt: “What are you into this year?” Invite the visitor to record something from today as a memory for the future.
- **Future upgrade.** Replace the monitor and keyboard with an Apple Vision Pro–style headset resting on the desk. The visitor walks up and interacts with it to put it on. The view shifts into the headset, with the same room still visible through passthrough and a HUD asking “What are you into this year?” The visitor can record their memory from that overlay.

## Room and world ideas

- **Windows 95 PCs.** Put period desktop PCs with CRT monitors running Windows 95 inside Friday Night Video.
- **Cardboard standee.** Put a life-size promotional cutout in a corner, like a Seinfeld standee a video store might display.
- **Front-table display.** Model a few recognizable 1990s objects and arrange them on the table near the entrance. Start with a VHS tape in a rental case, a translucent game controller, and a portable CD player with foam headphones. The clerk could use something on the table to start a conversation when a visitor is drawing a blank.
- **A walkable street outside Friday Night Video.** Visit other storefronts and watch cars pass by. The current demo starts inside the video store.

### Friday Night Video clerk

When the visitor walks in, the clerk looks up from behind the counter and greets them. “Welcome to Friday night. What did you usually rent?” The greeting happens once on arrival. Walking up to the counter lets the visitor answer. They can also keep browsing and come back to talk.

The conversation follows the visitor through a whole Friday. A rental can lead to who picked the tape, what was for dinner, or where they stopped on the way home. The clerk follows one detail at a time and brings the visitor's own words back into the next question.

| When the visitor mentions… | The clerk might ask… |
|---|---|
| A movie or a game | “Was that a Friday-night rental, or did you have your own copy?” |
| A regular rental trip | “Who got to pick the tape?” |
| Dinner after the store | “Where are you eating tonight? Was McDonald’s your cheap stop, or did you go somewhere else?” |
| A cheap burger | “Was it about a dollar where you lived? What did you usually order?” |
| Shopping or errands | “Where are you shopping today? Was there a stop you always made before coming here?” |
| A fuzzy recollection | “What comes back first, the drive over, the food, or the room where you watched it?” |

**A conversation to try**

> **Clerk:** Welcome to Friday night. What did you usually rent?
>
> **Visitor:** My dad let me pick a tape. I remember getting *Matilda*.
>
> **Clerk:** You got to pick. What did you two do for dinner after you left the store?
>
> **Visitor:** We’d get pizza. I remember balancing the hot box on my knees on the way home.
>
> **Clerk:** That’s one I’d keep on the shelf. Where did you usually watch the tape?

The pizza box is the sort of detail worth keeping. When the visitor shares a concrete recollection, the clerk can offer to save their own words. The visitor can review or edit the memory, save it privately, or keep talking. Use the existing chat and save flow and keep sharing a separate choice.

Give the conversation room to branch. If the visitor remembers the mall more clearly than the movie, ask which store they headed to first. If they remember a dollar burger, ask what place or part of town they associate with it. Treat prices, dates, and places as clues the visitor can correct or leave uncertain. Offer a couple of familiar possibilities when they get stuck and leave room for an ordinary answer like “we went straight home.”

For a first prototype, try one greeting, a counter interaction, and a short conversation that follows a rental into dinner or shopping and offers one memory to save. Try it with someone who remembers a title, someone who remembers only a routine, and someone who has no firsthand 1990s memory. A visitor can browse or talk about a film they discovered later without the clerk treating it as a childhood memory.

## Hallway polish

- **Walk backward through time.** Extend the hallway to six decade doors. From the starting position, the order is 2010s → 2000s → 1990s → 1980s → 1970s → 1960s. The hidden **Today** entrance represents the 2020s and stays behind the visitor at spawn.
- **Show which rooms are open.** Friday Night Video (1990s) is the only available decade room. For the other doors, keep the light fixtures visible with the lights off and consider a small “Closed” or “Coming Soon” sign.
- **Give the hallway a movie-theater feel.** Leave wall space between doors for framed posters. Generate one movie-poster-style collage per decade, using recognizable real-world objects from that era. Give the six posters a consistent format so they read as a series.
