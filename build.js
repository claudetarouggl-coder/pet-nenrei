"use strict";
// 犬・猫の年齢換算 静的サイトジェネレータ
// 生成物: docs/ 以下に index.html + サイズ別3ページ + 猫ページ + ガイド2本 + sitemap.xml + 404.html
const fs = require("fs");
const path = require("path");
const { convDog, convCat, dogLogFormula, yearTable, ANCHORS } = require("./lib/pet");
const { GOODS } = require("./lib/affiliates");

const BASE = "https://claudetarouggl-coder.github.io/pet-nenrei/";
// 姉妹サイト相互リンク（自サイトは除外）
const RELATED_SITES = [
  ["https://claudetarouggl-coder.github.io/kyou-no-taiyo/", "きょうの太陽"],
  ["https://claudetarouggl-coder.github.io/hinode-calendar/", "日の出・日の入りカレンダー"],
  ["https://claudetarouggl-coder.github.io/furusato-keisan/", "ふるさと納税 上限額計算"],
  ["https://claudetarouggl-coder.github.io/nenrei-hayami/", "年齢早見表"],
  ["https://claudetarouggl-coder.github.io/rokuyo-calendar/", "六曜カレンダー"],
  ["https://claudetarouggl-coder.github.io/tester-match/", "テスターマッチ"],
  ["https://claudetarouggl-coder.github.io/houji-hayami/", "法事・回忌早見表"],
  ["https://claudetarouggl-coder.github.io/pet-nenrei/", "犬・猫の年齢換算"],
  ["https://claudetarouggl-coder.github.io/nemuri-keisan/", "睡眠サイクル計算"],
];
const RELATED_NAV = `<p class="related">姉妹サイト: ${RELATED_SITES.filter(([u]) => u !== BASE)
  .map(([u, n]) => `<a href="${u}" rel="noopener">${n}</a>`).join("・")}</p>`;
const GA_ID = "G-RNXDBKYEWQ";
const OUT = path.join(__dirname, "docs");

const jstNow = new Date(Date.now() + 540 * 60000);
const TODAY_STR = `${jstNow.getUTCFullYear()}-${String(jstNow.getUTCMonth() + 1).padStart(2, "0")}-${String(jstNow.getUTCDate()).padStart(2, "0")}`;

const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const emittedUrls = [];
const linkTargets = new Set();
const canonical = p => BASE + p;
function rel(depth, target) {
  linkTargets.add(target);
  return target ? "../".repeat(depth) + target : (depth ? "../".repeat(depth) : "./");
}

const CSS = `
*{margin:0;padding:0;box-sizing:border-box}
body{font-family:"Hiragino Kaku Gothic ProN","Yu Gothic",Meiryo,sans-serif;color:#3a2e20;background:#fff8ef;line-height:1.7}
main{max-width:860px;margin:0 auto;padding:1rem}
header.site{background:linear-gradient(135deg,#c9702e,#e6a157);padding:1.2rem 1rem .9rem;text-align:center}
header.site a{color:#fff;text-decoration:none;font-weight:bold;font-size:1.05rem}
h1{font-size:1.35rem;margin:.8rem 0 .3rem}
h2{font-size:1.1rem;margin:1.6rem 0 .5rem;border-left:4px solid #c9702e;padding-left:.5rem}
h3{font-size:.98rem;margin:1rem 0 .3rem}
nav.bc{font-size:.8rem;color:#8a7a63;margin:.5rem 0}
nav.bc a{color:#c9702e}
.cards,.feature,.faq,.note,.calc{background:#fff;border:1px solid #ecdfc9;border-radius:10px;padding:1rem;margin:.8rem 0}
.tbl{overflow-x:auto;background:#fff;border:1px solid #ecdfc9;border-radius:10px;margin:.8rem 0}
table{border-collapse:collapse;width:100%;font-size:.88rem;white-space:nowrap}
th,td{padding:.4rem .6rem;text-align:center;border-bottom:1px solid #f4ecdd}
th{background:#f7eee0;font-weight:600}
.faq dt{font-weight:600;margin-top:.6rem}.faq dd{margin-left:0;color:#5c5240}
.links{display:flex;flex-wrap:wrap;gap:.5rem;margin:.6rem 0}
.links a{background:#fff;border:1px solid #ecdfc9;border-radius:999px;padding:.3rem .8rem;font-size:.85rem;text-decoration:none;color:#c9702e}
a{color:#c9702e}
.goods li{margin:.35rem 0 .35rem 1.2em}
footer{margin:2rem 0 1rem;color:#8a7a63;font-size:.75rem;text-align:center;line-height:1.9}
.note{font-size:.88rem;color:#5c5240}
.tabs{display:flex;gap:.5rem;margin-bottom:.8rem}
.tab{flex:1;padding:.6rem;border:1px solid #ecdfc9;border-radius:8px;background:#fdf4e8;font-size:1rem;cursor:pointer}
.tab.active{background:#c9702e;color:#fff;border-color:#c9702e;font-weight:bold}
.calc-row{display:flex;align-items:center;gap:.6rem;margin:.6rem 0}
.calc-row label{width:4.5em;font-size:.9rem;color:#5c5240}
.calc-row select,.calc-row input{font-size:1rem;padding:.4rem;border:1px solid #ecdfc9;border-radius:6px;flex:1}
.result{text-align:center;font-size:1.3rem;margin-top:.8rem;padding:.8rem;background:#fdf4e8;border-radius:8px}
.result strong{color:#c9702e;font-size:1.6rem}
`.trim();

