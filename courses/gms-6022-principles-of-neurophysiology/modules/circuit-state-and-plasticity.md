---
title: "Circuit state and plasticity"
status: "lesson"
references: ["openstax-neural-circuits", "uf-neurophysiology", "mit-computational-neuroscience"]
---

# Circuit state and plasticity

## Learning objectives

- Relate a circuit’s response to its recent activity and neuromodulatory state.
- Compute the behavior of a simple use-dependent synapse across repeated inputs.
- Identify a measurement or control that could distinguish competing explanations of a changing synaptic response.

## Context-dependent signaling

The same input can trigger a different response when recent spikes change channel availability, synaptic resources, or network feedback. Neuromodulators can further change gain or excitability. Circuit models help specify which variables are sufficient to explain a response and which proposed mechanisms warrant measurement. [\[1\]](#ref-1)[\[2\]](#ref-2)[\[3\]](#ref-3)

Short-term depression is a reduction in synaptic response during repeated activation. One model represents a resource fraction r just before each spike. A spike releases a fraction u of what is available. The remaining resources recover exponentially toward one before the next spike. This model provides a prediction for responses across input intervals. Depletion and recovery are model assumptions that should be compared with alternative mechanisms. [\[2\]](#ref-2)[\[3\]](#ref-3)

## Worked example

Let r start at 1, release fraction u be 0.4, and the interval allow half the missing resource to recover. The first response is 0.4 and leaves 0.6. Recovery puts the fraction at 0.8 before the second spike, so its response is 0.32. After the second release, 0.48 remains. Recovery to 0.74 gives a third response of 0.296.

```text
response[n] = u * r[n]
r_after = (1 - u) * r[n]
r[n + 1] = 1 - (1 - r_after) * exp(-interval / recovery_time_constant)
```

## Practice

Lengthen the interval so that 75% of the missing resource recovers. Compute the first two responses. Then propose a measurement that would help distinguish reduced transmitter release from a change in postsynaptic receptor responsiveness.

<details>
<summary>Check your work</summary>

The first response is 0.4. The release leaves 0.6, so 75% recovery restores 0.3 and gives a resource fraction of 0.9. The second response is 0.36. A response to controlled activation of postsynaptic receptors or an independent measure of presynaptic release could provide additional evidence about the mechanism.

</details>

## References

<!-- references:start -->

<a name="ref-1"></a>
**[1]** OpenStax, “[Behavioral Neuroscience, sec. 2.2, “Neural Circuits”](https://openstax.org/books/introduction-behavioral-neuroscience/pages/2-2-neural-circuits)”, 2024.

<a name="ref-2"></a>
**[2]** University of Florida Department of Neuroscience, “[GMS 6022 Principles of Neurophysiology](https://neuroscience.ufl.edu/wordpress/files/2026/03/GMS-6022-Neurophys-Fall2025-AlvinaMarciante.pdf)”, 2025.

<a name="ref-3"></a>
**[3]** MIT OpenCourseWare, “[9.29J Introduction to Computational Neuroscience](https://ocw.mit.edu/courses/9-29j-introduction-to-computational-neuroscience-spring-2004/pages/syllabus/)”, 2004.

<!-- references:end -->
