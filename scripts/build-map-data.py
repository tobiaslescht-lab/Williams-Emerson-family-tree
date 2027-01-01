#!/usr/bin/env python3
"""Extract map events from content/. Coordinates are applied later from data/map-places.json."""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CONTENT = ROOT / "content"
YEAR = re.compile(r"\b(1[6-9]\d{2}|20\d{2})\b")

# Canonical town or parish, then the spellings the records use. Longer spellings first.
PLACES = [
    ("Peterston-super-Montem", ["Peterston-super-Montem", "Peterston"]),
    ("St Leonards-on-Sea", ["St Leonards-on-Sea", "St. Leonards-on-Sea", "St Leonard's", "St. Leonard's", "St Leonards"]),
    ("Welwyn Garden City", ["Welwyn Garden City"]),
    ("Little Steeping", ["Little Steeping"]),
    ("Preston Candover", ["Preston Candover"]),
    ("Dowlish Wake", ["Dowlish Wake"]),
    ("North Littleton", ["North Littleton"]),
    ("Houghton Regis", ["Houghton Regis"]),
    ("Kidderminster", ["Kidderminster"]),
    ("Great Horton", ["Great Horton"]),
    ("Llangynwyd", ["Llangynwyd", "St Cynwyd's"]),
    ("Llangattock", ["Llangattock", "Llangatock"]),
    ("Llanarthne", ["Llanarthne"]),
    ("Llangathen", ["Llangathen"]),
    ("Llanharan", ["Llanharan"]),
    ("Llantrisant", ["Llantrisant"]),
    ("Llantrithyd", ["Llantrithyd"]),
    ("Llanelly", ["Llanelly, Brecknockshire", "Llanelly"]),
    ("Castleton", ["Castleton"]),
    ("Caddington", ["Caddington"]),
    ("Berkhamsted", ["Berkhamsted", "Berkhampstead"]),
    ("Harpenden", ["Harpenden"]),
    ("Blackpool", ["Blackpool"]),
    ("Harrogate", ["Harrogate"]),
    ("Sherborne", ["Sherborne"]),
    ("Dorchester", ["Dorchester"]),
    ("Wimbledon", ["Wimbledon"]),
    ("Kensington", ["South Kensington", "Kensington"]),
    ("Marylebone", ["Marylebone"]),
    ("Hampstead", ["Hampstead", "Brampton Grove", "Brampton-grove"]),
    ("Paddington", ["Paddington Green", "Paddington"]),
    ("St Pancras", ["St Pancras", "St. Pancras", "Primrose Hill", "Fitzroy Road"]),
    ("Deptford", ["Deptford"]),
    ("Pinner", ["Pinner"]),
    ("Redhill", ["Redhill", "Red Hill"]),
    ("Stedham", ["Stedham"]),
    ("Midhurst", ["Midhurst"]),
    ("Hastings", ["Hastings"]),
    ("Dunstable", ["Dunstable"]),
    ("Evesham", ["Evesham"]),
    ("Cannock", ["Cannock"]),
    ("Bradford", ["Bradford"]),
    ("Eccleshill", ["Eccleshill"]),
    ("Heptonstall", ["Heptonstall"]),
    ("Thurgoland", ["Thurgoland"]),
    ("Attercliffe", ["Attercliffe"]),
    ("Rotherham", ["Rotherham"]),
    ("Tinsley", ["Tinsley"]),
    ("Gargrave", ["Gargrave"]),
    ("Ovenden", ["Ovenden"]),
    ("Shipley", ["Shipley"]),
    ("Halifax", ["Halifax", "Salterhebble", "Leicester Terrace", "Parkside", "Park Side", "Manor Heath"]),
    ("Warley", ["Warley"]),
    ("Idle", ["Idle"]),
    ("Leeds", ["Leeds"]),
    ("Sheffield", ["Sheffield"]),
    ("Brecon", ["Brecon", "Brecknock"]),
    ("Cardiff", ["Cardiff"]),
    ("Llandaff", ["Llandaff"]),
    ("Machen", ["Machen"]),
    ("Broadway", ["Broadway"]),
    ("Chaffcombe", ["Chaffcombe"]),
    ("Harvington", ["Harvington"]),
    ("Luton", ["Luton", "Farley Lynches", "Farley Hill", "George Street", "Stuart Street", "Manchester Street", "North Street", "New Bedford Road", "New Bedford-road", "Park Street West", "Church Cemetery"]),
    ("St Albans", ["St Albans", "St. Albans"]),
    ("Hitchin", ["Hitchin", "Benslow"]),
    ("Kimpton", ["Kimpton"]),
    ("Hatfield", ["Hatfield"]),
    ("Inverness", ["Inverness", "Ballifeary"]),
    ("Limerick", ["Limerick"]),
    ("Brisbane", ["Brisbane"]),
    ("Sydney", ["Sydney", "Drummoyne", "Rookwood"]),
    ("Melbourne", ["Melbourne"]),
    ("Geelong", ["Geelong"]),
    ("Bendigo", ["Bendigo"]),
    ("Hurlingham", ["Hurlingham"]),
    ("Mittagong", ["Mittagong"]),
    ("Caundle Marsh", ["Caundle Marsh"]),
    ("Calcutta", ["Calcutta", "Kolkata"]),
    ("Arras", ["Arras"]),
    ("Brighton", ["Brighton"]),
    ("Herford", ["Herford"]),
    ("London", ["City of London", "Covent Garden", "St Andrew Undershaft", "St Martin Orgar", "St James Piccadilly", "Piccadilly", "Golders Green", "University College Hospital", "London"]),
    ("Fulletby", ["Fulletby"]),
    ("West Ashby", ["West Ashby"]),
    ("Birmingham", ["Birmingham"]),
    ("Blackburn", ["Blackburn"]),
    ("Northampton", ["Northampton"]),
    ("Rylstone", ["Rylstone"]),
    ("Brechfa", ["Brechfa"]),
    ("Saltaire", ["Saltaire"]),
    ("Reigate", ["Reigate"]),
    ("Roughton", ["Roughton"]),
    ("Low Moor", ["Low Moor"]),
    ("Undercliffe", ["Undercliffe"]),
    ("Bolton", ["Bolton, Bradford", "Bolton"]),
    ("North Bierley", ["North Bierley"]),
    ("Wortley", ["Wortley"]),
    ("Wandsworth", ["Wandsworth"]),
    ("Silton", ["Silton"]),
    ("Chalbury", ["Chalbury"]),
    ("Teignmouth", ["Teignmouth"]),
    ("Plymouth", ["Plymouth"]),
    ("Llandilofawr", ["Llandilofawr", "Llandeilo Fawr"]),
    ("Hereford", ["Hereford"]),
    ("Llandudno", ["Llandudno"]),
    ("Oxford", ["Oxford"]),
    ("Wakefield", ["Wakefield"]),
    ("Gainsborough", ["Gainsborough"]),
    ("Bedford", ["Bedford Grammar"]),
]

