---
title: "Neural decoding and session shift"
status: "lesson"
references: ["mit-neural-computation", "stanford-learning"]
---

# Neural decoding and session shift

## Learning objective

Evaluate decoder performance using independent sessions or subjects, with explicit uncertainty and baseline comparison.

## Lesson

Evaluate decoder performance using independent sessions or subjects, with explicit uncertainty and baseline comparison. [\[1\]](#ref-1)[\[2\]](#ref-2)

## Practice

Why can a random split of adjacent data windows overstate decoder performance?

<details>
<summary>Check your work</summary>

Windows can overlap or share session-specific patterns. Group-based splits test transfer beyond these dependencies.

</details>

## References

<!-- references:start -->

<a name="ref-1"></a>
**[1]** MIT OpenCourseWare, “[9.40 Introduction to Neural Computation](https://ocw.mit.edu/courses/9-40-introduction-to-neural-computation-spring-2018/pages/syllabus/)”, 2018.

<a name="ref-2"></a>
**[2]** G. James, D. Witten, T. Hastie, R. Tibshirani, and J. Taylor, “[An Introduction to Statistical Learning with Applications in Python](https://www.statlearning.com/)”, 2023.

<!-- references:end -->
