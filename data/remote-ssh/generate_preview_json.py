"""Generate a 110 MiB JSON file for the SSH demo. Run from the task directory."""

import os
from pathlib import Path
from tempfile import NamedTemporaryFile


def main():
    output = Path("outputs/preview_limit_test_110MiB.json")
    output.parent.mkdir(parents=True, exist_ok=True)
    if output.exists():
        raise FileExistsError(output)

    chunk = b"a" * (1024 ** 2)
    total = 110 * len(chunk)
    prefix, suffix = b'{"payload":"', b'"}\n'
    remaining = total - len(prefix) - len(suffix)
    with NamedTemporaryFile(dir=output.parent, delete=False) as file:
        temporary = Path(file.name)
        try:
            file.write(prefix)
            while remaining:
                size = min(remaining, len(chunk))
                file.write(chunk[:size])
                remaining -= size
            file.write(suffix)
            file.close()
            if temporary.stat().st_size != total:
                raise OSError("Unexpected file size")
            os.link(temporary, output)
        finally:
            temporary.unlink()

    print(f"{output} ({total} bytes)")


if __name__ == "__main__":
    main()
