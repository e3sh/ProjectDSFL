// シナリオ
//　scenario processor version Javascript
//　各オブジェクトの行動を指定するリスト。

//ボスキャラの動作に関するシナリオ
function sce_boss_0() {
    // 5Way用母機　中ボス
    //-----------------------------------------------------------------------
    this.init = function (scrn, o) {
        //o.name = "boss";
        o.vset(8);
        o.get_target(98);
        o.w_cnt = 0;

        o.custom_draw_enable = true;
    }

    this.draw = sce_boss_damage_gr;

    this.move = function (scrn, o) {

        switch (o.frame) {
            case 15:
                o.get_target(98);
                o.vset(0);
                break;
            case 22:
                o.vector = o.target_v();
                //o.set_object(103);
                break;
            case 27:
                //o.set_object(103);
                break;
            case 32:
                o.set_object(103);
                break;
            case 60://35
                o.frame = 12;
                o.w_cnt++;
                break;
            default:
                break;
        };
        o.frame++;

        if (o.w_cnt > 10) {
            o.w_cnt = 5;
            //o.vector = 90 + Math.floor(Math.random() * 180);
            o.vector += Math.floor(Math.random() * 180);
            o.vset(1);
            o.frame = 0;
        }

        return o.sc_move();
    }
}

function sce_boss_1() {

    //　弾を撒き散らす。ボス
    //-----------------------------------------------------------------------
    this.init = function (scrn, o) {
        o.name = "boss";
        o.vset(4);
        //o.mp = 12; //通常のキャラにする
        o.chr = 1;//鍵を出さないようにボスをはずす

        o.display_size = 0.001;
        o.weight = 2.0;

        o.hit_x *= 2.0;
        o.hit_y *= 2.0;

        o.custom_draw_enable = false;

        o.born_x = o.x;
        o.born_y = o.y;

        o.cnt = 0;
    }

    this.draw = sce_boss_damage_gr;

    this.move = function (scrn, o) {

        if (o.alive < 1000) {// 出現から1s(1000ms)
            o.display_size = 2.0 * (o.alive / 1000);
        } else {
            o.display_size = 2.0;
            o.custom_draw_enable = true;

            o.cnt += o.vecfrm;

            if (o.cnt > 7) {
                o.cnt = 0;
                o.set_object(30);
            }
            o.vset(0);
            o.vector = (o.vector + 8 * o.vecfrm + 360) % 360;
            //o.frame = 59; // 59;
        };

        o.x = o.born_x;
        o.y = o.born_y;

        if (o.status == 2) {
            o.set_object_ex(14, o.x, o.y, 180, 50);//Boss2
            o.status = 2;
        }

        return o.sc_move();
    }
}

