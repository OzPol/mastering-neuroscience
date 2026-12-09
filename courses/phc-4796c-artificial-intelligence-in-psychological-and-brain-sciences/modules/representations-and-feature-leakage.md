---
title: "Representations and feature leakage"
status: "lesson"
references: ["stanford-learning", "uf-ai-neuroscience"]
---

# Representations and feature leakage

## Learning objective

Compare input features that reflect the construct with those revealing evaluation labels indirectly.

## Lesson

Compare input features that reflect the construct with those revealing evaluation labels indirectly. Group transforms by training split. [\[1\]](#ref-1)[\[2\]](#ref-2)

## Practice

A normalization step sees data from both train and test during fitting. Why is that a risk?

<details>
<summary>Check your work</summary>

It lets test distribution information affect the trained procedure. Fit transformations on training data and apply them without refitting to held-out data.

</details>

## References

<!-- references:start -->

<a name="ref-1"></a>
**[1]** G. James, D. Witten, T. Hastie, R. Tibshirani, and J. Taylor, “[An Introduction to Statistical Learning with Applications in Python](https://www.statlearning.com/)”, 2023.

<a name="ref-2"></a>
**[2]** University of Florida, “[PHC 4796C Artificial Intelligence in Psychological and Brain Sciences](https://phhp.ufl.edu/wordpress/files/2025/01/PHC4796C_Syllabus_2025-edition-1.pdf)”, 2025.

<!-- references:end -->
