#!/usr/bin/env python3
"""Geocode map towns once and write data/map-places.json. Not used at page load."""
import json
import time
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
UA = "WilliamsEmersonFamilyTree/1.0 (family history map; one-time geocode)"

# Query text is specific enough to pick the town or parish named in the records.
QUERIES = {
    "Arras": "Arras, France",
    "Attercliffe": "Attercliffe, Sheffield, England",
    "Berkhamsted": "Berkhamsted, Hertfordshire, England",
    "Birmingham": "Birmingham, England",
    "Blackpool": "Blackpool, England",
    "Bolton": "Bolton, Bradford, West Yorkshire, England",
    "Bradford": "Bradford, West Yorkshire, England",
    "Brechfa": "Brechfa, Carmarthenshire, Wales",
    "Brecon": "Brecon, Powys, Wales",
    "Brighton": "Brighton, England",
    "Brisbane": "Brisbane, Queensland, Australia",
    "Broadway": "Broadway, Somerset, England",
    "Caddington": "Caddington, Bedfordshire, England",
    "Calcutta": "Kolkata, India",
    "Cannock": "Cannock, Staffordshire, England",
    "Cardiff": "Cardiff, Wales",
    "Castleton": "Castleton, Sherborne, Dorset, England",
    "Chaffcombe": "Chaffcombe, Somerset, England",
    "Deptford": "Deptford, London, England",
    "Dorchester": "Dorchester, Dorset, England",
    "Dowlish Wake": "Dowlish Wake, Somerset, England",
    "Dunstable": "Dunstable, Bedfordshire, England",
    "Eccleshill": "Eccleshill, Bradford, England",
    "Evesham": "Evesham, Worcestershire, England",
    "Fulletby": "Fulletby, Lincolnshire, England",
    "Gargrave": "Gargrave, North Yorkshire, England",
    "Geelong": "Geelong, Victoria, Australia",
    "Bendigo": "Bendigo, Victoria, Australia",
    "Hurlingham": "Hurlingham, Fulham, London, England",
    "Great Horton": "Great Horton, Bradford, England",
    "Halifax": "Halifax, West Yorkshire, England",
    "Hampstead": "Hampstead, London, England",
    "Harpenden": "Harpenden, Hertfordshire, England",
    "Harrogate": "Harrogate, England",
    "Harvington": "Harvington, Worcestershire, England",
    "Hastings": "Hastings, England",
    "Hatfield": "Hatfield, Hertfordshire, England",
    "Heptonstall": "Heptonstall, West Yorkshire, England",
    "Herford": "Herford, Germany",
    "Hitchin": "Hitchin, Hertfordshire, England",
    "Houghton Regis": "Houghton Regis, Bedfordshire, England",
    "Idle": "Idle, Bradford, England",
    "Inverness": "Inverness, Scotland",
    "Kensington": "Kensington, London, England",
    "Kidderminster": "Kidderminster, Worcestershire, England",
    "Kimpton": "Kimpton, Hertfordshire, England",
    "Limerick": "Limerick, Ireland",
    "Little Steeping": "Little Steeping, Lincolnshire, England",
    "Llandaff": "Llandaff, Cardiff, Wales",
    "Llanelly": "Llanelly, Crickhowell, Powys, Wales",
    "Llangattock": "Llangattock, Crickhowell, Powys, Wales",
    "Llangynwyd": "Llangynwyd, Bridgend, Wales",
    "Llanharan": "Llanharan, Wales",
    "Llantrisant": "Llantrisant, Rhondda Cynon Taf, Wales",
    "London": "London, England",
    "Low Moor": "Low Moor, Bradford, England",
    "Luton": "Luton, Bedfordshire, England",
    "Machen": "Machen, Caerphilly, Wales",
    "Marylebone": "Marylebone, London, England",
    "Melbourne": "Melbourne, Victoria, Australia",
    "Midhurst": "Midhurst, West Sussex, England",
    "Mittagong": "Mittagong, New South Wales, Australia",
    "North Bierley": "North Bierley, Bradford, England",
    "North Littleton": "North Littleton, Worcestershire, England",
    "Northampton": "Northampton, England",
    "Ovenden": "Ovenden, Halifax, England",
    "Paddington": "Paddington, London, England",
    "Peterston-super-Montem": "Peterston-super-Montem, Wales",
    "Pinner": "Pinner, London, England",
    "Preston Candover": "Preston Candover, Hampshire, England",
    "Redhill": "Redhill, Surrey, England",
    "Rotherham": "Rotherham, England",
    "Saltaire": "Saltaire, West Yorkshire, England",
    "Sheffield": "Sheffield, England",
    "Sherborne": "Sherborne, Dorset, England",
    "Shipley": "Shipley, West Yorkshire, England",
    "St Albans": "St Albans, Hertfordshire, England",
    "St Leonards-on-Sea": "St Leonards-on-Sea, England",
    "St Pancras": "St Pancras, London, England",
    "Stedham": "Stedham, West Sussex, England",
    "Sydney": "Sydney, New South Wales, Australia",
    "Thurgoland": "Thurgoland, South Yorkshire, England",
    "Tinsley": "Tinsley, Sheffield, England",
    "Undercliffe": "Undercliffe, Bradford, England",
    "Warley": "Warley, Halifax, West Yorkshire, England",
    "Welwyn Garden City": "Welwyn Garden City, England",
    "West Ashby": "West Ashby, Lincolnshire, England",
    "Wimbledon": "Wimbledon, London, England",
    "Wortley": "Wortley, South Yorkshire, England",
}

