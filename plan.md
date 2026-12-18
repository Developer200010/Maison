# Fashion Discovery & Affiliate E-commerce Website --- Project Plan

**Document type:** Product and implementation requirements\
**Status:** Initial planning baseline\
**Purpose:** Consolidate the requirements discussed so far into one
working project plan.

------------------------------------------------------------------------

## 1. Product vision

Build a modern fashion discovery website that helps visitors explore
clothing and accessories for **Women, Men, and Kids**, discover brands
and curated collections, inspect product information, save interesting
items, and continue to the retailer through clearly disclosed affiliate
links.

The site is primarily a **fashion discovery and affiliate platform**,
not a retailer that owns inventory or processes orders itself.

### Core principles

-   Premium, modern, editorial fashion presentation.
-   Simple navigation and strong product discovery.
-   Consistent, responsive user experience across desktop, tablet, and
    mobile.
-   Product information and images sourced from authorized affiliate
    feeds, APIs, or retailer-approved sources.
-   Clear distinction between illustrative/editorial imagery and the
    actual product being promoted.
-   Maintainable architecture with reusable components and
    category-driven data.

------------------------------------------------------------------------

## 2. Target audiences and primary categories

The main shopping audiences are:

1.  Women
2.  Men
3.  Kids

Each audience should use the same reusable page templates and product
components, with category-specific navigation, filters, attributes, and
imagery.

### 2.1 Women

**Clothing** - Tops, T-shirts, tank tops, crop tops - Shirts and
blouses - Dresses: mini, midi, maxi - Skirts - Jeans: straight, slim,
wide-leg - Trousers and pants - Cargo pants and shorts - Leggings and
activewear - Jumpsuits and co-ord sets - Sweaters, cardigans,
sweatshirts, hoodies - Blazers, jackets, leather jackets, trench coats,
winter coats - Formalwear, ethnicwear, loungewear

**Footwear** - Sneakers, heels, flats, boots, sandals, loafers, sports
shoes

**Accessories** - Handbags, shoulder bags, tote bags, crossbody bags,
clutches - Watches, sunglasses, jewellery, belts, scarves, hair
accessories

### 2.2 Men

**Clothing** - T-shirts, polo shirts, casual shirts, formal shirts,
oversized shirts - Sweatshirts, hoodies, sweaters - Jackets, leather
jackets, denim jackets, blazers, coats - Suits and formalwear - Jeans:
slim, straight, wide-leg - Trousers, cargo pants, shorts, tracksuits -
Traditional clothing

**Footwear** - Sneakers, formal shoes, loafers, boots, sandals, sports
shoes

**Accessories** - Watches, sunglasses, belts, wallets, bags, backpacks,
caps, hats

### 2.3 Kids

**Audience subdivisions** - Boys - Girls - Baby

**Clothing** - T-shirts, shirts, polo shirts, tops - Dresses, skirts,
jeans, trousers, shorts, leggings - Hoodies, sweatshirts, sweaters,
cardigans, jackets - Rompers, onesies, baby sets, sleepwear -
Tracksuits, festive/traditional clothing

**Footwear** - Sneakers, school shoes, sandals, boots, casual shoes

**Accessories** - Backpacks, caps, hats, hair accessories

All children's imagery and presentation must be age-appropriate and
non-sexualized.

------------------------------------------------------------------------

## 3. Brand and visual design direction

### 3.1 Desired aesthetic

Use a **minimal luxury editorial + modern fashion marketplace**
direction.

Reference points for visual inspiration include the clean editorial
presentation of COS, the contemporary retail feel of Zara, and the
fashion-discovery/product presentation conventions of SSENSE. These are
inspiration references, not instructions to copy their designs,
branding, or assets.

### 3.2 Visual characteristics

-   Neutral palette: warm white, cream, beige, taupe, charcoal, and
    black.
-   Strong fashion photography and generous whitespace.
-   Clear typographic hierarchy.
-   Restrained use of accent colors.
-   Consistent image ratios and product-card proportions.
-   Clean grids and simple navigation.
-   Subtle hover states and transitions; avoid unnecessary animation.
-   Prioritize readability, accessibility, and mobile usability.

### 3.3 Design fundamentals to apply

-   **Visual hierarchy:** make the most important content easiest to
    notice.
