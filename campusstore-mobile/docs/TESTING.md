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
