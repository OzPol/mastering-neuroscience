---
title: "Ion gradients and passive membranes"
status: "lesson"
references: ["openstax-bioelectricity", "harvard-neuron", "openstax-python"]
---

# Ion gradients and passive membranes

## Learning objectives

- Explain how concentration and voltage gradients determine the direction of ion movement.
- Predict the steady-state and transient response of a passive membrane to a current step.
- Distinguish the resistance–capacitance model of one compartment from a model that includes spatial spread.

## From ion gradients to voltage

A selective channel lets an ion move down its electrochemical gradient. At the ion’s equilibrium potential, the electrical and concentration gradients balance. The Nernst equation predicts that voltage for one ion at a stated temperature. A cell with several permeant ions generally has a resting voltage influenced by multiple conductances. A reversal potential describes the voltage at which the current through the channel or mixture of channels changes sign. [\[1\]](#ref-1)[\[2\]](#ref-2)

The lipid membrane separates charges and behaves approximately like a capacitor. Open channels provide conductance across that membrane. For a passive, isopotential compartment, the first-order model is

```text
C dV/dt = (E_leak - V)/R + I
tau = R C
V_infinity = E_leak + I R
```

Here positive applied current gives a depolarizing drive. Starting at the leak equilibrium voltage, the membrane completes about 63% of its step response at one time constant. Spatial cable models add axial current between compartments, which accounts for attenuation and delay along a dendrite. [\[1\]](#ref-1)[\[2\]](#ref-2)

## Worked example

Start at −65 mV with R = 100 MΩ, C = 100 pF, and a +200 pA step. The time constant is 10 ms. The steady change is +20 mV, so the steady voltage is −45 mV. At 10 ms the change is about 12.64 mV, giving −52.36 mV. These parameters describe a passive model. A real membrane may recruit voltage-gated conductances over that voltage range. [\[2\]](#ref-2)

## Python practice

Run the model and compare the analytic response with values sampled from a simulated trace. The OpenStax Python reading provides background for readers who want to review the programming workflow. [\[3\]](#ref-3)

```python
from math import exp

rest_mv = -65.0
resistance_mohm = 100.0
capacitance_pf = 100.0
current_pa = 200.0

tau_ms = resistance_mohm * capacitance_pf / 1000.0
step_mv = current_pa * resistance_mohm / 1000.0
for time_ms in (0.0, 5.0, 10.0, 30.0):
    voltage_mv = rest_mv + step_mv * (1.0 - exp(-time_ms / tau_ms))
    print(f"{time_ms:4.0f} ms: {voltage_mv:7.2f} mV")
```

Double the capacitance and keep resistance and current fixed. Predict the new time constant, steady voltage, and voltage at 10 ms before running the model.

<details>
<summary>Check your work</summary>

The time constant becomes 20 ms. The steady voltage remains −45 mV because resistance and current are unchanged. At 10 ms the membrane has completed about 39% of the step, giving approximately −57.13 mV.

</details>

## References

<!-- references:start -->

<a name="ref-1"></a>
**[1]** OpenStax, “[Behavioral Neuroscience, sec. 2.3, “Principles of Bioelectricity”](https://openstax.org/books/introduction-behavioral-neuroscience/pages/2-3-principles-of-bioelectricity)”, 2024.

<a name="ref-2"></a>
**[2]** Harvard University, “[Fundamentals of Neuroscience, Part 1: The Electrical Properties of the Neuron](https://pll.harvard.edu/course/fundamentals-neuroscience-part-1-electrical-properties-neuron)”.

<a name="ref-3"></a>
**[3]** OpenStax, “[Python Programming, sec. 1.1, “Background”](https://openstax.org/books/introduction-python-programming/pages/1-1-background)”, 2024.

<!-- references:end -->