-   **Whitespace:** use spacing to make pages feel calm and premium.
-   **Typography:** use a small, consistent type scale and readable body
    text.
-   **Consistency:** reuse colors, spacing, buttons, cards, and
    interaction patterns.
-   **Responsive design:** design for mobile as well as desktop.
-   **Accessibility:** provide keyboard access, visible focus states,
    meaningful alt text, adequate contrast, and accessible controls.

------------------------------------------------------------------------

## 4. Information architecture and main navigation

Recommended primary navigation:

-   Home
-   Women
-   Men
-   Kids
-   Collections
-   Brands
-   Editorial
-   Search
-   Wishlist

Account functionality may be added if the product later requires user
accounts. A shopping cart is not required for the initial affiliate
model unless a future business decision changes that scope.

### 4.1 Home

-   Announcement bar (optional)
-   Main header/navigation
-   Hero banner
-   Shop by Category
-   Trending Now
-   New Arrivals
-   Featured Collections
-   Editor's Picks
-   Featured Brands
-   Shop the Look
-   Fashion Inspiration
-   Newsletter subscription (optional)
-   Footer

### 4.2 Women, Men, and Kids category landing pages

Each category landing page can include:

-   Category hero/banner
-   Category title and short description
-   Subcategory navigation
-   Featured collection tiles
-   Trending products
-   New arrivals
-   Curated edits
-   Featured brands

### 4.3 Product Listing Page (PLP)

Recommended section order:

1.  Breadcrumb navigation
2.  Category banner (optional)
3.  Category title and description
4.  Subcategory links
5.  Filter and sort toolbar
6.  Active filter chips
7.  Product grid
8.  Pagination or Load More
9.  Related collections
10. Footer

Potential filters, depending on available product data:

-   Category/subcategory
-   Brand
-   Price range
-   Size
-   Color
-   Material
-   Style/fit
-   Discount
-   Availability at retailer

Sorting options:

-   Relevance
-   Newest
-   Price: low to high
-   Price: high to low
-   Discount (only where reliable data exists)

Do not display filters that cannot be supported by the underlying
product data.

### 4.4 Product Detail Page (PDP)

Recommended content:

1.  Breadcrumbs
2.  Product image gallery
3.  Brand name
4.  Product name
5.  Price and discount (with currency and source context)
6.  Color and size information, when supplied
7.  Product description
8.  Material and fabric details, when supplied
9.  Product specifications
10. Retailer information
11. Clear affiliate CTA, e.g. **View at Retailer**
12. Similar products
13. Recently viewed products (optional)

Important product-page requirements:

-   Clearly disclose that the visitor will continue to an external
    retailer.
-   Do not imply that this site sells, stocks, ships, or handles returns
    for the product.
-   Show price freshness or last-updated information when available.
-   Handle unavailable or incomplete fields gracefully.
-   Do not invent sizes, materials, prices, stock status, or product
    claims.

### 4.5 Product image presentation

A planned product experience includes two image types:

-   **Product view:** the clothing item photographed without a model,
    such as flat-lay, ghost mannequin, or clean product photography.
-   **Model view:** a model wearing the corresponding clothing item.

Where a verified matching pair exists, provide a simple Product View /
Model View toggle or gallery sequence. Do not pair unrelated stock
images and imply that they show the same product. If a matching pair is
unavailable, show the authorized retailer product images that are
available.

### 4.6 Collections page

-   Collection hero
-   Collection description
-   Featured categories
-   Curated product grid
-   Related collections

Potential collection themes: - New Season - Trending - Minimal
Essentials - Streetwear - Luxury Edit - Seasonal Collection

### 4.7 Brands page

-   Brand hero
-   Brand search
-   Featured brands
-   A--Z brand directory
-   Brand product collections

### 4.8 Editorial / Fashion Inspiration

-   Editorial hero
-   Latest stories
-   Fashion trends
-   Outfit inspiration
-   Seasonal style guides
-   Shop the Look

### 4.9 Wishlist

-   Wishlist heading
-   Saved product grid
-   Remove/manage saved items
-   Recommended products

Wishlist persistence can initially use local storage or an
account-backed solution, depending on the chosen technical architecture
and privacy requirements.

### 4.10 Footer

Suggested link groups:

