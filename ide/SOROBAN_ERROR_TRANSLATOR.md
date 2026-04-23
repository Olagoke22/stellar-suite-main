# Soroban Error Translator

This system translates opaque Soroban binary codes (e.g. Host error 113) into human-readable messages (e.g. limit exceeded, etc.) in the IDE.

## Usage
Import `ErrorTranslator` from `src/lib/errorTranslator` and replace raw strings in console/terminal hooks.