function shell({ path: pagePath, depth, title, desc, h1, breadcrumbs, body, extraHead = "", extraScript = "" }) {
  const canon = canonical(pagePath);
  emittedUrls.push(canon);
  const gtag = GA_ID ? `
<script async src="https://www.googletagmanager.com/gtag/js?id=${GA_ID}"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_ID}');</script>` : "";
  const bcJson = breadcrumbs.length ? `<script type="application/ld+json">${JSON.stringify({
    "@context": "https://schema.org", "@type": "BreadcrumbList",
    itemListElement: breadcrumbs.map((b, i) => ({
      "@type": "ListItem", position: i + 1, name: b.name, item: canonical(b.path),
    })),
  })}</script>` : "";
  const bcNav = breadcrumbs.length > 1 ? `<nav class="bc">${breadcrumbs.map((b, i) =>
    i === breadcrumbs.length - 1 ? esc(b.name) : `<a href="${rel(depth, b.path)}">${esc(b.name)}</a>`).join(" › ")}</nav>` : "";
  return `<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${canon}">
<link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🐾</text></svg>">${gtag}
${bcJson}${extraHead}
<style>${CSS}</style>
</head>
<body>
<header class="site"><a href="${rel(depth, "")}">犬・猫の年齢換算</a></header>
<main>
${bcNav}
<h1>${esc(h1)}</h1>
${body}
<footer>
換算は目安です。個体差・品種差があります。健康については動物病院にご相談ください。
${RELATED_NAV}
</footer>
</main>
${extraScript}
</body>
</html>`;
}

function writePage(relPath, html) {
  const file = path.join(OUT, relPath);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
}

const guideLinks = depth => `<h2>あわせて読む</h2><div class="links">
<a href="${rel(depth, "")}">トップ（計算ツール）</a>
<a href="${rel(depth, "dog-small/")}">小型犬の年齢早見表</a>
<a href="${rel(depth, "dog-medium/")}">中型犬の年齢早見表</a>
<a href="${rel(depth, "dog-large/")}">大型犬の年齢早見表</a>
<a href="${rel(depth, "cat/")}">猫の年齢早見表</a>
<a href="${rel(depth, "guide/senior/")}">シニア期はいつから？</a>
<a href="${rel(depth, "guide/kenkyu/")}">犬の1歳は人間の31歳？研究による新しい換算式</a></div>`;

function affiliateBlock(items, headline) {
  const html = items.map(g =>
    `<li><a href="${esc(g.url)}" rel="sponsored noopener" target="_blank">${esc(g.label)}</a> — ${esc(g.note)}</li>`).join("\n");
  return `<section class="note goods"><h2>${esc(headline)}<small>（広告を含みます）</small></h2><ul>${html}</ul></section>`;
}

function tableRows(key) {
  return yearTable(key).map(r => `<tr><td>${r.age}歳</td><td>${r.human}歳</td></tr>`).join("\n");
}