-   **Explore:** Home, Women, Men, Kids
-   **Discover:** Collections, Brands, Editorial
-   **Account:** Wishlist, Recently Viewed (if implemented)
-   **Information:** About, Contact, FAQs
-   **Legal:** Privacy Policy, Terms, Affiliate Disclosure

------------------------------------------------------------------------

## 5. Product cards and reusable UI components

Build reusable components rather than separate implementations for
Women, Men, and Kids.

Core components:

-   `SiteHeader`
-   `AnnouncementBar`
-   `MainNavigation`
-   `MobileNavigation`
-   `HeroBanner`
-   `CategoryTile`
-   `CollectionCard`
-   `BrandCard`
-   `ProductCard`
-   `ProductGrid`
-   `ProductGallery`
-   `ProductViewToggle`
-   `ProductFilters`
-   `SortControl`
-   `ActiveFilterChips`
-   `Breadcrumbs`
-   `AffiliateButton`
-   `WishlistButton`
-   `RecentlyViewed`
-   `NewsletterSignup`
-   `SiteFooter`

### Product card information

Where available and relevant, a product card should show:

-   Product image
-   Brand
-   Product name
-   Price
-   Original price/discount (only if accurate)
-   Color options (if supplied)
-   Wishlist control
-   Clear click-through behavior

Keep cards visually consistent. Use a consistent image ratio and a
predictable text layout. Avoid filling cards with excessive metadata.

------------------------------------------------------------------------

## 6. Affiliate and product data requirements

### 6.1 Product data source

Product information and actual product imagery should come from
authorized affiliate network feeds, retailer APIs, approved product
catalogs, or other sources whose terms explicitly permit the intended
use.

Potential fields:

-   Internal product ID
-   Provider product ID
-   Retailer/merchant
-   Brand
-   Product title
-   Description
-   Category and subcategory
-   Price
-   Original price (if provided)
-   Currency
-   Discount (if reliably derived from source values)
-   Product URL
-   Affiliate tracking URL
-   Image URLs
-   Available sizes and colors (if provided)
-   Material and other attributes (if provided)
-   Source/provider
-   Last updated timestamp
-   Availability/stock status (only if provided and sufficiently fresh)

### 6.2 Affiliate behavior

-   Use the affiliate tracking URL supplied or generated according to
    the provider's rules.
-   Open retailer links in a clear and predictable way.
-   Label outbound actions clearly, e.g. **Shop at Retailer** or **View
    at \[Retailer\]**.
-   Add an affiliate disclosure in an accessible location and near
    relevant affiliate content where appropriate.
-   Do not suggest that clicking the link completes a purchase on this
    site.
-   Do not fabricate tracking links or retailer URLs.

### 6.3 Data quality

-   Validate required fields before displaying a product.
-   Handle missing images and missing optional fields.
-   Avoid duplicate products.
-   Normalize categories and brand names.
-   Track source and update timestamps.
-   Refresh data according to provider rules and practical freshness
    needs.
-   Respect provider API quotas, caching rules, image-hosting
    restrictions, and attribution requirements.

------------------------------------------------------------------------

## 7. Image library and asset collection

A separate image library may be used for design previews, editorial
content, category banners, and development fixtures.

### 7.1 Image source strategy

Use documented APIs and image sources whose licenses and terms allow the
intended use. Sources previously considered include:

-   Pixabay API
-   Openverse API
-   Wikimedia Commons
-   Other reputable providers with documented APIs and suitable licenses

Do not scrape around paywalls, login barriers, anti-bot protections, or
provider restrictions. Respect API rate limits, terms of service,
robots.txt where applicable, and individual image licenses.

### 7.2 Keep two image purposes separate

**A. Design/demo/editorial assets** - Licensed stock imagery or original
AI-generated imagery. - Used for homepage banners, category previews,
editorial layouts, and prototypes. - Must not be represented as the
actual affiliate product unless it genuinely depicts that item and the
use is authorized.

**B. Actual product imagery** - Comes from the affiliate feed or
retailer-approved source. - Must correspond to the exact product
listing. - Must follow provider image-use, caching, attribution, and
hotlinking rules.

### 7.3 Fashion image categories

Collect assets for: - Men: clothing, footwear, accessories,
product-only, model-wearing - Women: clothing, footwear, accessories,
product-only, model-wearing - Kids: boys, girls, baby, clothing,
footwear, accessories, product-only, model-wearing

