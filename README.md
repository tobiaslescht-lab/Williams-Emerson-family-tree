# Williams – Emerson Family Tree

Public family tree site. The tree, biographies, newspaper files, and records live in `content/`. Comments are stored in the database and are not part of that folder.

## Pages

- `/` — family tree
- `/bios_deep.md` — bios document
- `/bios_deep.pdf` — earlier bios PDF, kept if present
- `/comments` — comments and corrections
- `/owner` — owner review (Grok Bot sign-in)

## Update the tree content

Replace the files in `content/` and leave the rest of the repo unchanged.

1. Extract the new files over `content/` so these paths exist:
   - `content/family_tree.html`
   - `content/bios_deep.md` (and `content/bios_deep.pdf` if the update still includes it)
   - `content/transcription.md`
   - `content/newspapers/`
   - `content/records/`
2. Run `npm run sync-assets`. This copies newspaper page images into the assets folder used for hosting.
3. Commit the updated `content/` files except the large `.jpg` clippings, which stay out of git. The sync step puts those images in `public/__cursor/assets/`.
4. Publish again.

Do not edit `content/family_tree.html` to add the site header or comment form. The site adds those when it serves the page.

Newspaper clipping links also get a "Read on Google Drive" link from `drive_article_links.json`. The site adds those when it serves the tree, the bios document, and the newspaper text files. Update that JSON if the Drive files change.

Opening a saved page image shows the highlighted article first, cropped and zoomed. "Show full page" switches to the whole newspaper page. The highlight boxes are in `data/article-boxes.json`, scaled from `data/article-boxes-full.json` to each saved image. If the page images or those full-resolution boxes change, run `npm run scale-boxes` after the images are in `content/newspapers/clippings/`.

Comments already submitted stay in the database when content is replaced.