// ---- サイズ別データ ----
const DOG_SIZES = {
  small: {
    label: "小型犬", weight: "〜10kg程度",
    breeds: "チワワ、トイプードル、ミニチュア・ダックスフンド、ポメラニアン、ヨークシャーテリアなど",
    lifespan: "14〜15歳前後", seniorFrom: "7歳ごろ",
  },
  medium: {
    label: "中型犬", weight: "10〜25kg程度",
    breeds: "柴犬、フレンチ・ブルドッグ、ウェルシュ・コーギー、ビーグル、ボーダーコリーなど",
    lifespan: "13〜14歳前後", seniorFrom: "7歳ごろ",
  },
  large: {
    label: "大型犬", weight: "25kg〜",
    breeds: "ゴールデン・レトリバー、ラブラドール・レトリバー、秋田犬、シベリアン・ハスキーなど",
    lifespan: "10〜13歳前後", seniorFrom: "5〜6歳ごろ",
  },
};

// ---- サイズ別ページ（小型犬・中型犬・大型犬） ----
function buildDogSizePage(key) {
  const info = DOG_SIZES[key];
  const path_ = `dog-${key}/`;
  const example1 = Math.round(convDog(1, key));
  const example5 = Math.round(convDog(5, key));

  const body = `
<section class="feature"><p>${esc(info.label)}（体重目安${esc(info.weight)}）は、1歳で人間換算${example1}歳、5歳で${example5}歳が目安とされています。以降は1年ごとに${key === "large" ? "7歳" : "4歳"}ずつ年を取る計算です（2歳以降）。品種・個体差が大きいため、あくまで目安としてご覧ください。</p></section>
<h2>${esc(info.label)}の年齢早見表（1〜20歳）</h2>
<div class="tbl"><table><thead><tr><th>${esc(info.label)}の年齢</th><th>人間換算</th></tr></thead><tbody>${tableRows(key)}</tbody></table></div>
<h2>代表的な犬種</h2>
<p>${esc(info.breeds)}など（体重は個体差があり、あくまで目安の分類です）。</p>
<h2>寿命・シニア期の目安</h2>
<p>${esc(info.label)}の平均寿命は${esc(info.lifespan)}が目安とされていますが、品種・飼育環境により個体差が大きく、あくまで一般的な傾向です。シニア期（中高齢期）は${esc(info.seniorFrom)}から始まるとされることが多く、この頃から健康診断の頻度を上げたり、フードを見直したりする飼い主が増えるようです。詳しくは<a href="${rel(1, "guide/senior/")}">シニア期はいつから？</a>もご覧ください。</p>
${affiliateBlock(GOODS.filter(g => g.label.includes("犬") || g.label.includes("見守り")), `${info.label}のシニア期に向けて`)}
<section class="faq"><h2>よくある質問</h2><dl>
<dt>${esc(info.label)}の1歳は人間の何歳？</dt><dd>通説の換算では${example1}歳が目安です。1歳未満は成長段階により差が大きく、単純な直線換算では表せません。</dd>
<dt>この換算表はどの犬種にも当てはまる？</dt><dd>体重・体格を目安にした一般的な区分であり、実際の老化の進み方は犬種・個体によって差があります。あくまで目安としてご利用ください。</dd>
</dl></section>
${guideLinks(1)}`;

  writePage(`${path_}index.html`, shell({
    path: path_, depth: 1,
    title: `${info.label}の年齢を人間に換算｜早見表（1〜20歳）`,
    desc: `${info.label}（体重目安${info.weight}）の年齢を人間の年齢に換算した早見表。1歳=${example1}歳、5歳=${example5}歳が目安。代表的な犬種、平均寿命、シニア期の目安もまとめました。`,
    h1: `${info.label}の年齢早見表`,
    breadcrumbs: [{ name: "犬・猫の年齢換算", path: "" }, { name: `${info.label}の年齢早見表`, path: path_ }],
    body,
  }));
}