# These name a county, country, valley or registration district, not a town or parish.
BROAD = [
    "Lincolnshire",
    "Glamorgan",
    "Dorset",
    "Yorkshire",
    "West Yorkshire",
    "Brecknockshire",
    "Carmarthenshire",
    "Monmouthshire",
    "Somerset",
    "Hampshire",
    "Sussex",
    "Surrey",
    "Staffordshire",
    "Bedfordshire",
    "Hertfordshire",
    "Lancashire",
    "Worcestershire",
    "Scotland",
    "Australia",
    "Wales",
    "South Wales",
    "New South Wales",
    "Queensland",
    "Victoria",
    "France",
    "India",
    "Ireland",
    "Wharfedale",
    "Worth Valley",
    "B.A.O.R.",
]

# Registry towns named only as the office that granted probate.
REGISTRY_ONLY = {"Hereford", "Llandudno", "Oxford", "Wakefield", "Northampton", "London"}

SPELLINGS = []
for canonical, spellings in PLACES:
    for spelling in spellings:
        SPELLINGS.append((spelling, canonical))
SPELLINGS.sort(key=lambda item: len(item[0]), reverse=True)

UNCERTAIN = re.compile(r"\b(possibly|probably|probable|presumed|candidate|candidates|may be|not linked|low confidence|medium confidence|possible|tentatively|disputed)\b", re.I)
NEWSPAPERS = re.compile(
    r"\b(?:Northampton Mercury|Leeds Mercury|Leeds Intelligencer|Yorkshire Post and Leeds Intelligencer|Brecon County Times|Hereford Times|Sherborne Mercury)\b"
)
LONDON_PARTS = {"Kensington", "Marylebone", "Hampstead", "Paddington", "St Pancras", "Deptford", "Wandsworth"}


