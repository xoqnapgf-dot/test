# Research And Design Record

## Task Priority

This is primarily an evidence-based analysis and fictional worldbuilding task. The website is an accessible reading surface, not a medical simulator or a claim that resurrection is possible. Research and the separation of evidence, inference, and fictional axioms were completed before implementation.

## Preflight Decisions

- The complete user requirements were reviewed before page implementation.
- No narration, soundtrack, video rendering, actual 3D, or custom shaders are needed. Audio and 3D-specific reference requirements therefore do not apply.
- All artwork and fonts will have originals in `public/`. Runtime versions will be embedded from those originals, avoiding network and file-origin font failures.
- No runtime API, remote font, analytics, account, or server is needed.
- The source is modular React and TypeScript. The existing single-file Vite plugin provides a portable compiled HTML entry without constraining the source structure.
- Simulated scenario controls are qualitative assumptions. They must not produce fabricated medical probabilities or clinical time limits.

## Reference Reading

### Table-VideoSOP

Opened the repository and read the complete raw documents `experience/镜头推进与转场.md` and `experience/视觉叙事与连续MG.md`.

- Specific method: preserve the same object and its causal connections across state changes; let movement stop while evidence is being read; inspect beginning, intermediate, and final states rather than only the last frame.
- Application: the memory diagram keeps stable node positions while connectivity changes. Chapter entry and scenario transitions are subordinate to stable reading windows. Browser checks will cover changed states, not only the hero.
- Not copied: shot timings, templates, approval workflow, materials, examples, and continuous camera motion. This is a reading website rather than a narrated film.

### awesome-opus5-5-videos

Opened the repository, downloaded the full README for reading, and read the complete `brainextends-606193.md` example.

- Specific method: a recurring visual object connects different states; outgoing and incoming titles should not compete for the same space; motion should have an intelligible final position.
- Application: stable network geometry, controlled result transitions, and consistent editorial headings.
- Not copied: Spotify styling, dark rounded stage, artwork, timelines, music, or prompts. No repository was cloned into the deliverable.

### skillry.dev

Opened the collection and the full `brainextends-606193` detail page. The collection's static extraction primarily exposes navigation and pricing; the example detail exposes the complete brief. No claim is made that an original video was watched.

- Specific method: use a persistent visual anchor and compare explicit UI states rather than rely on a technical rendering success.
- Application: inspect the network, scenario, and dialog at multiple sizes and states, retaining a visible source identity.
- Not copied: the commercial product-film composition or its branded media. This project does not claim an independently measurable "Opus level" quality score.

### Editorial Comparison

Opened Remember Magazine after a separate design-oriented search.

- Specific method: give the editorial question a clear lead and keep deeper research in a distinct reading hierarchy.
- Application: one dominant brain illustration, a quiet chapter index, and progressively deeper scientific and ethical analysis.
- Not copied: article grid, signup flow, imagery, brand, or page structure.

## Research Rounds

1. BrainEx and OrganEx, comparing primary manuscripts against Yale institutional accounts.
2. Engram persistence and optogenetic retrieval, comparing a primary mouse study with a synaptic-memory review.
3. Clinical brain death versus circulatory arrest, fixation versus living tissue, and philosophical criteria of identity.
4. Cortical folding, unsupported extrapolations in media coverage, and consistency of the fictional life-support rules.

## Verified Sources And Boundaries

1. Vrselja et al. (2019), Nature 568, 336-343. DOI: `10.1038/s41586-019-1099-1`. Full accepted manuscript: https://pmc.ncbi.nlm.nih.gov/articles/PMC6844189/ . BrainEx began four hours postmortem and ran for six hours in isolated pig brains. It supported microcirculation, metabolism, and selected cellular functions. No organized global ECoG activity emerged in the experiment. Activity-suppressing agents were part of the conditions, so this is not proof that integrated activity can never be restored. It was not a demonstration of memory, consciousness, or resurrection.

2. Andrijevic et al. (2022), Nature 608, 405-412. DOI: `10.1038/s41586-022-05016-1`. Full accepted manuscript: https://pmc.ncbi.nlm.nih.gov/articles/PMC9518831/ . One hour of warm ischaemia preceded six hours of OrganEx perfusion in pigs. Selected organ/cellular functions and circulation improved. Normal organized electrical brain activity was not demonstrated; animals were anesthetized. No human identity or memory outcome was tested. Confirmed against Yale's complete 2022 institutional account.

3. Rao-Ruiz et al. (2021), A Synaptic Framework for the Persistence of Memory Engrams. DOI: `10.3389/fnsyn.2021.661476`. Full text: https://pmc.ncbi.nlm.nih.gov/articles/PMC8024575/ . Memory-relevant changes include network connectivity, synaptic efficacy, spines, molecular regulation, and distributed cellular ensembles. The full minimal physical substrate of durable memory remains incompletely known. A static wiring diagram alone is not established to be sufficient.