Use the detailed category taxonomy in Section 2.

### 7.4 Image quality and formats

Preferred targets, where available:

-   HD: at least 1920 pixels on the relevant image dimension.
-   4K: approximately 3840 pixels on the relevant image dimension.
-   Preferred square format for product assets: 1:1.
-   Other useful ratios: 3:4 and 4:5 for fashion photography; wide
    ratios for banners.

Record actual width and height. Do not label an upscaled image as native
4K. Do not reject a useful portrait image solely because it is not
square; choose the aspect ratio according to the component where it will
appear.

### 7.5 Image downloader requirements

A future Python-based asset collection utility should support:

-   Provider-specific API integrations
-   Category and keyword-based search
-   Pagination within provider limits
-   Configurable per-category and per-subcategory limits
-   Batch downloads
-   Configurable concurrency
-   Retry with exponential backoff
-   Resume after interruption
-   File validation
-   Image dimension and format detection
-   Duplicate detection using perceptual hashing
-   Download logs
-   Failed-download reporting
-   Source and license metadata
-   Configurable minimum dimensions and allowed formats
-   Safe handling of provider rate limits

Do not assume every provider permits unrestricted bulk downloading.
Verify current API documentation and provider rules before implementing
each integration.

### 7.6 Suggested asset folder structure

``` text
fashion-assets/
├── men/
│   ├── clothing/
│   ├── footwear/
│   ├── accessories/
│   ├── product-only/
│   └── model-wearing/
├── women/
│   ├── clothing/
│   ├── footwear/
│   ├── accessories/
│   ├── product-only/
│   └── model-wearing/
├── kids/
│   ├── boys/
│   ├── girls/
│   ├── baby/
│   ├── clothing/
│   ├── footwear/
│   ├── accessories/
│   ├── product-only/
│   └── model-wearing/
└── metadata/
    ├── images.csv
    ├── images.json
    ├── licenses.csv
    └── failed-downloads.csv
```

### 7.7 Image metadata

Store, where available:

-   Filename
-   Main category and subcategory
-   Image type (product-only/model-wearing/editorial/banner)
-   Provider/source
-   Original image URL
-   Source/landing page URL
-   Creator/photographer
-   License identifier and name
-   Attribution requirements
-   Width and height
-   File format and size
-   Native resolution status (if known)
-   Download date
-   Product ID, if it is an actual product image
-   Matching-pair ID, only when the pair is verified

### 7.8 AI-generated preview imagery

AI-generated fashion images may be used as clearly identified
illustrative or editorial assets, subject to the applicable generation
tool's terms.

A planned generation format is a pair of separate square images:

1.  Product-only clothing view.
2.  A man, woman, or child (according to category) wearing the same
    clothing design.

Requirements: - Generate two separate image files, never one collage. -
Use a 1:1 square aspect ratio. - Target 1024 × 1024 or higher where
supported. - Keep garment color, pattern, fabric appearance, cut, and
details consistent between the pair. - Use a distinct model identity for
different products when desired. - Use the first image as a visual
reference when generating the model-wearing view. - Keep children's
images age-appropriate and non-sexualized. - Do not claim generated
clothing represents a real retailer product.

AI image generation cannot guarantee perfectly identical garment details
or face identity across separate generations. Review generated pairs
before publishing.

------------------------------------------------------------------------

## 8. Search, filtering, and discovery

Initial discovery capabilities:

-   Search by product name, brand, or category.
-   Category browsing for Women, Men, and Kids.
-   Subcategory browsing.
-   Filters based on available data.
-   Sorting by relevance, newest, and price.
-   Trending and curated collections.
-   Similar product recommendations, if supported by available catalog
    data.
-   Recently viewed products (optional).
-   Wishlist/save product action.

Search and filter behavior should remain useful on mobile. Filters may
use a drawer or sheet on small screens.

------------------------------------------------------------------------

## 9. Responsive and accessibility requirements

-   Mobile-first responsive layouts.
-   Usable navigation at narrow widths.
-   Product grids adapt to screen size.
-   Images use appropriate responsive sizing and cropping.
-   Avoid horizontal overflow.
-   Keyboard-operable controls.
-   Visible focus states.
-   Accessible names for icon-only controls.
-   Descriptive image alt text where meaningful.
-   Sufficient text/background contrast.
-   Do not rely on color alone to communicate product states.
-   Respect reduced-motion preferences.

