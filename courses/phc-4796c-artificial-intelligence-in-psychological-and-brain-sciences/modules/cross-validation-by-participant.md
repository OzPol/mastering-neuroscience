---
title: "Cross-validation by participant"
status: "lesson"
references: ["stanford-learning", "mit-neural-computation"]
---

# Cross-validation by participant

## Learning objective

Define the unit that must generalize and keep related neural or behavioral segments together across splits.

## Lesson

Define the unit that must generalize and keep related neural or behavioral segments together across splits. [\[1\]](#ref-1)[\[2\]](#ref-2)

## Practice

If many epochs come from the same participant, which split tests performance for a new person?

<details>
<summary>Check your work</summary>

A participant-level split. Keep all epochs for each person in one fold.

</details>

## References

<!-- references:start -->

<a name="ref-1"></a>
**[1]** G. James, D. Witten, T. Hastie, R. Tibshirani, and J. Taylor, “[An Introduction to Statistical Learning with Applications in Python](https://www.statlearning.com/)”, 2023.

<a name="ref-2"></a>
**[2]** MIT OpenCourseWare, “[9.40 Introduction to Neural Computation](https://ocw.mit.edu/courses/9-40-introduction-to-neural-computation-spring-2018/pages/syllabus/)”, 2018.

<!-- references:end -->
