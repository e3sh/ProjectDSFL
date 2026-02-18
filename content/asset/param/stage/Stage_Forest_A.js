function Stage_Forest_A(stageno) {
    const BLOCK_W = 96;
    const BLOCK_H = 96;

    // コリジョンマップ（32x32タイル単位）の初期化
    // 拡張に対応するため、サイズを調整 (X: 180blocks*3=540, Y: 60blocks*3=180)
    const CM_W = 600;
    const CM_H = 200;
    let cmap = [];
    for (let i = 0; i < CM_W; i++) {
        cmap[i] = new Array(CM_H).fill(false);
    }
    this.colmap = cmap;

    // 指定したブロック座標(bx, by)に衝突判定を設定するヘルパー
    const setCollision = (bx, by) => {
        let x_start = bx * BLOCK_W - 96;
        let y_start = by * BLOCK_H - 96;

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
        return "bg1"; // 森の背景
    };

    this.bgPtn = function () {
        return bgdata();
    };

    this.bgLayout = function () {
        let mc = [];

        // --- 地面の配置 (Phase 2 用に Y軸を +40 オフセット) ---
        const groundStructure = [
            // エリア1
            { start: 1, end: 15, y: 48, w: 1 },  // 平地
            { start: 18, end: 40, y: 48, w: 1 }, // アスレチック下層
            { start: 42, end: 60, y: 48, w: 1 }, // 実質下層
            { start: 65, end: 80, y: 48, w: 1 }, // 谷
            { start: 1, end: 15, y: 48, w: 1 },  // 平地
            { start: 1, end: 15, y: 48, w: 1 },  // 平地

            { start: 82, end: 84, y: 43 }, // ゲート壁
            { start: 82, end: 84, y: 44 },
            { start: 82, end: 84, y: 45 },
            { start: 82, end: 84, y: 46 },
            { start: 82, end: 84, y: 47 },
            { start: 82, end: 84, y: 48 },

            // エリア1後半
            { start: 85, end: 120, y: 48 }, // エリア1後半
            { start: 125, end: 140, y: 48 }, // シャフト後の地面
            { start: 143, end: 180, y: 44 }, // シャフト後の地面

            { start: 82, end: 100, y: 28 }, //中間床
            { start: 115, end: 119, y: 28 }, //中間床

            // エリア2: 垂直シャフト (x=110~130付近から上昇)
            // 足場は platforms 側で定義
            { start: 130, end: 150, y: 22 }, // エリア2中層（ショートカット起点）

            // ショートカット戻り導線（エリア1中央へ向かう高所の足場）
            { start: 100, end: 105, y: 22 },
            { start: 80, end: 85, y: 22 },
            { start: 60, end: 65, y: 22 },
            // x=50付近で途切れ、エリア1中央(x=50, y=48)へ落下する
            { start: 100, end: 120, y: 22 },
            { start: 125, end: 145, y: 22 }, // x=120-125をショートカット用の穴にする

            { start: 150, end: 170, y: 22 }, // エリア2上層

            // エリア2ボスルーム (x=200付近)
            { start: 175, end: 200, y: 22 },
            { start: 175, end: 177, y: 15 }, // ボスルーム入り口の袋小路/障壁
            { start: 175, end: 177, y: 16 },
            { start: 175, end: 177, y: 17 },

            { start: 115, end: 150, y: 53 }, // ユーザー追加の予備地面

            // エリア2最上層（ボス2ルーム用）
            { start: 180, end: 200, y: 5 },

            // ショートカット戻り導線の延長
            { start: 40, end: 60, y: 22 },

            //
            { start: 27, end: 42, y: 36 },
            { start: 47, end: 60, y: 36 },

        ];

        for (let g of groundStructure) {
            const lw = (Boolean(g.w)) ? g.w : 0;
            for (let j = 0; j <= lw; j++) {
                for (let i = g.start; i <= g.end; i++) {
                    mc.push({
                        no: 0, x: i * BLOCK_W, y: (g.y + j) * BLOCK_H,
                        w: BLOCK_W, h: BLOCK_H, visible: true, type: 10, lookf: true
                    });
                    setCollision(i, g.y + j);
                }
            }
        }

        // --- 空中の足場 ---
        const platforms = [
            // エリア1 (+40オフセット)
            [4, 46], [5, 46], [8, 45], [9, 41],
            [18, 46], [21, 44], [24, 46], [27, 44],
            [22, 40], [23, 36], [24, 36],

            [40, 46], [42, 44], [44, 42], [46, 44], [48, 46],
            [75, 46], [78, 44],
            [90, 46], [95, 45], [100, 46],
            //ボスの転落防止            
            [120, 43], [120, 44], [120, 45], [120, 46], [120, 47],
            [122, 44],

            // エリア2: 垂直・アスレチック
            [113, 44], [112, 40], [111, 36], [110, 32], [109, 28],
            [105, 27], [101, 26], [97, 25], [93, 24], [89, 23],
            [98, 18], [94, 16], [90, 18], [80, 20],

            [116, 36], [124, 32], [125, 32], [124, 28], [123, 24],

            // 二段ジャンプ必須箇所3: エリア1からエリア2への進入路 (x=105, y=35)
            [104, 40], [105, 34], [106, 28],

            // --- エリア2拡張: 垂直シャフト延長 (y=20 -> y=5) ---
            [135, 18], [138, 15], [135, 12], [138, 9], [135, 6],

            // エリア2最上層への道
            [142, 6], [145, 6], [148, 5], [151, 5], [154, 5], [157, 5], [160, 5], [163, 5], [166, 5], [169, 5], [172, 5],

            // 二段ジャンプ必須箇所2: ボスルーム前の上空足場 (x=185, y=5)
            [175, 4], [178, 4], [181, 4], [184, 3], [187, 3], [190, 3],

            // 落下リカバリ用足場（中間層）
            [130, 30], [120, 35], [100, 38], [80, 42],

            //
            [141, 49],

        ];

        for (let p of platforms) {
            mc.push({
                no: 1, x: p[0] * BLOCK_W, y: p[1] * BLOCK_H,
                w: BLOCK_W, h: BLOCK_H, visible: true, type: 10, lookf: true
            });
            setCollision(p[0], p[1]);
        }

        //Door
        mc.push({
            no: 13, x: 199 * BLOCK_W, y: 4.4 * BLOCK_H,
            w: 64, h: 64, visible: true, type: 12, lookf: true, c: true
        });
        //Circle
        mc.push({
            no: 14, x: 8 * BLOCK_W, y: 44 * BLOCK_H,
            w: 64, h: 64, visible: true, type: 14, lookf: true, c: true
        });
        return mc;
    };

    this.initial = function (stageno) {
        // 配置座標の微調整：地面(y)に対して y-1.2ブロック分に浮かせて配置し、埋まりを防止
        const Y_OFFSET = 40;
        const GROUND_Y = 8 + Y_OFFSET;

        return [
            // プレイヤー開始位置
            { s: false, x: 2 * BLOCK_W, y: (GROUND_Y - 1.2) * BLOCK_H, r: 90, ch: 0, sc: 1 }, //(GROUND_Y - 1.2)

            // --- エリア1: 導入・チュートリアル ---
            { s: true, x: 5 * BLOCK_W, y: (GROUND_Y - 2) * BLOCK_H, r: 90, ch: 1, sc: "enemy_standard_ai" },
            { s: true, x: 10 * BLOCK_W, y: (GROUND_Y - 1.2) * BLOCK_H, r: 90, ch: 1, sc: "enemy_standard_ai" },

            // --- エリア2: アスレチック ---
            { s: true, x: 22 * BLOCK_W, y: (GROUND_Y - 5.2) * BLOCK_H, r: 90, ch: 1, sc: "enemy_fly" },
            { s: true, x: 25 * BLOCK_W, y: (GROUND_Y - 2) * BLOCK_H, r: 90, ch: 13, sc: "enemy_dash" },
            { s: true, x: 28 * BLOCK_W, y: (GROUND_Y - 2.2) * BLOCK_H, r: 90, ch: 1, sc: "enemy_standard_ai" },

            // 羽（二段ジャンプ）
            { s: true, x: 45 * BLOCK_W, y: (GROUND_Y - 7.2) * BLOCK_H, r: 90, ch: 59, sc: "item_drop" },

            // --- ボス：フォレストガーディアン (エリア1ボス) ---
            { s: true, x: 105 * BLOCK_W, y: (GROUND_Y - 1.2) * BLOCK_H, r: 90, ch: 14, sc: "boss_forest" },

            // --- エリア2: 垂直・縦拡張エリア (敵密度+20%) ---
            { s: true, x: 115 * BLOCK_W, y: (Y_OFFSET - 4) * BLOCK_H, r: 90, ch: 1, sc: "enemy_fly" },
            { s: true, x: 113 * BLOCK_W, y: (Y_OFFSET - 8) * BLOCK_H, r: 90, ch: 1, sc: "enemy_fly" },
            { s: true, x: 117 * BLOCK_W, y: (Y_OFFSET - 12) * BLOCK_H, r: 90, ch: 13, sc: "enemy_dash" },
            { s: true, x: 111 * BLOCK_W, y: (Y_OFFSET - 20) * BLOCK_H, r: 90, ch: 1, sc: "enemy_fly" },
            { s: true, x: 100 * BLOCK_W, y: (Y_OFFSET - 20) * BLOCK_H, r: 90, ch: 13, sc: "enemy_dash" },
            { s: true, x: 120 * BLOCK_W, y: (Y_OFFSET - 25) * BLOCK_H, r: 90, ch: 1, sc: "enemy_fly" },
            { s: true, x: 135 * BLOCK_W, y: (Y_OFFSET - 30) * BLOCK_H, r: 90, ch: 1, sc: "enemy_fly" },
            { s: true, x: 90 * BLOCK_W, y: (Y_OFFSET - 20) * BLOCK_H, r: 90, ch: 1, sc: "enemy_fly" },
            { s: true, x: 145 * BLOCK_W, y: (Y_OFFSET - 35) * BLOCK_H, r: 90, ch: 13, sc: "enemy_dash" },

            // パトロール敵（足場を往復）の追加
            { s: true, x: 135 * BLOCK_W, y: 18 * BLOCK_H, r: 90, ch: 13, sc: "enemy_patrol" },
            { s: true, x: 138 * BLOCK_W, y: 9 * BLOCK_H, r: 90, ch: 13, sc: "enemy_patrol" },
            { s: true, x: 135 * BLOCK_W, y: 6 * BLOCK_H, r: 90, ch: 13, sc: "enemy_patrol" },
            { s: true, x: 160 * BLOCK_W, y: 22 * BLOCK_H, r: 90, ch: 1, sc: "enemy_patrol" },
            { s: true, x: 130 * BLOCK_W, y: 22 * BLOCK_H, r: 90, ch: 1, sc: "enemy_patrol" },

            // ジャンプ敵（不規則な跳躍）の追加
            { s: true, x: 120 * BLOCK_W, y: (Y_OFFSET - 5) * BLOCK_H, r: 90, ch: 1, sc: "enemy_jump" },
            { s: true, x: 140 * BLOCK_W, y: 18 * BLOCK_H, r: 90, ch: 1, sc: "enemy_jump" },
            { s: true, x: 165 * BLOCK_W, y: 22 * BLOCK_H, r: 90, ch: 1, sc: "enemy_jump" },
            { s: true, x: 180 * BLOCK_W, y: 4 * BLOCK_H, r: 90, ch: 1, sc: "enemy_jump" },

            // エリア2ボス：第2ボス
            { s: true, x: 190 * BLOCK_W, y: 1 * BLOCK_H, r: 90, ch: 61, sc: "boss_forest_v2" },

            // ショートカット用コイン（導線）
            { s: true, x: 9.5 * BLOCK_W, y: (Y_OFFSET - 10) * BLOCK_H, r: 90, ch: 35, sc: "item_drop" },
            { s: true, x: 22.5 * BLOCK_W, y: (Y_OFFSET - 10) * BLOCK_H, r: 90, ch: 35, sc: "item_drop" },
            { s: true, x: 24.5 * BLOCK_W, y: (Y_OFFSET - 10) * BLOCK_H, r: 90, ch: 35, sc: "item_drop" },
            { s: true, x: 110 * BLOCK_W, y: (Y_OFFSET - 20) * BLOCK_H, r: 90, ch: 35, sc: "item_drop" },
            { s: true, x: 80 * BLOCK_W, y: (Y_OFFSET - 20) * BLOCK_H, r: 90, ch: 23, sc: "item_drop" }, //B
            { s: true, x: 60 * BLOCK_W, y: (GROUND_Y - 3) * BLOCK_H, r: 90, ch: 24, sc: "item_drop" }, //S
            { s: true, x: 50 * BLOCK_W, y: (Y_OFFSET - 14) * BLOCK_H, r: 90, ch: 25, sc: "item_drop" }, // 落下地点への導線
            { s: true, x: 180 * BLOCK_W, y: (GROUND_Y - 5) * BLOCK_H, r: 90, ch: 25, sc: "item_drop" }, // 落下地点への導線
            { s: true, x: 170 * BLOCK_W, y: 15 * BLOCK_H, r: 90, ch: 25, sc: "item_drop" }, // 落下地点への導線
            { s: true, x: 120 * BLOCK_W, y: (GROUND_Y + 3) * BLOCK_H, r: 90, ch: 25, sc: "item_drop" }, // 落下地点への導線

            // チェックポイント
            { s: true, x: 45 * BLOCK_W, y: (GROUND_Y - 1.2) * BLOCK_H, r: 0, ch: 60, sc: "checkpoint" },
            { s: true, x: 110 * BLOCK_W, y: (GROUND_Y - 1.2) * BLOCK_H, r: 0, ch: 60, sc: "checkpoint" },
            { s: true, x: 120 * BLOCK_W, y: 20 * BLOCK_H, r: 0, ch: 60, sc: "checkpoint" },
        ];
    };

    this.startroom_id = 0;
}
