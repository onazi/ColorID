# Chromapage --- Product Requirements Document

## Overview

Chromapage is a simple web tool that lets designers paste a website URL
and instantly extract the colour palette used on that page. It analyzes
the page's styles, deduplicates colours, and displays them in a clean
palette that can be copied or downloaded. The goal is to help designers
quickly understand the colour system of any website without manually
inspecting elements or guessing colours.

------------------------------------------------------------------------

# Target User

### Primary user

Product designers, UI designers, and design engineers.

People who often look at websites and want to quickly understand the
colours used in the UI.

### Current workflow

When designers want to inspect colours on a website they usually:

1.  Open DevTools\
2.  Inspect individual elements\
3.  Manually copy colours from CSS\
4.  Or use colour pickers repeatedly across the page

This is slow and fragmented.

Sometimes designers use Chrome extensions like colour pickers, but these
require manually hovering and sampling colours one by one.

### Pain points

-   Extracting colours is manual and tedious
-   Hard to see the full palette of a page
-   Difficult to understand which colours are dominant
-   Designers often miss colours hidden in CSS
-   No quick way to export a palette

Designers just want to paste a URL and immediately see:

> "What colours does this site use?"

------------------------------------------------------------------------

# Problem Statement

Understanding a website's colour palette currently requires manual
inspection. Designers must either sample colours individually with
colour pickers or dig through CSS in DevTools. Existing tools either
require screenshots, manual sampling, or provide messy outputs with
hundreds of colours and no structure.

What designers need is a fast way to:

-   scan a page
-   extract the real colour palette
-   see which colours matter most

All in a clean, simple interface.

------------------------------------------------------------------------

# Core Features (MVP)

### 1. URL Input

User can paste a website page URL and initiate a scan.

Description\
A simple input where users paste a page URL and click "Scan colours".

Priority: P0

------------------------------------------------------------------------

### 2. Colour Extraction

The system scans the page and extracts all colours used in CSS and
computed styles.

Description\
The tool processes the page and extracts colour values (hex, rgb, rgba
etc), normalizes them, and converts them to a standard hex format.

Priority: P0

------------------------------------------------------------------------

### 3. Colour Deduplication

Remove duplicate colours and normalize formats.

Description\
Different colour formats that represent the same colour (e.g. #fff,
rgb(255,255,255)) should be converted into a single value.

Priority: P0

------------------------------------------------------------------------

### 4. Colour Palette Display

Display all detected colours as visual swatches.

Description\
Colours appear in a grid with a visual swatch and hex value.

Priority: P0

------------------------------------------------------------------------

### 5. Copy Colour

Users can click a colour to copy the hex value.

Description\
Clicking a swatch copies the hex value to the clipboard.

Priority: P0

------------------------------------------------------------------------

### 6. Colour Usage Frequency

Show how often each colour appears on the page.

Description\
Display colour usage counts to indicate dominant colours.

Priority: P1

------------------------------------------------------------------------

### 7. Export Palette

Allow users to download the palette.

Description\
Users can download extracted colours as a simple file (JSON or CSV).

Priority: P1

------------------------------------------------------------------------

### 8. Sorting Colours

Allow sorting of palette.

Description

Possible sort options:

-   Most used
-   Light → dark

Priority: P2

------------------------------------------------------------------------

# Pages / Screens

## 1. Home / Scanner Page

### What the user sees

-   Project title
-   Short description
-   URL input field
-   "Scan colours" button

Example layout:

Chromapage

Paste a website URL to extract its colour palette.

\[ Enter URL here \]

\[ Scan colours \]

### What the user can do

-   Paste a website URL
-   Start a colour scan

### Data shown

None initially.

------------------------------------------------------------------------

## 2. Results Page

### What the user sees

-   Scanned URL
-   Extracted colour palette
-   Colour swatches
-   Hex values
-   Usage counts

Example:

Colours found on: example.com

\[ #FFFFFF \] 42 uses\
\[ #1A73E8 \] 26 uses\
\[ #202124 \] 18 uses

### What the user can do

-   Click colours to copy hex values
-   Download palette
-   Optionally sort colours

### Data shown

-   Colour swatch
-   Hex code
-   Usage count

------------------------------------------------------------------------

# User Flows

## 1. First-Time User

1.  User lands on homepage
2.  Sees URL input
3.  Pastes a website URL
4.  Clicks "Scan colours"
5.  System analyzes page
6.  Results page shows colour palette

First value moment:

Seeing the palette instantly extracted.

------------------------------------------------------------------------

## 2. Returning User

1.  User visits tool again
2.  Pastes a new website URL
3.  Runs another scan
4.  Copies colours for design work

------------------------------------------------------------------------

## 3. Key Action: Extracting Colours

1.  User enters page URL
2.  User clicks scan
3.  Tool processes page
4.  Colours are extracted
5.  Colours are normalized
6.  Palette is displayed
7.  User copies colours or downloads palette

------------------------------------------------------------------------

# Out of Scope

The following are not part of the MVP.

-   Chrome extension
-   Typography detection
-   Full design system extraction
-   Accessibility checks
-   Gradient detection
-   Multi-page scanning
-   Website crawling
-   Screenshot colour extraction
-   Figma plugin integration
-   Design token generation
-   Component detection

These are future possibilities but not part of version one.

------------------------------------------------------------------------

# Design Direction

The interface should be:

-   minimal
-   fast
-   functional

The focus is on utility over visual complexity.

Design should feel similar to tools like:

-   Coolors
-   Vercel utilities
-   Dev tools dashboards

Key principles:

-   clean layout
-   strong colour swatches
-   readable hex values
-   fast feedback

The UI should feel like a designer utility tool, not a marketing
product.

------------------------------------------------------------------------

# Open Questions

1.  Should colours be filtered to remove extremely similar values?
2.  What is the best way to normalize rgba values?
3.  How many colours should be shown if the page has hundreds?
4.  Should we limit results to the top colours by frequency?
5.  Should results be cached or regenerated every scan?
6.  Should colour sorting be automatic or user-controlled?

------------------------------------------------------------------------

Core principle for the MVP:

Paste URL → instantly see the colour palette used on that page.

If this works reliably, the product succeeds.
