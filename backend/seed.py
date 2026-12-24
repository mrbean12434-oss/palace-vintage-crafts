"""Starting catalog: sample pieces the owner can edit or delete. Inserted once, never re-added after that."""

from datetime import datetime, timedelta, timezone


def _u(photo: str) -> str:
    return f"https://images.unsplash.com/{photo}?crop=entropy&cs=srgb&fm=jpg&q=85&w=1400"


def _p(photo: str, ext: str = "jpeg") -> str:
    return f"https://images.pexels.com/photos/{photo}/pexels-photo-{photo}.{ext}?auto=compress&cs=tinysrgb&w=1400"


# (id, title, origin, dealer, category, price, sale_price, image, featured)
_ROWS = [
    ("p1", "Pair of French Gilt Bronze & Cut Crystal Sconces", "Paris, c. 1885", "Galerie de Versailles", "Lighting", 4850, None, _u("photo-1775346098886-72ab6697b331"), False),
    ("p2", "Art Deco Platinum Old Mine Diamond Solitaire", "London, c. 1928", "Mayfair Heritage", "Jewelry & Watches", 18500, None, _u("photo-1611955167811-4711904bb9f8"), False),
    ("p3", "Italian Burl Walnut & Marble Console Table", "Milan, 1954", "Studio Antichità", "Furniture", 9200, None, _u("photo-1460776960860-7adc30a4e69d"), False),
    ("p4", "Belle Époque Saltwater Pearl Drop Choker", "Vienna, c. 1905", "Kaiserliche Antiquitäten", "Jewelry & Watches", 24000, None, _p("36536669", "png"), False),
    ("p5", "Neoclassical Carved Marble Portrait Bust", "Florence, 18th C.", "Accademia Antiques", "Fine Art", 14500, None, _p("31701466"), False),
    ("p6", "Louis XVI Style Giltwood Bergère Armchair", "France, 19th C.", "Le Marais Salons", "Furniture", 6400, None, _u("photo-1582901109033-8aad6fed8168"), False),
    ("d1", "Venetian Baroque Gilded Console, Rosso Verona Top", "Venice, 18th C.", "", "Furniture", 12000, 8400, _p("15388023"), False),
    ("d2", "Victorian 18K Gold & Ruby Cluster Bracelet", "England, c. 1880", "", "Jewelry & Watches", 7500, 5250, _u("photo-1631832721838-44118cd1fad8"), False),
    ("d3", "Grand Tour Bronze on Belgian Black Marble", "Italy, 19th C.", "", "Decor & Objects", 5900, 4100, _p("31701466"), False),
    ("daily", "Gilt-Framed Old Master Still Life, Oil on Canvas", "Flemish School, 18th Century", "", "Fine Art", 15900, None, _p("8792986"), True),
]


def sample_products() -> list[dict]:
    now = datetime.now(timezone.utc)
    docs = []
    for i, (pid, title, origin, dealer, category, price, sale, image, featured) in enumerate(_ROWS):
        stamp = (now - timedelta(minutes=i)).isoformat()
        docs.append({
            "id": pid, "slug": f"sample-{pid}", "title": title, "description": "",
            "category": category, "origin": origin, "dealer": dealer, "price": price,
            "sale_price": sale, "sale_ends_at": None, "images": [image], "featured": featured,
            "is_sample": True, "is_deleted": False, "created_at": stamp, "updated_at": stamp,
        })
    return docs