def load_people():
    html = (CONTENT / "family_tree.html").read_text()
    marker = "const PEOPLE = "
    start = html.index(marker) + len(marker)
    end = html.index(";\n", start)
    return json.loads(html[start:end])


def side_of(person):
    return {"paternal": "williams", "maternal": "emerson", "joined": "joined"}.get(person.get("side"), "joined")


def year_of(text):
    match = YEAR.search(text or "")
    return int(match.group(1)) if match else None


def years_in(text):
    return [int(y) for y in YEAR.findall(text or "")]


def towns_in(text):
    if not text:
        return []
    text = NEWSPAPERS.sub(" ", text)
    text = re.sub(r"\bLondon Road\b", " ", text)
    found = []
    occupied = []
    for spelling, canonical in SPELLINGS:
        for match in re.finditer(r"\b" + re.escape(spelling) + r"\b", text):
            span = match.span()
            if any(span[0] < end and span[1] > start for start, end in occupied):
                continue
            occupied.append(span)
            if canonical not in found:
                found.append(canonical)
    return found


def broad_in(text):
    hits = []
    for name in BROAD:
        if re.search(r"\b" + re.escape(name) + r"\b", text or ""):
            hits.append(name)
    return hits


def add(events, unresolved, person, kind, year, place_text, source, towns=None):
    place_text = re.sub(r"\s+", " ", place_text or "").strip()
    source = re.sub(r"\s+", " ", source or "").strip()
    if not place_text and not towns:
        return
    chosen = list(towns if towns is not None else towns_in(place_text))
    if "London" in chosen and any(town in LONDON_PARTS for town in chosen):
        chosen = [town for town in chosen if town != "London"]
    if "Sherborne" in chosen and "Castleton" in chosen and re.search(r"near Sherborne", place_text + " " + source, re.I):
        chosen = [town for town in chosen if town != "Sherborne"]
    if "Llantrisant" in chosen and "Llantrithyd" in chosen:
        chosen = [town for town in chosen if town != "Llantrithyd"]
        unresolved.append(row(person, kind, year, "Llantrithyd", "named only as a gloss on Llantrisant, and the two are different parishes"))
    if kind == "birth" and re.search(r"\bBorn in\b", source) and re.search(r"\bProbably baptised\b", source):
        pass
    elif kind in {"death", "burial"} and re.search(r"\bprobable\b", source, re.I):
        unresolved.append(row(person, kind, year, place_text or source, "place is not confirmed"))
        return
    elif UNCERTAIN.search(place_text) or re.search(r"\b(disputed|possible candidate|WikiTree instead|low confidence|low to medium)\b", source, re.I):
        unresolved.append(row(person, kind, year, place_text or source, "place is not confirmed"))
        return
    if not chosen and re.search(r"\bSt Mary", place_text) and "Luton" in (person.get("places") or ""):
        chosen = ["Luton"]
    if not chosen and re.search(r"\bSt Mary", place_text) and "Brecon" in (person.get("places") or ""):
        chosen = ["Brecon"]
    if not chosen:
        broad = broad_in(place_text)
        if not broad and not re.search(r"\b(at|in|of|near)\b", place_text):
            return
        reason = "no town or parish identified"
        if broad:
            reason = "only a county, country, valley or district is named: " + ", ".join(broad)
        unresolved.append(row(person, kind, year, place_text or source[:160], reason))
        return
    for town in chosen:
        events.append(
            {
                "personId": person["id"],
                "name": person["name"],
                "side": side_of(person),
                "year": year,
                "type": kind,
                "placeText": place_text[:180],
                "town": town,
                "source": source[:280],
            }
        )


def row(person, kind, year, place_text, reason):
    return {
        "person": person["name"],
        "personId": person["id"],
        "type": kind,
        "year": year,
        "placeText": place_text[:180],
        "reason": reason,
    }


