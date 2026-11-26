# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Desktop-first: people who meet it as a showcase piece on a laptop (Product Hunt, X/Twitter on desktop, the maker's portfolio). Phones must work well but are secondary. The visitor arrives curious, spends about a minute, and leaves with an image worth posting.

## Product Purpose

Enter your birthday, pick a tree, and watch that tree grow for exactly as long as you have been alive, under the real night sky from the night you were born. It answers "how big would I be if I were a tree?" and turns the answer into something people want to share. Success is a visitor finishing the grow and saving or sharing their poster or rings card.

## Positioning

Your own lifespan, made physical as a living tree, rendered in 3D under your real birth-night sky (star positions and moon phase computed for that date). Not a quiz or a horoscope: the numbers come from a growth model per species.

## Operating Context

Single page, no accounts, nothing leaves the browser. Flow: birthday, pick one of 15 trees, an 8-second grow time-lapse with milestones, a result with stats, a fast-forward slider, a share poster (1080×1350), a tree-rings card, and a link to plant a real tree.

## Capabilities and Constraints

- Vite + TypeScript + three.js r149, all client-side.
- 15 species with rough growth, lifespan and fruit data (`src/trees.ts`); figures are approximate and unverified.
- The sky location is guessed from the browser time zone, not the birthplace.
- No image generation available on this machine.

## Brand Commitments

- Name: "If I Were a Tree".
- The night sky from the night you were born stays central.
- A 1.7 m "you" figure stands beside the tree for scale.
- The tree-rings share card stays.
- Explicitly rejected: the faceted low-poly leaf-blob look.

## Evidence on Hand

No testimonials, users, press or metrics exist. Do not invent any.

## Product Principles

- Wonder first, playful in the details: cinematic and a little emotional, with small jokes in the copy.
- The visitor's own numbers are the content; every screen should be about them.
- One minute from link to shareable image.
- Honest numbers: approximate figures are labelled as approximate.
