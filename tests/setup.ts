// Mock global fetch so fire-and-forget event publishing resolves immediately
// and doesn't produce "Cannot log after tests are done" warnings.
global.fetch = (() => Promise.resolve({ ok: true })) as unknown as typeof fetch;