def other_subject(fact, person):
    body = re.sub(r"^\d{4}(?:[–-]\d{2,4})?:\s*", "", fact)
    if re.match(r"^(Parents|Sisters|Their |His son|Her son|His daughter|Her daughter|Her only son|Younger son|She and |They had |Widowed|Newspaper search|Luther died)", body):
        return True
    if re.search(r"\b(younger son|their son|her son|his son|her daughter|his daughter|parents of)\b", body, re.I) and re.search(r"\b(killed|died|born|baptised)\b", body, re.I):
        if not re.search(r"^(Born|Baptised|He |She )", body):
            return True
    if re.search(r"\bonly son of\b", body, re.I) and re.match(r"^(Born|Baptised|\d)", body):
        return False
    if re.search(r"\bwidowed\b", fact, re.I):
        return True
    if re.search(r"\b(WikiTree gives a different|tentatively identifies|among siblings|no Luton birth registration)\b", fact, re.I):
        return True
    if re.search(r"\bgranddaughter\b", fact, re.I) and not re.search(r"\b(was born|died|married)\b", fact, re.I):
        return True
    if re.search(r"\bcensus Jane\b|\bJane, by then\b", fact):
        return True
    if re.search(r"\b(only son|three sons|four children|had a son|had a daughter)\b", fact, re.I):
        if not re.search(r"\b(was born|was baptised|died on|died at|died in)\b", fact, re.I):
            return True
    if re.search(r"\b(he|she) died\b", fact, re.I) and re.search(r"\b(husband|wife|survived)\b", fact, re.I):
        return True
    # A fact that opens with another relative's event.
    if re.search(r"\b(daughter|son|wife|husband|mother|father|brother|sister)\b.{0,40}\b(baptised|married|born|died|buried)\b", fact, re.I):
        if person["name"].split()[0] not in fact[:40] and not re.search(r"\b(was born|was baptised|was married)\b", fact):
            return True
    return False


def birth_towns(text):
    towns = []
    for match in re.finditer(r"\bborn(?:\s+at|\s+in)?\s+([^,.;]+)", text, re.I):
        before = text[max(0, match.start() - 48):match.start()]
        if re.search(r"\b(who was|son|daughter|children|grandson|granddaughter|wife|husband)\b", before, re.I):
            continue
        if re.search(r"\bwhile\b", match.group(1), re.I):
            continue
        towns.extend(towns_in(match.group(1)))
    return towns


