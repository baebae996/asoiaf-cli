# Places, factions and battles

These groups cover the show only. Add `--format json` for records. Dates on entries can be earlier than the requested cutoff.

## Where is it?

- Use `hotd map Tumbleton` for continent, region, traditional house and landmarks. Compass directions are from the subject to each landmark. Reverse them when describing the subject relative to a landmark. Use `hotd map nearby Harrenhal --type castle --limit 3` for a short list.
- Use `hotd map strategy Dragonstone` or `hotd map compare Dragonstone Harrenhal Oldtown` for terrain and strategic value. Explain plausible implications as interpretation. Never reconstruct a march or distance.
- For a requested map, check that ASOIAF_MAP points to a readable, compatible natural JPEG. The CLI verifies the edition. Use a new output path with `hotd map locate Tumbleton --zoom local --nearby --format png -o town.png`, `hotd faction territories black --at S02 --format svg -o holdings.svg` or `hotd military map "First Battle of Tumbleton" --format png -o battle.png`. Preserve attribution and note approximate markers, not borders or deployments. If missing or rejected, provide text and link to [map setup and terms](https://github.com/baebae996/asoiaf-cli#optional-offline-maps). Do not silently download a substitute.

## Who controls or supports whom?

- Distinguish hereditary house, liege, holder and faction with `hotd map control Harrenhal --at S02E03`. Keep qualifiers such as nominal or contested. For traditional rule alone use map info.
- Simple allegiance defaults to the first record. For current or historical snapshots specify a cutoff, e.g. `hotd faction members black --type house --region Riverlands --at S02E08`. For latest without a viewer limit use detailed mode and read the reported cutoff. Do not expose later changes when asking only about an initial position.
- For changes use `hotd faction allegiance Bracken --detail detailed --history --at S02` or `hotd map control Harrenhal --detail detailed --history --at S02`. Read the full history including the starting state. Distinguish record dates from exact change dates.
- Compare recorded holdings with `hotd faction compare black green --type territory --at S02`. Replace territory with dragon or house as needed. Verify active riders and conditions separately. A faction's dragon count does not measure combat readiness.

## Who fought?

Use `hotd military list --season 3 --type naval --type siege` (either type), then `hotd military "The Gullet"` or `hotd military participants "The Gullet" --type dragon`. Use event-time sides, including independent participants. Counts cover selected participants only. If a battle spans the viewer's cutoff, do not disclose the full roster or outcome unless independently dated within scope.
