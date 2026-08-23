"use strict";
// 犬・猫の年齢 → 人間年齢 換算
//
// 【通説（目安）】各種ペット保険会社・獣医師監修記事で広く紹介されている換算の一例。
//   個体差・品種差が大きく、正式な基準ではない（出典: アニコム損保「犬との暮らし大百科」、
//   SBIペット少額短期保険、いぬなび 等の獣医師監修記事を要約）。
//   - 猫・小型犬・中型犬: 1歳=15歳、2歳=24歳、以降は1年ごとに+4歳
//   - 大型犬: 1歳=15歳、2歳=19歳、以降は1年ごとに+7歳
//     （大型犬は成長が早い一方で老化も早く進むとされるための区分）
//
// 【近年の研究（参考値）】
//   Wang et al. 2020, Cell Systems（UCSD）"Quantitative Translation of Dog-to-Human
//   Aging by Conserved Remodeling of the DNA Methylome"。ラブラドール・レトリバーの
//   DNAメチル化パターンとヒトの加齢パターンを比較して導かれた対数式。
//   human_age = 16 * ln(dog_age) + 31 　※1歳未満は適用外
//
// どちらも目安であり、実際の健康状態・老化の進み方には個体差・品種差がある。
// 体調が気になる場合の判断はできないので、その場合は動物病院に相談すること（本モジュールの範囲外）。

const ANCHORS = {
  cat: { points: [[0, 0], [1, 15], [2, 24]], perYear: 4 },
  small: { points: [[0, 0], [1, 15], [2, 24]], perYear: 4 },
  medium: { points: [[0, 0], [1, 15], [2, 24]], perYear: 4 },
  large: { points: [[0, 0], [1, 15], [2, 19]], perYear: 7 },
};

function convWithAnchors(age, key) {
  if (typeof age !== "number" || !Number.isFinite(age) || age < 0) {
    throw new Error(`invalid age: ${age}`);
  }
  const { points, perYear } = ANCHORS[key];
  for (let i = 0; i < points.length - 1; i++) {
    const [x0, y0] = points[i], [x1, y1] = points[i + 1];
    if (age >= x0 && age <= x1) return y0 + (y1 - y0) * (age - x0) / (x1 - x0);
  }
  const [lastX, lastY] = points[points.length - 1];
  return lastY + (age - lastX) * perYear;
}

// size: "small" | "medium" | "large"
const convDog = (age, size) => convWithAnchors(age, size);
const convCat = age => convWithAnchors(age, "cat");

// UCSD対数式（犬のみ、1歳未満は適用外なのでnullを返す）
function dogLogFormula(age) {
  if (typeof age !== "number" || !Number.isFinite(age) || age < 0) throw new Error(`invalid age: ${age}`);
  if (age < 1) return null;
  return 16 * Math.log(age) + 31;
}

// 早見表（1〜20歳の整数年、四捨五入した人間年齢）
function yearTable(key, max = 20) {
  const rows = [];
  for (let age = 1; age <= max; age++) {
    rows.push({ age, human: Math.round(key === "cat" ? convCat(age) : convDog(age, key)) });
  }
  return rows;
}

module.exports = { convDog, convCat, dogLogFormula, yearTable, ANCHORS };

// ---- 自己検証 ----
if (require.main === module) {
  const approx = (a, b, tol = 0.5) => Math.abs(a - b) <= tol;

  console.assert(convDog(1, "small") === 15, "小型犬1歳=15");
  console.assert(convDog(2, "small") === 24, "小型犬2歳=24");
  console.assert(convDog(2, "medium") === 24, "中型犬2歳=24");
  console.assert(convDog(2, "large") === 19, "大型犬2歳=19");
  console.assert(approx(convDog(5, "large"), 40), `大型犬5歳≈40 got ${convDog(5, "large")}`);
  console.assert(convDog(6, "small") === 40, `小型犬6歳=40 got ${convDog(6, "small")}`); // 24+4*4
  console.assert(convCat(1) === 15, "猫1歳=15");
  console.assert(convCat(2) === 24, "猫2歳=24");
  console.assert(convCat(3) === 28, `猫3歳=28 got ${convCat(3)}`);

  console.assert(dogLogFormula(0.5) === null, "対数式は1歳未満で適用外");
  console.assert(approx(dogLogFormula(1), 31), `対数式 犬1歳≈31 got ${dogLogFormula(1)}`);
  console.assert(approx(dogLogFormula(2), 42.1, 0.2), `対数式 犬2歳≈42 got ${dogLogFormula(2)}`);

  // 端数（0.5刻み）が単調増加であることの確認
  for (const key of ["small", "medium", "large", "cat"]) {
    let prev = -1;
    for (let a = 0; a <= 20; a += 0.5) {
      const v = key === "cat" ? convCat(a) : convDog(a, key);
      console.assert(v >= prev, `${key} ${a}歳で年齢換算が減少している`);
      prev = v;
    }
  }

  // 早見表は換算関数から生成されている（手書き転記でないこと）の一致確認
  for (const key of ["small", "medium", "large", "cat"]) {
    for (const row of yearTable(key)) {
      const expect = Math.round(key === "cat" ? convCat(row.age) : convDog(row.age, key));
      console.assert(row.human === expect, `yearTable(${key}) mismatch at age ${row.age}`);
    }
  }

  console.log("OK: lib/pet.js self-check passed");
}