function sce_boss_2() {

    const GLOWTIME = 2000;//ms(waittime)
    // HLaser用母機
    //-----------------------------------------------------------------------
    this.init = function (scrn, o) {
        o.name = "boss";
        o.vset(1);
        o.get_target(98);
        o.w_cnt = 0;

        //o.display_size = 0.001;
        o.display_size = 2.0;
        o.weight = 4.0;

        o.hit_x *= 2.0;
        o.hit_y *= 2.0;

        o.custom_draw_enable = true;
        o.smode = 0;

        o.maxhp = 300;
    }

    this.draw = sce_boss_damage_gr;

    this.move = function (scrn, o) {

        if (o.alive < GLOWTIME) {// 出現から1.5s(1500ms)
            //o.display_size = 2.0 * (o.alive / 1500);
            o.alpha = 255 * (o.alive / GLOWTIME);

            o.hp = o.maxhp;//出現中はHP減らない処理（一撃でmaxhpダメージ与えれば倒せるが）
            //o.type = 5;//出現中はEffectタイプにして無敵
        } else {
            o.display_size = 2.0;
            o.type = 2;

            o.get_target(98);
            o.vector = o.target_v();
            o.vset(1);

            let tc = Math.trunc((o.alive - GLOWTIME) / 100) % 100;//0.1s:100 count loop
            if (tc <= 1) {
                o.smode = 1;
                o.get_target(98);
                o.vector = o.target_v();
                o.vset(1);
            }
            o.vset(1);

            if ((tc > 10) && (tc < 45)) o.vset(0);

            if ((tc > 15) && (o.smode == 1)) {
                o.set_object_ex(32, o.x, o.y, (o.vector + 90) % 360, 49);
                o.set_object_ex(32, o.x, o.y, (o.vector + 270) % 360, 49);
                o.set_object(3);
                o.smode = 2;
            }

            if ((tc > 50) && (tc < 90)) o.vset(0);

            if ((tc > 55) && (o.smode == 2)) {
                let larm = (o.vector + 90) % 360;
                let rarm = (o.vector + 270) % 360;

                o.set_object_ex(32, o.x + o.Cos(larm) * 32, o.y + o.Sin(larm) * 32, o.vector, 51);
                o.set_object_ex(32, o.x, o.y, o.vector, 51);
                o.set_object_ex(32, o.x + o.Cos(rarm) * 32, o.y + o.Sin(rarm) * 32, o.vector, 51);

                o.smode = 0;
            }
        }
        if (o.status == 2) {
            o.bomb();
            //o.SIGNAL(0); //ボス戦終了のお知らせ(マップシナリオ進行の停止）
        }
        return o.sc_move();
    }
}
/*
function sce_boss_damage_gr(scrn, o) {
    //Bossのダメージゲージ表示

    cl = {};
    let w = o.gt.worldtoView(o.x, o.y);
    cl.x = w.x;
    cl.y = w.y;
    cl.sr = ((360 * ((o.maxhp - o.hp) / o.maxhp) - 90) * (Math.PI / 180));
    cl.draw = function (device) {
        device.beginPath();
        device.strokeStyle = "white";
        device.lineWidth = "5";
        device.beginPath();
        device.arc(this.x, this.y, 32 + 10, this.sr, 1.5 * Math.PI, false);
        device.stroke();

        device.beginPath();
        device.strokeStyle = "silver";
        device.lineWidth = "1";
        device.arc(this.x, this.y, 30 + 10, 0, 2 * Math.PI, false);

        device.stroke();
        device.beginPath();
        device.arc(this.x, this.y, 34 + 10, 0, 2 * Math.PI, false);
        device.stroke();
    }
    scrn.putFunc(cl);
    //        scrn.putchr8(o.display_size+ " ", o.x+100, o.y+100);
}
*/
function sce_boss_damage_gr(scrn, o) {
    //Bossのダメージゲージ表示
    if (!Boolean(o.hpbbw)) o.hpbbw = Math.trunc((o.hp / o.maxhp) * 100);

    cl = {};
    let w = o.gt.worldtoView(o.x, o.y);
    cl.x = w.x;
    cl.y = w.y + 3 * o.display_size;
    //cl.sr = ((360 * ((o.maxhp - o.hp) / o.maxhp) - 90) * (Math.PI / 180));
    cl.sr = (o.hp / o.maxhp) * 0.5 * Math.PI;

    cl.bbw = (o.hpbbw / 100) * 0.5 * Math.PI;

    let now_bw = Math.trunc((o.hp / o.maxhp) * 100);
    if (o.hpbbw > now_bw) o.hpbbw = o.hpbbw - 1;
    if (o.hpbbw <= now_bw) o.hpbbw = now_bw;

    cl.cbar = (o.hp / o.maxhp > 0.5) ? "limegreen" : "yellowgreen";//(o.hp / o.maxhp>0.3)?"yellowgreen":"red"; 
    cl.cborder = (o.hp / o.maxhp > 0.5) ? "white" : (o.hp / o.maxhp > 0.3) ? "yellow" : "orange";

    cl.colf = (o.hp / o.maxhp > 0.3) ? true : false;
    cl.draw = function (device) {

        let st = (1.25 - 0.5) * Math.PI;
        let ed = (0.75 - 0.5) * Math.PI;
        let v = st - this.sr;

        let bv = st - this.bbw;

        device.beginPath();
        device.strokeStyle = "red";
        device.lineWidth = "5";
        device.beginPath();
        device.arc(this.x, this.y, 32 + 10, st, bv, true);
        device.stroke();

        device.beginPath();
        device.strokeStyle = this.cbar;
        device.lineWidth = "5";
        device.beginPath();
        device.arc(this.x, this.y, 32 + 10, st, v, true);
        device.stroke();

        device.beginPath();
        device.strokeStyle = this.cborder;
        device.lineWidth = "1";
        device.arc(this.x, this.y, 30 + 10, st, ed, true);

        device.stroke();
        device.beginPath();
        device.arc(this.x, this.y, 34 + 10, st, ed, true);
        device.stroke();
    }
    scrn.putFunc(cl);
    //        scrn.putchr8(o.display_size+ " ", o.x+100, o.y+100);
}