// ---- 猫ページ ----
function buildCatPage() {
  const example1 = Math.round(convCat(1));
  const example5 = Math.round(convCat(5));
  const body = `
<section class="feature"><p>猫は1歳で人間換算${example1}歳、2歳で24歳が目安とされ、以降は1年ごとに4歳ずつ年を取る計算です。5歳では${example5}歳が目安になります。</p></section>
<h2>猫の年齢早見表（1〜20歳）</h2>
<div class="tbl"><table><thead><tr><th>猫の年齢</th><th>人間換算</th></tr></thead><tbody>${tableRows("cat")}</tbody></table></div>
<h2>室内飼い・外飼いと寿命の違い</h2>
<p>猫の寿命は完全室内飼育の方が長くなる傾向があるとされています。外に出る猫は事故や感染症などのリスクが室内飼いより高くなるため、平均寿命が短くなる傾向があるといわれますが、個体差・地域差も大きく、一概には言えません。あくまで一般的な傾向としてご参考ください。</p>
<h2>シニア期の目安</h2>
<p>猫のシニア期は7歳ごろから始まるとされることが多く、資料によっては7〜10歳を「中齢期」、11〜14歳を「高齢期」、15歳以降を「超高齢期」のように、さらに細かく分けて紹介されることもあります。詳しくは<a href="${rel(1, "guide/senior/")}">シニア期はいつから？</a>もご覧ください。</p>
${affiliateBlock(GOODS.filter(g => g.label.includes("猫") || g.label.includes("見守り")), "猫のシニア期に向けて")}
<section class="faq"><h2>よくある質問</h2><dl>
<dt>猫の1歳は人間の何歳？</dt><dd>通説の換算では${example1}歳が目安です。</dd>
<dt>猫の換算に犬のような品種・サイズの違いはある？</dt><dd>犬ほど体格差が大きくないため、猫は品種・体格による区分をせず一律の換算が使われるのが一般的です。</dd>
</dl></section>
${guideLinks(1)}`;

  writePage("cat/index.html", shell({
    path: "cat/", depth: 1,
    title: "猫の年齢を人間に換算｜早見表（1〜20歳）",
    desc: `猫の年齢を人間の年齢に換算した早見表。1歳=${example1}歳、2歳=24歳が目安で、以降は1年ごとに4歳ずつ。室内飼い・外飼いの寿命差、シニア期の目安もまとめました。`,
    h1: "猫の年齢早見表",
    breadcrumbs: [{ name: "犬・猫の年齢換算", path: "" }, { name: "猫の年齢早見表", path: "cat/" }],
    body,
  }));
}

// ---- シニア期ガイド ----
function buildSeniorGuide() {
  const body = `
<section class="feature"><p>犬は小型犬・中型犬で7歳ごろ、大型犬は体格が大きいほど老化が早く進むとされ5〜6歳ごろからシニア期（中高齢期）に入るといわれています。猫も同じく7歳ごろからシニア期に入るとされることが多いです。いずれも明確な境界線があるわけではなく、資料によって幅があります。</p></section>
<h2>犬・猫のシニア期の目安</h2>
<div class="tbl"><table><thead><tr><th></th><th>シニア期の目安</th></tr></thead><tbody>
<tr><td>小型犬・中型犬</td><td>7歳ごろ〜</td></tr>
<tr><td>大型犬</td><td>5〜6歳ごろ〜</td></tr>
<tr><td>猫</td><td>7歳ごろ〜（7〜11歳ごろまでを「シニア期」、それ以降を「高齢期」とする資料もあります）</td></tr>
</tbody></table></div>
<h2>シニア期に見られやすい変化</h2>
<ul style="margin-left:1.2em">
<li>寝ている時間が増える、動きがゆっくりになる</li>
<li>耳が遠くなる、物音への反応が鈍くなる</li>
<li>被毛の色つやが変化する、白髪が増える</li>
<li>食欲や体重の変化が出やすくなる</li>
</ul>
<p>これらはあくまで一般的に見られやすい変化の例であり、個体差が大きいです。気になる様子がある場合は自己判断せず、動物病院に相談することをおすすめします。</p>
<h2>シニア期に向けた一般的な備え</h2>
<ul style="margin-left:1.2em">
<li><strong>健康診断の頻度を上げる</strong> — 若い頃は年1回でも、シニア期以降は半年に1回など頻度を上げる飼い主が多いようです</li>
<li><strong>フードの見直し</strong> — 低カロリー・関節や腎臓に配慮した成分のシニア用フードに切り替えるタイミングとしてよく選ばれています</li>
<li><strong>生活環境の見直し</strong> — 段差にスロープを設置する、滑りにくい床材にするなどの対応が紹介されることがあります</li>
</ul>
<p>いずれも一般的な情報の紹介であり、健康状態の診断や治療方針の判断はできません。体調が気になる場合は動物病院にご相談ください。</p>
${affiliateBlock(GOODS, "シニア期に向けて検討されることが多いアイテム")}
<section class="faq"><h2>よくある質問</h2><dl>
<dt>シニア期は何歳からと決まっている？</dt><dd>統一された明確な基準があるわけではなく、犬種・体格や資料によって幅があります。本ページの目安は複数の情報源を参考にした一般的な区分です。</dd>
<dt>シニア期に入ったら病院に行くべき？</dt><dd>シニア期入り自体が受診の必須条件ではありませんが、健康診断の頻度を上げることを勧める情報は多く見られます。詳しくはかかりつけの動物病院にご相談ください。</dd>
</dl></section>
${guideLinks(2)}`;

  writePage("guide/senior/index.html", shell({
    path: "guide/senior/", depth: 2,
    title: "犬・猫のシニア期はいつから？年齢の目安とケアの考え方",
    desc: "犬は小型・中型犬で7歳ごろ、大型犬は5〜6歳ごろ、猫は7歳ごろからシニア期（中高齢期）に入るとされています。シニア期に見られやすい変化と、一般的な備えの考え方をまとめました。",
    h1: "犬・猫のシニア期はいつから？",
    breadcrumbs: [{ name: "犬・猫の年齢換算", path: "" }, { name: "シニア期はいつから？", path: "guide/senior/" }],
    body,
  }));
}

