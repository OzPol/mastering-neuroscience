---
title: "Neural time series and dependence"
status: "lesson"
references: ["mit-neural-computation", "mit-brain-statistics"]
---

# Neural time series and dependence

## Learning objective

Identify temporal autocorrelation, smoothing, and cross-validation boundaries in neural data.

## Lesson

Identify temporal autocorrelation, smoothing, and cross-validation boundaries in neural data. Adjacent windows can leak information. [\[1\]](#ref-1)[\[2\]](#ref-2)

## Practice

What split tests generalization across independent recording sessions rather than across windows of the same session?

<details>
<summary>Check your work</summary>

Hold entire sessions apart. Preserve chronological or group boundaries relevant to the intended deployment.

</details>

## References

<!-- references:start -->

<a name="ref-1"></a>
**[1]** MIT OpenCourseWare, “[9.40 Introduction to Neural Computation](https://ocw.mit.edu/courses/9-40-introduction-to-neural-computation-spring-2018/pages/syllabus/)”, 2018.

<a name="ref-2"></a>
**[2]** MIT OpenCourseWare, “[9.07 Statistics for Brain and Cognitive Science](https://ocw.mit.edu/courses/9-07-statistics-for-brain-and-cognitive-science-fall-2016/pages/syllabus/)”, 2016.

<!-- references:end -->
