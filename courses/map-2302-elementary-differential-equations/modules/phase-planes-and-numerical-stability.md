---
title: "Phase planes and numerical stability"
status: "lesson"
references: ["mit-ode", "mit-computational-neuroscience"]
---

# Phase planes and numerical stability

## Learning objective

Relate eigenvalues or vector fields to trajectory behavior and identify numerical artifacts from unsuitable steps.

## Lesson

Relate eigenvalues or vector fields to trajectory behavior and identify numerical artifacts from unsuitable steps. [\[1\]](#ref-1)[\[2\]](#ref-2)

## Practice

A stable continuous decay oscillates and grows in explicit Euler at a large step. What check is useful?

<details>
<summary>Check your work</summary>

Reduce the step, compare with an analytic or more stable reference, and inspect the discrete multiplier against the stability interval.

</details>

## References

<!-- references:start -->

<a name="ref-1"></a>
**[1]** MIT OpenCourseWare, “[18.03SC Differential Equations](https://ocw.mit.edu/courses/18-03sc-differential-equations-fall-2011/)”, 2011.

<a name="ref-2"></a>
**[2]** MIT OpenCourseWare, “[9.29J Introduction to Computational Neuroscience](https://ocw.mit.edu/courses/9-29j-introduction-to-computational-neuroscience-spring-2004/pages/syllabus/)”, 2004.

<!-- references:end -->
