<div align="center">

# 🔭 Research Pioneer

### **メカニズムモデルや検証実験に進む前に、データセットから「単一数式の候補効果」を素早く掘り出す探索スキル**

*ベースライン固定 → 残差確認 → 柔軟プローブ + 対照実験 → 段階的アブレーション → 交絡棚卸し → 判定観測の特定*

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Claude Code](https://img.shields.io/badge/Claude_Code-Skill-blueviolet?logo=data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJ3aGl0ZSI+PHBhdGggZD0iTTEyIDJMMyA3djEwbDkgNSA5LTVWN2wtOS01eiIvPjwvc3ZnPg==)](https://docs.anthropic.com/en/docs/claude-code)
[![Multi-Harness](https://img.shields.io/badge/対応ツール-Claude_%7C_Codex_%7C_Agy_%7C_Agents-0ea5e9)]()
[![bunx でインストール](https://img.shields.io/badge/%E3%82%A4%E3%83%B3%E3%82%B9%E3%83%88%E3%83%BC%E3%83%AB-bunx_|_npx-success?logo=bun)](https://bun.sh)
[![Platform](https://img.shields.io/badge/Platform-Win%20%7C%20Mac%20%7C%20Linux-brightgreen)]()

<br/>

**[English](README.md)** | **[简体中文](README.zh-CN.md)** | **[日本語](README.ja.md)**

<br/>

<p align="center">
  <img src="assets/architecture.svg" alt="Research Pioneer アーキテクチャ" width="100%" />
</p>

</div>

---

## 🌟 なぜ Research Pioneer を使うのか？

新しいデータセットを前にして「この中に何が潜んでいるのか？」を探るとき、ありがちな落とし穴は2つあります。手探りで何週間も複雑なメカニズムモデルを作り込んでしまうか、あるいはブラックボックスなモデルを回して特徴量重要度をそのまま科学的説明だと思い込んでしまうかです。

**Research Pioneer** はその中間の堅実な進め方をとります。まず帰無ベースラインを固定し、その**残差に対して柔軟なプローブ（探査モデル）**を当てて構造のありかを特定し、リーク・帰属対照を通したうえで、余計な表現力を削ぎ落とした**最小の単一数式候補**と**反証・判定実験**まで一気にまとめます。ホールドアウト分割には一切触れません。

### 4つの基本ルール

- **完成度よりスピード**：使い捨てスクリプト、軽量フィット、まず1シードから。生き残った候補にだけ実装コストをかけます。
- **テスト分割は完全ロック**：ホールドアウト／テスト分割はパス全体を通して閉じたままにします（未分割ならステップ1の前にロック）。
- **分母をごまかさない**：試したすべてのモデル・アブレーション・対照（ヌル結果を含む）を漏れなく報告します。
- **スコアの前に収束確認**：CV 値を読む前に、最適化ステータス・勾配ノルム・境界張り付きを必ず確認します。

---

## 🔄 探索の6ステップ

<p align="center">
  <img src="assets/workflow.svg" alt="Research Pioneer 6ステップフロー" width="100%" />
</p>

### 1. 帰無ベースラインを固定する
独立性の単位（被験者・拠点・バッチなど）に沿った **Grouped CV 分割**で、対象効果を除いた最強のベースライン（独立要因のみ、交互作用や履歴なし）をフィットします。各フォールドの予測値を固定し、`f = 0` を同じ評価コードに通して `1e-4` 以内で一致することを確認します。

### 2. 残差を手早く可視化・集計する
最も単純なノンパラメトリック手法（サブグループ平均、経験分布、生存曲線など）で `observed − baseline` を整理します。多くの場合、有望な手がかりはここで既に姿を見せます。

### 3. 残差プローブ＋2系統の汎用対照実験
同じ Grouped CV フォールド上でゼロ初期化プローブ（`baseline * exp(f)` または `baseline + f`）を当てます。特定したい軸が露出する最も単純な構造（表形式なら木モデル、過去時点の特定なら因果アテンション等）を選びます。プローブの内部表現は**アブレーションの道標であり、説明そのものとは見なしません**。すべての候補を次の対照にかけます：

| 対照クラス | 確認すること | 通過できない場合の意味 |
|:---|:---|:---|
| **陰性・リーク対照** | グループ内シャッフル入力＋即時ターゲットリークを暴く微小境界摂動 | 見かけのゲインがノイズか、ターゲットリークである可能性。 |
| **帰属・特異性対照** | グループのみのオフセット、インデックス／時間のみの入力、仮説構造を壊す摂動 | 候補変数ではなく、より単純な水準や実験デザインの交絡による効果。 |
| **合成陽性対照** | プローブが弱い場合、ベースライン生成データに妥当な効果を注入して再検証 | 真のヌル（効果なし）なのか検出力不足（underpowered）なのかを切り分け。 |

### 4. ラダーを下ってアブレーションする
複雑さ、非線形性、線形基底、入力チャネル、細部構造を1段ずつ削ぎ落とし、CV ゲインが落ちる境界を見極めます。独立単位レベルの信頼区間がプローブと重なる**最小の単一数式モデル**を残します。

### 5. 交絡の棚卸し ＆ 6. 判定実験（Decider）の明記
プローブでは切り離せない共線的な実験因子（コホート、セッション、日付、バッチ、機器、群割り付け）をすべて列挙し、各候補を競合仮説から分離する**具体的な反証観測**と**定量的予測差**を、テスト分割を開く前に書き出します。

---

## 📦 出力されるレポート

実行終了後、使用言語で次の4点を含む簡潔なレポートが返ります：
1. データ概要、Grouped CV 分割、固定ベースライン、および閉じたまま保った分割；
2. **候補効果ランキング表**（単一数式、全体・サブグループ別 CV ゲインと単位 CI、各対照スコア、交絡因子、判定観測）— または検証済みヌル／検出力不足の報告；
3. **完全な分母表**（実行した全フィットと収束ステータス）；
4. **推奨アクション**：ホールドアウトを開く前にメカニズムモデル化や事前登録テストへ凍結すべき候補（数式・データ規則・比較対象）と、切り捨てる方向。

---

## 🚀 クイックスタート

### 1. クリーンインストール（`bunx` または `npx`）

1コマンドでスキルディレクトリに必要ファイルだけを配置します（`.git` やドキュメントで汚れません）：

**`bunx` を使う場合（推奨）：**
```bash
bunx github:wray-lee/research-pioneer
```

**`npx` を使う場合：**
```bash
npx github:wray-lee/research-pioneer
```

<details>
<summary><b>他のツールや任意のフォルダへインストールするオプション</b></summary>

```bash
# OpenAI Codex (~/.codex/skills/research-pioneer)
bunx github:wray-lee/research-pioneer --harness codex

# Antigravity / Gemini CLI (~/.gemini/config/skills/research-pioneer)
bunx github:wray-lee/research-pioneer --harness agy

# 共通ディレクトリ (~/.agents/skills/research-pioneer)
bunx github:wray-lee/research-pioneer --harness agents

# 上記 4 か所すべてに一括インストール
bunx github:wray-lee/research-pioneer --harness all

# 任意のディレクトリを指定
bunx github:wray-lee/research-pioneer --path /custom/path/to/skills/research-pioneer
```
</details>

インストール後、Claude Code 内でプラグインをリロード（またはセッションを再起動）します：

```
/reload-plugins
```

### 2. 使い方

```bash
# データセットと問いを指定して実行
/research-pioneer data/cohort.parquet のベースライン補正後の後半ドリフト要因を残差プローブで探索して

# あるいは探索中の相談としてそのまま呼び出す：
"メカニズムモデルを作る前に、research-pioneer でこのデータに何がありそうか洗って。"
```

---

## 📁 リポジトリ構成

```
research-pioneer/
├── SKILL.md              # 6ステップの残差探索・アブレーション手順
├── install.ts            # マルチハーネス対応インストーラ（TypeScript ソース）
├── install.js            # bunx / npx 用コンパイル済みエントリポイント
├── tsconfig.json         # TypeScript コンパイル設定
├── package.json          # CLI・ビルド設定
├── LICENSE               # MIT ライセンス
├── assets/               # 構成図・フロー図（SVG）
│   ├── architecture.svg
│   └── workflow.svg
├── README.md             # English documentation
├── README.zh-CN.md       # 简体中文文档
└── README.ja.md          # 日本語ドキュメント
```

---

## 📄 ライセンス

[MIT License](LICENSE) の下で公開されています。

<div align="center">
<sub><a href="https://docs.anthropic.com/en/docs/claude-code">Claude Code</a> · <a href="https://github.com/openai/codex">Codex</a> · <a href="https://geminicli.com">Antigravity / Gemini CLI</a> 対応 · 素早く探り、誠実に削ぎ落とし、テスト分割は閉じたままに 🔭</sub>
</div>