/**
 * 森エリアのボス：フォレストガーディアン
 * 地面の突進、踏みつけ、弾幕（後半）を使い分ける。
 */
function sce_boss_forest() {
    this.init = function (scrn, o) {
        o.vset(0);
        o.ai_state = "SLEEP";
        o.state_timer = 0;
        o.isGrounded = false;
        o.vx = 0;
        o.vy = 0;
        o.mp = 1; // 右向き初期
        o.maxhp = 25; // 50から25に削減
        o.hp = o.maxhp;
        o.attack = 2;
        o.display_size = 2.5; // 巨大化
        o.custom_draw_enable = true;
        o.get_target(98);
        o.sideView = true;
        o.mapCollision = false;
        o.jump_count = 0;

        o.hit_x = 48 * o.display_size;
        o.hit_y = 48 * o.display_size;
    }

    this.draw = sce_boss_damage_gr;

    this.move = function (scrn, o, mapsc) {
        const gravity = 0.4;
        const terminalVelocity = 10.0;
        const hx = o.hit_x / 2;
        const hy = o.hit_y / 2;

        o.old_x = o.x;
        o.old_y = o.y;

        // 1. 重力と接地判定
        if (!o.isGrounded) {
            o.vy += gravity * o.vecfrm;
            if (o.vy > terminalVelocity) o.vy = terminalVelocity;
        }
        o.y += o.vy * o.vecfrm;
        if (o.objCtrl.isHitY(o.x, o.y, hx, hy)) {
            if (o.vy > 0) {
                o.y = o.objCtrl.snapToFloor(o.y, hy);
                if (!o.isGrounded && o.ai_state !== "SLEEP") { // 着地した瞬間
                    o.sound.effect(13); // 爆発音(ドスン)
                    if (o.ai_state == "JUMP_ATTACK") {
                        o.ai_state = "RECOVER";
                        o.state_timer = 0;
                    }
                }
                o.isGrounded = true;
                o.vy = 0;
            } else if (o.vy < 0) {
                o.y = o.objCtrl.snapToCeil(o.y, hy);
                o.vy = 0;
            }
        }
        o.isGrounded = o.objCtrl.isHitY(o.x, o.y + 1, hx, hy);

        // 2. 思考ロジック
        o.state_timer += o.vecfrm;
        o.get_target(98);
        let dist = o.target ? o.target_d(o.target.x, o.target.y) : 9999;

        switch (o.ai_state) {
            case "SLEEP":
                o.vx = 0;
                if (dist < 800) {
                    o.ai_state = "IDLE";
                    o.state_timer = 0;
                }
                break;
            case "IDLE":
                o.vx = 0;
                if (o.state_timer > 60) {
                    o.ai_state = (Math.random() > 0.4) ? "CHASE" : "PRE_JUMP";
                    o.state_timer = 0;
                }
                break;
            case "CHASE":
                if (o.target) {
                    o.vx = (o.target.x < o.x) ? -3.0 : 3.0;
                    o.mp = (o.vx < 0) ? 2 : 1;
                    if (o.state_timer > 120 || dist < 100) {
                        o.ai_state = "IDLE";
                        o.state_timer = 0;
                    }
                }
                break;
            case "PRE_JUMP":
                o.vx = 0;
                if (o.state_timer > 30) {
                    o.ai_state = "JUMP_ATTACK";
                    o.vy = -18.0; // 大ジャンプ
                    o.isGrounded = false;
                    // プレイヤーの方へ飛ぶ
                    if (o.target) {
                        o.vx = (o.target.x < o.x) ? -6.0 : 6.0;
                    }
                }
                break;
            case "JUMP_ATTACK":
                // 空中では弾を出す（HP半分以下）
                if (o.hp < o.maxhp / 2 && Math.trunc(o.state_timer) % 15 == 0) {
                    o.vector = o.target_v(); // プレイヤーの方向を向く
                    o.set_object(3); // 敵弾
                }
                break;
            case "RECOVER":
                o.vx = 0;
                if (o.state_timer > 80) { // 40から80に倍増（攻撃チャンスの増加）
                    o.ai_state = "IDLE";
                    o.state_timer = 0;
                }
                break;
        }

        // 3. X移動
        if (o.vx !== 0) {
            o.x += o.vx * o.vecfrm;
            if (o.objCtrl.isHitX(o.x, o.y, hx, hy)) {
                o.vx = -o.vx * 0.5;
                o.x = o.old_x;
            }
        }

        // 死亡時
        if (o.status == 2) {
            o.bomb(); // 敵弾消滅
            // 帰還用ポータルを生成 (x=112付近, ゲート手前 x=80 へのワープ)
            // set_object_ex(ch, x, y, r, sc, id)
            // sce_portal (id_x, id_y) はカスタムプロパティとして後で設定されるか、
            // 引数が足りないので set_object_ex の後にオブジェクトを取得して設定する必要があるが、
            // メッセージベースなので、sce_portal 側でデフォルト値を持つようにした。
            o.set_object_ex(58, 112 * 96, o.y, 0, "portal");
        }

        return o.sc_move();
    }
}