4. Ryan et al. (2015), Science 348, 1007-1013. DOI: `10.1126/science.aaa5542`. Full manuscript: https://pmc.ncbi.nlm.nih.gov/articles/PMC5583719/ . In a particular living-mouse model of pharmacologically induced amnesia, targeted engram reactivation produced memory-related behavior. Retrieval failure and destruction of the underlying information are different. This does not establish recovery of human autobiographical memory from dead tissue.

5. Greer et al. (2023), Neurology 101, 1112-1132. DOI: `10.1212/WNL.0000000000207740`. Full guideline: https://pmc.ncbi.nlm.nih.gov/articles/PMC10791061/ . Clinical BD/DNC is not simply a stopped heart or one absent EEG signal. It requires a stringent clinical evaluation and exclusion of confounders. This US guideline is not presented as a universal legal rule. Companion comparison: https://pmc.ncbi.nlm.nih.gov/articles/PMC10567121/ .

6. Ling Yi, NICHD Microscopy and Imaging Core (August 2023), Technical Note on Fixatives. The complete five-page PDF was downloaded and converted to text for reading: https://www.nichd.nih.gov/sites/default/files/inline-files/Using_Fixatives_for_Tissue_Preparation.pdf . Aldehyde fixation cross-links proteins; preservation of morphology is different from preservation of living physiology. No preparation instructions or chemical parameters are reproduced in the website.

7. Eric T. Olson, Personal Identity, Stanford Encyclopedia of Philosophy. Full text: https://plato.stanford.edu/entries/identity-personal/ . Character similarity, evidence of identity, personhood, numerical identity, psychological continuity, and biological continuity are distinct questions. The article does not provide an empirical test of soul identity. The website does not settle the philosophical debate by assertion.

8. Shinmyo et al. (2022), Investigation of the Mechanisms Underlying the Development and Evolution of the Cerebral Cortex Using Gyrencephalic Ferrets. DOI: `10.3389/fcell.2022.847159`. Full text: https://pmc.ncbi.nlm.nih.gov/articles/PMC8977464/ . Cortical folds concern cortical geometry and development; they are not a readable record of individual autobiographical episodes.

## Access Problems And Recovery

- Nature's simplified extraction exposed references and supplementary material rather than the complete primary manuscript. Both complete accepted manuscripts were retrieved from PMC instead.
- Wiley's fixation-paper page was unavailable to the fetch tool. A complete NIH technical PDF and a separate tissue-fixation explanation were used instead. The inaccessible Wiley paper is not a core citation.
- The Neurology publisher endpoint returned HTTP 403. The complete original guideline and its companion were obtained from PMC.
- The initial global Python installation and virtual environment were blocked by the image configuration. Research utilities were installed in a temporary relative directory instead. This is not a runtime dependency.

## Content Conclusions

- Electricity cannot replace oxygenation, energy metabolism, ion homeostasis, functional membranes, waste removal, and cellular maintenance.
- If a sufficiently functioning brain retains the relevant memory substrate, partial retrieval is a plausible conditional inference, not a demonstrated postmortem human capability. Structural loss cannot be repaired merely by stronger generic stimulation.
- "More preserved nervous tissue" is not a uniform percentage scale. Which regions and microscopic properties survive matters. Peripheral nerves cannot substitute for lost brain engrams.
- Decomposition may destroy both viability and encoded information. Fixed or plastinated specimens need a qualitatively different fictional mechanism, not just stronger stimulation.
- A root-like central nervous system may be a coherent fictional form only if life support, mechanical support, input/output, and lost physiological functions are replaced. It does not automatically have locomotion, speech, eyesight, or a human-shaped body model.
- If absolutely nothing can change at the molecular level, neural computation and new learning are incompatible with that rule. The coherent version preserves gross injuries while allowing functional molecular turnover, or explicitly grants magical replacement dynamics.
- An independent, vanished "finger" or soul is not a neuroscientific finding. It may be the author's axiom. The resulting being may still have a new first-person subjectivity and deserves welfare protection if sentient.
- A sole, labor-intensive practitioner creates scarce access and a dependency bottleneck, not an automatically scalable army or worldwide immortality. Societal consequences are conditional political and ethical extrapolations, not predictions with empirical probabilities.

## Design Direction

An original Chinese editorial identity, "余识 / AFTERMIND": warm ivory, deep pine, pale celadon, local serif headings, generous whitespace, one full-bleed botanical-neural illustration. No hero cards or artificial statistics. A fixed-geometry SVG memory interaction and a qualitative worldbuilding lab provide meaningful interactivity. Sources have locally readable summaries and explicit limitations. Reduced motion and a manual motion switch are included.