# Design System Strategy: The Tactile Editorial

## 1. Overview & Creative North Star
The Creative North Star for this design system is **"The Curated Sanctuary."** 

We are moving away from the rigid, boxy constraints of traditional SaaS and e-commerce layouts. This system treats the digital interface as a high-end interior design monograph. By utilizing intentional asymmetry, oversized serif typography, and "breathing" white space, we create an experience that feels bespoke and human-centric rather than automated. The goal is to make the user feel as though they are turning the pages of a premium linen-bound book, where every image and text block has been placed with surgical precision.

---

## 2. Colors & Surface Philosophy
The palette is rooted in warmth and organic stability. We use a "Tonal Layering" approach to define hierarchy, replacing the harshness of digital lines with the softness of natural light.

### The "No-Line" Rule
**Explicit Instruction:** 1px solid borders are strictly prohibited for sectioning or containment. 
Boundaries must be defined solely through background color shifts. For example, a `surface-container-low` (#f6f3ed) section sitting on a `background` (#fcf9f3) creates a sophisticated transition that feels architectural rather than "web-like."

### Surface Hierarchy & Nesting
Treat the UI as a series of physical layers. 
- **Base Layer:** `background` (#fcf9f3) for primary page real estate.
- **In-set Layer:** Use `surface-container` (#f0eee8) for secondary content blocks to "carve out" space.
- **Elevated Layer:** Use `surface-container-lowest` (#ffffff) for high-interaction cards to make them feel like they are floating above the "oat" foundation.

### The "Glass & Gradient" Rule
To add visual "soul," primary CTAs and hero elements should utilize subtle gradients. Transitioning from `primary` (#95442e) to `primary-container` (#b45b44) prevents the terracotta from feeling flat and muddy. For floating navigation or overlays, use **Glassmorphism**: apply `surface` colors at 80% opacity with a `20px` backdrop-blur to allow interior photography to bleed through the UI.

---

## 3. Typography
Our typography is a dialogue between the heritage-rich **Fraunces** (Newsreader in the token scale) and the functional, modern **DM Sans** (Plus Jakarta Sans in the token scale).

*   **Display & Headlines (Fraunces/Newsreader):** Used for storytelling and brand-heavy moments. The high contrast and soft serifs convey an editorial authority. Use `display-lg` (3.5rem) with negative letter-spacing (-0.02em) to create a "tight," expensive feel.
*   **Body & Titles (DM Sans/Plus Jakarta Sans):** These are our workhorses. They provide a clean, legible counterpoint to the expressive headlines. 
*   **The Hierarchy Intent:** Large serif headlines establish the "mood," while sans-serif labels and body text handle the "utility." Never use the serif for functional UI elements like buttons or input labels.

---

## 4. Elevation & Depth
We reject traditional drop shadows in favor of **Tonal Layering** and **Ambient Light.**

*   **The Layering Principle:** Depth is achieved by "stacking." A `surface-container-lowest` card placed on a `surface-container-low` background provides a soft, natural lift without a single pixel of shadow.
*   **Ambient Shadows:** When a "floating" effect is required (e.g., a modal or floating action button), use a shadow with a blur radius of at least `40px` and an opacity of `6%`. The shadow color must be a tint of `on-surface-variant` (#55433e), never pure black.
*   **The "Ghost Border" Fallback:** If accessibility requires a stroke (e.g., in high-contrast modes), use a "Ghost Border": `outline-variant` (#dbc1bb) at **15% opacity**.
*   **Roundedness:** Adhere to the `xl` (3rem/48px) radius for large image containers and `lg` (2rem/32px) for primary cards. This exaggerated roundness mimics the soft corners of high-end furniture.

---

## 5. Components

### Buttons
*   **Primary:** Background: `primary` (#95442e); Text: `on-primary` (#ffffff). Shape: `full` (pill). 
*   **Secondary:** Background: `secondary-container` (#fec4b6); Text: `on-secondary-container` (#7a4f44). No border.
*   **Tertiary:** Text-only with a `3px` underline in `primary-fixed` (#ffdbd2) that expands on hover.

### Cards & Lists
*   **The Divider Ban:** Never use lines to separate list items. Use the `8` (2.75rem) spacing token to create clear groupings through white space. 
*   **Image Integration:** Cards must always feature a "Hero" slot for interior photography. Images should have a `md` (1.5rem) border radius *inside* the card's `lg` (2rem) container.

### Input Fields
*   **Styling:** Use `surface-container-highest` (#e5e2dc) as the fill. 
*   **State Change:** On focus, the background shifts to `surface-container-lowest` (#ffffff) with a `2px` "Ghost Border" in `primary`. Labels should use `label-md` in `on-surface-variant`.

### Signature Component: The "Editorial Float"
A custom layout component where an image (with `xl` radius) is partially overlapped by a `surface-container-lowest` text card. This breaks the grid and creates the signature "Casa" look.

---

## 6. Do's and Don'ts

### Do:
*   **Use Asymmetry:** Place text blocks off-center to create visual interest.
*   **Embrace White Space:** Use the `20` (7rem) and `24` (8.5rem) spacing tokens between major sections.
*   **Prioritize Photography:** The UI exists to frame the photography. If the UI feels too busy, remove an element.

### Don't:
*   **Don't use 100% Black:** Always use `on-background` (#1c1c18) for text to maintain the "Soft Modern" warmth.
*   **Don't use Sharp Corners:** Even for small elements like checkboxes, use a minimum of `sm` (0.5rem) radius.
*   **Don't Over-Elevate:** If everything has a shadow, nothing is important. Use background color shifts first; reserve shadows for truly "active" floating elements.