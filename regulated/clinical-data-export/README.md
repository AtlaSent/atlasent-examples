# Clinical data export example

This example sends five synthetic records for authorization, one request per record. Only rows for which the SDK’s `protect()` returns a verified permit are included in the local JSON file. The file contains permit IDs, available audit hashes and a checksum computed by the example. The checksum alone cannot authenticate who produced the file.

## Test local file handling

From this directory, run `python3 -m unittest -v test_bundle_output`. These tests use the Python standard library and need no API key.

## Run with a configured test runtime

Use a test runtime configured for the example’s `clinical.export` policy. Set `ATLASENT_API_URL` to that runtime’s functions base URL and supply its dedicated test key through `ATLASENT_API_KEY`. The SDK client in this example otherwise defaults to `https://api.atlasent.io/functions/v1`. The fixture sends `production` as its policy context environment even when targeting a test runtime.

```sh
python3 -m pip install -r requirements.txt
python3 main.py
```

`REQUESTER` defaults to `cdm-alice`, `PURPOSE` to `Monthly safety monitoring export`, and `OUT` to `./export-bundle.json`.

## Read the result

Exit code 0 means a new bundle was written. Its `records` and `permits` arrays list the allowed rows and their corresponding permit IDs in order. `auditHashes` includes the hashes that were available. The local `sha256` covers the sorted, indented JSON body before adding the checksum field.

If every row is denied, the program exits with code 2. A failure or all-denied run leaves any previous output in place, so check this run’s exit status before using the file. A successful run atomically replaces the destination. On POSIX systems the new file is readable and writable only by its owner.

See the [signed audit export](../../v2/typescript/audit-export), [audit export verification](../../v2/typescript/verify-audit-export) and [LIMS write example](../lims-write).