------------------------------------------------------------------------

## 10. Technical implementation direction

The final technology stack has not yet been selected. Choose it after
deciding hosting, data providers, and the expected scale.

Regardless of stack:

-   Keep product data separate from UI components.
-   Use reusable components for all audience categories.
-   Keep provider integrations behind a service/adapter layer.
-   Store source identifiers and update timestamps.
-   Keep API keys and secrets on the server; never expose private keys
    in frontend code.
-   Use environment variables for credentials and configuration.
-   Add logging and error handling.
-   Include loading, empty, error, and unavailable states.
-   Optimize image delivery and page performance.
-   Avoid storing or redistributing images unless provider terms permit
    it.

A possible Python image utility stack (if a separate downloader is
approved) includes Python 3.11+, Requests or HTTPX, Pillow, ImageHash,
and Pandas. This is a proposed utility stack, not a requirement for the
main website.

------------------------------------------------------------------------

## 11. Delivery phases

### Phase 1 --- MVP

Build the essential discovery and affiliate experience:

-   Visual design system and responsive shell
-   Homepage
-   Women, Men, and Kids category pages
-   Product listing page
-   Product detail page
-   Search
-   Filters and sorting
-   Affiliate outbound links and disclosure
-   Basic footer and legal pages
-   Product data integration with one authorized provider

### Phase 2 --- Enhanced discovery

-   Wishlist
-   Collections
-   Brand directory
-   Similar products
-   Recently viewed
-   Product View / Model View for verified matching image pairs
-   More product providers
-   Better editorial and category merchandising

### Phase 3 --- Advanced experience

-   Editorial content and style guides
-   Shop the Look
-   Personalized recommendations
-   More advanced product comparison
-   Trending insights, if reliable data is available
-   Additional discovery and merchandising features

### Separate asset pipeline milestone

Build and test the image library/downloader independently: 1. Verify
provider API access and license terms. 2. Test a small batch (e.g. 20
images per audience category). 3. Validate quality, metadata,
duplicates, and folder organization. 4. Review actual commercial-use
permissions. 5. Increase collection volume only within provider limits.

------------------------------------------------------------------------

## 12. MVP acceptance criteria

The first release is ready for review when:

-   Visitors can navigate to Women, Men, and Kids.
-   Each category uses the same reusable listing template.
-   Visitors can search and browse products.
-   Filters and sorting work with actual available product fields.
-   Product cards show accurate available information.
-   Product detail pages show authorized product imagery and source
    data.
-   Affiliate CTAs lead to the correct retailer tracking destinations.
-   Affiliate disclosure is visible and understandable.
-   Missing or stale product information is handled gracefully.
-   Mobile and desktop layouts are usable.
-   No demo/stock image is misleadingly presented as an actual product.
-   No image is published without checking its permitted use.

------------------------------------------------------------------------

## 13. Open decisions

These items still need to be decided before implementation:

1.  Website name, domain, and brand identity.
2.  Target market and currency (for example, India/INR, international,
    or both).
3.  Affiliate networks and retailer partners.
4.  Main website framework and backend.
5.  Product catalog provider and API access.
6.  Whether users need accounts or wishlist can remain device-based
    initially.
7.  Hosting, database, and image delivery strategy.
8.  Whether editorial content will be managed in code or through a CMS.
9.  Initial product volume and refresh schedule.
10. Final legal, privacy, cookie, and affiliate disclosure requirements
    for target markets.

------------------------------------------------------------------------

## 14. Scope guardrails

-   This is an affiliate discovery platform, not a checkout/storefront
    in the MVP.
-   Do not build payment, order fulfillment, shipping, or returns
    functionality unless the business model changes.
-   Do not scrape websites in violation of their terms or technical
    restrictions.
-   Do not use stock or AI-generated preview images to misrepresent real
    products.
-   Do not claim product attributes, availability, discounts, or image
    matches without source evidence.
-   Do not describe an image as 4K unless its actual dimensions support
    that claim.
-   Keep the first release focused on the homepage, category browsing,
    listing, product details, and affiliate redirect.

------------------------------------------------------------------------

**End of plan.**
