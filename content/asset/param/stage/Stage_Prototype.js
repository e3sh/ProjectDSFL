function Stage_Prototype(stageno) {
    const BLOCK_W = 96;
    const BLOCK_H = 96;

    // コリジョンマップ（32x32タイル単位）の初期化
    // 64x64ブロック分（約6000px四方）の領域を確保
    const CM_W = 64 * 3;
    const CM_H = 64 * 3;
    let cmap = [];
    for (let i = 0; i < CM_W; i++) {
        cmap[i] = new Array(CM_H).fill(false);
    }
    this.colmap = cmap;

    // 指定したブロック座標(bx, by)に衝突判定を設定するヘルパー
    const setCollision = (bx, by) => {
        // ブロックの座標(左上)から、ワールド座標系の基準(96, 96)を引いてインデックスを計算
        let x_start = bx * BLOCK_W - 96;
        let y_start = by * BLOCK_H - 96;

        // タイルインデックスの範囲を計算 (mx = floor(x/32))
        let tx_start = Math.floor(x_start / 32);
        let tx_end = Math.floor((x_start + BLOCK_W - 1) / 32);
        let ty_start = Math.floor(y_start / 32);
        let ty_end = Math.floor((y_start + BLOCK_H - 1) / 32);

        for (let mx = tx_start; mx <= tx_end; mx++) {
            for (let my = ty_start; my <= ty_end; my++) {
                if (mx >= 0 && mx < CM_W && my >= 0 && my < CM_H) {
                    cmap[mx][my] = true;
                }
            }
        }
    };

    this.scenario = function () {
        return [
            { count: 600000, x: -1, y: -1, r: 0, sc: 0, ch: 0, used: false }
        ];
    };

    this.bgImage = function (stageno) {
        return "bg1";
    };

    this.bgPtn = function () {
        return bgdata();
    };

    this.bgLayout = function () {
        let mc = [];

        // 床（Floor）の配置と衝突判定設定 (i=1から開始してオフセット96に合わせる)
        for (let i = 1; i <= 30; i++) {
            // 8-9番目のブロックを抜いて「穴」を作る（落下死テスト用）
            if (i >= 8 && i <= 9) continue;

            mc.push({
                no: 0, x: i * BLOCK_W, y: 6 * BLOCK_H,
                w: BLOCK_W, h: BLOCK_H, visible: true, type: 0, lookf: true
            });
            setCollision(i, 6);
        }

        // 足場（Platforms）の配置と衝突判定設定
        let platforms = [
            [5, 4], [6, 4], [7, 4],
            [10, 3], [11, 3],
            [14, 4], [15, 4], [16, 4],
            [20, 3], [21, 3], [22, 3]
        ];

        for (let p of platforms) {
            mc.push({
                no: 0, x: p[0] * BLOCK_W, y: p[1] * BLOCK_H,
                w: BLOCK_W, h: BLOCK_H, visible: true, type: 0, lookf: true
            });
            setCollision(p[0], p[1]);
        }

        return mc;
    };

    this.initial = function (stageno) {
        return [
            { s: false, x: 2 * BLOCK_W, y: 4 * BLOCK_H, r: 90, ch: 0, sc: 1 },
            // 敵の配置 (横スクロールAI)
            { s: true, x: 8 * BLOCK_W, y: 5 * BLOCK_H, r: 90, ch: 1, sc: "enemy_patrol" },
            { s: true, x: 12 * BLOCK_W, y: 5 * BLOCK_H, r: 90, ch: 1, sc: "enemy_patrol" },
            // アイテムの配置 (落下物理を確実に開始させるため少し下げる)
            { s: true, x: 4 * BLOCK_W, y: 1.5 * BLOCK_H, r: 90, ch: 35, sc: "item_drop" },
            { s: true, x: 6 * BLOCK_W, y: 1.5 * BLOCK_H, r: 90, ch: 35, sc: "item_drop" },
            { s: true, x: 8 * BLOCK_W, y: 1.5 * BLOCK_H, r: 90, ch: 35, sc: "item_drop" },
            { s: true, x: 10 * BLOCK_W, y: 1.5 * BLOCK_H, r: 90, ch: 35, sc: "item_drop" },
            { s: true, x: 12 * BLOCK_W, y: 1.5 * BLOCK_H, r: 90, ch: 35, sc: "item_drop" },
            { s: true, x: 14 * BLOCK_W, y: 1.5 * BLOCK_H, r: 90, ch: 35, sc: "item_drop" }
        ];
    };

    this.startroom_id = 0;
}
