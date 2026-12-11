"""Download the OCT test split from Kermany et al.'s Mendeley release (CC BY 4.0).

Finds the archive through Mendeley's public API, streams it, and extracts only
the OCT test images into eval/data/test/<CLASS>/. Prints what it used so the
run log records the exact source.
"""
import json, os, re, shutil, sys, tarfile, zipfile, urllib.request

API = "https://data.mendeley.com/public-api/datasets/rscbjbr9sj"
OUT = os.path.join(os.path.dirname(__file__), "data", "test")
CLASSES = ("CNV", "DME", "DRUSEN", "NORMAL")


def get(url):
    req = urllib.request.Request(url, headers={"Accept": "application/json", "User-Agent": "octvision-eval"})
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.load(r)


def pick_file():
    for version in (3, 2):
        try:
            files = get(f"{API}/files?folder_id=root&version={version}")
        except Exception as e:  # noqa: BLE001
            print(f"version {version}: {e}")
            continue
        for f in files:
            name = f.get("filename", "")
            print(f"version {version}: {name} ({f.get('size')} bytes)")
        for f in files:
            name = f.get("filename", "")
            if re.search(r"OCT", name, re.I) and name.endswith((".tar.gz", ".zip")):
                return version, f
        for f in files:
            if f.get("filename", "").endswith(".zip"):
                return version, f
    sys.exit("no OCT archive found in the Mendeley listing")


def test_member(path):
    """Return the class if this archive path is an OCT test image, else None."""
    parts = path.replace("\\", "/").split("/")
    low = [p.lower() for p in parts]
    if "test" not in low or "chest_xray" in path.lower() or "__macosx" in low:
        return None
    if not parts[-1].lower().endswith((".jpeg", ".jpg", ".png")):
        return None
    cls = parts[-2].upper()
    return cls if cls in CLASSES else None


def main():
    version, f = pick_file()
    url = f["content_details"]["download_url"]
    name = f["filename"]
    print(f"using version {version}: {name}")
    local = os.path.join("/tmp", name)
    if not os.path.exists(local):
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (octvision-eval)"})
        with urllib.request.urlopen(req, timeout=600) as r, open(local + ".part", "wb") as out:
            shutil.copyfileobj(r, out, 16 * 1024 * 1024)
        os.replace(local + ".part", local)
    print(f"downloaded {os.path.getsize(local)} bytes")
    counts = dict.fromkeys(CLASSES, 0)
    if name.endswith(".zip"):
        z = zipfile.ZipFile(local)
        for m in z.namelist():
            cls = test_member(m)
            if cls:
                dest = os.path.join(OUT, cls, os.path.basename(m))
                os.makedirs(os.path.dirname(dest), exist_ok=True)
                with open(dest, "wb") as out:
                    out.write(z.read(m))
                counts[cls] += 1
    else:
        with tarfile.open(local, "r:gz") as t:
            for m in t:
                cls = test_member(m.name) if m.isfile() else None
                if cls:
                    dest = os.path.join(OUT, cls, os.path.basename(m.name))
                    os.makedirs(os.path.dirname(dest), exist_ok=True)
                    with open(dest, "wb") as out:
                        out.write(t.extractfile(m).read())
                    counts[cls] += 1
    json.dump({"mendeley_version": version, "archive": name, "counts": counts},
              open(os.path.join(os.path.dirname(__file__), "data", "source.json"), "w"), indent=2)
    print("test images per class:", counts)
    if min(counts.values()) == 0:
        sys.exit("a class has no test images")


if __name__ == "__main__":
    main()
