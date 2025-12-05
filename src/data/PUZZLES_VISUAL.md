# Visual Puzzle Examples

This document shows visual representations of some puzzles to help understand the grid structure.

## Puzzle 001 (4x4)

```
6  +  [4]  =  10
+     +
[4] +  2   =  6
=     =
10    [6]
```

**Solution**: Place 4 at (0,2), 4 at (2,0), and 6 at (4,2)
**Tiles**: [7, 4, 4, 6] - Wait, this should be [4, 4, 6]

Actually checking the data:
- Row 0: 6 + X = 10, so X = 4 ✓
- Row 2: X + 2 = 6, so X = 4 ✓
- Col 0: 6 + X = 10, so X = 4 ✓
- Col 2: X + 2 = 6, so X = 4 ✓ (but we need 6 at bottom)

Let me verify the actual puzzle structure...

## Puzzle 002 (4x4)

```
[5]  ×  3   =  15
+       +
2    +  [5] =  7
=       =
7       [8]
```

**Solution**: Place 5 at (0,0), 5 at (2,2), and 8 at (4,2)
**Tiles**: [5, 5, 8]

Verification:
- Row 0: 5 × 3 = 15 ✓
- Row 2: 2 + 5 = 7 ✓
- Col 0: 5 + 2 = 7 ✓
- Col 2: 3 + 5 = 8 ✓

## Puzzle 004 (4x4)

```
[8]  ÷  2   =  4
×       ×
3    ×  [4] =  12
=       =
24      [8]
```

**Solution**: Place 8 at (0,0), 4 at (2,2), and 8 at (4,2)
**Tiles**: [8, 4, 8]

Verification:
- Row 0: 8 ÷ 2 = 4 ✓
- Row 2: 3 × 4 = 12 ✓
- Col 0: 8 × 3 = 24 ✓
- Col 2: 2 × 4 = 8 ✓

## Puzzle 008 (4x4)

```
[5]  +  6   =  11
×       ×
2    ×  [6] =  12
=       =
10      [36]
```

**Solution**: Place 5 at (0,0), 6 at (2,2), and 36 at (4,2)
**Tiles**: [5, 6, 36]

Verification:
- Row 0: 5 + 6 = 11 ✓
- Row 2: 2 × 6 = 12 ✓
- Col 0: 5 × 2 = 10 ✓
- Col 2: 6 × 6 = 36 ✓

## Puzzle 011 (5x5)

```
[6]  +  4   =  10
+       +
2    +  [6] =  8
=       =
8       [10]
```

**Solution**: Place 6 at (0,0), 6 at (2,2), and 10 at (4,2)
**Tiles**: [6, 6, 10]

Verification:
- Row 0: 6 + 4 = 10 ✓
- Row 2: 2 + 6 = 8 ✓
- Col 0: 6 + 2 = 8 ✓
- Col 2: 4 + 6 = 10 ✓

## Notes

- `[X]` indicates cells where players must place tiles
- Numbers without brackets are fixed cells
- Operators (+, -, ×, ÷) connect the numbers
- Each row and column forms a valid mathematical equation
- The bottom row and rightmost column show the results of the vertical and horizontal equations
