# Licensing and naming options for Silhoumetry

Research for [#4](https://github.com/vis-iks/silhoumetry/issues/4). The decision is made in [#5](https://github.com/vis-iks/silhoumetry/issues/5).

Researched on 20 December 2026. This is research, not legal advice. Where a point needs a lawyer, it says so. Each section separates what the sources say (**Verified**) from what I conclude from them (**Inference**).

## Short answer

- **Code.** Every candidate library is MIT except Dexie, which is Apache-2.0. MIT, Apache-2.0 and GPL-3.0 can all depend on them or fork Klecks. The repo already has an MIT `LICENSE` on `main`, so MIT is the default unless #5 changes it.
- **Content.** Lesson text and artwork should take a Creative Commons license, separate from the code. Creative Commons and GNU both advise against CC licenses for software. The real choice is CC BY 4.0 (most reuse), CC BY-SA 4.0 (adaptations stay open) or CC BY-NC-SA 4.0 (blocks commercial reuse, but it isn't a free license and Wikimedia Commons won't take it).
- **Name.** No code or content license covers the name. Projects like Mozilla, Krita, Blender and Inkscape protect their names with a separate trademark policy. "Silhoumetry" hasn't been cleared, and a web search turned up nothing, which doesn't amount to clearance.
- **Contributions.** On GitHub, contributions already come in under the repo's license (inbound = outbound). A DCO adds a signed statement that the contributor has the right to submit the work. A CLA adds the right to relicense, at the cost of friction. For artwork, the bigger risk is traced or copied art, and no agreement prevents that. Per-asset provenance metadata and review do.

## 1. The licenses of the candidate libraries

**Verified** (read from each repo's `LICENSE` file through the GitHub API on 20 December 2026):

| Library | License | Notes |
|---|---|---|
| [Klecks](https://github.com/bitbof/klecks/blob/main/LICENSE) | MIT, "Copyright (c) 2026 bitbof (bitbof.com)" | The [README](https://github.com/bitbof/klecks/blob/main/README.md#license) adds: "Icons by bitbof are public domain (excluding the Klecks logo, bitbof logo)" and "the name and brand 'Kleki' are not covered by this license — you may not use Klecks to offer a service branded or presented as 'Kleki' without a license from bitbof." The repo bundles 16 fonts in `src/app/fonts/`, and `font-licenses.ts` lists them under the SIL Open Font License 1.1. |
| [Perfect Freehand](https://github.com/steveruizok/perfect-freehand/blob/main/LICENSE) | MIT, "Copyright (c) 2021 Stephen Ruiz Ltd" | |
| [Fabric.js](https://github.com/fabricjs/fabric.js/blob/master/LICENSE) | MIT | Two copyright lines: Printio (2008–2015) and Andrea Bogazzi, Shachar Nen and contributors (2016–present). |
| [Konva](https://github.com/konvajs/konva/blob/master/LICENSE) | MIT | GitHub's licence detector shows "NOASSERTION" because the file has two copyright lines (KineticJS by Eric Rowell, and Konva by Anton Lavrenov). The text itself is standard MIT. |
| [Dexie](https://github.com/dexie/Dexie.js/blob/master/LICENSE) | Apache-2.0 | Ships a [`NOTICE`](https://github.com/dexie/Dexie.js/blob/master/NOTICE) file: "Dexie.js Copyright (c) 2014-2017 David Fahlander". |

The silhoumetry repo's own [`LICENSE`](https://github.com/vis-iks/silhoumetry/blob/main/LICENSE) is MIT, "Copyright (c) 2026 vis-iks".

The design doc's candidate fonts are all OFL-1.1: [Source Serif 4](https://github.com/adobe-fonts/source-serif/blob/release/LICENSE.md), [Inter](https://github.com/rsms/inter/blob/master/LICENSE.txt) and [Manrope](https://github.com/googlefonts/manrope/blob/master/OFL.txt).

**What the licenses require of us:**

- MIT: "The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software." (Inference: a minified bundle is still a copy, so the built app needs a third-party notices file or screen.)
- Apache-2.0 §4: give recipients a copy of the license, and "If the Work includes a 'NOTICE' text file as part of its distribution, then any Derivative Works … must include a readable copy of the attribution notices contained within such NOTICE file" ([Apache-2.0](https://www.apache.org/licenses/LICENSE-2.0)).
- OFL-1.1 (Klecks' fonts): fonts may be "bundled, embedded, redistributed and/or sold with any software provided that any reserved names are not used by derivative works", and the fonts themselves stay under the OFL (quoted from the preamble in Klecks' `font-licenses.ts`).

## 2. Code license options

**Verified:**

- GNU's [license list](https://www.gnu.org/licenses/license-list.html) calls the Expat (MIT) license "a lax, permissive non-copyleft free software license, compatible with the GNU GPL". It says Apache-2.0 is "compatible with version 3 of the GNU GPL" but "not compatible with GPL version 2".
- [choosealicense.com](https://choosealicense.com/licenses/) summarises the conditions:

| License | Conditions | Patent grant | Says anything about trademarks |
|---|---|---|---|
| MIT | Keep copyright and license notice | No express grant | No |
| Apache-2.0 | Keep notices; state changes | Express grant from contributors | Yes: §6 grants no trademark rights |
| MPL-2.0 | Disclose source of changed files; same license per file | Express grant | Yes: no trademark rights |
| GPL-3.0 | Disclose source; same license for the whole work; state changes | Express grant | No |
| AGPL-3.0 | As GPL-3.0, and network use counts as distribution | Express grant | No |

**Inference:**

| Option | Works with the dependencies? | What it means for Silhoumetry |
|---|---|---|
| **MIT** (current) | Yes. MIT and Apache-2.0 code can sit inside an MIT project; each keeps its own license. | Simplest, and matches Klecks, so a Klecks fork needs no relicensing. Anyone can ship a closed, rebranded copy. No express patent grant, which matters little for a small drawing app. |
| **Apache-2.0** | Yes. | Adds an express patent grant and a trademark clause. Contributors must mark files they change. Klecks code in a fork stays MIT, so the repo would have mixed licenses. |
| **MPL-2.0** | Yes. | Changes to Silhoumetry's own files must stay open, but the files can be combined with closed code. A middle ground, though a less common choice for web apps. |
| **GPL-3.0** | Yes: MIT and Apache-2.0 both flow into GPL-3.0. | Stops closed forks of the app. The PWA's JavaScript is downloaded to the user's browser, which most readings treat as conveying it, so the source must be offered. Contributors of MIT-licensed code can't take GPL code back into MIT projects. |
| **AGPL-3.0** | Yes. | Adds little here: Silhoumetry has no server component, and accounts and sync are out of scope. |

Changing the license later is easy while one person owns all the code. Once outside contributors have code in the repo under inbound = outbound, moving from MIT to GPL is still possible (MIT allows sublicensing), but moving away from GPL would need every contributor's consent unless there's a CLA. **Have a lawyer confirm this before relying on it.**

## 3. Content license options (lesson text, illustrations, demonstrations)

### What the sources say

**Verified:**

- Creative Commons [FAQ](https://creativecommons.org/faq/): "We recommend against using Creative Commons licenses for software." GNU says the same about each CC license ("should not be used on software").
- CC BY-SA 4.0 is one-way compatible with GPLv3: adaptations of BY-SA material can be released under GPLv3, but not the other way round. The Free Art License 1.3 is the other listed compatible license. "Currently, no non-CC licenses have been designated as compatible with BY-NC-SA 4.0" ([compatible licenses](https://creativecommons.org/share-your-work/licensing-considerations/compatible-licenses/)).
- NonCommercial means "not primarily intended for or directed towards commercial advantage or monetary compensation" ([BY-NC 4.0 legal code, §1](https://creativecommons.org/licenses/by-nc/4.0/legalcode.en)). The FAQ adds that it "does not turn on the type of user", so a nonprofit's use can still be commercial.
- GNU lists CC BY-NC as nonfree: it "does not qualify as free, because there are restrictions on charging money for copies". Wikimedia Commons doesn't accept NC or ND material, since "Commercial use of the work must be allowed" and "Publication of derivative work must be allowed" ([Commons:Licensing](https://commons.wikimedia.org/wiki/Commons:Licensing)).
- ShareAlike: "The Adapter's License You apply must be a Creative Commons license with the same License Elements" ([BY-SA 4.0 §3(b)](https://creativecommons.org/licenses/by-sa/4.0/legalcode.en)).
- Collections: all CC licenses "allow licensed material to be included in collections", and choosing a license for the collection "does not change the license applicable to the original material". For remixes (adaptations), all the material must be under compatible licenses, and NC material can't go into a commercial remix ([FAQ](https://creativecommons.org/faq/)).
- "CC licenses are not revocable." ([FAQ](https://creativecommons.org/faq/))
- Attribution under BY-SA 4.0 §3(a)(1) requires identifying the creator, a copyright notice, a reference to the license and the disclaimer, a link to the material where practical, and a note of any changes.

### How comparable projects license teaching content and art

**Verified** (from each project's license file or license page):

| Project | Content license |
|---|---|
| [Pepper&Carrot](https://www.peppercarrot.com/en/license/index.html) (David Revoy's open webcomic) | CC BY 4.0 for comics and artwork; the MiniFantasyTheater strips are CC BY-SA 4.0 |
| [MDN Web Docs](https://github.com/mdn/content/blob/main/LICENSE.md) | Prose under CC BY-SA 2.5; code examples under separate licenses |
| [The Odin Project curriculum](https://github.com/TheOdinProject/curriculum/blob/main/license.md) | CC BY-NC-SA 4.0 |
| OpenStax book source repos ([biology](https://github.com/openstax/osbooks-biology-bundle), [college physics](https://github.com/openstax/osbooks-college-physics-bundle), [statistics](https://github.com/openstax/osbooks-introductory-statistics-bundle)) | CC BY-NC-SA 4.0 in each repo's `LICENSE` (I only checked these three) |
| [freeCodeCamp](https://github.com/freeCodeCamp/freeCodeCamp/blob/main/LICENSE.md) | BSD-3-Clause for the whole repo; the `LICENSE.md` names no separate curriculum license |
| [Exercism problem specifications](https://github.com/exercism/problem-specifications/blob/main/LICENSE) | MIT |
| Wikimedia Commons | Accepts CC BY, CC BY-SA and CC0; rejects NC and ND |

Lesson content is licensed every way, from fully permissive to NonCommercial. The open art projects closest to Silhoumetry (Pepper&Carrot, Wikimedia) choose BY or BY-SA.

### The options compared (inference)

| Option | What reusers can do | Effect on contributors | Effect on reference images and outside art |
|---|---|---|---|
| **CC BY 4.0** | Anything, with credit, including selling a course built from the Studies. | Simplest to explain. Contributors give up control over commercial reuse. | Can include CC BY, CC0 and public-domain material. Can't adapt BY-SA or NC material into a Study. |
| **CC BY-SA 4.0** | Anything, with credit, but adaptations stay BY-SA. Compatible one way with GPL-3.0 code. | Keeps improvements to lessons open, the way GPL does for code. | Can include CC BY and BY-SA. NC material can't be adapted in, though it can sit alongside as a separate item in a collection. |
| **CC BY-NC-SA 4.0** | Only non-commercial reuse, and adaptations stay NC-SA. | Feels safer to many artists. Blocks paid schools, app-store builds that charge, and possibly ad-supported sites, and the NC line is unclear. Not free per GNU; Wikimedia Commons won't host it. | Only NC-SA-compatible material can be adapted in. A content pack under NC can't be shipped in a paid build of the MIT app. |
| **CC0** | Anything, no credit required. | Contributors waive credit, which suits small UI icons better than lesson art. | Easiest to mix with anything. |

**Points that cut across options (inference):**

- **Split by file type.** Study definitions are JSON with text in them. Validators, schemas and the runtime are code and take the code license; prose and art take the content license. The repo needs a clear rule for which is which, such as by directory. The [REUSE specification 3.3](https://reuse.software/spec-3.3/) gives a standard way to mark this: `SPDX-License-Identifier` headers in text files, a `.license` sidecar or a `REUSE.toml` for images, and a `LICENSES/` folder.
- **Recorded demonstrations.** The doc plans to keep replayable stroke data for demonstrations. That data is part of the artwork, so it takes the content license, not the code license.
- **Learners' Attempts** stay on the learner's device. The project doesn't receive them, so no license term is needed. If sharing or cloud sync arrives later, it will need its own terms.
- **One content license, with exceptions.** Third-party images keep their own licenses and need per-file credit. Mixing is cleanest under BY or BY-SA.

### Reference images

**Verified:**

- The [Unsplash License](https://unsplash.com/license) allows free commercial use without attribution, but not "Compiling images from Unsplash to replicate a similar or competing service", and images "cannot be sold without significant modification". It isn't a CC license.
- Wikimedia Commons treats photos of copyrighted objects (its example is toys) as derivative works that need the rights holder's permission. Faithful photos of public-domain 2D artworks are accepted.

**Inference:**

- A pack of curated reference photos looks like the kind of compilation Unsplash forbids. **A lawyer should check this** before the project bundles any Unsplash photos. Linking out to them is safer.
- CC0, public-domain and CC BY photos are the easiest references to bundle. BY-SA photos are fine if the content license is BY-SA. NC photos can't go in if the project wants commercial reuse allowed.
- Photos of copyrighted characters, toys or film stills are off limits whatever the photo's own license says. This matches the design doc's rule against copying proprietary character assets.
- Tracing a reference into a Study's demonstration probably creates an adaptation, which brings ShareAlike and NC terms into play. Showing the reference beside the demonstration is closer to a collection.

### Metadata each asset needs (inference, based on CC's attribution terms)

For each image, demonstration or block of borrowed text: title, author or creator, source URL, license (SPDX identifier such as `CC-BY-4.0`), copyright line, what was changed, and whether it's original work, a licensed reference or public domain. A CI check can reject a Study whose assets are missing any of these.

## 4. Protecting the name

**Verified:**

- Code and content licenses don't cover the name. CC BY-SA 4.0 §2(b)(2): "Patent and trademark rights are not licensed under this Public License." Apache-2.0 §6 grants no right to use "trade names, trademarks, service marks, or product names". The CC FAQ says "trademark rights are not licensed by the CC licenses". MIT says nothing about trademarks. BSD-3 forbids using contributors' names to endorse derived products.
- [Mozilla's policy](https://www.mozilla.org/en-US/foundation/trademarks/policy/): the product licenses "do not give permission to use Mozilla's trademarks". Other projects must not "Use any Mozilla trademark in connection with the user-facing name or branding of your project".
- [Krita's policy](https://krita.org/en/posts/2013/krita-trademark-policy/) (2013): "Krita is a trademark owned by the Stichting Krita Foundation." Without permission, you can refer to Krita in "substantially unmodified" form (built from the project's source with minor changes such as distro patches or bug fixes) and use "Krita" in the name of a product that works with Krita, as long as the full name is clearly distinct. Uses that confuse people about provenance, or imply a successor (the policy's example is "Krita NG"), need permission.
- Klecks/Kleki: the code is MIT, but you may not offer a service "branded or presented as 'Kleki'" without a license.
- [USPTO](https://www.uspto.gov/trademarks/basics/what-trademark): "You become a trademark owner as soon as you start using your trademark with your goods or services"; registration isn't required, but use-based rights "only apply to the geographic area in which you're providing your goods or services". "TM" can be used without filing; "®" only after registration.
- Blender and Inkscape: their policy pages refused automated access (HTTP 403), so these points come from search-result excerpts of [blender.org/about/logo](https://www.blender.org/about/logo/) and [inkscape.org/about/branding](https://inkscape.org/about/branding). They're lower confidence. Blender is a registered trademark of the Blender Foundation, "not part of the GNU GPL", and the Foundation reserves products, apps and domains using the name. Inkscape's marks are held by the Software Freedom Conservancy on the project's behalf, and the policy "does not address any copyrights associated with Inkscape software".

**Inference:**

- The usual pattern: the code is free to fork, but a modified fork must use another name. Unmodified builds and descriptive uses ("works with X", "tutorials for X") are allowed. A foundation or fiscal host (Krita Foundation, Blender Foundation, Conservancy) often holds the mark, so it outlives any one maintainer.
- For Silhoumetry, a short policy modelled on Krita's would fit: unmodified builds and descriptive use are fine, modified forks must rename, and no implying official status.
- Clearance: a web search for the exact word "Silhoumetry" on 20 December 2026 found no matches. That is not trademark clearance. Clearance needs searches of the USPTO, EUIPO and WIPO Global Brand Database in the relevant classes (software and education), plus a domain check. The design doc already says not to register, publish or imply brand clearance without separate approval. Using the name in the repo as a working name, with no "TM" or "®", doesn't claim clearance. Publicly launching under the name builds use-based rights, but also risk if someone holds an earlier mark. **A lawyer should do the clearance search and advise on registration and on who holds the mark.**

## 5. Contributor agreements for lesson submissions

**Verified:**

- [GitHub Terms of Service §D.6](https://docs.github.com/en/site-policy/github-terms/github-terms-of-service): "Whenever you add Content to a repository containing notice of a license, you license that Content under the same terms". A separate agreement such as a CLA takes precedence.
- [Developer Certificate of Origin 1.1](https://developercertificate.org/): by signing off (`git commit -s`), the contributor certifies that they created the work or have the right to submit it "under the open source license indicated in the file", and that the record of the contribution, "including all personal information I submit with it, including my sign-off", is kept indefinitely and may be redistributed.
- [Apache's CLAs](https://www.apache.org/licenses/contributor-agreements.html): contributors give the ASF "the right to distribute and build upon their work" and "retain full rights to use their original contributions for any other purpose". There's also a corporate CLA for employers.

**Inference:**

| Approach | What it adds | Cost |
|---|---|---|
| Inbound = outbound only (GitHub default) | Nothing beyond the repo license. | None. Weak evidence if a contributor later says they didn't have the rights. |
| DCO | A per-commit statement that the contributor has the right to submit the work. Common for code. | Small: one flag per commit, checked by a bot. The wording talks about "the open source license indicated in the file", so it's unclear whether that covers art under CC BY-SA. The project would need to say that it does, or adapt the text. **A lawyer should confirm.** |
| CLA (Apache style) | A signed grant that lets the project relicense later, plus a patent grant. | Friction and paperwork. Many contributors dislike CLAs. Overkill for a small project unless relicensing is likely. |
| Copyright assignment | The project owns everything. | Rare outside some FSF and company projects. Wrong fit here. |

For Study submissions, the agreements matter less than these checks:

- **Provenance per asset.** Each image carries the metadata from section 3, and CI checks it.
- **Review for copied or traced art.** A DCO shifts responsibility to the contributor but doesn't stop copied art from being merged. A reviewer checklist (original? references licensed? no proprietary characters?) does more.
- **Minors.** The app is for "adults and younger artists". Contributors under 18 may not be able to agree to a license or a DCO in many places. **Ask a lawyer.** Until then, the contribution guide could require contributors to be adults.
- **Personal data.** A DCO sign-off records a name and email publicly and permanently. Say so in the contribution guide.

## What needs a lawyer

1. Trademark clearance for "Silhoumetry", whether to register it, and who should hold it.
2. Whether a DCO's "open source license" wording covers CC-licensed artwork, or whether the project needs its own certification text.
3. Whether a bundled pack of Unsplash (or similar) reference photos breaks the "similar or competing service" clause.
4. Whether minors can contribute art, and under what terms.
5. Relicensing later (MIT to GPL, or the other way) once outside contributions arrive.

## Questions for #5

1. Code license: keep MIT, or switch to Apache-2.0 or GPL-3.0 before outside contributions arrive?
2. Content license: CC BY 4.0, CC BY-SA 4.0 or CC BY-NC-SA 4.0 for Study text and artwork?
3. Name: use "Silhoumetry" now as a working name and run clearance before a public launch? Write a Krita-style trademark policy now or later?
4. Contributions: inbound = outbound alone, a DCO, or a CLA? Require contributors to be adults?
5. Asset metadata: adopt REUSE (SPDX headers and `.license` sidecars), or a custom field set in the Study schema checked by CI?