def extract_fact(events, unresolved, person, fact):
    if other_subject(fact, person):
        return
    year = year_of(fact)
    census = bool(re.search(r"\bcensus\b|^\d{4}:", fact))

    if re.search(r"\bborn\b|\bbirthplace\b", fact, re.I):
        born = birth_towns(fact)
        if born and re.search(r"registration district", fact, re.I):
            unresolved.append(row(person, "birth", year, fact, "only a registration district is named"))
            born = []
        if born:
            near = re.search(r"\bborn\b.{0,40}", fact, re.I)
            birth_year = year_of(near.group(0)) if near else None
            if not birth_year and re.search(r"\b(b\.|bapt\.|born|c\.)", person.get("dates") or "", re.I):
                dates = years_in(person.get("dates"))
                birth_year = dates[0] if dates else None
            elif not birth_year and re.match(r"^\d", person.get("dates") or ""):
                dates = years_in(person.get("dates"))
                birth_year = dates[0] if dates else None
            add(events, unresolved, person, "birth", birth_year, fact, fact, born)

    if re.search(r"\bbaptis|\bchristen", fact, re.I) and not re.search(r"\b(children baptised|baptism of|christening of|named as father|named as the only parent)\b", fact, re.I):
        match = re.search(r"\b(?:baptis|christen)\w*\b(.{0,90})", fact, re.I)
        if match:
            add(events, unresolved, person, "baptism", year or year_of(match.group(1)), match.group(1), fact)

    if re.search(r"\bmarried\b", fact, re.I) and not re.search(r"\b(daughter of|parents of|whose surname)\b", fact, re.I):
        match = re.search(r"\bmarried\b(.{0,140})", fact, re.I)
        if match and re.search(r"\bat\b", match.group(1)):
            after = match.group(1).split(" at ", 1)[-1]
            after = re.split(r"[;]| both were | described as ", after, maxsplit=1)[0]
            if re.search(r"\bdistrict\b", after, re.I):
                unresolved.append(row(person, "marriage", year or year_of(after), after, "only a registration district is named"))
            else:
                add(events, unresolved, person, "marriage", year or year_of(after), after, fact)
        elif match and re.search(r"\bin\b", match.group(1)) and towns_in(match.group(1)):
            add(events, unresolved, person, "marriage", year, match.group(1), fact)

    if re.search(r"\bdied\b|\bkilled\b", fact, re.I) and not re.search(
        r"\b(father|mother|husband|wife|son|daughter|brother|sister)\s+(died|was killed)\b", fact, re.I
    ):
        match = re.search(r"\b(?:died|killed)\b(.{0,90})", fact, re.I)
        if match:
            clause = re.split(r"\b(?:probate|administration|buried|will|granted|described|widow of|late of|according)\b", match.group(1), maxsplit=1, flags=re.I)[0]
            clause = re.split(r"\bregistered\b|\(", clause, maxsplit=1, flags=re.I)[0]
            if towns_in(clause) or broad_in(clause):
                add(events, unresolved, person, "death", year_of(clause) or year, clause, fact)

    if re.search(r"\bburied\b|\bgrave\b", fact, re.I) and not re.search(r"\b(mary|wife|husband|son|daughter) buried\b", fact, re.I):
        match = re.search(r"\b(?:buried|grave)\b(.{0,80})", fact, re.I)
        if match:
            add(events, unresolved, person, "burial", year or year_of(match.group(1)), match.group(1), fact)

    if re.search(r"\bschool in\b", fact, re.I):
        match = re.search(r"\bschool in\s+([^.;]+)", fact, re.I)
        if match:
            school = re.split(r"\bwhile\b", match.group(1), maxsplit=1, flags=re.I)[0]
            add(events, unresolved, person, "residence", year, school, fact)

    if re.search(r"\brecorded as born\b|\bborn at\b", fact, re.I) and not re.search(r"\b(living|visiting|boarding|lived)\b", fact, re.I):
        census = False
    if census or re.search(r"\b(?:living at|lived at|lived in|boarding at|enumerated)\b", fact, re.I):
        born = set(birth_towns(fact))
        residence_text = fact
        # Drop the birthplace clause so "born Inverness, boarding at Kensington" stays in Kensington.
        residence_text = re.sub(r"\bborn(?:\s+at|\s+in)?\s+[^,.;]+", " ", residence_text, flags=re.I)
        if re.search(r"\bwhile\b", residence_text, re.I):
            residence_text = re.split(r"\bwhile\b", residence_text, maxsplit=1, flags=re.I)[0]
        towns = [town for town in towns_in(residence_text) if town not in born]
        if towns:
            add(events, unresolved, person, "residence", year, fact, fact, towns)
        elif broad_in(residence_text) and not towns_in(fact):
            add(events, unresolved, person, "residence", year, fact, fact, [])


def extract_places(events, unresolved, person):
    field = person.get("places") or ""
    if not field:
        return
    dates = years_in(person.get("dates"))
    birth_year = dates[0] if dates else None
    death_year = dates[-1] if len(dates) > 1 else None
    for part in re.split(r"\s*→\s*|\s*;\s*", field):
        part = part.strip()
        if not part:
            continue
        years = years_in(part)
        if re.search(r"\bcircle\b", part, re.I):
            unresolved.append(row(person, "residence", None, part, "only a region is named, not a town or parish"))
            continue
        if re.search(r"\bor\b", part) and len(towns_in(part)) > 1:
            unresolved.append(row(person, "residence", years[0] if years else None, part, "two parishes are named as alternatives"))
            continue
        if re.search(r"presumed|\(probable\)|death, probable", part, re.I):
            unresolved.append(row(person, "residence", years[0] if years else None, part, "place is not confirmed"))
            continue
        if UNCERTAIN.search(part):
            confirmed = re.sub(r"\([^)]*(?:possibly|probable|presumed)[^)]*\)", " ", part, flags=re.I)
            confirmed = re.sub(r"\bpossibly\b.*", " ", confirmed, flags=re.I)
            towns = towns_in(confirmed)
            if towns and not UNCERTAIN.search(confirmed):
                add(events, unresolved, person, "residence", years[0] if years else None, confirmed, "places: " + field, towns)
            unresolved.append(row(person, "residence", years[0] if years else None, part, "place is not confirmed"))
            continue
        if re.search(r"birthplace", part, re.I):
            kind, year = "birth", years[0] if years else birth_year
        elif re.search(r"\(d\.", part):
            before = part.split("(d.", 1)[0]
            death_bit = part.split("(d.", 1)[1]
            if towns_in(before):
                add(events, unresolved, person, "residence", None, before, "places: " + field, towns_in(before))
            add(events, unresolved, person, "death", death_year, death_bit, "places: " + field)
            continue
        elif re.search(r"\bd\.\s|\bdied\b|death", part, re.I):
            kind, year = "death", years[-1] if years else death_year
        elif re.search(r"buried", part, re.I):
            kind, year = "burial", years[0] if years else death_year
        else:
            kind, year = "residence", years[0] if years else None
        towns = towns_in(part)
        if towns:
            add(events, unresolved, person, kind, year, part, "places: " + field, towns)
        else:
            add(events, unresolved, person, kind, year, part, "places: " + field, [])


