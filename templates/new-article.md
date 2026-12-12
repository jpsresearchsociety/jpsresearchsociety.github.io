---
# ==================================================================
#  NEW ARTICLE TEMPLATE
#  1. Copy everything in this file.
#  2. Make a new file in content/articles. The file name becomes the web
#     address, so use small letters and hyphens, like water-quality-edison.md
#  3. Paste, then replace the example text below.
#
#  Lines that start with # up here are notes. The site ignores them, and you
#  can delete them. Keep the two lines that are just three dashes.
# ==================================================================

# REQUIRED. Capitalize only the first word and names, as APA style does.
# Keep the quotation marks. If the title has quotation marks inside it, use
# single ones: "What 'organic' means to shoppers"
title: "Title of the article"

# REQUIRED. One block per author, in the order they should appear.
# First and last name and grade only. Never add an email.
# The citation uses the last word as the last name. If that is wrong for
# someone, add a line under their grade, like:  citeAs: "De la Cruz, M."
authors:
  - name: "First Last"
    grade: 11
  - name: "First Last"
    grade: 10

# REQUIRED. The subject. Must match one in content/settings.yaml exactly:
# Biology, Chemistry, Physics, Computer Science, Engineering, Mathematics,
# Neuroscience and Psychology, Medicine and Health, Environmental Science,
# Social Sciences
field: Biology

# REQUIRED. One of: Original Research, Review Article, Research Brief
articleType: Original Research

# REQUIRED. The issue's file name, without .md
# If the article is finished but its issue is not, write:  issue: in press
# The article then shows up under Articles in Press until you change this line.
issue: volume-1-issue-1

# REQUIRED once the article has an issue. Number the articles in each issue
# 1, 2, 3 and so on. The number is part of the citation, so never change it after
# the issue is published. The website also uses it to order the articles.
articleNumber: 1

# REQUIRED. 150 to 250 words, as one paragraph. Keep the >- and start every line
# with two spaces.
abstract: >-
  Write the abstract here. It can be as many lines as you need, as long as each
  line starts with two spaces.

# REQUIRED. 3 to 6 keywords, each on its own line.
keywords:
  - first keyword
  - second keyword
  - third keyword

# REQUIRED. Year-month-day, without quotation marks.
dateReceived: 2026-10-01
datePublished: 2026-12-01

# OPTIONAL. To use a line, remove the # at its start and the one space after it.

# One mentor or advisor.
# mentor: "Dr. First Last"

# A PDF. Upload it to content/pdfs first, then write its exact file name.
# pdf: "water-quality-edison.pdf"

# Abstract only: the authors want to keep their full paper unpublished. The
# website then shows the title, authors, abstract, and keywords, and a note that
# the full paper is not published. Delete everything below the second line of
# three dashes, and never upload the full paper or its PDF, because anyone can see
# the files of this project.
# abstractOnly: true

# Previously published in: the work already appeared in another journal. The
# website then credits the original. Use all four lines, and keep the two spaces
# at the start of the last three. If the original is not online, leave out the link.
# previouslyPublishedIn:
#   journal: "Name of the Journal"
#   year: 2025
#   link: "https://example.com/the-original-article"

# Shows the article on the home page while its issue is the newest.
# featured: true
---

<!--
  THE ARTICLE STARTS HERE. Delete this note and the example text below.

  ## makes a main heading, ### makes a smaller one.
  *one star* makes italics, **two stars** makes bold.
  Leave an empty line between paragraphs.
  Articles with four or more main headings get a table of contents.
-->

## Introduction

Write normal paragraphs. Cite sources in APA style (Lastname, 2024).

Add a footnote like this.[^1]

## Methods

Put short math inside a sentence between single dollar signs, like $E = mc^2$. Put a big equation on its own lines between double dollar signs:

$$
\bar{x} = \frac{1}{n} \sum_{i=1}^{n} x_i
$$

To write an amount of money, put a backslash first: \$5.

## Results

<!--
  HOW TO ADD A FIGURE
  Upload the image to content/images. Then write these two lines, with an empty
  line between them, below this note:

  ![Describe what the image shows, for people who cannot see it](../images/file-name.png)

  Figure 1. The caption goes here.
-->

Table 1. The table title goes here

| Group | Number of students | Average score |
| --- | ---: | ---: |
| A | 20 | 81 |
| B | 22 | 78 |

Note. An optional note about the table goes here.

## Discussion

Explain what the results mean and what the limits of the study are.

## References

Lastname, A. B. (2024). Title of the article. *Name of the Journal*, *12*(3), 45–52. https://doi.org/example

Lastname, C. D., & Lastname, E. F. (2023). *Title of the book*. Publisher.

[^1]: The text of the footnote goes here.
