# The JPS Journal of Student Research: website guide

This folder is the whole website. You do not need to know how to code to run it. Almost everything you will ever change is in the **`content`** folder, and you can change it in your browser on github.com.

**How it works:** you edit a text file on GitHub and save it. GitHub then rebuilds the website and puts it online, which usually takes about two minutes. If you make a mistake in a file, the rebuild stops and the live website stays as it was, so you cannot break it by accident.

## What do you want to do?

* [Change the deadline, email, form link, or tagline](#change-a-setting)
* [Add an article](#add-an-article)
* [Add a new issue](#add-a-new-issue)
* [Add an image or a PDF](#add-an-image-or-a-pdf)
* [Add or remove board members](#add-or-remove-board-members)
* [Change the calls for submissions](#change-the-calls-for-submissions)
* [Change the text on a page, or add a page](#change-the-text-on-a-page)
* [Change the colors or fonts](#change-the-colors-or-fonts)
* [Fix a failed build](#the-build-failed-what-now)
* [Put the site online for the first time](#put-the-site-online-for-the-first-time)
* [See the site on your own computer](#see-the-site-on-your-own-computer-optional)

## Where things are

| Folder or file | What is in it |
| --- | --- |
| `content/settings.yaml` | Journal name, tagline, email, form link, deadline, calls for submissions, list of subjects |
| `content/board.yaml` | The editorial board |
| `content/issues/` | One file per issue |
| `content/articles/` | One file per article |
| `content/pages/` | The text of the other pages, such as About, For Authors, and Review Process |
| `content/images/` | Figures, covers, and board photos |
| `content/pdfs/` | Article PDFs |
| `templates/` | Files to copy when you add an article or issue |
| `BOARD_DECISIONS.md` | Wording on the website that the editorial board still has to approve |
| `src/`, `public/`, and the rest | The code. You can leave these alone. |

## Two rules about privacy

Our authors are high school students, so these rules always apply:

1. Show only a first name, last name, and grade. Never add a student's email, phone number, or social account. All contact goes through the one club email.
2. Open every PDF and image before you upload it, and check it for emails, ID numbers, and faces. The site blocks emails typed into articles, but it cannot look inside PDFs and images.

This project is public on GitHub. Anyone can see every file, **including old versions and files you delete later**. Never upload anything private, even for a minute.

## How to edit a file on github.com

You need a GitHub account that has been given access to this project.

1. Open the project on github.com and click through the folders to the file.
2. Click the **pencil** button at the top right of the file.
3. Make your change.
4. Click the green **Commit changes...** button. Write a few words about what you did, like "Update deadline". Keep **Commit directly to the main branch** selected, and click **Commit changes**.
5. Click the **Actions** tab at the top. Your change is the first line. A yellow dot means it is working, a green check means it is online, and a red X means [something needs fixing](#the-build-failed-what-now).

If the website still looks old after a green check, reload the page.

## Change a setting

Open `content/settings.yaml` and edit it as described above. Every setting has a note explaining it. Change only the part after the colon, and keep the quotation marks.

For the form link, open the form the way a student would see it and copy the full address from the top of the browser. It should start with `https://docs.google.com/forms/d/e/` and have `viewform` in it. Short `forms.gle` links do not work here.

The Submit page tells authors to fill in two things in the form, so the form needs questions for them:

* **How should we publish your paper?** Full paper or Abstract only.
* **Previously published in** (optional). The journal's name, the year, and a link.

If your form asks people to **upload a file**, Google does not let it be filled out inside another website, and people have to sign in to a Google account. The button that opens the form in a new tab still works.

## Change the calls for submissions

The list on the home page and the Submit page is in `content/settings.yaml`, under `callTopics`. Each topic has two lines:

```yaml
  - topic: "Water in our town"
    status: Open
```

Change `Open` to `Closed` when you stop taking papers on a topic. Delete both lines to remove it.

## Add an article

The article's issue must exist first. If it does not, [add the issue](#add-a-new-issue), or put the article online early as an [article in press](#articles-in-press).

1. **Upload the files.** If the article has figures or a PDF, [add them first](#add-an-image-or-a-pdf).
2. **Copy the template.** Open `templates/new-article.md` and click the **Copy raw file** button (two overlapping squares) at the top right of the file.
3. **Make a new file.** Go to the `content/articles` folder, click **Add file**, then **Create new file**.
4. **Name it.** The name becomes the web address, so use small letters and hyphens and end with `.md`, like `water-quality-edison.md`. Do not rename it after it is published, or old links will stop working.
5. **Paste and fill it in.** The top part, between the two lines of three dashes, holds the details. The notes there explain each one. Give the article the next free `articleNumber` in its issue: 1 for the first article, 2 for the next. The article's text goes below.
6. **Save it** with **Commit changes...** and check the **Actions** tab.
7. **Look at the live page**, on your phone too. Check the names, figures, and equations.

The small picture next to the article in lists is its first figure. If it has no figures, the website draws a pattern in the color of its subject.

### Articles in press

If an article is finished before its issue is, you can put it online early. Write `issue: in press` and leave out `articleNumber`. It shows up on the **Articles in Press** page. When the issue is ready, change the line to the issue's name, like `issue: volume-1-issue-2`, and add its `articleNumber`.

### Abstract only articles

Some authors want to keep their full paper unpublished, often because they plan to submit it to another journal. They can choose **Abstract only**. The website then shows the title, authors, abstract, and keywords, with a note that the full paper is not published.

Add `abstractOnly: true` to the top part of the article, leave out `pdf`, and leave the part below the second line of three dashes empty.

**Never upload the full paper, its figures, or its PDF to this project.** Anyone can see every file here, so uploading them would publish them. The site does not build if an abstract only article has a text or a PDF in its file, but it cannot notice files you upload and do not use.

### Articles that were published before

We accept work that already appeared in another journal, as long as the authors still have the right to share it. Ask them to check their agreement with that journal before you put the article online.

Then add these lines to the top part of the article. Leave out the link if the original is not online.

```yaml
previouslyPublishedIn:
  journal: "Name of the Journal"
  year: 2025
  link: "https://example.com/the-original-article"
```

The article page then says where and when the work first appeared, with a link, and the article is labeled **Also published elsewhere**.

### Writing the text

| To get this | Type this |
| --- | --- |
| Main heading, smaller heading | `## Methods`, `### Participants` |
| Italics, bold | `*italics*`, `**bold**` |
| Link | `[the words people see](https://example.com)` |
| List | Start each line with `* ` |
| Footnote | `[^1]` in the sentence, and `[^1]: The note.` at the end of the file |
| Math in a sentence | `$E = mc^2$` |
| Math on its own line | `$$` on one line, the equation on the next, `$$` on the next |
| A dollar sign | `\$5` |
| Figure | `![What the image shows](../images/file-name.png)`, an empty line, then `Figure 1. The caption.` |
| Table | `Table 1. The title`, an empty line, then the table (see the template) |

* Equations use a language called LaTeX. [This list](https://katex.org/docs/supported.html) shows what you can write.
* [This table maker](https://www.tablesgenerator.com/markdown_tables) turns a spreadsheet into a table you can paste.
* If the paper is a Google Doc, **File > Download > Markdown (.md)** gives you a head start. Open that file, copy the text, and paste it below the second line of three dashes. Then check the equations, and delete the very long lines at the end that start with `[image1]:`. Upload the figures as images instead.

## Add a new issue

1. Open `templates/new-issue.md` and click **Copy raw file**.
2. In the `content/issues` folder, click **Add file**, then **Create new file**.
3. Name it after its numbers, exactly like this: `volume-1-issue-2.md`.
4. Paste, fill in the details, and write the editor's note at the bottom. Leave `draft: true` as it is. Commit.
5. Add the articles one at a time. In each one, write `issue: volume-1-issue-2`. While the issue is a draft, it and its articles stay hidden.
6. The home page shows five articles. To put some of them first, add `featured: true` to them.
7. **To publish,** open the issue file, change `draft: true` to `draft: false`, and commit. The whole issue goes online together. The home page and Current Issue switch to it, and the older issue stays in Past Issues.
8. Update the `deadline` in `content/settings.yaml`.

## Add an image or a PDF

1. Give the file a simple name with small letters, hyphens, and no spaces, like `water-quality-figure-1.png`.
2. Go to `content/images` for an image or `content/pdfs` for a PDF.
3. Click **Add file**, then **Upload files**. Drag the file in and click **Commit changes**. GitHub accepts files up to 25 MB this way.
4. Use it:
   * **Figure in an article:** `![What the image shows](../images/water-quality-figure-1.png)`
   * **PDF of an article:** add `pdf: "water-quality-edison.pdf"` to the top part of the article
   * **Issue cover:** add `cover: "../images/file-name.jpg"` to the top part of the issue
   * **Board photo:** add `photo: "./images/file-name.jpg"` under the person in `content/board.yaml`

Use PNG for charts and JPG for photos, about 1600 pixels wide. Make the text in charts large, because most people read on a phone. The words between the square brackets describe the image for people who cannot see it, and the site will not build without them.

## Add or remove board members

Open `content/board.yaml`. Each person is a small block that starts with a dash.

* **To add someone,** copy a whole block, paste it where you want it, and change the details. Keep the spaces at the start of each line.
* **To remove someone,** delete their whole block.
* The website uses the same order as the file.

```yaml
- name: "First Last"
  role: "Copy Editor"
  grade: 10
  bio: "One or two sentences. You can leave this line out."
```

Remember to update grades every September. The faculty advisor's name is in `content/settings.yaml`.

## Change the text on a page

The text of the pages is in `content/pages`. The file name matches the web address, so `for-authors.md` is the page `/for-authors/`. Edit them like any other file.

The editorial board has not approved all of this text yet. `BOARD_DECISIONS.md` lists every item that is waiting, with its page and wording. Once the board agrees on an item, fix the text if needed and tick the item there.

**To add a page,** make a new file in `content/pages`, like `dress-code.md`. Copy the top part of another page (the title, description, and intro) and write the text below it. To show it in the menu, add a line for it in `src/lib/menu.ts`, next to the others.

**A note about the words "peer reviewed."** The website does not use them, because readers expect them to mean a specific process. It says "reviewed by student editors and a faculty advisor" instead. That sentence is `reviewStatement` in `content/settings.yaml`. Make sure it always matches what you really do, and what the Review Process page says.

## Change the colors or fonts

All colors and fonts are in one file, `src/styles/theme.css`. Each color has a note that says what it is for. Navy is for the home page banner, side panels, and the bottom of the page. Red is only for the most important buttons. The last group holds the color of each subject. If you add a subject to the settings, you can give it a color there too.

After you change a color, check it with the [contrast checker](https://webaim.org/resources/contrastchecker/). Text needs a ratio of 4.5 or more.

## The build failed. What now?

A red X on the **Actions** tab means the newest change did not go online. The live website is still fine.

**See the error**

1. Click the **Actions** tab, then the line with the red X.
2. Click the box with the red X, called **Build**.
3. Click the step with the red X, usually **Build the site**. Scroll to the end and look for the message that names a file or a field.
4. Fix that file and commit. A new build starts by itself.

**What common errors mean**

| The message says | What to do |
| --- | --- |
| `articles → some-name data does not match collection schema` | A detail at the top of `content/articles/some-name.md` is missing or wrong. The next lines say which one and how to fix it. `issues →` and `board →` mean the same for issues and the board. `member-3` is the third person in `board.yaml`. |
| `is not on the list` | The subject, article type, or issue does not match. Copy one from the list in the message. |
| `articleNumber` and `This is missing` | Number the articles in the issue 1, 2, 3 and so on. |
| `both have articleNumber` | Two articles in the same issue have the same number. Change the newer one. |
| `is not a date the site can read` | Write dates like `2027-01-29`, without quotation marks. |
| `Nested mappings are not allowed` | Some text has a colon in it and needs quotation marks: `title: "Sleep: a short review"`. Or a line starts with an extra space, often after removing a `#` from the template. |
| `Missing closing "quote` | A quotation mark is missing at the start or end of the text. |
| `has a typing mistake` | Look at the line in the message. Usually it is a missing quotation mark or a wrong number of spaces at the start of a line. |
| `is abstract only` | The article has `abstractOnly: true`, but also a text or a PDF. Delete them, and delete the PDF from `content/pdfs`. |
| `is not in the content/pdfs folder` | Upload the PDF, or fix its name. Capital letters count. |
| `Could not find requested image` | The image is not in `content/images`, or its name is spelled differently. Capital letters count. |
| `has no description` | Write what the image shows between the square brackets: `![Here](../images/file.png)` |
| `contains an email address` | Delete the email from the article. |
| `has an equation the site cannot read` | There is a typo in the equation, often a missing `}`. If you meant money, write `\$5`. |
| `the file name does not match` | An issue's file name must match the numbers inside it, like `volume-1-issue-2.md`. |
| `Get Pages site failed` | GitHub Pages is not turned on. See step 4 [below](#put-the-site-online-for-the-first-time). |

**If you are stuck,** undo your change. Open the file, click **History**, and open the last version that worked. Click **Copy raw file**, go back to the current file, click the pencil, replace everything with what you copied, and commit.

If the message has nothing to do with your change, GitHub may be having a problem. Open the failed run and click **Re-run all jobs**.

## Put the site online for the first time

1. On GitHub, create an organization (the free plan is enough). In it, create a **public** repository named exactly `YOUR-ORG-NAME.github.io`, using the organization's real name. Do not add a README or any other file.
2. On the computer that has this folder, open the Terminal and go to the folder:

   ```bash
   cd ~/jpsresearch
   ```

3. Connect the folder to GitHub and upload it. Put the organization's name in both places.

   ```bash
   git remote add origin https://github.com/YOUR-ORG-NAME/YOUR-ORG-NAME.github.io.git
   ```

   ```bash
   git push -u origin main
   ```

4. On GitHub, open the repository's **Settings**, then **Pages**. Under **Build and deployment**, set **Source** to **GitHub Actions**.
5. The first build may have failed, because step 4 was not done yet. Open the **Actions** tab, click **Publish website** on the left, click **Run workflow**, and confirm.
6. After the green check, the site is at `https://YOUR-ORG-NAME.github.io`.

You never have to type the website's address into a file. GitHub fills it in.

### Before you share the link

- [ ] Fill in the two placeholders in `content/settings.yaml`: `[GOOGLE FORM LINK]` and `[DEADLINE]`. Check the journal name too.
- [ ] Replace the sample topics under `callTopics` in `content/settings.yaml`.
- [ ] Confirm the `reviewStatement` in `content/settings.yaml`.
- [ ] Make sure the form asks whether to publish the full paper or the abstract only, and where the work was published before.
- [ ] Settle every item in `BOARD_DECISIONS.md`.
- [ ] Replace the sample people in `content/board.yaml`.
- [ ] Delete the samples (see below).
- [ ] Give at least two people, including the faculty advisor, the **Owner** role in the organization, so the club never loses access when someone graduates.

### Delete the samples

To delete a file on GitHub, open it, click the **...** menu at the top right, and choose **Delete file**. Delete them in this order:

1. The four articles in `content/articles` whose names start with `sample-`
2. `content/images/sample-seedling-growth.png`
3. `content/pdfs/sample-light-color-and-seedlings.pdf`
4. `content/issues/volume-1-issue-1.md`, or keep it and replace its text with your real first issue

The site still works with no issues or articles. It says the first issue is on its way.

## See the site on your own computer (optional)

This is only needed if you want to check changes before they go online.

1. Install [Node.js](https://nodejs.org) (the LTS version).
2. Open the Terminal in this folder and install the site's tools. You do this once.

   ```bash
   npm install
   ```

3. Start the preview, then open http://localhost:4321 in your browser. The page updates when you save a file. Draft issues show up here, and search does not work in this mode.

   ```bash
   npm run dev
   ```

4. Press Control and C together to stop it.

To see exactly what will go online, including search, build the site first and then preview it:

```bash
npm run build
```

```bash
npm run preview
```

## For someone who codes

* The site uses [Astro](https://astro.build) and builds to plain HTML. Search is [Pagefind](https://pagefind.app), and equations are drawn by KaTeX during the build.
* Colors and fonts are in `src/styles/theme.css`. The site is light only, on purpose.
* The links in the menu, the footer, and the side lists all come from `src/lib/menu.ts`. Every file in `content/pages` becomes a page through `src/pages/[page].astro`.
* The drawn pictures are made in `src/lib/patterns.ts` (articles, subjects, and the home page) and `src/lib/rosette.ts` (issue covers). `src/lib/figures.ts` finds an article's first figure.
* To change the icon or the link preview image, replace `favicon.svg`, `apple-touch-icon.png` (180 by 180), and `share-image.png` (1200 by 630) in `public`. Keep the file names. The monogram in the footer is `src/components/Monogram.astro`. It is our own design. The school's logo and seal need the school's permission.
* The content rules and their error messages are in `src/content.config.ts` and `src/lib/settings.ts`. Captions, checklists, and the email check are in `src/lib/rehype-journal.mjs`.
* Package versions are fixed, so the site keeps building the same way. There is no need to update them on a schedule. If you do, run `npm run build` and look at every kind of page before you commit.
* There are no cookies, analytics, or outside requests. The one exception is the Google Form, which loads only when a visitor opens it.