def extract_bio(events, unresolved, person):
    bio = person.get("bio") or ""
    first = re.sub(r"[^A-Za-z]", "", person["name"].split()[0])
    for sentence in re.split(r"(?<=\.)\s+", bio):
        sentence = sentence.strip()
        if not sentence or other_subject(sentence, person):
            continue
        starts = sentence.startswith(person["name"]) or sentence.startswith(first) or re.match(r"^(He|She|In |On |At |After |By )", sentence)
        if not starts and person["name"] not in sentence:
            continue
        extract_fact(events, unresolved, person, sentence)


PROBATE_ALIASES = {
    "mary hannah emerson": "mary_hannah_pickles",
    "elizabeth hartley": "elizabeth_westwood",
    "mary westwood": "mary_crowther",
    "helen emerson": "helen_fleming",
    "edith jane williams": "edith_jane_edwards",
    "emma williams": "emma_waters",
    "jane edwards": "jane_williams_edwards",
    "christiana emerson": "christiana_millward",
    "robert edwards draper": "robert_edwards",
    "john harold emerson": "john_harold_emerson",
}


def match_person(people, name):
    target = re.sub(r"[^a-z ]", "", name.lower())
    target = re.sub(r"\s+", " ", target).strip()
    target = re.sub(r",.*", "", target).strip()
    target = re.sub(r"\b(formerly|widow|spinster|wife|mm)\b.*", "", target).strip()
    by_id = {person["id"]: person for person in people}
    if target in PROBATE_ALIASES:
        return by_id.get(PROBATE_ALIASES[target])
    hits = []
    for person in people:
        plain = re.sub(r"[^a-z ]", "", person["name"].lower())
        plain = re.sub(r"\s+", " ", plain).strip()
        if plain == target:
            hits.append(person)
    if len(hits) == 1:
        return hits[0]
    return None


def extract_probate(events, unresolved, people):
    harvest = (CONTENT / "records" / "FREE_sources_run1_harvest.md").read_text()
    for line in harvest.splitlines():
        if not line.startswith("- ") or " died " not in line:
            continue
        match = re.match(r"- (.+?) of (.+?), died ([^,]+)", line)
        if not match:
            continue
        person = match_person(people, match.group(1))
        if not person:
            unresolved.append(
                {
                    "person": match.group(1),
                    "personId": None,
                    "type": "probate",
                    "year": year_of(match.group(3)),
                    "placeText": match.group(2),
                    "reason": "probate name did not match one person in the tree",
                }
            )
            continue
        year = year_of(match.group(3))
        add(events, unresolved, person, "probate", year, match.group(2), line, towns_in(match.group(2)) or None)
        died_at = re.search(r"died (?:\d{1,2} \w+ \d{4}|\d{4}) at ([^.]+)", line)
        if died_at:
            add(events, unresolved, person, "death", year, died_at.group(1), line)
        # Executor addresses are residences of people who are in the tree.
        for exe in re.finditer(r"([A-Z][A-Za-z.'\- ]+?) of ([^,]+(?:, [^,]+)?),", line):
            other = match_person(people, exe.group(1).strip())
            if other and towns_in(exe.group(2)):
                add(events, unresolved, other, "residence", year, exe.group(2), line, towns_in(exe.group(2)))


