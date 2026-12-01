# Desk

Seven rooms for a classroom demo.

| Route | Room | What works without a model |
| --- | --- | --- |
| `/` | Index | The list. |
| `/bench` | The Bench | A printed hearing if the live model is out of credits. |
| `/echo` | EchoNote | Mic or typing. Notes are sorted on the device if the model is down. |
| `/fridge` | FridgeScan | Camera still. A meal only when the model answers. |
| `/quiet` | QuietHours | Battery log, stored on the device. |
| `/swap` | SkillSwap | Local board. |
| `/commute` | CommuteCast | A timed read. Printed script if the model is down. |
| `/lattice` | Lattice | Particle field. |

Languages: English, Español, Français, العربية. The choice is kept in `localStorage`.

Live answers use the xAI API (`grok-4.5`) from the server when `XAI_API_KEY` has credits. A 403 does not blank the room — Bench, Echo, and Commute fall back to a printed version and say so.
