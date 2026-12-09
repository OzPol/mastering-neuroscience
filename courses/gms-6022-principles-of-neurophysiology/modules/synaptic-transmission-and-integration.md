---
title: "Synaptic transmission and integration"
status: "lesson"
references: ["openstax-neural-communication", "openstax-synapses", "harvard-networks"]
---

# Synaptic transmission and integration

## Learning objectives

- Trace a chemical synaptic event from presynaptic activity to a postsynaptic conductance change.
- Compare chemical transmission with current flow through an electrical synapse.
- Predict how excitatory and inhibitory inputs change voltage and the membrane time constant.

## Synaptic events and electrical response

At a chemical synapse, presynaptic activity can cause transmitter release. Binding on the receiving cell changes ion conductance directly or through intracellular signaling. In an electrical synapse, coupled cells exchange current through gap junction channels. The timing and direction of an electrical synaptic effect follow the voltage difference and properties of the coupling. [\[1\]](#ref-1)[\[2\]](#ref-2)

A postsynaptic conductance draws the membrane toward its reversal potential. Whether it is excitatory or inhibitory in a particular situation depends on the current voltage, the reversal potential, and the relationship to firing threshold. Increasing conductance also reduces input resistance and, in this simple model, shortens the time constant. An inhibitory conductance can reduce the effect of coincident excitation through this shunting action. [\[2\]](#ref-2)[\[3\]](#ref-3)

## Worked example

Use steady conductances for a single passive compartment. Set leak conductance to 10 nS with reversal −65 mV, excitatory conductance to 2 nS with reversal 0 mV, and inhibitory conductance to 5 nS with reversal −70 mV. The steady voltage is the conductance-weighted average of the three reversals. [\[2\]](#ref-2)[\[3\]](#ref-3)

| Inputs | Steady voltage |
| --- | --- |
| Leak and excitation | −650 / 12 ≈ −54.17 mV |
| Leak, excitation, and inhibition | (−650 − 350) / 17 ≈ −58.82 mV |

For an illustrative threshold of −55 mV, the first steady value exceeds it and the second falls below it. Real synaptic events are transient. Their duration and placement influence whether the membrane actually reaches a firing condition.

## Practice

Replace the inhibitory reversal voltage with −65 mV while keeping its conductance at 5 nS. Predict the new steady voltage and explain why a conductance whose reversal matches rest can still reduce the excitatory response.

<details>
<summary>Check your work</summary>

The voltage becomes (−650 − 325) / 17 ≈ −57.35 mV. When the cell sits at −65 mV this conductance carries no net current. As excitation depolarizes the cell it provides a restoring current, and the added conductance reduces input resistance.

</details>

## References

<!-- references:start -->

<a name="ref-1"></a>
**[1]** OpenStax, “[Behavioral Neuroscience, sec. 2.1, “Neural Communication”](https://openstax.org/books/introduction-behavioral-neuroscience/pages/2-1-neural-communication)”, 2024.

<a name="ref-2"></a>
**[2]** OpenStax, “[Anatomy and Physiology 2e, sec. 12.5, “Communication Between Neurons”](https://openstax.org/books/anatomy-and-physiology-2e/pages/12-5-communication-between-neurons)”, 2022.

<a name="ref-3"></a>
**[3]** Harvard University, “[Fundamentals of Neuroscience, Part 2: Neurons and Networks](https://pll.harvard.edu/course/fundamentals-neuroscience-part-2-neurons-and-networks)”.

<!-- references:end -->
