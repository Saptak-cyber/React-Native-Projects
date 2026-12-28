# Test log

Results observed while building each milestone. Unless a row says otherwise, tests ran in Expo Go
(SDK 58) on an Android 15 emulator, 1080 x 2400. iOS has not been tested.

## A1: static Home

| Check | Observed |
| --- | --- |
| App opens on Home | Header, location row, search box and category section visible, no crash |
| Small phone (320 x 569 dp) | All text readable, nothing clipped |
| `tsc --noEmit` and `expo lint` | Both pass |

![Home](evidence/a01-home.jpg) ![Home on a small phone](evidence/a01-small-phone.jpg)

## A2: search state and category grid

| Check | Observed |
| --- | --- |
| Empty search | No clear button, no preview |
| Only spaces typed | Clear button appears, preview stays hidden |
| "gel pen" typed | "Searching for: gel pen" shown |
| Clear pressed | Input, preview and clear button all gone |
| Each of the six cards tapped | Alert names the tapped category every time |

![Category grid](evidence/a02-grid.jpg) ![Search preview](evidence/a02-search.jpg) ![Alert](evidence/a02-alert.jpg)