# A result must mention one of these, so a namesake in the wrong county is rejected.
MUST = {
    "Bolton": ["Bradford"],
    "Broadway": ["Somerset"],
    "Castleton": ["Dorset"],
    "Llanelly": ["Wales"],
    "Llangattock": ["Wales"],
    "Warley": ["Calderdale", "Halifax", "West Yorkshire"],
    "Wortley": ["Barnsley", "South Yorkshire", "Sheffield"],
    "Idle": ["Bradford"],
    "North Bierley": ["Bradford"],
    "Low Moor": ["Bradford"],
    "Undercliffe": ["Bradford"],
    "Great Horton": ["Bradford"],
    "Eccleshill": ["Bradford"],
    "Machen": ["Wales"],
    "Llangynwyd": ["Wales"],
    "Peterston-super-Montem": ["Wales"],
    "Herford": ["Germany", "Deutschland"],
    "Arras": ["France"],
    "Calcutta": ["India"],
}


def search(query):
    url = "https://nominatim.openstreetmap.org/search?" + urllib.parse.urlencode(
        {"q": query, "format": "json", "limit": 1, "addressdetails": 0}
    )
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=30) as res:
        return json.loads(res.read().decode())


def main():
    towns = json.loads((ROOT / "data" / "map-towns.json").read_text())
    places = {}
    failed = []
    for town in towns:
        query = QUERIES.get(town)
        if not query:
            failed.append({"town": town, "reason": "no geocoding query written"})
            continue
        try:
            hits = search(query)
        except Exception as err:
            failed.append({"town": town, "reason": f"geocoder error: {err}"})
            time.sleep(1.1)
            continue
        time.sleep(1.1)
        if not hits:
            failed.append({"town": town, "query": query, "reason": "no result"})
            continue
        hit = hits[0]
        label = hit.get("display_name") or ""
        needed = MUST.get(town)
        if needed and not any(token.lower() in label.lower() for token in needed):
            failed.append({"town": town, "query": query, "reason": "result was not the expected place", "label": label})
            continue
        places[town] = {
            "lat": float(hit["lat"]),
            "lon": float(hit["lon"]),
            "label": label,
            "query": query,
        }
        print(f"{town}: {hit['lat']}, {hit['lon']} | {label}")
    (ROOT / "data" / "map-places.json").write_text(json.dumps(places, indent=2) + "\n")
    (ROOT / "data" / "map-geocode-failed.json").write_text(json.dumps(failed, indent=2) + "\n")
    print(f"placed {len(places)} failed {len(failed)}")
    for item in failed:
        print("FAIL", item)


if __name__ == "__main__":
    main()
