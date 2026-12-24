---
title: "Radiation Neurosurgery: Radiotherapy and Stereotactic Radiosurgery"
specialty: Neurosurgery
summary: "How radiation is used in neurosurgery: the radiobiology behind fractionated radiotherapy, stereotactic radiosurgery and its main indications, doses and normal-tissue limits, radiation necrosis, stereotactic biopsy and brachytherapy. Figures have been checked against current trials and consensus guidelines."
checked: 2026-12
aliases: ["Radiation Neurosurgery", "Stereotactic radiosurgery", "SRS", "Gamma Knife", "CyberKnife", "LINAC radiosurgery", "Cranial radiotherapy", "Whole brain radiotherapy", "WBRT", "Radiation necrosis", "Stereotactic radiotherapy", "Interstitial brachytherapy"]
sources:
  - Greenberg MS. Handbook of Neurosurgery. Thieme.
  - "Textbook of Focused Neurosurgery, 1st ed., 2017"
  - QUANTEC normal-tissue reviews (Int J Radiat Oncol Biol Phys 2010;76(3 Suppl))
  - AAPM WGSBRT / HyTEC brain and optic-pathway tolerance reviews (Int J Radiat Oncol Biol Phys 2021;110(1))
  - "International Stereotactic Radiosurgery Society (ISRS) practice guidelines: vestibular schwannoma (2017), brain metastases (2018), trigeminal neuralgia (2019), Spetzler-Martin I-II AVM (2020), benign meningioma (2020)"
  - "ASTRO clinical practice guideline: radiation therapy for brain metastases (2022)"
  - "RTOG 90-05, RTOG 93-05, Patchell 1998, Aoyama 2006 and N0574 trials"
  - British Society for Haematology platelet transfusion guideline (2017)
  - ICRP Publication 118 (2012)
draft: true
---

<aside class="callout callout-abstract">
<p class="callout-title">Scope</p>

