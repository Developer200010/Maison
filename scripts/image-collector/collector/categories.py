"""Category hierarchy -> folders, search terms and query generation.

Folder layout for a subcategory:  <main>/<group>/<folder>/<image_type>/<file>
e.g. men/clothing/jeans/product-only/pixabay_123_2400x3000.jpg

Several spec items share one folder (e.g. Slim/Straight/Wide Leg Jeans -> jeans); their names are
search terms of that folder.
"""
from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path

IMAGE_TYPES = ("product-only", "model-wearing")


@dataclass(frozen=True)
class Category:
    main: str       # men | women | kids
    group: str      # clothing | footwear | accessories | boys | girls | baby
    folder: str     # subcategory folder name
    terms: tuple[str, ...]
    qual: str       # qualifier for product queries ("men's", "girls", ...)
    who: str        # subject for model queries ("man", "woman", "boy", ...)

    @property
    def path(self) -> str:
        return f"{self.main}/{self.group}/{self.folder}"

    @property
    def group_path(self) -> str:
        return f"{self.main}/{self.group}"

    @property
    def parts(self) -> tuple[str, str, str]:
        return (self.main, self.group, self.folder)


def _build(main: str, group: str, qual: str, who: str, mapping: dict[str, list[str]]) -> list[Category]:
    return [Category(main, group, folder, tuple(terms), qual, who) for folder, terms in mapping.items()]


def _hierarchy() -> list[Category]:
    cats: list[Category] = []

    # ---- MEN ----
    cats += _build("men", "clothing", "men's", "man", {
        "tshirts": ["t-shirt"],
        "polos": ["polo shirt"],
        "shirts": ["casual shirt", "formal shirt", "oversized shirt"],
        "hoodies": ["hoodie", "sweatshirt"],
        "sweaters": ["sweater"],
        "jackets": ["jacket", "leather jacket", "denim jacket"],
        "blazers": ["blazer"],
        "suits": ["suit"],
        "coats": ["coat"],
        "jeans": ["jeans", "slim fit jeans", "straight fit jeans", "wide leg jeans"],
        "trousers": ["trousers"],
        "cargo-pants": ["cargo pants"],
        "shorts": ["shorts"],
        "tracksuits": ["tracksuit"],
        "ethnic-wear": ["traditional clothing", "kurta"],
    })
    cats += _build("men", "footwear", "men's", "man", {
        "sneakers": ["sneakers"], "formal-shoes": ["formal shoes"], "loafers": ["loafers"],
        "boots": ["boots"], "sandals": ["sandals"], "sports-shoes": ["sports shoes"],
    })
    cats += _build("men", "accessories", "men's", "man", {
        "watches": ["watch"], "sunglasses": ["sunglasses"], "belts": ["belt"], "wallets": ["wallet"],
        "bags": ["bag"], "backpacks": ["backpack"], "caps": ["cap"], "hats": ["hat"],
    })

    # ---- WOMEN ----
    cats += _build("women", "clothing", "women's", "woman", {
        "tops": ["top", "crop top", "tank top"],
        "tshirts": ["t-shirt"],
        "shirts": ["shirt"],
        "blouses": ["blouse"],
        "dresses": ["dress", "maxi dress", "mini dress", "midi dress"],
        "skirts": ["skirt"],
        "jeans": ["jeans", "wide leg jeans", "straight fit jeans"],
        "trousers": ["trousers"],
        "cargo-pants": ["cargo pants"],
        "shorts": ["shorts"],
        "leggings": ["leggings"],
        "jumpsuits": ["jumpsuit"],
        "co-ord-sets": ["co-ord set"],
        "sweaters": ["sweater", "cardigan"],
        "hoodies": ["hoodie", "sweatshirt"],
        "blazers": ["blazer"],
        "jackets": ["jacket", "leather jacket"],
        "coats": ["trench coat", "winter coat"],
        "formal-wear": ["formal wear"],
        "ethnic-wear": ["ethnic wear", "saree", "kurti"],
        "activewear": ["activewear"],
        "loungewear": ["loungewear"],
    })
    cats += _build("women", "footwear", "women's", "woman", {
        "sneakers": ["sneakers"], "heels": ["heels"], "flats": ["flats"], "boots": ["boots"],
        "sandals": ["sandals"], "loafers": ["loafers"], "sports-shoes": ["sports shoes"],
    })
    cats += _build("women", "accessories", "women's", "woman", {
        "handbags": ["handbag"], "shoulder-bags": ["shoulder bag"], "tote-bags": ["tote bag"],
        "crossbody-bags": ["crossbody bag"], "clutches": ["clutch bag"], "watches": ["watch"],
        "sunglasses": ["sunglasses"], "jewellery": ["jewellery", "necklace"], "belts": ["belt"],
        "scarves": ["scarf"], "hair-accessories": ["hair accessories"],
    })

    # ---- KIDS ----
    cats += _build("kids", "boys", "boys", "boy", {
        "tshirts": ["t-shirt"], "shirts": ["shirt"], "polos": ["polo shirt"], "jeans": ["jeans"],
        "trousers": ["trousers"], "shorts": ["shorts"], "hoodies": ["hoodie", "sweatshirt"],
        "jackets": ["jacket"], "sweaters": ["sweater"], "ethnic-wear": ["ethnic wear", "kurta"],
        "tracksuits": ["tracksuit"],
    })
    cats += _build("kids", "girls", "girls", "girl", {
        "dresses": ["dress"], "tops": ["top"], "tshirts": ["t-shirt"], "skirts": ["skirt"],
        "jeans": ["jeans"], "leggings": ["leggings"], "jumpsuits": ["jumpsuit"],
        "cardigans": ["cardigan"], "jackets": ["jacket"], "sweaters": ["sweater"],
        "ethnic-wear": ["ethnic wear", "lehenga"],
    })
    cats += _build("kids", "baby", "baby", "baby", {
        "rompers": ["romper"], "onesies": ["onesie"], "dresses": ["dress"], "sets": ["clothing set"],
        "sleepwear": ["sleepwear", "pajamas"], "jackets": ["jacket"], "shoes": ["shoes"],
    })
    cats += _build("kids", "footwear", "kids", "child", {
        "sneakers": ["sneakers"], "school-shoes": ["school shoes"], "sandals": ["sandals"],
        "boots": ["boots"], "casual-shoes": ["casual shoes"],
    })
    cats += _build("kids", "accessories", "kids", "child", {
        "backpacks": ["backpack"], "caps": ["cap"], "hats": ["hat"], "hair-accessories": ["hair accessories"],
    })
    return cats


