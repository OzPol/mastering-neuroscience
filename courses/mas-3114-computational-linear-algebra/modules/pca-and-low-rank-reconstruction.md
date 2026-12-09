---
title: "PCA and low-rank reconstruction"
status: "lesson"
references: ["mit-linear-algebra", "mit-neural-computation"]
---

# PCA and low-rank reconstruction

## Learning objective

Relate singular values of a centered matrix to variance directions and interpret reconstruction error.

## Lesson

Relate singular values of a centered matrix to variance directions and interpret reconstruction error. [\[1\]](#ref-1)[\[2\]](#ref-2)

## Practice

If a data matrix is centered by feature, why does its uncentered mean need to be returned after reconstruction?

<details>
<summary>Check your work</summary>

The low-rank approximation models centered values. Add feature means back to express reconstructed observations in the original coordinates.

</details>

## References

<!-- references:start -->

<a name="ref-1"></a>
**[1]** MIT OpenCourseWare, “[18.06SC Linear Algebra](https://ocw.mit.edu/courses/18-06sc-linear-algebra-fall-2011/)”, 2011.

<a name="ref-2"></a>
**[2]** MIT OpenCourseWare, “[9.40 Introduction to Neural Computation](https://ocw.mit.edu/courses/9-40-introduction-to-neural-computation-spring-2018/pages/syllabus/)”, 2018.

<!-- references:end -->
