# 物理演算・衝突判定アーキテクチャ概要

本プロジェクトにおける物理演算および衝突判定の構成要素と、それぞれの役割を整理します。

## アーキテクチャ構成

ゲームシステムは大きく以下の3つのレイヤーで構成されています。

### 1. エンジン層 (`system/gamecore.js`)
コアエンジンの機能を提供します。
- **GameCore**: システム全体の基盤。
- **GameSpriteControl (`game.sprite`)**: スプライトの描画および低レベルな衝突判定を管理。
  - `CollisionCheck()`: スプライト間の単純な矩形衝突判定（AABB）を提供します。

### 2. ミドルウェア層 (`content/proc/`)
ゲーム独自のオブジェクト管理と高レベルな衝突判定を提供します。
- **gObjectControl (`gObjCntl.js`)**: 全てのゲームオブジェクトのライフサイクルと移動・描画を統括。
  - **CLinear4TreeManager (`CL4TreeM.js`)**: 線形四分木を用いた効率的なオブジェクト間衝突判定。
  - **マップ衝突**: `mapScenarioControl` から取得した `cmap`（衝突用配列）を基に、座標単位での地形判定を行います。
- **gObjectClass (`gObjClass.js`)**: 全てのゲームオブジェクトの基底クラス。
  - `sc_move()`: シナリオから呼び出され、座標更新と衝突後の基本振る舞い（ダメージ、爆発など）を一括処理。
- **mapScenarioControl (`mapSceCntl.js`)**: マップデータの衝突判定マップを管理。

### 3. コンテンツ（シナリオ）層 (`content/asset/param/scenario/`)
個別のオブジェクト挙動（AI、物理挙動）を実装します。
- **player.js / enemy.js / item.js**: 各シナリオの `move` 関数内で、重力加速度の適用や、「足元に床があるか」などの判定を行います。
- **現在の課題**: 複数のシナリオで `checkMap` や `isHit` といった、地形との衝突判定ロジックが重複して定義されています。

## 今後の統合方針

共通化を以下の指針で進めます。

1. **基本物理ロジックの集約**:
   - 地形との衝突判定（`checkMap`, `isHit`）や接地判定、崖での反転ロジックを `gObjCntl.js` または `gObjectClass.js` に集約し、各シナリオから呼び出せるようにします。
2. **gObjectClassの活用**:
   - `gObjectClass` に用意されている `mapCollision` フラグや `sc_move` の仕組みを活かしつつ、サイドスクロール特有の要件（重力、一方向通行の床など）を追加検討します。
3. **GameCore.Spriteの活用検討**:
   - シンプルな物体間衝突については、エンジン側の `CollisionCheck` を利用できるか検討しますが、基本的には現在の `CLinear4TreeManager` を主軸とします。