def extract_content_mentions(events, unresolved, people):
    """Add events from records and newspapers when a full name and a town sit in the same sentence."""
    names = []
    for person in people:
        plain = re.sub(r"\s+", " ", person["name"]).strip()
        if len(plain) < 12 or plain.startswith("[") or plain.startswith("Unnamed"):
            continue
        names.append((plain, person))
    names.sort(key=lambda item: len(item[0]), reverse=True)
    files = [CONTENT / "bios_deep.md", CONTENT / "transcription.md"]
    files += sorted((CONTENT / "records").glob("*.md"))
    files += sorted((CONTENT / "newspapers").glob("*.md"))
    for path in files:
        if not path.exists():
            continue
        text = path.read_text(errors="replace")
        for sentence in re.split(r"(?<=[\.\n])\s+", text):
            if len(sentence) > 500:
                continue
            hit = None
            for plain, person in names:
                if plain in sentence:
                    hit = person
                    break
            if not hit:
                continue
            year = year_of(sentence)
            lower = sentence.lower()
            kind = None
            if re.search(r"\bbaptis|\bchristen", lower):
                kind = "baptism"
            elif re.search(r"\bmarried\b|\bmarriage\b", lower):
                kind = "marriage"
            elif re.search(r"\bburied\b|\bfuneral\b|\bgrave\b", lower):
                kind = "burial"
            elif re.search(r"\bdied\b|\bdeath\b", lower):
                kind = "death"
            elif re.search(r"\bborn\b|\bbirth\b", lower):
                kind = "birth"
            elif re.search(r"\bof \d|\blived\b|\bliving\b|\bcensus\b|\bresidence\b|\baddress\b", lower):
                kind = "residence"
            elif re.search(r"\bprobate\b|\bof ", lower):
                kind = "probate" if "probate" in lower or "administration" in lower else "residence"
            if not kind:
                continue
            towns = towns_in(sentence)
            # Do not treat a probate registry as the person's place.
            if kind in {"probate", "death"} and re.search(r"\b(probate|administration|granted|proved)\b", lower):
                towns = [town for town in towns if town not in REGISTRY_ONLY or town in towns_in(re.split(r"\b(?:probate|administration|proved|granted)\b", sentence, flags=re.I)[0])]
            if not towns:
                if broad_in(sentence) and kind:
                    unresolved.append(row(hit, kind, year, sentence[:180], "only a county, country, valley or district is named: " + ", ".join(broad_in(sentence))))
                continue
            if UNCERTAIN.search(sentence):
                unresolved.append(row(hit, kind, year, sentence[:180], "place is not confirmed"))
                continue
            add(events, unresolved, hit, kind, year, sentence, path.name + ": " + sentence, towns)


def dedupe(events):
    kept = []
    seen = set()
    for event in events:
        key = (event["personId"], event["type"], event["year"], event["town"])
        if key in seen:
            continue
        seen.add(key)
        kept.append(event)
    return kept


def dedupe_unresolved(rows):
    kept = []
    seen = set()
    for item in rows:
        key = (item.get("personId"), item["type"], item["year"], item["placeText"], item["reason"])
        if key in seen:
            continue
        seen.add(key)
        kept.append(item)
    return kept


def main():
    people = load_people()
    events = []
    unresolved = []
    for person in people:
        extract_places(events, unresolved, person)
        for fact in person.get("facts") or []:
            extract_fact(events, unresolved, person, fact)
        # Bios repeat the facts and also narrate relatives. Facts and the places field are the event source.
    extract_probate(events, unresolved, people)

    births = {}
    for event in events:
        if event["type"] == "birth":
            births.setdefault(event["personId"], set()).add(event["town"])
    conflicted = {pid for pid, towns in births.items() if len(towns) > 1}
    filtered = []
    for event in events:
        if event["personId"] in conflicted and event["type"] == "birth":
            person = next(p for p in people if p["id"] == event["personId"])
            unresolved.append(row(person, "birth", event["year"], event["town"], "birth parish is given differently in the records"))
            continue
        filtered.append(event)
    events = filtered

    kept = dedupe(events)
    towns = sorted({event["town"] for event in kept})
    out = ROOT / "data"
    out.mkdir(exist_ok=True)
    (out / "map-events.json").write_text(json.dumps(kept, indent=2) + "\n")
    (out / "map-towns.json").write_text(json.dumps(towns, indent=2) + "\n")
    (out / "map-unresolved-draft.json").write_text(json.dumps(dedupe_unresolved(unresolved), indent=2) + "\n")
    print(f"events {len(kept)} people {len({e['personId'] for e in kept})} towns {len(towns)} unresolved {len(dedupe_unresolved(unresolved))}")
    for town in towns:
        print(town)


if __name__ == "__main__":
    main()
