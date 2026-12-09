---
title: "Active conductances and spike propagation"
status: "lesson"
references: ["openstax-neural-signaling", "uf-neurophysiology", "mit-neuroscience"]
---

# Active conductances and spike propagation

## Learning objectives

- Use conductance and driving force to determine the direction and size of an ionic current.
- Explain how activation, inactivation, and delayed feedback shape a spike and its refractory period.
- Distinguish a local voltage change from a propagating action potential.

## Voltage-dependent feedback

With outward current defined as positive, the current through an open conductance is the conductance multiplied by membrane voltage minus the channel’s reversal potential. Conductance sets the scale, and driving force sets the sign. For a typical neuron, depolarization recruits sodium conductance and inward current reinforces the depolarization. Inactivation of sodium channels and delayed potassium activation then favor repolarization. The time courses of those gates shape spike width and how soon another spike can occur. [\[1\]](#ref-1)[\[2\]](#ref-2)

Axial current from an active region charges neighboring membrane. If that region reaches a firing condition, it regenerates the signal through its own channels. Myelin changes current loss and membrane capacitance along covered segments. Excitable nodes regenerate the spike between those segments. [\[1\]](#ref-1)[\[3\]](#ref-3)

## Worked example

Consider one instant at −40 mV with a sodium reversal potential of +60 mV and a potassium reversal potential of −80 mV. Let sodium conductance be 2 nS and potassium conductance 4 nS. A nanosiemens times a millivolt gives a picoampere.

| Current | Calculation | Direction |
| --- | --- | --- |
| Sodium | 2 × (−40 − 60) = −200 pA | Inward |
| Potassium | 4 × (−40 + 80) = +160 pA | Outward |
| Sum of these two currents | −40 pA | Inward |

If these were the only membrane currents at that instant, the net inward current would depolarize the compartment. Predicting the full spike requires updated conductances and voltage over time. [\[2\]](#ref-2)

## Practice

Repeat the calculation with potassium conductance doubled. Explain the predicted direction of the voltage change, holding the other quantities fixed for this instant.

<details>
<summary>Check your work</summary>

Potassium current becomes +320 pA. The two currents sum to +120 pA outward, which drives repolarization at that instant. The exercise holds the channel states fixed for one instant. Their changing states determine the voltage trajectory.

</details>

## References

<!-- references:start -->

<a name="ref-1"></a>
**[1]** OpenStax, “[Behavioral Neuroscience, sec. 2.4, “Mechanisms of Neural Signaling”](https://openstax.org/books/introduction-behavioral-neuroscience/pages/2-4-mechanisms-of-neural-signaling)”, 2024.

<a name="ref-2"></a>
**[2]** University of Florida Department of Neuroscience, “[GMS 6022 Principles of Neurophysiology](https://neuroscience.ufl.edu/wordpress/files/2026/03/GMS-6022-Neurophys-Fall2025-AlvinaMarciante.pdf)”, 2025.

<a name="ref-3"></a>
**[3]** MIT OpenCourseWare, “[9.01 Neuroscience Topics and Readings](https://ocw.mit.edu/courses/9-01-introduction-to-neuroscience-fall-2007/pages/readings/)”, 2007.

<!-- references:end -->
