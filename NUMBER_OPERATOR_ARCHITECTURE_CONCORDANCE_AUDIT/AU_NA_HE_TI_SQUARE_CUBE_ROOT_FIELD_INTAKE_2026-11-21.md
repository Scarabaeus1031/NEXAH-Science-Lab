# AU–NA–HE–TI · Square / Cube / Root Field Intake

Status: `DOCUMENTARY_INTAKE / EXISTING_IDENTITY_EXTENSION / NOT_ACTIVE`  
Date: `2026-11-21`  
Authority: Owner-selected source review under `STRUCTURE_FREEZE`  
Reuses: `A0:ROOTROOM_CODON_ORIENTATION_RETURN:V1`,
`a0.au-na-he-ti-reference/1`, `ART:A0:MATHEMATICAL_JOINTS`,
`MOD:NUMBER_VIEW_SUITE`

## Decision

The supplied image series is large enough to retain as one historical source
cluster, but it must not be imported as one undifferentiated mechanism. Its
reusable core is a four-lens comparison over one declared number carrier:

```text
PRODUCT TABLE  ->  SQUARE / CUBE READ  ->  PRIME OVERLAY  ->  ROOT METRIC
       exact             exact view          exact label       exact scale
```

The proposed 3D cube and 2D prime display are two projections of the same
record. They do not create separate number identities. Lilith, Saddle,
Tachyon, Schumann, Möbius, Fibonacci, Zahnrad and Rootroom remain historical
display labels unless a separate carrier, map, comparator and return contract
is supplied.

No new Navigator identity, Study, Family, evidence class or publication is
created by this intake.

## 1. Exact arithmetic that can be retained

### 1.1 Multiplication carrier

The first plate is the exact product table

```text
M(b,m) = b m,
b in {23,24,25},
m in {31,32,33,34}.
```

All twelve displayed cells are correct. The axis labels also provide a useful
prime/composite test surface: `23` and `31` are prime; `24,25,32,33,34` are
composite. Every product cell is composite. Prime status must therefore be an
axis or factor annotation, not a claim that the heatmap cells are primes.

### 1.2 Two declared quotient views

The frequency plate is arithmetically reconstructed by

```text
f_180(b) = 180 / b
f_780(b) = 780 / b
```

for `b in {23,24,25}`:

| b | 180/b | 780/b |
|---:|---:|---:|
| 23 | 7.8260869565… | 33.9130434783… |
| 24 | 7.5 | 32.5 |
| 25 | 7.2 | 31.2 |

The nearby `7.83 Hz` label is numerically close to `180/23`, but the image
does not establish a physical Schumann-resonance mechanism. `Hz` is not
licensed merely by division of dimensionless integers.

### 1.3 Square / cube projection

The `63.x` plates are consistent with the declared dimensionless views

```text
S_r(x) = x^2 / r
C_r(x) = x^3 / r,
r in {1836,1729}.
```

The view is mathematically valid once `x`, `r` and units are declared. The
almost horizontal traces over `x=63.1,63.2,63.3` are a consequence of the
narrow input interval, not evidence of resonance. The polar plate places the
same scalar readings at one angle and therefore adds a coordinate display,
not another invariant.

The retained integer ledger is

```text
1729 = 7 * 13 * 19 = 1^3 + 12^3 = 9^3 + 10^3
1836 = 2^2 * 3^3 * 17
1836 - 1729 = 107
```

### 1.4 Root metric

The scientifically clean fine-scale register is

```text
x_k = sqrt(k)
Delta_k = sqrt(k+1) - sqrt(k)
        = 1 / (sqrt(k+1) + sqrt(k)).
```

This gives the user's “feine Abstände” an exact meaning: adjacent square-root
markers become closer as `k` grows. The plates using
`sqrt(2), sqrt(3), sqrt(5), sqrt(6), sqrt(7), sqrt(8), sqrt(10)` can therefore
be rebuilt as one metric ruler. `sqrt(149) = 12.2065556157…`; any drawing that
places it near `y=4` or only as an unscaled caption must be classified as a
layout sketch rather than a metric plot.

### 1.5 Root triangle and mirror

The right triangle with legs `sqrt(3)` and `sqrt(7)` has

```text
tan(beta) = sqrt(7) / sqrt(3)
beta = atan(sqrt(7/3)) = 56.789089… degrees.
```

Reflection of `(0,sqrt(7))` across the x-axis to `(0,-sqrt(7))` is an exact
geometric mirror. The names “Lilith” or “Shadow” may label that view, but the
reflection itself is the standard map `(x,y) -> (x,-y)`.

## 2. Recommended instrument contract

### Carrier

```text
N = {
  bases: [23,24,25],
  multipliers: [31,32,33,34],
  references: [1729,1836],
  roots: [2,3,5,6,7,8,10,149]
}
```

### Views

1. **Square / product view (2D):** heatmap `M(b,m)=bm`, with prime/composite
   axis badges and exact factorization on selection.
