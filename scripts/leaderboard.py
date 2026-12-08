#!/usr/bin/env python3
"""
Builds data/leaderboard.json from the public Community Notes data.

Only the note status history file is needed: it carries each note's author
(noteAuthorParticipantId), creation time and current status, so the large
note files are never downloaded.

    # Real run: a CSV mapping participant IDs to leaderboard names
    python3 scripts/leaderboard.py --mapping teams.csv

    # Demo run: every API writer admitted since a date, under random names
    python3 scripts/leaderboard.py --demo-since 2026-11-01

The mapping CSV (built by scripts/make_teams.py) has a header row and the
columns participant_id,name,bonus[,alias]: bonus is "active", "total" or empty;
alias, if given, is the writer's public Community Notes alias, used to link
the row to its profile. Participant IDs never appear in the output or the log.

Every mapped team gets a row in every round, with a status:
  ranked      has at least one note in the round (counts filled in)
  admitted    an admitted API writer (apiEarnedIn) with no notes in the round
  unadmitted  not (yet) an admitted API writer, and no notes in the round;
              shown as "Not Yet Qualified", and published without an alias

Standard library only, so it runs on a stock GitHub Actions runner.
"""
import argparse
import csv
import datetime as dt
import hashlib
import io
import json
import os
import sys
import tempfile
import urllib.error
import urllib.request
import zipfile
from zoneinfo import ZoneInfo

BASE = "https://ton.twimg.com/birdwatch-public-data"
UTC = dt.timezone.utc
# The download page states the data cutoff as a date in X's home time zone.
PACIFIC = ZoneInfo("America/Los_Angeles")

# Notes count toward a window by creation time (UTC). The end date is inclusive.
WINDOWS = [
    {"id": "qualifying", "label": "Qualifying round", "start": None, "end": "2026-12-11"},
    {"id": "scoring", "label": "Scoring round", "start": "2026-12-12", "end": "2027-02-05"},
]

CRH = "CURRENTLY_RATED_HELPFUL"
CRNH = "CURRENTLY_RATED_NOT_HELPFUL"

OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "data", "leaderboard.json")


def day_ms(date, end=False):
    d = dt.datetime.fromisoformat(date).replace(tzinfo=UTC)
    if end:
        d += dt.timedelta(days=1)
    return int(d.timestamp() * 1000)


def download(kind, date, dest):
    """Fetch {kind}-00000.zip for the given date; return the local path or None if missing."""
    url = f"{BASE}/{date:%Y/%m/%d}/{kind}/{kind}-00000.zip"
    path = os.path.join(dest, f"{kind}.zip")
    try:
        with urllib.request.urlopen(url, timeout=60) as r, open(path, "wb") as f:
            while chunk := r.read(1 << 20):
                f.write(chunk)
    except urllib.error.HTTPError as e:
        if e.code in (403, 404):
            return None
        raise
    return path


def latest(kinds, dest, days_back=5):
    """Download the most recent date for which every file in `kinds` exists."""
    today = dt.datetime.now(UTC).date()
    for back in range(days_back + 1):
        date = today - dt.timedelta(days=back)
        paths = {}
        for kind in kinds:
            p = download(kind, date, dest)
            if not p:
                break
            paths[kind] = p
        else:
            return date, paths
        print(f"{date}: not published yet, trying the day before", file=sys.stderr)
    sys.exit(f"No complete data found in the last {days_back} days")


def tsv_rows(zip_path):
    with zipfile.ZipFile(zip_path) as z:
        name = next(n for n in z.namelist() if n.endswith(".tsv"))
        with z.open(name) as f:
            yield from csv.DictReader(io.TextIOWrapper(f, encoding="utf-8", newline=""), delimiter="\t")


# Demo names: deterministic per participant, so they stay put between runs.
ADJ = ["Amber", "Cobalt", "Quiet", "Swift", "Lunar", "Copper", "Silver", "Bright", "Patient", "Curious",
       "Steady", "Clever", "Polar", "Golden", "Crimson", "Velvet", "Northern", "Gentle", "Rapid", "Sable"]
NOUN = ["Heron", "Otter", "Falcon", "Lynx", "Finch", "Badger", "Marten", "Wren", "Ibis", "Kestrel",
        "Owl", "Fox", "Puffin", "Stoat", "Crane", "Hare", "Raven", "Gecko", "Bison", "Lark"]


