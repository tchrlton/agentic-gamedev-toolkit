---
name: playthrough-qa
description: Play a scripted route through a changed game build and attach screenshots of each checked state to the pull request.
---

# Play a scripted route and attach the evidence to the pull request

## Establish the case

Choose the routes the change can affect, usually first launch to first control, the changed feature, and save then reload. Write each route as a script of player inputs with named checkpoints. A checkpoint is a state the game must reach, such as "inventory open with the new item selected". It is not a delay.

Make the build predictable. Use a fixed seed, a disposable profile, a save fixture and stubbed online services. Never use real accounts, purchases or player data. Record the commit, any uncommitted files, the command, device, renderer, resolution and frame cap.

Send input through the game's own input path, such as keyboard, pointer or gamepad events. Calling game functions directly skips the code the player uses. Give each checkpoint a readiness signal the script can wait for. [transition-readiness](../transition-readiness/SKILL.md) shows one for screenshots.

## Test the explanation

At each checkpoint, wait for the readiness signal, read the state the player depends on (save, score, inventory) and take a screenshot at the game's real size. If a checkpoint is not reached in time, fail and report its name and the observed state.

Run the same script on the base build and on the change, on the same device and settings. Compare the screenshots in pairs. Label each difference as intended, a regression or noise, and give the reason. Then go off script once: give a wrong input, cancel, pause, lose focus or reload mid-route. Run captures one at a time, and repeat a timing-sensitive route if the machine is busy.

## Deliver evidence

Report on the pull request under Ran, Observed and Not verified, as in the engineering toolkit's [verification guide](https://github.com/tchrlton/agentic-engineering-toolkit/blob/main/workflow/VERIFICATION.md). Give the script, command and build. Attach before and after screenshots of each changed checkpoint, or a short recording of a flow, to the pull request instead of committing them. List what the route did not reach, such as other platforms, audio, or feel that only a person can judge. Use [playtest-study](../playtest-study/SKILL.md) for feel.

After merge, run the same route on the merged build. If a checkpoint that passed before merge now fails, open a revert pull request that names the checkpoint and shows the screenshots, and leave the merge to the owner. Never upload or publish a build.
