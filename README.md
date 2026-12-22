# Twenty Two Media House — website

The whole site renders from one file, `data/site.json`, in English and Arabic. A future app can read this same file.

Pages:
- `index.html`: home.
- `work.html`: all projects with filters. Link straight to a category with `work.html?cat=medical`.
- `gallery.html`: photo sessions with a photo viewer.

Language: the «ع» / «ENG» button in the header switches language. You can also link straight to `?lang=ar` or `?lang=en`. The choice is saved on the visitor's device.

## Text in two languages
Any text can be a plain string, which shows the same in both languages, or an object:
```json
"title": { "en": "Atlantis Filter", "ar": "فلتر أطلانتس" }
```

## Add a new project
Add an entry to `"projects"`:
```json
{ "id": "dakahlia-song", "category": "government", "year": 2026, "youtube": "VIDEO_ID",
  "featured": true, "published": true,
  "title": { "en": "Ya Dakahlia", "ar": "يا دقهلية" },
  "client": { "en": "Dakahlia Governorate", "ar": "محافظة الدقهلية" },
  "summary": { "en": "…", "ar": "…" } }
```

| Field | What it does |
|---|---|
| `youtube` | The video ID from the link, e.g. `https://youtu.be/fuwJokc_9i8` → `fuwJokc_9i8`. |
| `category` | One of the ids in `"categories"`. |
| `featured: true` | Shows the project at the top of the home page, with its `summary`. |
| `published: false` | Hides the project. The Dakahlia song and the Ibn Hagar ad are waiting like this. |
| `thumbnail` | Optional. Path to your own cover image, e.g. `images/dakahlia-song.jpg`. Without it, the YouTube thumbnail is used. |

## Add a photo session
Add an entry to `"galleries"`, with `photos` as paths like `images/crave/01.jpg`. Full `https://` links also work.

## Run it locally
```powershell
python -m http.server 8022 --directory C:\Users\Dell\Downloads\22-website
```
Then open http://localhost:8022

## Videos and photos are now inside the site
- `images/<session>/`: the 62 gallery photos, as compressed WebP (28 MB down to 3.6 MB).
- `videos/`: the 30 videos that were hosted on Canva sub-pages (331 MB). Each file is under 22 MB, so any static host accepts it. The 5 largest were re-encoded to fit.
- `images/posters/`: a cover image for each of those videos.
- The original, uncompressed videos are in `C:\Users\Dell\Downloads\22-website-originals\videos` (outside the site folder, so they don't get uploaded).

A project can use `"video": "videos/c1.mp4"` instead of `"youtube"`. Add `"vertical": true` for a 9:16 reel.

The 30 Canva videos have `"checkTitle": true`. Their titles are my guesses from the picture. Correct them, then delete that line.

Three YouTube links from the Canva site could not be read; they are probably private or unlisted. Check them: `WtVN7ts8cmg`, `Eo5s9mnQm-M`, `EfvbijXSUss`.

The Arabic text is a first draft: review the translations, especially the testimonials.