The principles of cranial radiation in neurosurgery: how ionizing radiation kills tumor cells, **conventional fractionated external-beam radiotherapy** (fractionation, the four R's, the linear-quadratic model, whole-brain radiotherapy, normal-tissue tolerance), **stereotactic radiosurgery (SRS)** — the high-dose, highly conformal "radiosurgery concept", the modalities (**Gamma Knife / LINAC / CyberKnife / proton**), indications (AVM, vestibular schwannoma, meningioma, metastases, functional/trigeminal), radiobiology and complications including **radiation necrosis**, plus image-guided **stereotactic surgery** and **interstitial brachytherapy**. Cross-links: Principles of Cancer Treatment, Subarachnoid Hemorrhage (AVM), Vestibular Schwannoma and Cerebellopontine Angle Tumors, [Meningioma](/notes/meningioma/), Gliomas.

</aside>


## How radiation works

Ionizing radiation includes **x-rays and gamma rays** (both carry energy as **photons**) and **particulate radiation**; in tumors the aim of radiotherapy (XRT) is to **kill cells or stop them replicating**.[^1] Photons give up energy through the **photoelectric effect** (dominant at low energies), **Compton scattering** (dominant across the megavoltage range used by linear accelerators and Gamma Knives) or **pair production** (possible only above 1.022 MeV and important at the highest energies). In Compton scattering the photon ejects an electron that goes on to ionize other atoms and break chemical bonds; much of the damage is **indirect, through free radicals generated from water, which injure DNA**.[^1][^2]

A photon produced by **accelerating electrons is called an x-ray**; one emitted by **radioactive decay is a gamma ray**. The photons themselves are physically identical whatever their origin, but **gamma rays from a given isotope have a narrower energy spread**.[^1] **Particle radiation** (electrons, protons) carries kinetic energy and is **directly ionizing**; unlike photons, heavy charged particles have a **short, well-defined range**, depositing most of their energy in the last few millimeters of their path (**Bragg peak**), which spares tissue beyond the target.[^2] **Dose units:** 1 gray (Gy) = 1 J/kg = 100 cGy = 100 rad; **equivalent dose**, which weights absorbed dose for radiation type, is expressed in **sieverts (Sv)** (1 Sv = 100 rem).[^2]

## Conventional external-beam radiotherapy (EBRT) — §22.1

**Fractionation** means giving the total dose as a **series of smaller treatments**; this **improves the therapeutic ratio** (effect on tumor relative to effect on normal tissue).[^1] Radiation injury depends on **dose, time over which it is given, and volume irradiated**.[^1] Megavoltage (> 1 MV) beams from **⁶⁰Co teletherapy units and LINACs** penetrate well enough to reach intracranial lesions.[^2]

<aside class="callout callout-tip">
<p class="callout-title">The four &quot;R&#x27;s&quot; of radiobiology — why fractionation works</p>

1. **Repair** of sublethal damage between fractions — an advantage only when normal tissue repairs more effectively than tumor (the usual situation).
2. **Reoxygenation** of hypoxic tumor cells — well-oxygenated cells are more radiosensitive (oxygen "fixes" radiation damage), so gaps between fractions let hypoxic cells reoxygenate before the next dose.
3. **Repopulation** by surviving cells between fractions.
4. **Redistribution (reassortment)** through the cell cycle — **cells in mitosis (G2/M) are the most sensitive**.[^1][^3]

</aside>


**Linear-quadratic (LQ) model.** Biologically effective dose (BED) = **D × [1 + d/(α/β)]**, where D = total dose and d = dose per fraction. A **high α/β (≈ 10 Gy or more) characterizes early-responding tissues and most tumors**; a **low α/β (≈ 3 Gy or less) characterizes late-responding, slowly proliferating tissues** such as normal brain (AVMs behave similarly).[^1] Because late-responding tissues are far more sensitive to **fraction size**, small doses per fraction spare normal brain proportionally more than they spare tumor — the basis of the therapeutic advantage of many small fractions.[^2][^4]

**Cranial radiation after surgery.** Radiotherapy to a surgical bed is delayed until the wound has healed; in glioblastoma, adjuvant chemoradiotherapy (60 Gy in 2-Gy fractions with temozolomide, per Stupp) typically starts some 3–6 weeks after surgery, and a large US registry analysis found the best survival with a 4–8-week interval.[^5][^6][^1] Two CNS tumors are **exquisitely radiosensitive**: **primary CNS lymphoma**, which shrinks rapidly but frequently relapses in the brain after radiotherapy alone (61% intracranial recurrence in RTOG 83-15), and **germinoma**, which is cured in more than 90% of patients with radiotherapy-based treatment.[^7][^8][^2]

**Tolerance of normal brain (QUANTEC).** With conventional fractions (< 2.5 Gy), the predicted risk of symptomatic radiation necrosis is **5% at a BED of ≈ 120 Gy (range 100–140)** and **10% at ≈ 150 Gy (range 140–170)** — roughly 72 Gy and 90 Gy in 2-Gy fractions. Toxicity becomes unpredictable with **fraction sizes ≥ 2.5 Gy**, and risk is increased by chemotherapy, age, diabetes and irradiated volume. Necrosis appears a **median of 1–2 years** after treatment.[^9]

**Whole-brain radiotherapy (WBRT) for metastases.** Two landmark randomized trials show that adding WBRT to local treatment markedly reduces brain relapse without prolonging survival:

| Trial | Arms | Brain recurrence | Death from neurologic causes |
|---|---|---|---|
| **Patchell 1998** — single metastasis, completely resected | Surgery alone vs surgery + WBRT | **70% vs 18%** | **44% vs 14%** |
| **Aoyama 2006** — 1–4 metastases < 3 cm | SRS alone vs SRS + WBRT | **76.4% vs 46.8%** (at 12 months) | **19.3% vs 22.8%** (not significant) |

Neither trial showed an overall-survival benefit from WBRT.[^10][^11][^12]

<aside class="callout callout-note">
<p class="callout-title">Current practice for limited brain metastases</p>

Because WBRT worsens cognition without improving survival (N0574: cognitive deterioration at 3 months in 91.7% after SRS + WBRT vs 63.5% after SRS alone), the 2022 ASTRO guideline recommends **SRS alone for 1–4 intact metastases** (conditionally up to 10) in patients with good performance status, **postoperative cavity SRS rather than WBRT** after resection, and — when WBRT is used in patients with a favorable prognosis — **hippocampal avoidance plus memantine**.[^13][^14]

</aside>


The **Graded Prognostic Assessment (GPA)** for brain metastases (RTOG, Sperduto 2008) scores four factors: **age** (best < 50 yrs), **KPS** (best 90–100), **number of brain metastases** (best = 1, worst > 3) and **extracranial metastases** (best = none). It has since been refined into diagnosis-specific and molecular versions.[^15][^16]

**Spinal cord tolerance (QUANTEC).** With conventional fractionation (1.8–2 Gy/fraction) to the full cord thickness, the estimated risk of radiation myelopathy is **< 1% at 54 Gy and < 10% at 61 Gy**, with a strong dependence on dose per fraction. For spinal radiosurgery, myelopathy appears rare (< 1%) when the cord maximum is kept to the equivalent of **13 Gy in 1 fraction or 20 Gy in 3 fractions**. Partial repair of subclinical damage becomes evident from about 6 months after treatment, which matters for re-irradiation.[^17]

### Radiation injury and necrosis

<aside class="callout callout-danger">
<p class="callout-title">Radiation necrosis (RN) mimics tumor recurrence</p>

RN can resemble recurrent (or new) tumor both clinically and on imaging, and the distinction matters because prognosis and treatment differ.[^1] The normal CNS cells most vulnerable to radiation are **vascular endothelium** and **oligodendroglia**; **vascular injury is thought to be the main factor limiting cranial XRT tolerance**, and injury occurs at lower doses with **concurrent chemotherapy (especially methotrexate)**.[^1][^18]

</aside>


**Three phases of radiation effect:**[^1][^2]
1. **Acute** — during treatment; uncommon; usually due to edema; treated by increasing steroids.
2. **Early delayed** — from a few weeks to about 3 months after XRT; in the spinal cord → **Lhermitte's sign**; in the brain → post-irradiation somnolence/lethargy and memory difficulty.
3. **Late delayed** — months to years after treatment (RN has a median onset of 1–2 years[^18]); caused by **small-vessel injury → thrombotic occlusion → white-matter atrophy or coagulative necrosis**.

**Other late effects:** cognitive decline/**dementia** (risk rises with large fraction sizes); in **children, cognitive dysfunction is seen mainly with whole-brain doses ≥ 18 Gy**, and the youngest children are the most vulnerable;[^18] injury to the anterior optic pathways; **hypothalamic–pituitary injury → hypopituitarism → growth failure**; **primary hypothyroidism** (especially in children); **radiation-induced tumors** (gliomas, meningiomas, nerve-sheath tumors); rare **malignant transformation** of a treated benign tumor; and **leukoencephalopathy**, particularly after combined cranial XRT and methotrexate (e.g. childhood ALL).[^1][^2]

**Distinguishing RN from recurrent tumor:** conventional CT/MRI cannot reliably separate them. Helpful tests include **MR spectroscopy** (choline raised in tumor, low in RN), **diffusion-weighted imaging** (lower ADC with recurrent tumor), and **PET** — FDG uptake is increased in tumor and reduced in necrosis, but **amino-acid PET (e.g. ¹⁸F-FET, ¹⁸F-DOPA, ¹¹C-MET) is more accurate than FDG** and is recommended by the RANO/EANO PET working group.[^1][^19] **Treatment:** symptoms often respond initially to **steroids**; **bevacizumab** improved symptoms and imaging in a small randomized placebo-controlled trial; **resection** is appropriate for deterioration from mass effect (whether the lesion is tumor or necrosis); **hyperbaric oxygen** and **anticoagulation** have weaker supporting evidence.[^20][^1][^2]

## Stereotactic radiosurgery (SRS) — the radiosurgery concept

<aside class="callout callout-tip">
<p class="callout-title">Key concepts</p>

SRS uses **stereotactic localization to focus a high radiation dose precisely on a target**. The AANS/CNS/ASTRO definition covers treatment delivered in **one session or in up to five sessions**; single-session treatment remains the classic form.[^21] Greenberg's **classic indication is an AVM ≤ 3 cm with a compact nidus** that is unsuitable for resection (deep or eloquent location); brain metastases are now among the commonest indications. **Advantage:** low immediate procedural morbidity. **Disadvantages:** delayed radiation effects and, for AVMs, a **latency of years before obliteration** during which the patient remains at risk of hemorrhage.[^1][^22]

</aside>


SRS delivers a **large dose through multiple non-coplanar beams or arcs**, producing a **very steep dose gradient**, so the target receives a high dose while surrounding structures receive tolerable doses.[^1] It is best suited to **well-circumscribed lesions up to about 3 cm in diameter (≈ 10–15 mL)**; for larger lesions the dose must be reduced and the precision advantage diminishes.[^1][^2][^23]

The **six main requirements for radiosurgery**: accurate stereotactic target definition; superimposition of isodose distributions on the target anatomy; knowledge of the appropriate dose for the pathology; **steep dose fall-off immediately outside the target**; low doses to skin, lens and other structures; and treatment in a reasonable time.[^2]

<aside class="callout callout-tip">
<p class="callout-title">SRS vs SRT — single dose vs fractionated</p>

**Stereotactic radiosurgery (SRS)** is classically a **single treatment** (hypofractionated SRS uses 2–5 sessions); **stereotactic radiotherapy (SRT)** uses the same stereotactic localization with conventional or hypofractionated schedules. AVMs behave as late-responding tissue, so there is little radiobiological rationale for fractionating them. Fractionation is favored for **large targets, lesions abutting the optic apparatus, some pituitary adenomas, children, and vestibular schwannomas with useful hearing**, although retrospective comparisons for vestibular schwannoma show similar tumor control and hearing preservation with single-fraction SRS and fractionated SRT. For brain metastases, single-fraction SRS is standard for small lesions, and multisession SRS is increasingly used for larger lesions and cavities.[^1][^24][^25]

</aside>


### SRS modalities

| Modality | Radiation source | Notes |
|---|---|---|
| **LINAC** | x-rays (electrons accelerated onto a high-Z target) | Flexible for non-spherical targets and cheaper than a dedicated Gamma Knife; arcs and multileaf collimators; targeting accuracy of about 1 mm [^1][^2] |
| **Gamma Knife** | gamma rays from **⁶⁰Co sources** (201 in models U, B, C and 4C; 192 in Perfexion and later units) | The first dedicated high-precision intracranial device; submillimeter mechanical accuracy; steep gradient with deliberately inhomogeneous target dose; each "shot" is an isocenter [^1][^2][^26] |
| **CyberKnife** | a compact LINAC on a robotic arm | Real-time image guidance, **non-isocentric**, submillimeter accuracy, readily fractionated; can treat **moving (e.g. respiratory) and extracranial targets** [^2] |
| **Tomotherapy** | LINAC + CT on a ring gantry | Multileaf collimation with IMRT planning; more flexible than Gamma Knife but less suited to functional radiosurgery [^2] |
| **Proton (charged-particle)** | protons from a cyclotron or synchrotron | Excellent dose distribution via the **Bragg peak / spread-out Bragg peak (SOBP)**; very expensive [^2] |

The Gamma Knife may be marginally more accurate than a LINAC, but **the difference is not clinically critical** because uncertainty in defining the target margin exceeds the roughly 1-mm LINAC error; **for small lesions (< 3 cm) photon and charged-particle sources give similar results**.[^1]

### Indications for SRS

| Category | Indications |
|---|---|
| **Vascular** | **AVM** (classically ≤ 3 cm with a compact nidus), including residual nidus after incomplete surgery; selected dural AV fistulas and cavernous malformations [^1][^2] |
| **Benign tumors** | **vestibular schwannoma**, meningioma (especially cavernous sinus), pituitary adenoma, craniopharyngioma, pineal tumors, hemangioblastoma, glomus tumor, chordoma [^1][^2] |
| **Malignant tumors** | **brain metastases** (now one of the commonest indications); high-grade glioma mainly for selected recurrences (infiltrative margins) [^1][^2] |
| **Functional** | **trigeminal neuralgia**; thalamotomy for tremor and pallidotomy for Parkinson's disease (less used since DBS); epilepsy (mesial temporal lobe epilepsy, hypothalamic hamartoma); refractory OCD (anterior capsulotomy) [^1][^2][^27] |

<aside class="callout callout-danger">
<p class="callout-title">Caution — compressive lesions of the spinal cord or medulla</p>

Even with a steep fall-off, a substantial dose is still delivered within a few millimeters of the target margin, and the **mild swelling of a lesion after SRS can injure an already compressed cord or medulla** — a particular concern for young patients with benign lesions who will live long enough to show late effects.[^1] Greenberg also advises caution with SRS for **benign tumors in young patients** (late radiation effects) and notes it is **unsuited to infiltrating gliomas**, whose ill-defined margins negate the precision advantage.[^1]

</aside>


### SRS doses and radiosensitive structures

Among cranial nerves, the **special sensory nerves (optic, vestibulocochlear) are the most radiosensitive**; somatic sensory (trigeminal) and motor nerves (facial, oculomotor, hypoglossal) are more tolerant.[^1][^2] The structures at greatest risk are those **immediately adjacent to the target** inside the high-dose region, rather than distant radiosensitive organs.[^1] The **tolerated dose depends strongly on treatment volume** (larger volumes need lower doses); for brain metastases, a 12-Gy volume (V12, including the target) of 5, 10 and > 15 cm³ carries a risk of symptomatic radionecrosis of roughly 10%, 15% and 20%.[^1][^28]

**Single-fraction tolerance of critical structures (current consensus):**

| Structure | Single-fraction constraint and risk |
|---|---|
| Optic nerves / chiasm | Maximum point dose **≤ 10 Gy** (≈ 1% risk of radiation optic neuropathy); risk rises steeply above **12 Gy**. Multisession equivalents: 20 Gy in 3 fractions, 25 Gy in 5 fractions [^29][^30] |
| Brainstem | Maximum **12.5 Gy** associated with low (< 5%) risk [^31] |
| Spinal cord | Maximum **13 Gy** (or 20 Gy in 3 fractions): myelopathy < 1% [^32] |
| Lens of the eye | Cataract threshold now considered **≈ 0.5 Gy**, so lens dose is kept as low as reasonably achievable [^33] |

**Prescription doses** (expressed as the marginal dose — the dose to the isodose line that covers the target edge):
- **AVM:** obliteration rises with marginal dose — estimated **65–70% at 15 Gy, 75–80% at 18 Gy and 85–90% at 20–25 Gy**; in the ISRS pooled series of Spetzler–Martin I–II AVMs the median marginal dose was 23 Gy (range 15–27).[^34]
- **Vestibular schwannoma:** marginal doses of **12–14 Gy** (single fraction) — lower than the doses used historically, to reduce cranial-nerve morbidity.[^35]
- **Benign meningioma:** typically **12–15 Gy** in a single fraction.[^36]
- **Metastases:** maximum tolerated single doses in RTOG 90-05 were **24 Gy (≤ 2 cm), 18 Gy (2.1–3 cm) and 15 Gy (3.1–4 cm)** by maximum tumor diameter.[^23]

### SRS results and complications

**AVMs.** In the ISRS systematic review of Spetzler–Martin grade I–II AVMs (1102 AVMs), **obliteration was achieved in 80% at a median of 37 months** and hemorrhage occurred in 6% over a median 68-month follow-up. Smaller nidus volume and higher marginal dose predict obliteration.[^37] Radiation causes **endothelial proliferation → progressive wall thickening → luminal occlusion over months to years**. SRS has no role for developmental venous anomalies, which drain normal brain.[^1] An **incompletely defined nidus at planning** is a major cause of failure.[^1][^2]

<aside class="callout callout-danger">
<p class="callout-title">The AVM latency period</p>

Immediate procedural mortality is essentially nil, but SRS gives **no protection against hemorrhage until the nidus is obliterated** — the "latency period", typically 1–3 years or more — and AVMs that have never bled can still bleed during this time.[^1][^38] **Embolization before SRS is associated with lower obliteration rates** (47% vs 70% in a matched series of equal volume, location and marginal dose), and radio-opaque embolic material can obscure the nidus and create artifact on planning images.[^39][^1] See Subarachnoid Hemorrhage for AVM rupture and treatment options.

</aside>


**Vestibular schwannoma.** With single-fraction marginal doses of 12–14 Gy, **5-year tumor control is 90–99%**, hearing preservation 41–79%, facial-nerve preservation 95–100% and trigeminal preservation 79–99%; tumor control with fractionated SRT is similar (81–100% across modalities).[^35] **Metastases:** SRS achieves high local control without the risks of hemorrhage, infection or tumor seeding inherent to open surgery, but yields no tissue for diagnosis; withholding WBRT does not reduce survival. The steep dose gradient allows high doses, so histologies traditionally considered "radioresistant" can still be controlled.[^40][^1] **Gliomas:** in **RTOG 93-05**, adding upfront SRS to EBRT plus BCNU did **not** improve survival in glioblastoma (median 13.5 vs 13.6 months).[^41]

**Morbidity.** Immediate mortality is essentially zero; transient headache, nausea and (with cortical AVMs) early seizures can occur.[^1] **Radiation-induced changes after AVM SRS** (perinidal T2 hyperintensity) are seen on imaging in **35.5%**, are symptomatic in **9.2%** and are permanent in **3.8%**.[^42] Cranial-nerve deficits are uncommon and occur mainly with skull-base tumors. **Radiosurgery-associated malignancy is rare**: in 4905 patients followed for a median of 8.1 years the incidence was 6.8 per 100,000 patient-years — similar to the background incidence of primary CNS malignancy.[^43]

### Functional radiosurgery
For **trigeminal neuralgia**, Gamma Knife maximum doses typically range from **70 to 90 Gy**. In a Mayo Clinic series, 90 Gy gave a **non-significant trend toward more pain-free patients than 70 Gy** (61% vs 41%) but much more permanent trigeminal dysfunction (54% vs 15%), so doses below 90 Gy are advised; a randomized trial found that **two isocenters gave no better pain relief than one** and tended to increase complications.[^44][^45][^46] Radiosurgical **thalamotomy** (tremor) and **pallidotomy** (advanced Parkinson's disease) are options, but **DBS** is generally preferred; pallidotomy lesions are less predictable (perforating-artery effects). Radiosurgery is also used for refractory **OCD (anterior capsulotomy)** and selected **epilepsy** (mesial temporal lobe epilepsy, hypothalamic hamartoma).[^2][^47]

## Image-guided stereotactic surgery — §23

**Image-guided stereotactic surgery** (Greek *stereos* = solid/three-dimensional, *taxis* = arrangement), often under local anesthesia: CT/MRI (occasionally angiography) is obtained with a **localizing frame or fiducials on the head** so a target can be defined in three-dimensional coordinates; **frameless systems** register the head to the images using surface landmarks or fiducials.[^48] Indications include **biopsy** (deep or eloquent lesions, brainstem, multiple small lesions, patients unfit for craniotomy), **catheter placement** (cyst or abscess drainage, intratumoral therapy, brachytherapy, shunts), **electrode placement** (depth electrodes for epilepsy, DBS), **lesioning** (movement disorders, pain), **stereotactic hematoma evacuation**, and **SRS**.[^48]

**Stereotactic brain biopsy.** Coagulopathy must be corrected first; UK guidance recommends a **platelet count of at least 100 × 10⁹/L for neurosurgical procedures**.[^49] In a pooled analysis of **7471 stereotactic biopsies**, diagnostic yield was **91%**, morbidity **3.5%** and mortality **0.7%**.[^50] Yield is higher for enhancing than non-enhancing lesions, and the commonest complication is **hemorrhage**, most of which is clinically silent.[^48]

## Interstitial brachytherapy — §22.3

Radioactive implants deliver a high local dose directly to a tumor while sparing surrounding brain; candidates have usually been required to have a **Karnofsky score ≥ 70**.[^1][^2] Techniques include permanent or temporary **iodine-125 (¹²⁵I) sources**, removable **afterloading catheters**, and **radioactive colloid (e.g. ³²P) instilled into a cyst** (cystic craniopharyngioma).[^1] ¹²⁵I emits **low-energy photons** that are absorbed close to the source, limiting exposure of staff and visitors. In the randomized Toronto trial, temporary ¹²⁵I implants delivering a minimum peripheral dose of **60 Gy** as a boost to EBRT **did not improve survival** in malignant astrocytoma (median 13.8 vs 13.2 months), and radiation necrosis needing reoperation is a recognized complication; brachytherapy is therefore no longer part of standard initial glioma treatment.[^51][^1]

## Sources
- Greenberg MS. Handbook of Neurosurgery. Thieme. — §22 Radiation therapy (conventional EBRT, radiation injury, §22.2 stereotactic radiosurgery and radiotherapy, §22.3 interstitial brachytherapy); §23 Stereotactic surgery.
- Textbook of Focused Neurosurgery. 1st ed. 2017. — Ch. 18 Radiation Neurosurgery.
- QUANTEC reviews, Int J Radiat Oncol Biol Phys 2010;76(3 Suppl): brain (Lawrence et al.), optic nerves and chiasm (Mayo et al.), brainstem (Mayo et al.), spinal cord (Kirkpatrick et al.).
- HyTEC/AAPM WGSBRT reviews: optic pathways (Milano et al. 2021) and brain (Milano et al. 2021).
- ISRS practice guidelines: vestibular schwannoma (Tsao et al. 2017), brain metastases (Chao et al. 2018), trigeminal neuralgia (Tuleasca et al. 2019), SM I–II AVM (Graffeo et al. 2020), benign meningioma (Marchetti et al. 2020), epilepsy (McGonigal et al. 2017).
- ASTRO brain-metastasis guideline (Gondi et al. 2022); trials: Patchell 1998, Aoyama 2006, Brown 2016 (N0574), RTOG 90-05, RTOG 93-05, RTOG 83-15, Laperriere 1998.
- Barnett GH et al. J Neurosurg 2007 (SRS definition); BSH platelet transfusion guideline 2017; ICRP Publication 118.

## Test yourself

<details class="callout callout-question"><summary>Define stereotactic radiosurgery (SRS) and its classic indication.</summary>

SRS uses stereotactic localization to deliver a **high, conformal radiation dose** — classically in **one session**, and by the AANS/CNS/ASTRO definition in up to five — through multiple non-coplanar beams with a very steep dose gradient. Classic indication: an **AVM ≤ 3 cm with a compact nidus** unsuitable for surgery; metastases are now among the commonest indications.[^1][^52]

</details>


<details class="callout callout-question"><summary>List the four &quot;R&#x27;s&quot; of radiobiology that justify fractionation.</summary>

**Repair** of sublethal damage, **Reoxygenation** of hypoxic cells, **Repopulation**, and **Redistribution/reassortment** through the cell cycle (mitotic cells are most sensitive).[^1][^2]

</details>


<details class="callout callout-question"><summary>Compare the radiation source of the Gamma Knife, LINAC and CyberKnife.</summary>

**Gamma Knife** — gamma rays from ⁶⁰Co sources (201 in older models, 192 in Perfexion/Icon), submillimeter accuracy; **LINAC** — x-rays produced by electrons striking a target (flexible, economical); **CyberKnife** — a compact LINAC on a robotic arm (non-isocentric, real-time image guidance, treats moving/extracranial targets).[^1][^2]

</details>


<details class="callout callout-question"><summary>What single-fraction marginal dose is used for vestibular schwannoma radiosurgery, and why has it come down?</summary>

**12–14 Gy** at the tumor margin; lower doses than in early practice preserve hearing and facial/trigeminal function while keeping 5-year tumor control at 90–99%.[^53]

</details>


<details class="callout callout-question"><summary>After SRS for a Spetzler–Martin I–II AVM, what is the obliteration rate and the key danger before obliteration?</summary>

**≈ 80% obliterated at a median of about 3 years** (higher with higher marginal doses: ~65–70% at 15 Gy to ~85–90% at 20–25 Gy). Until obliteration there is **no protection against hemorrhage** (the latency period).[^54]

</details>


<details class="callout callout-question"><summary>Which two normal CNS cell types are most vulnerable to radiation, and how can radiation necrosis be distinguished from recurrent tumor?</summary>

**Vascular endothelium and oligodendroglia.** Necrosis shows **low choline on MR spectroscopy, higher ADC on DWI, and low uptake on PET** (amino-acid PET is more accurate than FDG); recurrent tumor shows the reverse. Conventional CT/MRI alone cannot reliably distinguish them.[^1][^55]

</details>


<details class="callout callout-question"><summary>What single-fraction dose limits apply to the optic apparatus and brainstem in SRS planning?</summary>

**Optic nerves/chiasm: maximum ≤ 10 Gy** (≈ 1% risk of optic neuropathy; risk rises steeply above 12 Gy). **Brainstem: maximum 12.5 Gy** (< 5% risk).[^56][^57]

</details>


<details class="callout callout-question"><summary>Why is SRS approached with caution for compressive lesions of the spinal cord/medulla, and why is it unsuited to infiltrating gliomas?</summary>

Near the cord/medulla a significant dose still falls within millimeters of the margin, and **post-SRS swelling can injure compressed tissue**; in infiltrating gliomas, **ill-defined margins negate the precision advantage**.[^1]

</details>


<details class="callout callout-question"><summary>A 70-year-old with a 2 cm vestibular schwannoma and useful hearing is a poor surgical candidate. What radiation options exist and what dose applies?</summary>

Options are **single-session SRS** with a **marginal dose of 12–14 Gy** (5-year tumor control 90–99%; hearing preservation 41–79%) or **fractionated SRT**. Retrospective comparisons show similar tumor control and hearing preservation with the two approaches. Radiosurgery is particularly reasonable for poor operative candidates, older patients, bilateral lesions and residual or recurrent tumor.[^53][^1] See Vestibular Schwannoma and Cerebellopontine Angle Tumors.

</details>


<details class="callout callout-question"><summary>Why does adding whole-brain radiotherapy to local treatment of brain metastases matter, and why is it now usually omitted?</summary>

WBRT markedly reduces brain recurrence (Patchell: 70% → 18% after resection; Aoyama: 76.4% → 46.8% at 12 months after SRS) but does **not** improve survival and causes more cognitive decline (N0574). Current guidance therefore favors **SRS alone with close MRI surveillance** for limited metastases, cavity SRS after resection, and hippocampal-avoidance WBRT with memantine when WBRT is needed. Prognosis is estimated with the **Graded Prognostic Assessment** (age, KPS, number of brain metastases, extracranial disease).[^58][^59][^60][^61]

</details>


## See also
- **Related & same-system:** [Arteriovenous Malformations and Other Vascular Malformations](/notes/arteriovenous-malformations-and-other-vascular-malformations/) — AVM, the classic SRS indication; [Meningioma](/notes/meningioma/) — SRS/XRT for residual or aggressive lesions; [Pituitary Adenomas and Sellar Region Tumors](/notes/pituitary-adenomas-and-sellar-region-tumors/) — fractionated SRT for adenomas.

[^1]: Greenberg Handbook of Neurosurgery, §22
[^2]: Focused Neurosurgery, Ch. 18
[^3]: Focused Neurosurgery, Ch. 18, Table 18.1
[^4]: QUANTEC: Lawrence YR et al. Radiation dose-volume effects in the brain. Int J Radiat Oncol Biol Phys 2010;76(3 Suppl):S20–7. [doi:10.1016/j.ijrobp.2009.02.091](<https://doi.org/10.1016/j.ijrobp.2009.02.091>)
[^5]: Stupp R et al. N Engl J Med 2005;352:987–96. [doi:10.1056/NEJMoa043330](<https://doi.org/10.1056/NEJMoa043330>)
[^6]: Optimal timing of radiotherapy following resection of glioblastoma: National Cancer Database analysis. PMC7080722
[^7]: Nelson DF et al. RTOG 83-15. Int J Radiat Oncol Biol Phys 1992;23:9–17. [doi:10.1016/0360-3016(92)90538-s](<https://doi.org/10.1016/0360-3016(92)90538-s>)
[^8]: Calaminus G et al. SIOP CNS GCT 96. Neuro Oncol 2013;15:788–96. [doi:10.1093/neuonc/not019](<https://doi.org/10.1093/neuonc/not019>)
[^9]: QUANTEC: Lawrence YR et al. Int J Radiat Oncol Biol Phys 2010;76(3 Suppl):S20–7. [doi:10.1016/j.ijrobp.2009.02.091](<https://doi.org/10.1016/j.ijrobp.2009.02.091>)
[^10]: Patchell RA et al. JAMA 1998;280:1485–9. [doi:10.1001/jama.280.17.1485](<https://doi.org/10.1001/jama.280.17.1485>)
[^11]: Aoyama H et al. JAMA 2006;295:2483–91. [doi:10.1001/jama.295.21.2483](<https://doi.org/10.1001/jama.295.21.2483>)
[^12]: Focused Neurosurgery, Ch. 18, Table 18.2
[^13]: Brown PD et al. JAMA 2016;316:401–9. [doi:10.1001/jama.2016.9839](<https://doi.org/10.1001/jama.2016.9839>)
[^14]: Gondi V et al. Radiation therapy for brain metastases: an ASTRO clinical practice guideline. Pract Radiat Oncol 2022;12:265–82. PMID 35534352
[^15]: Sperduto PW et al. Int J Radiat Oncol Biol Phys 2008;70:510–4. [doi:10.1016/j.ijrobp.2007.06.074](<https://doi.org/10.1016/j.ijrobp.2007.06.074>)
[^16]: Focused Neurosurgery, Ch. 18, Table 18.3
[^17]: QUANTEC: Kirkpatrick JP et al. Int J Radiat Oncol Biol Phys 2010;76(3 Suppl):S42–9. [doi:10.1016/j.ijrobp.2009.04.095](<https://doi.org/10.1016/j.ijrobp.2009.04.095>)
[^18]: QUANTEC: Lawrence YR et al. 2010
[^19]: Albert NL et al. RANO/EANO PET recommendations. Neuro Oncol 2016;18:1199–208. [doi:10.1093/neuonc/now058](<https://doi.org/10.1093/neuonc/now058>)
[^20]: Levin VA et al. Int J Radiat Oncol Biol Phys 2011;79:1487–95. [doi:10.1016/j.ijrobp.2009.12.061](<https://doi.org/10.1016/j.ijrobp.2009.12.061>)
[^21]: Barnett GH et al. Stereotactic radiosurgery — an organized neurosurgery-sanctioned definition. J Neurosurg 2007;106:1–5. [doi:10.3171/jns.2007.106.1.1](<https://doi.org/10.3171/jns.2007.106.1.1>)
[^22]: Graffeo CS et al. ISRS practice guideline, SM I–II AVM. Neurosurgery 2020;87:442–52. [doi:10.1093/neuros/nyaa004](<https://doi.org/10.1093/neuros/nyaa004>)
[^23]: Shaw E et al. RTOG 90-05. Int J Radiat Oncol Biol Phys 2000;47:291–8. [doi:10.1016/s0360-3016(99)00507-6](<https://doi.org/10.1016/s0360-3016(99)00507-6>)
[^24]: Tsao MN et al. ISRS VS guideline. J Radiosurg SBRT 2017;5:5–24. PMID 29296459
[^25]: Chao ST et al. ISRS brain-metastasis guideline. Neurosurgery 2018;83:345–53. [doi:10.1093/neuros/nyx522](<https://doi.org/10.1093/neuros/nyx522>)
[^26]: University of Pittsburgh, Gamma Knife technical overview
[^27]: McGonigal A et al. ISRS epilepsy review. Epilepsy Res 2017;137:123–31. [doi:10.1016/j.eplepsyres.2017.08.016](<https://doi.org/10.1016/j.eplepsyres.2017.08.016>)
[^28]: Milano MT et al. HyTEC brain tolerance. Int J Radiat Oncol Biol Phys 2021;110:68–86. [doi:10.1016/j.ijrobp.2020.08.013](<https://doi.org/10.1016/j.ijrobp.2020.08.013>)
[^29]: Milano MT et al. HyTEC optic pathways. Int J Radiat Oncol Biol Phys 2021;110:87–99. [doi:10.1016/j.ijrobp.2018.01.053](<https://doi.org/10.1016/j.ijrobp.2018.01.053>)
[^30]: QUANTEC: Mayo C et al. Int J Radiat Oncol Biol Phys 2010;76(3 Suppl):S28–35. [doi:10.1016/j.ijrobp.2009.07.1753](<https://doi.org/10.1016/j.ijrobp.2009.07.1753>)
[^31]: QUANTEC: Mayo C et al. Int J Radiat Oncol Biol Phys 2010;76(3 Suppl):S36–41. [doi:10.1016/j.ijrobp.2009.08.078](<https://doi.org/10.1016/j.ijrobp.2009.08.078>)
[^32]: QUANTEC: Kirkpatrick JP et al. 2010
[^33]: ICRP Publication 118, 2012
[^34]: Graffeo CS et al. ISRS SM I–II AVM guideline. Neurosurgery 2020;87:442–52. [doi:10.1093/neuros/nyaa004](<https://doi.org/10.1093/neuros/nyaa004>)
[^35]: Tsao MN et al. ISRS VS guideline 2017. PMID 29296459
[^36]: Marchetti M et al. ISRS meningioma guideline. Neurosurgery 2020;87:879–90. [doi:10.1093/neuros/nyaa169](<https://doi.org/10.1093/neuros/nyaa169>)
[^37]: Graffeo CS et al. 2020. [doi:10.1093/neuros/nyaa004](<https://doi.org/10.1093/neuros/nyaa004>)
[^38]: Graffeo CS et al. 2020
[^39]: Andrade-Souza YM et al. Neurosurgery 2007;60:443–52. [doi:10.1227/01.NEU.0000255347.25959.D0](<https://doi.org/10.1227/01.NEU.0000255347.25959.D0>)
[^40]: Chao ST et al. ISRS brain-metastasis guideline 2018. [doi:10.1093/neuros/nyx522](<https://doi.org/10.1093/neuros/nyx522>)
[^41]: Souhami L et al. Int J Radiat Oncol Biol Phys 2004;60:853–60. [doi:10.1016/j.ijrobp.2004.04.011](<https://doi.org/10.1016/j.ijrobp.2004.04.011>)
[^42]: Ilyas A et al. Neurosurgery 2018;83:365–76. [doi:10.1093/neuros/nyx502](<https://doi.org/10.1093/neuros/nyx502>)
[^43]: Wolf A et al. Lancet Oncol 2019;20:159–64. [doi:10.1016/S1470-2045(18)30659-4](<https://doi.org/10.1016/S1470-2045(18)30659-4>)
[^44]: Pollock BE et al. Neurosurgery 2001;49:58–64. [doi:10.1097/00006123-200107000-00008](<https://doi.org/10.1097/00006123-200107000-00008>)
[^45]: Flickinger JC et al. Int J Radiat Oncol Biol Phys 2001;51:449–54. [doi:10.1016/s0360-3016(01)01606-6](<https://doi.org/10.1016/s0360-3016(01)01606-6>)
[^46]: Tuleasca C et al. ISRS TN review. J Neurosurg 2019;130:733–57. [doi:10.3171/2017.9.JNS17545](<https://doi.org/10.3171/2017.9.JNS17545>)
[^47]: McGonigal A et al. 2017
[^48]: Greenberg Handbook of Neurosurgery, §23
[^49]: Estcourt LJ et al. BSH guidelines for the use of platelet transfusions. Br J Haematol 2017;176:365–94. [doi:10.1111/bjh.14423](<https://doi.org/10.1111/bjh.14423>)
[^50]: Hall WA. Cancer 1998;82:1749–55. PMID 9576298
[^51]: Laperriere NJ et al. Int J Radiat Oncol Biol Phys 1998;41:1005–11. [doi:10.1016/s0360-3016(98)00159-x](<https://doi.org/10.1016/s0360-3016(98)00159-x>)
[^52]: Barnett GH et al. J Neurosurg 2007
[^53]: Tsao MN et al. ISRS VS guideline 2017
[^54]: Graffeo CS et al. ISRS guideline 2020
[^55]: Albert NL et al. Neuro Oncol 2016
[^56]: Milano MT et al. Int J Radiat Oncol Biol Phys 2021
[^57]: QUANTEC: Mayo C et al. 2010
[^58]: Patchell RA et al. JAMA 1998
[^59]: Aoyama H et al. JAMA 2006
[^60]: Brown PD et al. JAMA 2016
[^61]: Gondi V et al. ASTRO guideline 2022