def demo_name(pid, taken):
    h = int(hashlib.sha256(pid.encode()).hexdigest(), 16)
    for i in range(len(ADJ) * len(NOUN)):
        k = (h + i * 7919) % (len(ADJ) * len(NOUN))
        name = f"{ADJ[k // len(NOUN)]} {NOUN[k % len(NOUN)]}"
        if name not in taken:
            return name
    return pid[:8]


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    src = ap.add_mutually_exclusive_group(required=True)
    src.add_argument("--mapping", help="CSV of participant_id,name,bonus[,alias]")
    src.add_argument("--demo-since", metavar="YYYY-MM-DD",
                     help="use every API writer admitted (apiEarnedIn) on or after this date, with random names")
    ap.add_argument("--out", default=OUT)
    args = ap.parse_args()

    kinds = ["noteStatusHistory", "userEnrollment"]
    with tempfile.TemporaryDirectory() as tmp:
        data_date, paths = latest(kinds, tmp)
        print(f"Using data published {data_date}", file=sys.stderr)

        if args.mapping:
            with open(args.mapping, newline="", encoding="utf-8") as f:
                rows = list(csv.DictReader(f))
            teams = {r["participant_id"].strip(): r["name"].strip() for r in rows}
            bonus = {r["participant_id"].strip(): (r.get("bonus") or "").strip() for r in rows}
            alias = {r["participant_id"].strip(): (r.get("alias") or "").strip() for r in rows}
            print(f"Mapping: {len(teams)} teams", file=sys.stderr)
        else:
            since = day_ms(args.demo_since)
            ids = sorted(
                r["participantId"] for r in tsv_rows(paths["userEnrollment"])
                if r["enrollmentState"] == "apiEarnedIn" and int(r["timestampOfLastStateChange"] or 0) >= since
            )
            teams, bonus, alias = {}, {}, {}
            for pid in ids:
                teams[pid] = demo_name(pid, set(teams.values()))
            print(f"Demo: {len(teams)} API writers admitted since {args.demo_since}", file=sys.stderr)

        admitted = {r["participantId"] for r in tsv_rows(paths["userEnrollment"])
                    if r["participantId"] in teams and r["enrollmentState"] == "apiEarnedIn"}
        print(f"Admitted API writers among teams: {len(admitted)}", file=sys.stderr)

        bounds = [(w, day_ms(w["start"]) if w["start"] else 0, day_ms(w["end"], end=True)) for w in WINDOWS]
        counts = {w["id"]: {pid: {"crh": 0, "crnh": 0, "total": 0} for pid in teams} for w in WINDOWS}
        # The data cutoff is the last scoring run before publication: the latest
        # timestampMinuteOfFinalScoringOutput across all notes (minutes since epoch).
        cutoff_min = 0
        for r in tsv_rows(paths["noteStatusHistory"]):
            m = r.get("timestampMinuteOfFinalScoringOutput") or ""
            if m.isdigit() and int(m) > cutoff_min:
                cutoff_min = int(m)
            pid = r["noteAuthorParticipantId"]
            if pid not in teams:
                continue
            created = int(r["createdAtMillis"])
            for w, lo, hi in bounds:
                if lo <= created < hi:
                    c = counts[w["id"]][pid]
                    c["total"] += 1
                    c["crh"] += r["currentStatus"] == CRH
                    c["crnh"] += r["currentStatus"] == CRNH

    cutoff = dt.datetime.fromtimestamp(cutoff_min * 60, UTC) if cutoff_min else None
    windows = []
    for w in WINDOWS:
        rows = []
        for pid, c in counts[w["id"]].items():
            if c["total"]:
                row = {"status": "ranked", **c}
            elif pid in admitted:
                row = {"status": "admitted", "crh": None, "crnh": None, "total": 0}
            else:
                row = {"status": "unadmitted", "crh": None, "crnh": None, "total": None}
            # Teams that didn't qualify are listed without their alias.
            show_alias = alias.get(pid) and row["status"] != "unadmitted"
            row = {"name": teams[pid], **({"alias": alias[pid]} if show_alias else {}),
                   **({"bonus": bonus[pid]} if bonus.get(pid) else {}), **row}
            rows.append(row)
        # Ranked teams by the contest rules: most CRH, then fewer total notes (the next
        # tie-breaker, median intercept, isn't in the public data). Then admitted teams
        # without notes, then unadmitted teams, each by name.
        order = {"ranked": 0, "admitted": 1, "unadmitted": 2}
        rows.sort(key=lambda r: (order[r["status"]], -(r["crh"] or 0), r["total"] or 0, r["name"].lower()))
        windows.append({**w, "rows": rows})

    out = {
        "generatedAt": dt.datetime.now(UTC).isoformat(timespec="seconds"),
        "dataDate": data_date.isoformat(),  # when the files were published
        # When the data runs through (last scoring run), as a Pacific date and exact UTC time.
        "dataThrough": cutoff.astimezone(PACIFIC).date().isoformat() if cutoff else data_date.isoformat(),
        "dataThroughUtc": cutoff.isoformat(timespec="minutes") if cutoff else None,
        "demo": bool(args.demo_since),
        "windows": windows,
    }
    os.makedirs(os.path.dirname(args.out), exist_ok=True)
    with open(args.out, "w") as f:
        json.dump(out, f, indent=1)
        f.write("\n")
    for w in windows:
        n = lambda st: sum(r["status"] == st for r in w["rows"])
        print(f"{w['label']}: {n('ranked')} ranked, {n('admitted')} admitted without notes, "
              f"{n('unadmitted')} unadmitted; {sum(r['total'] or 0 for r in w['rows'])} notes", file=sys.stderr)
    print(f"Wrote {args.out}", file=sys.stderr)


if __name__ == "__main__":
    main()
