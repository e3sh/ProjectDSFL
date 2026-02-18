// シナリオ
//　scenario processor version Javascript
//　各オブジェクトの行動を指定するリスト。

//アイテムの動作に関わるシナリオ
function sce_item_direct_homing() {
    //[s]自機に直接ホーミング(typeと絵を変更も）＜変更はbomb2処理で
    //-----------------------------------------------------------------------
    this.init = function (scrn, o) {
        //	    o.type = 4;
        //	    o.mp = 18;
        //	    o.score = 8;
        o.vector = 0;
        o.vset(16);
        o.display_size = 1.0;

        o.colcheck = true;

        o.jump = 0;
        o.jpvec = -5.0;

        o.shiftx = 0;
        o.shifty = 0;
    }

    this.move = function (scrn, o) {

        switch (o.frame) {
            case 1:
                o.get_target(98);
                break;
            case 3:
                o.get_target(98);
                o.vector = o.target_v();
            case 4:
                if (Boolean(this.target)) {
                    let d = o.target_d(o.target.x, o.target.y);
                    d = (d < 15) ? d + 1 : 16;
                    o.vset(d);
                }
            case 8:
                o.frame = 2;
                break;
            default:
                break;
        };
        if (o.mapCollision) o.change_sce("common_vset0");

        o.frame++;

        return o.sc_move();
    }
}

function sce_item_near_homing() {
    //得点アイテム用(近づくとホーミングしてくる用）
    //-----------------------------------------------------------------------
    this.init = function (scrn, o) {
        o.vset(0);
        o.get_target(98);
    }

    this.move = function (scrn, o) {

        if (!Boolean(this.target)) {
            o.get_target(98);
        }

        if (Boolean(this.target)) {
            let d = o.target_d(o.target.x, o.target.y);

            if (d < 40) {
                //            d = (d < 15) ? d + 1 : 16;
                o.vector = o.target_v();
                o.vset(4);
            }
        };

        return o.sc_move();
    }
}
/*backup
function sce_item_movingstop() {
    //死んでアイテム放出用（少し進んで止まる）
    //-----------------------------------------------------------------------
    this.init = function (scrn, o) {
        o.vset(1);
    }

    this.move = function (scrn, o) {

        if (o.frame > 100) o.vset(0);
        o.frame++;

        return o.sc_move();
    }
*/

function sce_item_movingstop() {
    //死んでアイテム放出用（跳ねて進んで止まる）2024/04/08跳ねるようにverup 
    //-----------------------------------------------------------------------
    this.init = function (scrn, o) {
        o.vset(1);

        o.wmapc = false; //接地していないtrue
        o.colcnt = 0;  //衝突状態カウント

        o.colcheck = true;

        o.jump = 0;
        o.jpvec = -5.0;

        o.shiftx = 0;
        o.shifty = 0;
    }

    this.move = function (scrn, o) {

        if (o.frame > 60 && !o.wmapc) {//1秒後接地したら
            o.colcheck = true;
            //reset jump
            o.jump = 0;
            o.jpvec = 0;

            o.shiftx = 0;
            o.shifty = 0;

            o.change_sce("common_vset0");//止まる
        } else {
            if (!o.wmapc) {//1秒経過していない状態で接地していたら->ジャンプする
                //set jump
                o.wmapc = true;

                o.jump = 1;
                o.jpvec = -3;//-5.6 - 0.4 * o.vecfrm;;
                o.colcheck = false;
            };
        }
        o.frame++;

        if (o.jump == 1) {//ジャンプ中処理
            o.shifty = o.shifty + o.jpvec;
            o.jpvec = o.jpvec + 0.4 * o.vecfrm;
            o.prioritySurface = true;
            if (o.shifty > 0) {//着地した
                o.jump = 0;
                o.shifty = 0;
                o.prioritySurface = false;
                o.colcheck = true;

                o.wmapc = false;

                //o.change_sce("common_vset0");
            }
            return o.sc_move();
        }

        if (o.mapCollision) {
            //o.colcnt++;
            if ((o.colcnt > 1)) {//&&!o.wmapc) {//連続衝突するとジャンプして回避してみるx
                //o.wmapc = true;

                //o.jump = 1;
                //o.jpvec = -3;//-5.6 - 0.4 * o.vecfrm;;
                //o.colcheck = false;

                o.vector = Math.floor(Math.random() * 360);//適当な向きに飛ぶ
                o.vset(1);
            } else {
                o.colcheck = true;
                o.vset(1);
            }
        } else {
            //o.colcnt = 0;
        }

        return o.sc_move();
    }

}