// ---- 研究コラム（対数式） ----
function buildKenkyuGuide() {
  const ages = [1, 2, 3, 5, 7, 10, 15];
  const rows = ages.map(a => {
    const sm = Math.round(convDog(a, "small"));
    const lg = Math.round(convDog(a, "large"));
    const log = dogLogFormula(a);
    return `<tr><td>${a}歳</td><td>${sm}歳</td><td>${lg}歳</td><td>${Math.round(log)}歳</td></tr>`;
  }).join("\n");

  const body = `
<section class="feature"><p>「犬の1歳は人間の何歳か」という問いに、実はよく知られた通説とは別に、DNAのメチル化パターンという分子生物学的なデータから導かれた、もう一つの答えがあります。通説では1歳=15歳ですが、この研究による式では1歳がおよそ<strong>31歳</strong>に相当すると計算されます。</p></section>
<h2>通説と対数式の比較表</h2>
<div class="tbl"><table><thead><tr><th>犬の年齢</th><th>通説（小型・中型犬）</th><th>通説（大型犬）</th><th>対数式（参考値）</th></tr></thead><tbody>${rows}</tbody></table></div>
<p>1歳未満（生後12か月未満）は対数式の適用対象外のため、この表には含めていません。</p>
<h2>対数式とは？ UCSDのDNAメチル化研究</h2>
<p>2020年、米カリフォルニア大学サンディエゴ校（UCSD）の研究チームが学術誌Cell Systemsに発表した研究で、ラブラドール・レトリバーのDNAメチル化パターン（加齢とともにDNAに蓄積する化学的な変化のパターン）と、ヒトのDNAメチル化パターンを比較し、犬と人間の「生物学的な年齢」を対応づける式を導きました。</p>
<div class="tbl"><table><thead><tr><th colspan="2">対数式</th></tr></thead><tbody>
<tr><td colspan="2" style="white-space:normal">人間換算年齢 ＝ 16 × ln(犬の年齢) + 31</td></tr>
</tbody></table></div>
<p>この式は、生後間もない子犬が数か月で人間の子どもに近い発達段階に達する一方、成犬になった後の加齢のペースは緩やかになっていく、という生物学的な変化のパターンを反映しているとされています。対数関数のグラフのように、若いうちに急激に立ち上がり、その後は緩やかに増えていく形になるのが特徴です。</p>
<h2>なぜ通説と大きく違うのか</h2>
<p>通説の換算（1歳=15歳、以降は直線的に加算）は、体格や見た目の成熟度をもとにした経験則に近いものです。一方、対数式は分子レベルでの老化の指標をもとにした学術研究の結果であり、算出の根拠がまったく異なります。どちらも「正しい／間違っている」という単純な話ではなく、<strong>何を基準に「年齢」を測るか</strong>という前提が違うために、1歳の犬が15歳相当なのか30歳相当なのか、という大きな差が生まれています。</p>
<p>また、対数式はラブラドール・レトリバー（中型〜大型犬）のデータをもとにしており、犬種による違いは考慮されていません。研究段階の知見としての参考値であり、この記事の通説の換算表を置き換えるものではない点にご留意ください。</p>
<section class="faq"><h2>よくある質問</h2><dl>
<dt>結局どちらの換算が正しい？</dt><dd>どちらも「目安」であり、算出根拠が異なるため単純に比較できません。日常的な感覚に近いのは通説の換算表、生物学的な老化の指標に近いのは対数式、と理解するとよいでしょう。</dd>
<dt>猫にも同じような研究の対数式はある？</dt><dd>本ページで紹介した対数式は犬（ラブラドール・レトリバー）のデータをもとにしたものです。猫については本サイトでは通説の換算のみ掲載しています。</dd>
</dl></section>
${guideLinks(2)}`;

  writePage("guide/kenkyu/index.html", shell({
    path: "guide/kenkyu/", depth: 2,
    title: "犬の1歳は人間の31歳？ DNA研究による新しい年齢換算式",
    desc: "犬の年齢換算には「1歳=15歳」という通説のほかに、UCSDのDNAメチル化研究による対数式（16×ln(犬年齢)+31）があります。1歳がおよそ31歳相当になる計算の背景と、通説との違いを比較表つきで解説します。",
    h1: "犬の1歳は人間の31歳？研究による新しい換算式",
    breadcrumbs: [{ name: "犬・猫の年齢換算", path: "" }, { name: "犬の1歳は人間の31歳？", path: "guide/kenkyu/" }],
    body,
  }));
}

