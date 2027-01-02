---
name: wasm-optimization
description: Profile a slow game workload, compare TypeScript and WebAssembly implementations, and check correctness and safety before shipping.
---

# Optimize one game workload

Use when a repeatable scene misses a frame or loading budget, or when comparing an existing Wasm module. Agree on the target device, input replay, budget and minimum useful gain first. Keep experiments separate from the shipping build.

## Find the cost

1. Capture the scene on the target browser and hardware. Record revision, quality, entity counts, cold start, frame p50/p95 and missed frames. Separate main thread work, GPU time, garbage collection and loading. A GPU bottleneck rarely benefits from porting CPU logic.
2. Keep an executable reference. Try reducing work, allocation and data transfers first. Stop if that meets the budget. If the owner requests a comparison anyway, report it as an experiment.
3. Isolate the measured loop. Batch a frame into one call. Specify units, numeric precision, seed, update order, memory ownership, maximum counts, buffer lengths and aliasing. Recreate typed views after memory growth. Keep input, saving and rendering outside the module.

## Compare one change at a time

- Compile an optimized scalar Rust or C++ version for wasm32. Record toolchain, flags, imports, initial and maximum memory, raw and compressed bytes. Keep a fallback for failed loading.
- For independent items, try SIMD. Group like values, handle remainders and check generated vector instructions. Feature-detect the actual module. Test zero, one, odd, maximum and rejected counts.
- Try workers only if measured work covers synchronization and messaging. Check shared memory support, cross-origin isolation, exclusive writes, deterministic replay and shutdown. Compare multiple worker counts with one worker. Bounds checks alone cannot rule out races.
- For a remaining hotspot or size problem, keep a separate directly authored Wasm variant with readable instruction source and a reproducible pack command. Use the same interface and fixtures.

## Check the release artifact

Replay identical inputs through every variant. Compare observable buffers, state, counters and events after every step, including reset, stalls and changing counts. Require exact agreement for deterministic games. Document any numerical tolerance before testing. Reject mismatches before timing.

For [Zero](https://zerolang.ai/docs/wasm/commands), pin the version and record the binary digest, target and assumptions. For a browser module run

```sh
zero validate-wasm --wasm game.wasm --target wasm32-browser --json
zero verify-wasm-leaf --wasm game.wasm --target wasm32-browser --json
```

Use the matching threads target for shared memory. Document trusted imports and subregions. Keep verification failures visible. Separate invalid modules, unsupported proofs and demonstrated counterexamples. Never waive a failure by widening assumptions silently. A successful proof about loop and address bounds still needs behavioral tests.

## Decide

Warm each candidate, rotate order across batches, compare identical workloads and report spread. Include startup, copies, synchronization and end-to-end frame times on real devices separately. Example: saving 5 microseconds per frame recovers 0.005 ms of a 16.67 ms budget. Keep the simpler version if the player sees no material improvement. Provide commands, results, unresolved risks and the rollback path.
