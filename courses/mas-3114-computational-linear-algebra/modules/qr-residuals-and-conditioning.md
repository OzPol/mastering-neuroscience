---
title: "QR, residuals, and conditioning"
status: "lesson"
references: ["mit-linear-algebra"]
---

# QR, residuals, and conditioning

## Learning objective

Distinguish an algorithmic fit from the inherent sensitivity of the data.

## Lesson

Distinguish an algorithmic fit from the inherent sensitivity of the data. Orthogonal factorizations avoid explicitly forming normal equations. [\[1\]](#ref-1)

## Practice

Why can forming XᵀX make conditioning worse than working directly with X?

<details>
<summary>Check your work</summary>

For full-column-rank X, the 2-norm condition number of XᵀX is the square of that of X.

</details>

## References

<!-- references:start -->

<a name="ref-1"></a>
**[1]** MIT OpenCourseWare, “[18.06SC Linear Algebra](https://ocw.mit.edu/courses/18-06sc-linear-algebra-fall-2011/)”, 2011.

<!-- references:end -->