CATEGORIES: list[Category] = _hierarchy()

# Folders from the spec that are not subcategory parents; created empty/reserved.
EXTRA_DIRS = [
    "men/clothing", "men/footwear", "men/accessories", "men/product-only", "men/model-wearing",
    "women/clothing", "women/footwear", "women/accessories", "women/product-only", "women/model-wearing",
    "kids/boys", "kids/girls", "kids/baby", "kids/clothing", "kids/footwear", "kids/accessories",
    "kids/product-only", "kids/model-wearing",
    "metadata",
]


def select_categories(filters: list[str] | None) -> list[Category]:
    """Filters are path prefixes: 'men', 'women/clothing', 'men/clothing/jeans'. None/empty = everything."""
    if not filters:
        return list(CATEGORIES)
    wanted = [f.strip().strip("/").lower() for f in filters if f.strip()]
    out = [c for c in CATEGORIES if any(c.path == w or c.path.startswith(w + "/") for w in wanted)]
    if not out:
        raise ValueError("No category matches " + ", ".join(wanted) + ". Use --list-categories to see valid paths.")
    return out


def build_queries(cat: Category, image_type: str, templates: dict[str, list[str]]) -> list[str]:
    seen: set[str] = set()
    queries: list[str] = []
    for template in templates.get(image_type, []):
        for term in cat.terms:
            q = " ".join(template.format(term=term, qual=cat.qual, who=cat.who).split())
            if q not in seen:
                seen.add(q)
                queries.append(q)
    return queries


def all_directories(output_dir: Path) -> list[Path]:
    dirs = [output_dir / d for d in EXTRA_DIRS]
    for cat in CATEGORIES:
        for image_type in IMAGE_TYPES:
            dirs.append(output_dir.joinpath(*cat.parts, image_type))
    return dirs


def ensure_directories(output_dir: Path) -> None:
    for d in all_directories(output_dir):
        d.mkdir(parents=True, exist_ok=True)
