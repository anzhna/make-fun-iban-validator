![make.fun competition](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9.svg)
![live rank](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/anzhna/make-fun-iban-validator/rank.svg)
![live reward](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/anzhna/make-fun-iban-validator/reward.svg)

Entry for the make.fun bounty: [Fastest Bulk IBAN Checksum Validator in Node](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)

# Fastest Bulk IBAN Checksum Validator in Node

Trial entry for the make.fun bounty:
https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9

- `main.ts` — plain JavaScript in a `.ts` file, run with `node main.ts` (Node 22).
  Reads the single `/input/<id>.in` file, writes `/output/<id>.out`.
  Byte-level scanning, no dependencies, Node standard library only.
- Local check (2026-12-20): 20,008 lines vs a naive implementation,
  0 mismatches; 1M lines in ~519 ms including Node startup (local machine).