function sce_item_drop() {
    // 横スクロール：重力で落下して接地するアイテム
    // -----------------------------------------------------------------------
    this.init = function (scrn, o) {
        // 出現時の跳ね上がり設定（o.vectorを元に左右に散らす）
        let speed = 2.0;
        o.vx = Math.cos(o.vector * Math.PI / 180) * speed;
        o.vy = -3.0 - Math.random() * 2.0; // 上方向にポップ

        o.isGrounded = false;
        o.hit_x = 16;
        o.hit_y = 16;

        o.sideView = true;
        o.mapCollision = false;
    }

    this.move = function (scrn, o, mapsc) {
        const gravity = 0.3;
        const terminalVelocity = 6.0;

        // 重力適用
        if (!o.isGrounded) {
            o.vy += gravity * o.vecfrm;
            if (o.vy > terminalVelocity) o.vy = terminalVelocity;
        }

        // --- 物理演算と衝突判定 ---
        const objc = o.objCtrl;
        const hx = o.hit_x / 2;
        const hy = o.hit_y / 2;

        o.sideView = true;
        o.mapCollision = false;

        // Y軸移動と衝突
        o.y += o.vy * o.vecfrm;
        if (objc.isHitY(o.x, o.y, hx, hy)) {
            if (o.vy > 0) { // 下方向に衝突（接地）
                o.vy = 0;
                o.y = objc.snapToFloor(o.y, hy);
                o.isGrounded = true;
                o.vx *= 0.8; // 接地したら摩擦で減速
            } else if (o.vy < 0) { // 上方向に衝突
                o.vy = 0;
                o.y = objc.snapToCeil(o.y, hy);
            }
        }

        // 地面に接しているかのチェック
        if (!o.isGrounded) {
            o.isGrounded = objc.isHitY(o.x, o.y + 1, hx, hy);
        }
        if (o.isGrounded && o.vy > 0) o.vy = 0;

        // X軸移動と衝突
        if (Math.abs(o.vx) > 0.1) {
            o.x += o.vx * o.vecfrm;
            if (objc.isHitX(o.x, o.y, hx, hy)) {
                o.vx *= -0.5; // 壁に当たったら跳ね返る
            }
            if (o.isGrounded) o.vx *= 0.9; // 接地中の摩擦
        }

        // status=2 (衝突時) の処理を sc_move に任せる (アイテム回収用)
        return o.sc_move();
    }
}

function sce_checkpoint() {
    // 触れるとリスポーン地点を更新する
    // -----------------------------------------------------------------------
    this.init = function (scrn, o) {
        o.vset(0);
        o.colcheck = true;
    }

    this.move = function (scrn, o, mapsc) {
        if (o.status === 2) { // 衝突
            o.state.Game.player.checkpoint = { x: o.x, y: o.y };
            o.sound.effect(10); // 取得音
            //o.get_item(60); // Bookmarkアイテムを取得
            //o.state.obUtil.messageconsole.write("BOOKMARK: CHECKPOINT UPDATED");
            //o.status = 0; // 取得したら消える

            //o.get_target(98);
            //o.target.homeflag = true; //LvUpCheck
        }
        return o.sc_move();
    }
}

function sce_portal() {
    // 触れると特定の座標へワープさせる
    // -----------------------------------------------------------------------
    this.init = function (scrn, o) {
        o.vset(0);
        o.colcheck = true;
        // dst.x, dst.y がワープ先座標
    }

    this.move = function (scrn, o, mapsc) {
        if (o.status === 2) { // 衝突
            if (o.crash && o.crash.type === 98) { // プレイヤーが触れた
                o.crash.x = o.id_x || 80 * 96; // デフォルトは x=80 blocks
                o.crash.y = o.id_y || (48 - 1.2) * 96; // デフォルトは地面

                o.sound.effect(11); // ワープ音（仮）
                o.state.obUtil.messageconsole.write("RETURNED TO SAFE AREA");
                o.status = 0; // 使用したら消える
            }
        }
        return o.sc_move();
    }
}