// ---- トップページ ----
function buildHome() {
  const combinedRows = [];
  for (let age = 1; age <= 20; age++) {
    const sm = Math.round(convDog(age, "small"));
    const lg = Math.round(convDog(age, "large"));
    const cat = Math.round(convCat(age));
    combinedRows.push(`<tr><td>${age}歳</td><td>${sm}歳</td><td>${lg}歳</td><td>${cat}歳</td></tr>`);
  }

  const calcHtml = `
<div class="calc">
<div class="tabs">
<button type="button" class="tab active" data-species="dog">犬</button>
<button type="button" class="tab" data-species="cat">猫</button>
</div>
<div class="calc-row" id="sizeRow">
<label for="sizeSel">サイズ</label>
<select id="sizeSel">
<option value="small">小型犬（〜10kg程度）</option>
<option value="medium">中型犬（10〜25kg程度）</option>
<option value="large">大型犬（25kg〜）</option>
</select>
</div>
<div class="calc-row">
<label for="ageInput">年齢</label>
<input type="number" id="ageInput" step="0.5" min="0" max="25" value="3">
<span>歳</span>
</div>
<div class="result" id="calcResult">—</div>
</div>`;

  const calcScript = `<script>
(function(){
  var ANCHORS = ${JSON.stringify(ANCHORS)};
  function conv(age, key){
    var a = ANCHORS[key], pts = a.points, per = a.perYear;
    for (var i=0;i<pts.length-1;i++){
      var x0=pts[i][0], y0=pts[i][1], x1=pts[i+1][0], y1=pts[i+1][1];
      if (age>=x0 && age<=x1) return y0+(y1-y0)*(age-x0)/(x1-x0);
    }
    var lx=pts[pts.length-1][0], ly=pts[pts.length-1][1];
    return ly+(age-lx)*per;
  }
  var species = "dog";
  var tabs = document.querySelectorAll(".tab");
  var sizeRow = document.getElementById("sizeRow");
  var sizeSel = document.getElementById("sizeSel");
  var ageInput = document.getElementById("ageInput");
  var result = document.getElementById("calcResult");
  function update(){
    var age = parseFloat(ageInput.value);
    if (!(age>=0)) { result.textContent="年齢を入力してください"; return; }
    var key = species === "cat" ? "cat" : sizeSel.value;
    var human = conv(age, key);
    result.innerHTML = (species==="cat"?"猫":"犬")+" "+age+"歳は、人間だと約<strong>"+Math.round(human)+"歳</strong>相当です";
  }
  tabs.forEach(function(btn){
    btn.addEventListener("click", function(){
      tabs.forEach(function(b){b.classList.remove("active");});
      btn.classList.add("active");
      species = btn.getAttribute("data-species");
      sizeRow.style.display = species === "dog" ? "" : "none";
      update();
    });
  });
  sizeSel.addEventListener("change", update);
  ageInput.addEventListener("input", update);
  update();
})();
</script>`;

  const body = `
<section class="feature"><p>犬・猫の年齢を人間の年齢に換算する計算ツールです。犬は小型・中型犬と大型犬でシニア期の進み方が異なるとされているため、サイズを選んで計算できます。数値は各種ペット保険会社・獣医師監修記事で紹介されている一般的な換算の一例で、個体差・品種差が大きい目安です。</p></section>
${calcHtml}
<h2>年齢早見表（1〜20歳）</h2>
<div class="tbl"><table><thead><tr><th>年齢</th><th>小型・中型犬</th><th>大型犬</th><th>猫</th></tr></thead><tbody>${combinedRows.join("\n")}</tbody></table></div>
<p class="note">犬種ごとの詳しい早見表・平均寿命・シニア期の目安は、<a href="${rel(0, "dog-small/")}">小型犬</a>・<a href="${rel(0, "dog-medium/")}">中型犬</a>・<a href="${rel(0, "dog-large/")}">大型犬</a>・<a href="${rel(0, "cat/")}">猫</a>の各ページでご覧いただけます。</p>
<section class="faq"><h2>よくある質問</h2><dl>
<dt>この換算はどれくらい正確？</dt><dd>各種ペット保険会社・獣医師監修記事で広く紹介されている一般的な目安の一つで、正式な統一基準ではありません。品種・個体差により実際とは異なる場合があります。</dd>
<dt>1歳未満（子犬・子猫）の換算は？</dt><dd>成長段階により変化が大きいため、本ツールでは0歳（誕生時）〜1歳の間を単純に直線で補間した概算値を表示しています。詳しい月齢ごとの目安は、かかりつけの動物病院にご確認ください。</dd>
<dt>もっと違う換算式もあるの？</dt><dd>犬については、DNAのメチル化パターンをもとにした研究による対数式もあります。詳しくは<a href="${rel(0, "guide/kenkyu/")}">犬の1歳は人間の31歳？研究による新しい換算式</a>で紹介しています。</dd>
</dl></section>
${guideLinks(0)}`;

  const websiteJson = `<script type="application/ld+json">${JSON.stringify({
    "@context": "https://schema.org", "@type": "WebSite",
    name: "犬・猫の年齢換算", url: BASE,
  })}</script>`;

  writePage("index.html", shell({
    path: "", depth: 0,
    title: "犬・猫の年齢を人間に換算｜早見表と計算ツール",
    desc: "犬・猫の年齢を人間の年齢に換算する計算ツールと早見表。犬は小型・中型犬と大型犬でシニア期の進み方が異なります。1歳=15歳という通説だけでなく、研究による対数式との違いも紹介しています。",
    h1: "犬・猫の年齢を人間に換算",
    breadcrumbs: [],
    body,
    extraHead: websiteJson,
    extraScript: calcScript,
  }));
}