2. **Cube-N view (3D):** a lattice address `(i,j,k)` with a declared 3D-to-2D
   projection matrix. The displayed point must retain its original address.
3. **Square / cube comparator:** `S_r(x)` and `C_r(x)` with selectable
   reference `r`; no frequency unit unless a dimensional source is supplied.
4. **Root ruler:** exact `sqrt(k)` positions and adjacent gaps `Delta_k`.
5. **Mirror / projection view:** the same coordinate record before and after a
   declared reflection or projection; 2D and 3D returns are compared without
   identity collapse.

### Minimum record

Every interaction should return

```text
source_number
source_address
operation
parameters
view_dimension
projected_coordinate
prime_status
factorization
root_value_or_null
inverse_or_residual
```

This is the useful intake: one carrier, several typed reads, and an explicit
return to the source address.

## 3. Plate disposition

| Plates | Intake role | Disposition |
|---|---|---|
| 1 | exact `3 x 4` product grid | `REBUILD_AS_CORE_VIEW` |
| 2 | `180/b`, `780/b` quotient comparison | `REBUILD_WITH_UNIT_GUARD` |
| 3–4 | square/cube quotient and polar projection | `REBUILD_AS_COMPARATOR`; polar is view-only |
| 5–16 | 2D/3D triangle, saddle, mirror and overlay sketches | `VISUAL_VOCABULARY`; coordinates must be re-declared |
| 17–19, 22–24, 27 | root rulers, root fields and ghost grids | `REBUILD_ROOT_METRIC`; correct scale errors |
| 20–21 | elementary triangle / barycentric coordinate views | `OPTIONAL_GEOMETRY_VIEW` |
| 25–26 | exact `sqrt(3)`/`sqrt(7)` triangle and reflection | `REBUILD_AS_CONTROL` |

## 4. Source pins

The images remain in the Owner's Photos Library. This intake records hashes
without copying the photo-library derivatives into the repository.

| # | File stem | SHA-256 |
|---:|---|---|
| 1 | `BC637792…` | `2ab472ea2621cf08782b83879daa6ab3ff3808b2a67084dd494537233ce88c0d` |
| 2 | `568865B7…` | `8e623f9443b7af4563b766771018ebd6d42e16bc90fa83a4cbe98ac1e2fab4f1` |
| 3 | `36164C8A…` | `c7916395a92d41c3a409d16408a06fd3899a0427cc36b82dc1839ae1f236a287` |
| 4 | `3DCF159D…` | `9328747efc1cb5ae3555df15e5cddcc4c315e36d56dacf68663476969d687186` |
| 5 | `3BE62503…` | `287335eca930f6e398bb6ad37d5a6e39f08345185d6d319127bf061380e1202f` |
| 6 | `C153AFA2…` | `3c52ec7581850c3790b2210ed43ffb8348ddfaa24daa4d55aab78513f61e9a26` |
| 7 | `067F6F45…` | `360934f9cdc561464ebba81fcb8204ab7688a97ee79c58bca10fb19d7e7be574` |
| 8 | `D4C73F31…` | `7815f0209942275a14c60e88140675588fce940fa59b40cc7b27d25c887b6d4e` |
| 9 | `C01E2B36…` | `83892fb7c8a6e81245715bbcf5ef364a90818345ecab91da9a499cc8c10127c6` |
| 10 | `453F9BD6…` | `d13f95f9065a21e47902f5dfbe9cb04d2f5918ef52a54a188545dbb2edf5cba3` |
| 11 | `33BD0698…` | `a922470f282c1301721bf3e3a930f4362f5ca6d5c06aac87cc5d598ae20b68c5` |
| 12 | `8BE6D8B1…` | `3f0f113239f64b5eb0ca48838624940abcc38921819f3b58a223797c0cd38ae0` |
| 13 | `92D869B1…` | `be7aad6b0fe373a07d20fcd6719e6d69b4d23410d0b895baf2e84cdfbd1fd7d4` |
| 14 | `3629F493…` | `e9671d320c4ee212f5ae19d280812c98ddeb853b903b697b735381c561ea451d` |
| 15 | `9A8E71F5…` | `7a30795b401097cf0052168b6548cba71c673a0f8645534b9128f3a6a964ae2e` |
| 16 | `A68713CC…` | `12611894417fb82cb304940e377eb96095c7a32fe85e21f89126104a23b270a8` |
| 17 | `4E90294A…` | `4ef82362802fbc41f49ce15a5ee506edb1a34722fb4238fc66e7a7aa8695ead7` |
| 18 | `70A46B71…` | `f7dad2a3a86c02a2e35a7d8b1a5f03cc224613bdabe55fb00a75d8790399bcd1` |
| 19 | `6EC739BD…` | `30ae1ee4808016475922306bd6612ecf1bae3dd070f246cae54d1e0bdfbba037` |
| 20 | `F9DA9544…` | `71a2242edf538395e8c93a6687fddbf6dd304117187dc4d8263e2c240660491d` |
| 21 | `34BF0A1C…` | `9cf22cf9c04f16a8653341b9458bb0001d88155f5d5184dffc6c14f79332b12e` |
| 22 | `0A3B7574…` | `10e7d95d7aa8154183b49bf1b5a1446bd2beaa8a4a115bc2f873d6abfa8ebedf` |
| 23 | `7372F5A1…` | `c9ae70a115383e92b55081b8a24751c2a5aade340d0194b1971eaea687e695ee` |
| 24 | `0A7DE272…` | `e496431fbc287c461dfd790f5d51cee900f95806cd307b7ea47b251f7c31aed2` |
| 25 | `49101579…` | `4e18a0f3c59ade5cb3a553410e367ba10e4f23ab6cffd181c113d5104cf60b37` |
| 26 | `90A148B8…` | `034e7e8d0fcc223a4aaab1b46acd8938527f6fc4e741a4b0b99eb7fdf0071611` |
| 27 | `64E693A3…` | `d7b252f2311c814bd7970cfe62711cd9b799d45b6c060977242ae0931d2300df` |

