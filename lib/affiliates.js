"use strict";
// 楽天アフィリエイト（専用楽天アカウント）。検索リンクはID固定・pc=差し替えで構築（site6と同じ値を流用）
const LINK_ID = "56939e6e.b614e71e.56939e6f.e56659e4";
const UT = "eyJwYWdlIjoidXJsIiwidHlwZSI6InRleHQiLCJjb2wiOjF9";
const searchLink = keyword =>
  `https://hb.afl.rakuten.co.jp/hgc/${LINK_ID}/?pc=${encodeURIComponent(`https://search.rakuten.co.jp/search/mall/${keyword}/`)}&link_type=text&ut=${UT}`;

const GOODS = [
  { label: "シニア犬用フード", keyword: "シニア犬 フード", note: "7歳前後からのシニア期に切り替える方が多い低カロリー・関節ケア配合フード" },
  { label: "シニア猫用フード", keyword: "シニア猫 フード", note: "7歳前後からのシニア期に切り替える方が多い低カロリー・腎臓ケア配慮フード" },
  { label: "ペット見守りカメラ", keyword: "ペット 見守りカメラ", note: "留守番中の様子や高齢期の体調変化を確認したい方に選ばれているカメラ" },
].map(g => ({ ...g, url: searchLink(g.keyword) }));

module.exports = { GOODS, searchLink };
