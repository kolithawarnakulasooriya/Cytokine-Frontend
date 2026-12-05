# Local performance measurement

See [recorded measurements](performance.json) for the actual browser, machine, workload, and millisecond results. The reproducible Playwright test checks a warm shell below two seconds and pending/delta feedback below 100 ms. Feedback is sampled at the first animation frame after the corresponding DOM change. Delta timing starts when the transport receives the first delta; controlled queue/generation delay is excluded.

The test uses a warm local Vite server, loopback HTTP mock, one Chromium tab, more than 30 seeded conversations, and deterministic short output. It does not measure production cold startup, real inference throughput, internet latency, or a production edge. The isolated [clean setup](clean-setup.json) separately verifies installation/build/startup behavior.