## 5. Existing-source match and duplicate guard

The cluster extends the existing AU–NA–HE–TI reference asset and the
Rootroom/Codon source-bound lens. It also meets the already registered Root-8
/ Gamma / Root-7 comparator. Therefore the next implementation should be a
new view inside the existing A0 Number View / Rootroom family, not a second
Rootroom authority and not an automatic import of the historical plates.

The existing `A0_ROOTROOM_CODON_ORIENTATION_RETURN.html` currently covers a
five-station carrier and the `sqrt(8)`/`sqrt(7)` comparator. It does not yet
cover the product heatmap, prime-axis overlay, general square/cube quotient or
adjacent-root-gap ruler. Those four items are the actual implementation gap.

## 6. Claim boundary and next permitted action

Permitted next action under the current freeze:

1. prepare a small deterministic model for `M`, `S_r`, `C_r`, prime status,
   factorization and `Delta_k`;
2. prepare tests for the exact values and 2D/3D address preservation;
3. add a read-only lens to the existing A0 Number View / Rootroom surface;
4. retain all historical labels behind a visible `SOURCE VOCABULARY` boundary.

Not permitted by this intake: scientific activation, frequency or Schumann
claims, tachyon physics, a new Rootroom identity, a new AU–NA–HE–TI Family,
evidence promotion, publication or deployment.

## 7. Engineering return · 2026-11-21

The first permitted implementation is now present inside the existing A0
Rootroom instrument as the **Source–Operator–Return Bench**. It adds:

- exact `713`, `820` and `140` derivation fixtures;
- explicit separation of equal arrival, operator and source address;
- the adjacent-root-gap ruler for `k=2..10`;
- a declared three-coordinate address view and lossy 2D projection;
- exact Return by retained `record_id`;
- mirror and unit guards;
- hash-bound NEXAH-CODEX, NEXAH Core and Owner-visual provenance.

Engineering verification: `37 PASS / 0 FAIL`; the pre-existing Rootroom CODON
suite also remains `PASS`. This is a source-bound engineering result, not a
scientific activation or evidence promotion.

## 8. Primecube return · 2026-11-21

The second permitted implementation is the standalone A0 Owner-staging view
`A0_BOOK/A0_PRIMECUBE_GAP_FOLD_LAB.html`, linked back into the existing
Rootroom Source–Operator–Return Bench. It reuses `MOD:NUMBER_VIEW_SUITE` and
`ART:A0:MATHEMATICAL_JOINTS`; it creates no Navigator identity or relation.

The implementation corrects the supplied prototype narrative against a
complete finite census over `1..1111`:

```text
186 primes
40 twin pairs
32 standard triplets
5 standard quadruplets
42 superprimes
```

Its 3D carrier is the exact row-major address
`n = 1 + x + 11y + 121z` in a declared `11×11×10` box. The `661→809` fold is
labelled as a view transform across a twin-cluster gap, not a prime-free gap or
physical hinge. Eighteen primes remain visible inside the interval. All views
retain `n` and return exactly to the source address.

## 9. Typed H-Record return · 2026-11-21

The Primecube surface now also exposes a source-bound H-Record crosswalk for
`787 → 797 → 809 → 811`. It reuses the same `MOD:NUMBER_VIEW_SUITE` identity
and introduces no Navigator graph delta.

The crosswalk keeps source number, prime rank, Base-11 cube address, exact
five- and six-Dice Base-6 address, and SHA-256 provenance as separate typed
registers. All four selected primes occupy carrier layer `z=6`; their ranks
are exactly `138..141`. The Dice encodings return exactly to the retained
source integer. `5+6+6=17` is recorded only as a declared view inventory, and
the `787↔7.83` reading is explicitly non-identical without an operator.

Engineering verification: `132 PASS / 0 FAIL`. The fourteen Owner visual
witnesses are pinned by SHA-256 in the existing binding. This extends the
existing engineering surface; it does not activate research, promote evidence
or authorize publication.