/**
 * エリア2ボス：フォレストガーディアン V2 (縦移動を要求するボス)
 */
function sce_boss_forest_v2() {
    this.init = function (scrn, o) {
        o.vset(0);
        o.ai_state = "SLEEP";
        o.state_timer = 0;
        o.isGrounded = false;
        o.vx = 0;
        o.vy = 0;
        o.mp = 1;
        o.maxhp = 40; // 少し強化
        o.hp = o.maxhp;
        o.attack = 3;
        o.display_size = 2.8; // さらに巨大化
        o.custom_draw_enable = true;
        o.get_target(98);
        o.sideView = true;
        o.mapCollision = false;
        o.jump_count = 0;

        o.hit_x = 48 * o.display_size;
        o.hit_y = 48 * o.display_size;
    }

    this.draw = sce_boss_damage_gr;

    this.move = function (scrn, o, mapsc) {
        const gravity = 0.45; // 重力強化
        const terminalVelocity = 12.0;
        const hx = o.hit_x / 2;
        const hy = o.hit_y / 2;

        o.old_x = o.x;
        o.old_y = o.y;

        // 1. 重力と接地判定
        if (!o.isGrounded) {
            o.vy += gravity * o.vecfrm;
            if (o.vy > terminalVelocity) o.vy = terminalVelocity;
        }
        o.y += o.vy * o.vecfrm;
        if (o.objCtrl.isHitY(o.x, o.y, hx, hy)) {
            if (o.vy > 0) {
                o.y = o.objCtrl.snapToFloor(o.y, hy);
                if (!o.isGrounded && o.ai_state !== "SLEEP") { // 着地
                    o.sound.effect(13); // ドスン
                    // 着地衝撃波 (左右に弾を発発射)
                    o.vector = 0;
                    o.set_object_ex(3, o.x - 32, o.y, 270, 4); // 左
                    o.set_object_ex(3, o.x + 32, o.y, 90, 4);  // 右

                    if (o.ai_state == "JUMP_ATTACK") {
                        o.ai_state = "RECOVER";
                        o.state_timer = 0;
                    }
                }
                o.isGrounded = true;
                o.vy = 0;
            } else if (o.vy < 0) {
                o.y = o.objCtrl.snapToCeil(o.y, hy);
                o.vy = 0;
            }
        }
        o.isGrounded = o.objCtrl.isHitY(o.x, o.y + 1, hx, hy);

        // 2. 思考ロジック
        o.state_timer += o.vecfrm;
        o.get_target(98);
        let dist = o.target ? o.target_d(o.target.x, o.target.y) : 9999;

        switch (o.ai_state) {
            case "SLEEP":
                o.vx = 0;
                if (dist < 800) {
                    o.ai_state = "IDLE";
                    o.state_timer = 0;
                }
                break;
            case "IDLE":
                o.vx = 0;
                if (o.state_timer > 40) { // 判断速度10%以上強化
                    let r = Math.random();
                    if (r > 0.6) o.ai_state = "DASH";
                    else if (r > 0.3) o.ai_state = "PRE_JUMP";
                    else o.ai_state = "CHASE";
                    o.state_timer = 0;
                }
                break;
            case "CHASE":
                if (o.target) {
                    o.vx = (o.target.x < o.x) ? -3.5 : 3.5;
                    o.mp = (o.vx < 0) ? 2 : 1;
                    if (o.state_timer > 90 || dist < 120) {
                        o.ai_state = "IDLE";
                        o.state_timer = 0;
                    }
                }
                break;
            case "DASH": // 速い突進
                if (o.target) {
                    o.vx = (o.target.x < o.x) ? -8.0 : 8.0;
                    o.mp = (o.vx < 0) ? 2 : 1;
                    if (o.state_timer > 50) {
                        o.ai_state = "IDLE";
                        o.state_timer = 0;
                    }
                }
                break;
            case "PRE_JUMP":
                o.vx = 0;
                if (o.state_timer > 20) {
                    o.ai_state = "JUMP_ATTACK";
                    o.vy = -18.0;
                    o.isGrounded = false;
                    if (o.target) {
                        o.vx = (o.target.x < o.x) ? -7.0 : 7.0;
                    }
                }
                break;
            case "JUMP_ATTACK":
                // 対空弾: プレイヤーが上にいる場合、真上付近に撃つ
                if (Math.trunc(o.state_timer) % 20 == 0) {
                    if (o.target && o.target.y < o.y - 150) {
                        o.vector = 0; // 真上
                        o.set_object(12); // ランダム方向に散る弾(ch 12)を真上近くに
                    } else {
                        o.vector = o.target_v();
                        o.set_object(3);
                    }
                }
                break;
            case "RECOVER":
                o.vx = 0;
                if (o.state_timer > 50) {
                    o.ai_state = "IDLE";
                    o.state_timer = 0;
                }
                break;
        }

        // 3. X移動
        if (o.vx !== 0) {
            o.x += o.vx * o.vecfrm;
            if (o.objCtrl.isHitX(o.x, o.y, hx, hy)) {
                o.vx = -o.vx * 0.5;
                o.x = o.old_x;
            }
        }

        if (o.status == 2) {
            o.bomb();
            o.set_object_ex(22, o.x, o.y, 0, "item_drop"); // Key
        }

        return o.sc_move();
    }
}

