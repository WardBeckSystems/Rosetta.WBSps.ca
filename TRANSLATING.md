# Translating the XTM

The XTM (Ward-Beck Systems) is a broadcast audio console in a web page: meters (VU, PPM, loudness LUFS), routing, intercom, test-signal generators, analyzers, and MXL / AES67 / ST 2110 audio-over-IP streams. Readers are broadcast engineers. Write as a native broadcast engineer writes software UI in that language: idiomatic, concise, the platform's usual UI register (imperatives/infinitives as that language's software normally uses), correct grammar and agreement. Never word by word.

## How the text is shown
- `words` drives the SCREEN: key caps and labels are translated word by word from it (an all-lower-case entry matches any case; a key reads in capitals). So a `words` entry must be the sense used on this console, and SHORT when it is a key label (keys hold about 6-8 letters).
- `sentences` are the tooltips (hover text), whole sentences; `#` = a number, filled in left to right.

## Rules
1. KEY LABELS: a word in CAPITALS in the English (LINE, PARTY, CUE, TALK, SOURCE…) is a key or screen label. In a sentence write it exactly as the screen shows it: the CAPITALS of the language's `words` translation of that word (if `words` translates it), else as in English. Same label, same form everywhere. If grammar needs an inflected form, rephrase so the label stays in its screen form (e.g. "the LINE # key" / "key LINE #").
2. NAMES: coined product, model and company names stay as written (Ward-Beck, XTM, MXL, TAP, Bit Spitter, Bit Buddy, POD-22, M494, AMS-81, SPROCKETS, NIELSEN, SAP, MDS, Scanalyzers…), and so do flow ids (wbs-…, `.Equalized`). Ukrainian alone writes names in Cyrillic (owner's choice) — keep that. French FADER = POTENTIO (faders = potentios), the owner's choice. But DESCRIPTIVE source / route / stream names ARE translated, the same way everywhere (they are in `words` as phrases so the screen shows the same): Soundcard In, Browser Tab, Network loop out, MoIP loop out, Repeater, Meter Input, Test point, Master Bus, Test Signals, Precision Tone Flow, #-Channel Diagonal, #-Channel ID, style names (Modern Ward-Beck style → that language's "modern").
3. Standards, units, codes stay: AES67, ST 2110, PTP, SDP, SAP, TTL, LUFS, dB, Hz, kHz, ms, µs, L / R, Lo/Ro, ch counts written `# ch`, paths, URLs, ids, key combos.
4. One concept = one term in the whole file (words and sentences). Prefer the term the language's broadcast/audio industry really uses (where engineers commonly use the English loanword, e.g. "Talkback", "Ducker", "Gate", use it).
5. `#` count must equal the English; avoid grammar that needs the number's value (plural/case after #) — rephrase ("# s", "Count: #").
6. Keep line breaks; keep column alignment of label blocks ("Copy MXL flow ID" blocks).

## Meanings (do not guess these)
- TAP (capitals) = the Ward-Beck Audio TAP, the product/daemon: a name. "tap" (lower case) = a metering tap point, a pick-off point in the signal path.
- flow = an MXL media stream. ring / TAP RING / VU RING / SHM = a ring buffer in shared memory; "frames" there = audio sample frames (not film frames). In SPROCKETS (a magnetic-film recorder) frames, feet, perfs (perforations), sprockets, reels are film terms.
- "writing #d / #h / #m / #s" = the stream writer's age: it has been writing for # days/hours/minutes/seconds. "writer stopped" = the writer is no longer writing.
- "Standards X is on" = the standards stream X is carried on.
- "a file every # minutes with # second over" = each file overlaps the next by # second.
- CARTS = broadcast cart machines / audio carts (jingles, spots played on keys), NOT cassettes. PL400 = cart player.
- PARTY / PRTY = party line (an intercom line everyone shares). TB = talkback. IFB = interruptible foldback. CUE = cue feed. LINE = an intercom line. TURRET = an intercom/announcer key panel. MATRIX = intercom matrix.
- DUCKER = an automatic level reducer: program dips (half way) while an interrupt/voice is heard. KEY = side-chain key input. SENS = sensitivity. GAIN, CEILING (limiter ceiling), FADE TIME.
- GAP EQ = EQ at the tape head's gap resonance. weeds = the raw-audio circuit view on M752R ("in the weeds").
- Peakiness = kurtosis of the samples (spiky vs smooth); Noisiness = how noise-like the signal is.
- Banner-Free = without the browser's screen-sharing banner. OS Loopback = system audio loop-back.
- Venue views (ARENA, STADIUM, STUDIO, GATHERING): risers, tiers (seating levels), podium, positions; floor position = pan, column height = level.
- PTP leader / Grandmaster = the clock master. Lo/Ro = left-only/right-only stereo downmix of 5.1; "fold" = downmix.
- receiver / transmitter = network audio RX / TX.
- SPRING / PLATE = the spring and the plate of an artificial reverberator. CROSSTALK CANCELLER = speakers heard as headphones. CAPTION = a closed caption (subtitle). LEARNING = the module is learning its setting. TARGET = the device under test.

## Lessons from a blind native review (apply them)
- ring / MXL ring / TAP RING = a RING BUFFER: use the language's word for buffer / ring buffer, never a jewellery or geometric ring.
- "writing #d" = has been writing FOR # days (make the duration clear); "writer stopped" = writing has stopped (not a literal "writer" noun).
- No invented abbreviations (IEȘ, ATSK, SORT, VÝST): use an abbreviation only if that industry really uses it; otherwise the full word if short, else keep the English label.
- KEY = side-chain key input (the gate's trigger), never a keyboard key or door key. PARTY = party line (in many languages the intercom "conference" line), never "common" or a celebration. CUE = cue/pre-listen. REF = reference: keep REF unless the language has a common short form.
- "fold" / "folded to stereo" = downmix, not physical folding. "live room" = the studio's recording room, not a "living" room. house timecode = the facility's master timecode.
- Correct grammar wins over label purity: if a label must be inflected to be grammatical, rephrase the sentence rather than break grammar.

## Checks
- `node tools/check-rosetta.mjs` — every word, phrase and sentence present in every language; a wrong `#` count fails the build.
- `python3 tools/lint-rosetta.py [code …] [--show N]` — L1 English left in a sentence where the language has its own word; L2 a CAPITALS key label not as the screen shows it; L3 a sentence left in English; L4 a word entry equal to the English (fine for real loanwords).

## Key labels: length and checks

- Footer and side-panel group keys (INPUTS … INTERCOM) are one fixed width: prefer the short noun (ANALYSE, not ANALYSATOREN). A name that is still too wide is set smaller by the XTM (`fitSideKeys`), never cut.
- Labels are capitals entries in `words`; the CAPITALS entry wins over the lowercase word, so a key can be shorter than the running-text word.
- One term per file: ring = buffer, OUT ≠ OFF (Dutch), CLIP = clipping (not a video clip or an edit cut), CREST = crest factor (not PEAK).
- Every label was reviewed by a second, independent pass (2026-12-07): 10,479 checked, 246 corrected.
- Known limit: PATTERN is one English key for both the test bit pattern and the microphone polar pattern.
