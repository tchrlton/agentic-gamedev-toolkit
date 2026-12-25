---
name: release-rehearsal
description: Assess release readiness of a packaged game and its upgrade path.
---

# Assess release readiness of a packaged game and its upgrade path

## Establish the case

Identify the exact build, platform and candidate artifact. Record a hash of the packaged file, and repeat any check that ran on a file with a different hash. Install it on a clean target without editor files. Test first launch, input, first save and restart. Repeat with a disposable profile from the previous release.

## Test the explanation

Check offline launch where supported, missing permissions, localization, settings persistence and rollback after save migration. Verify required notices and track blockers separately from accepted risks.

## Deliver evidence

Produce a release recommendation with evidence links, untested targets, owners and rollback criteria. A recommendation never authorizes upload or publication.