function build404() {
  writePage("404.html", `<!DOCTYPE html><html lang="ja"><head><meta charset="UTF-8"><title>ページが見つかりません</title><style>${CSS}</style></head>
<body><main style="text-align:center;padding-top:3rem"><h1>ページが見つかりません</h1><p><a href="${BASE}">犬・猫の年齢換算 トップへ</a></p></main></body></html>`);
}
function buildSitemap() {
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${emittedUrls.map(u => `  <url><loc>${u}</loc><lastmod>${TODAY_STR}</lastmod></url>`).join("\n")}
</urlset>
`;
  fs.writeFileSync(path.join(OUT, "sitemap.xml"), xml);
  // IndexNow キーファイル（公開前提のキー。keyLocation はサイトのサブパス配下である必要がある）
  fs.writeFileSync(path.join(OUT, "f4d36824ae452bf2bac90928b2b506e8.txt"), "f4d36824ae452bf2bac90928b2b506e8");
}

// ---- 実行 ----
fs.rmSync(OUT, { recursive: true, force: true });
buildDogSizePage("small");
buildDogSizePage("medium");
buildDogSizePage("large");
buildCatPage();
buildSeniorGuide();
buildKenkyuGuide();
buildHome();
build404();
buildSitemap();
fs.writeFileSync(path.join(OUT, ".nojekyll"), "");

// 整合性チェック
for (const t of linkTargets) {
  const f = path.join(OUT, t, "index.html");
  if (!fs.existsSync(f)) throw new Error(`BROKEN LINK TARGET: ${t}`);
}
const expected = 1 + 3 + 1 + 2; // home + 犬サイズ別3 + 猫1 + ガイド2
if (emittedUrls.length !== expected) throw new Error(`page count ${emittedUrls.length} != ${expected}`);
if (!emittedUrls.every(u => u.startsWith(BASE))) throw new Error("URL outside BASE");
console.log(`OK: ${emittedUrls.length} pages + 404 + sitemap generated for ${TODAY_STR}`);
