// シナリオ
//　scenario processor version Javascript
//　各オブジェクトの行動を指定するリスト。

//敵の動作シナリオ（ボスは別ファイル）
function sce_enemy_move_n(num1, num2) {
    //　出現後、まっすぐ進んだ後向き変更してしばらく後にさらに向き変更する
    //　途中でいろいろ弾打ったりするパターン　　
    //-----------------------------------------------------------------------

    this.init = function (scrn, o) {
        o.vset(1);

        o.pickgetf = false;
        o.pickviewitem = 0;

        o.custom_draw_enable = true;
    }

    this.draw = sce_enemy_inv_gr;

    this.move = function (scrn, o) {

        switch (o.frame) {
            case 80:
                o.get_target(98);
                break;
            case 90:
                //				o.vector = o.target_r( o.target.x, o.target.y );
                break;
            case 100:
                o.vector = o.target_v(); //o.vector = o.target_r( o.target.x, o.target.y );
                o.set_object(103);
                break;
            case 110:
                o.set_object(3);
                break;
            case 120:
                //o.set_object(4);
                o.vector += num1;
                o.vector = o.vector % 360;
                o.vset(1);
                break;
            case 140:
                //inventry check
                let f = sce_enemy_inv_check(o.pick);
                if (f != 0) {
                    o.pickgetf = true;
                    o.pickviewitem = f;
                }
                //    o.set_object(103);
                break;
            case 160:
                o.vector = +num1;
                o.vector = o.vector % 360;
                o.vset(1);
                break;
            case 200:
                o.vector = +num1;
                o.vector = o.vector % 360;
                o.vset(1);
                o.frame = 50;
                break;
            default:
                break;
        }

        if (o.vector > 180) { o.mp = (o.vector < 290) ? 5 : 14; } else { o.mp = (o.vector > 70) ? 4 : 13; };
        o.frame++;
        //o.frame++; //frame rate *2
        if (o.jump == 1) {
            o.shifty = o.shifty + o.jpvec;
            o.jpvec = o.jpvec + 0.4 * o.vecfrm;
            o.prioritySurface = true;
            if (o.shifty > 0) {
                o.jump = 0;
                o.shifty = 0;
                o.prioritySurface = false;
                o.colcheck = true;

                o.vector = Math.floor(Math.random() * 360);//適当な向きに飛ぶ
                o.vset(1);

                o.wmapc = false;
            }
            return o.sc_move();
        }


        if (o.mapCollision) {
            //o.colcnt++;
            if (o.colcnt > 1) {//連続衝突するとジャンプして回避してみる
                o.wmapc = true;

                o.jump = 1;
                o.jpvec = -5.6 - 0.4 * o.vecfrm;;
                o.colcheck = false;

                o.vector = Math.floor(Math.random() * 360);//適当な向きに飛ぶ
                o.vset(1);
                //o.wmapc = true;
            } else {
                o.colcheck = true;
            }
        }

        return o.sc_move();
    }
}

function sce_enemy_turn(num) {
    //　回りながら移動する敵の動き、途中弾撃つ
    //-----------------------------------------------------------------------
    this.init = function (scrn, o) {
        o.vset(4);

        o.pickgetf = false;
        o.pickviewitem = 0;

        o.custom_draw_enable = true;
    }

    this.draw = sce_enemy_inv_gr;

    this.move = function (scrn, o) {

        switch (o.frame) {
            case 5:
                //                o.set_object(3);
                o.set_object_ex(3, o.x, o.y, o.vector + Math.floor(Math.random() * 40) - 20, "exev_5expansion");
                break;
            case 15:
                o.vector += num;
                o.vset(4);
                break;
            case 25:
                o.vector += num;
                o.vset(4);
                break;
            case 35:
                o.vector += num;
                o.vset(4);
                break;
            case 45:
                o.frame = 1;
                //inventry check
                let f = sce_enemy_inv_check(o.pick);
                if (f != 0) {
                    o.pickgetf = true;
                    o.pickviewitem = f;
                }
                break;
            default:
                break;
        }
        o.frame++;

        if (o.vector > 180) { o.mp = (o.vector < 290) ? 5 : 14; } else { o.mp = (o.vector > 70) ? 4 : 13; };

        if (o.jump == 1) {
            o.shifty = o.shifty + o.jpvec;
            o.jpvec = o.jpvec + 0.4 * o.vecfrm;
            o.prioritySurface = true;
            if (o.shifty > 0) {
                o.jump = 0;
                o.shifty = 0;
                o.prioritySurface = false;
                o.colcheck = true;

                o.vector = Math.floor(Math.random() * 360);//適当な向きに飛ぶ
                o.vset(4);

                o.wmapc = false;
            }
            return o.sc_move();
        }

        if (o.mapCollision) {
            //o.colcnt++;
            if (o.colcnt > 1) {//連続衝突するとジャンプして回避してみる
                o.wmapc = true;

                o.jump = 1;
                o.jpvec = -5.6 - 0.4 * o.vecfrm;;
                o.colcheck = false;

                o.vector = Math.floor(Math.random() * 360);//適当な向きに飛ぶ
                o.vset(4);
                //o.wmapc = true;
            } else {
                o.colcheck = true;
            }
        }
        return o.sc_move();
    }
}

function sce_enemy_change_s() {
    //　まっすぐ下に降りて来ながらExevent1番実行した後、0.5秒後シナリオを9に変更
    //　ほぼ動作テスト用
    //-----------------------------------------------------------------------
    this.init = function (scrn, o) {
        o.vset(4);
        o.vector = 180;
    }

    this.move = function (scrn, o) {

        if (o.frame == 15) {
            o.set_object(102);
            o.change_sce(9);
        }
        o.frame++;

        return o.sc_move();

    }
}

function sce_enemy_moveshot() {

    //移動しながら定期的に弾をばら撒いていく（その１）
    //-----------------------------------------------------------------------
    this.init = function (scrn, o) {
        o.vset(4);

        o.pickgetf = false;
        o.pickviewitem = 0;

        o.custom_draw_enable = true;
    }

    this.draw = sce_enemy_inv_gr;

    this.move = function (scrn, o) {

        o.vset(4);

        if (o.vector > 180) { o.mp = (o.vector < 290) ? 5 : 14; } else { o.mp = (o.vector > 70) ? 4 : 13; };

        if (o.frame % 50 == 5) {
            //inventry check
            let f = sce_enemy_inv_check(o.pick);
            if (f != 0) {
                o.pickgetf = true;
                o.pickviewitem = f;
            }
            //            o.set_object(12);
            if (o.frame > 3600) {
                o.set_object_ex(8, o.x, o.y, o.vector, "en_bullet_homing");
            } else {
                o.set_object_ex(5, o.x, o.y, o.vector, "en_bullet_turn");
            }
        }
        o.frame++;

        if (o.jump == 1) {
            o.shifty = o.shifty + o.jpvec;
            o.jpvec = o.jpvec + 0.4 * o.vecfrm;
            o.prioritySurface = true;
            if (o.shifty > 0) {
                o.jump = 0;
                o.shifty = 0;
                o.prioritySurface = false;
                o.colcheck = true;

                o.vector = Math.floor(Math.random() * 360);//適当な向きに飛ぶ
                o.vset(4);

                o.wmapc = false;
            }
            return o.sc_move();
        }


        if (o.mapCollision) {
            //o.colcnt++;
            if (o.colcnt > 1) {//連続衝突するとジャンプして回避してみる
                o.wmapc = true;

                o.jump = 1;
                o.jpvec = -5.6 - 0.4 * o.vecfrm;;
                o.colcheck = false;

                o.vector = Math.floor(Math.random() * 360);//適当な向きに飛ぶ
                o.vset(4);
                //o.wmapc = true;
            } else {
                o.colcheck = true;
            }
        }

        return o.sc_move();
    }
}

function sce_enemy_randomshot() {
    // ランダム弾用母機
    //-----------------------------------------------------------------------
    this.init = function (scrn, o) {
        o.vset(4);
        o.w_cnt = 0;

        o.display_size = 1.5;
        o.weight = 2.0;

        o.hit_x *= 1.5;
        o.hit_y *= 1.5;

        o.hp = 3; // 2-3ヒットで倒せるように調整 (GDD準拠)
        o.maxhp = o.hp;
        o.attack = 1; // 接触ダメージ: 1

        o.pickgetf = false;
        o.pickviewitem = 0;

        o.custom_draw_enable = true;
    }

    this.draw = sce_enemy_inv_gr;

    this.move = function (scrn, o) {

        switch (o.frame) {
            case 10:
                o.vset(0);
                break;
            case 13:
                o.set_object(12);
                break;
            case 30:
                o.frame = 12;
                o.w_cnt++;
                break;
            default:
                break;
        };
        o.frame++;

        if (o.w_cnt > 5) {
            o.w_cnt = 0;
            //			o.vector = 170 + Math.floor( Math.random() * 20 );
            o.vset(2);
            o.frame = 0;

            //inventry check
            let f = sce_enemy_inv_check(o.pick);
            if (f != 0) {
                o.pickgetf = true;
                o.pickviewitem = f;
            }
        }

        if (o.jump == 1) {
            o.shifty = o.shifty + o.jpvec;
            o.jpvec = o.jpvec + 0.4 * o.vecfrm;
            o.prioritySurface = true;

            o.mapCollision = false;
            if (o.shifty > 0) {
                o.jump = 0;
                o.shifty = 0;
                o.prioritySurface = false;
                o.colcheck = true;

                o.vector = Math.floor(Math.random() * 360);//適当な向きに飛ぶ
                o.vset(2);

                o.wmapc = false;
            }
            return o.sc_move();
        }
        //if (o.vector > 180) { o.mp = 5; } else { o.mp = 4; }
        if (o.vector > 180) { o.mp = (o.vector < 290) ? 5 : 14; } else { o.mp = (o.vector > 70) ? 4 : 13; };

        if (o.mapCollision) {
            if (o.colcnt > 1) {//連続衝突するとジャンプして回避してみる
                o.wmapc = true;
                speed = 2;

                o.jump = 1;
                o.jpvec = -5.6 - 0.4 * o.vecfrm;;
                o.colcheck = false;

                o.vector = Math.floor(Math.random() * 360);//適当な向きに飛ぶ
                o.vset(speed);
                //o.wmapc = true;
            } else {
                o.colcheck = true;
            }
        }
        return o.sc_move();
    }
}

function sce_enemy_move_std() {
    //　出現後、まっすぐ進んだ後ぶつかったら向き変更
    //-----------------------------------------------------------------------

    this.init = function (scrn, o) {
        o.vset(2);
        o.wmapc = false;
        o.colcnt = 0;
    }

    this.move = function (scrn, o) {
        o.frame++;

        if (o.jump == 1) {
            o.shifty = o.shifty + o.jpvec;
            o.jpvec = o.jpvec + 0.4 * o.vecfrm;
            o.prioritySurface = true;

            o.mapCollision = false;
            if (o.shifty > 0) {
                o.jump = 0;
                o.shifty = 0;
                o.prioritySurface = false;
                o.colcheck = true;

                o.vector = Math.floor(Math.random() * 360);//適当な向きに飛ぶ
                o.vset(2);

                o.wmapc = false;
            }
            return o.sc_move();
        }

        if (o.wmapc) {
            let v = (Math.floor(Math.random() * 2) == 0) ? 1 : 3;
            //o.vector = v;

            o.wmapc = false;

            o.vector += v * 90;
            o.vector = o.vector % 360;

            o.vset(2);

            //o.colcnt = 0;
        }

        //if (o.vector > 180) { o.mp = 5; } else { o.mp = 4; }
        if (o.vector > 180) { o.mp = (o.vector < 290) ? 5 : 14; } else { o.mp = (o.vector > 70) ? 4 : 13; };

        if (o.mapCollision) {
            if (o.colcnt > 1) {//連続衝突するとジャンプして回避してみる
                o.wmapc = true;
                speed = 2;

                o.jump = 1;
                o.jpvec = -5.6 - 0.4 * o.vecfrm;
                o.colcheck = false;

                o.vector = Math.floor(Math.random() * 360);//適当な向きに飛ぶ
                o.vset(speed);
                //o.wmapc = true;
            } else {
                o.colcheck = true;
            }
        }

        /*
        if (o.frame > 90 + Math.floor(Math.random() * 4) * 60) {
        o.frame = 0;
        }
        */

        return o.sc_move();
    }
}

function sce_enemy_move_std2(intrvl, sdst) {
    //　自機を追跡してくるパターン。
    //　intrvl_F毎に向き変更。iteminv_view 2023/1/14
    //-----------------------------------------------------------------------
    const INTERVAL = intrvl; //向き変更のインターバルf
    const SEARCHDIST = sdst;   //240;//target距離..

    this.init = function (scrn, o) {
        o.vset(2);
        o.wmapc = false; //衝突連続状態
        o.colcnt = 0;  //衝突状態カウント
        o.lockon_flag = false; //追跡状態
        //o.growf = true; //出現した状態　20flameでfalse

        o.colcheck = true;

        o.get_target(98);

        // o.pick_enable = false;
        o.autotrig = 10;
        o.autoshot = 0;
        o.weapongetf = false;
        o.weapontype = 0;

        o.jump = 0;
        o.jpvec = -5.0;

        o.shiftx = 0;
        o.shifty = 0;

        o.mvkeytrig = 0;
        o.maxspeed = 2;

        o.pickgetf = false; //何か持っているか?
        o.pickviewitem = 0;

        o.display_size = 1.0;

        o.custom_draw_enable = true;
    }

    this.draw = sce_enemy_inv_gr;

    this.move = function (scrn, o) {
        o.frame++;

        if (o.jump == 1) {
            o.shifty = o.shifty + o.jpvec;
            o.jpvec = o.jpvec + 0.4 * o.vecfrm;
            o.prioritySurface = true;
            if (o.shifty > 0) {
                o.jump = 0;
                o.shifty = 0;
                o.prioritySurface = false;
                o.colcheck = true;

                o.wmapc = false;
            }
            return o.sc_move();
        }

        let speed = 0;

        //if (o.growf) {
        //    if (o.mapCollision) o.mapCollision = false; ;
        //}

        if (Boolean(o.target)) {//target(自機が存在している場合)一定距離だとロックオン
            //    if (o.target_d(o.target.x, o.target.y) < 300) { o.lockon_flag = true; }  
            o.lockon_flag = (o.target_d(o.target.x, o.target.y) < SEARCHDIST) ? true : false;
        }

        if (!o.wmapc) {
            o.mvkeytrig = (o.mvkeytrig++ > 30) ? 30 : o.mvkeytrig;
            speed = (o.mvkeytrig / 15 > o.maxspeed) ? o.maxspeed : o.mvkeytrig / 15
        } else {
            o.mvkeytrig = 0;
            //o.mvkeytrig--;
            //o.mvkeytrig = (o.mvkeytrig-- < 0)?0 : o.mvkeytrig;
            //o.wmapc = false;
        }

        if ((o.wmapc) && (o.lockon_flag)) {

            let v = o.target_v();

            let nv = 0;

            for (let i = 45; i < 320; i += 45) {

                if ((v > i - 22.5) && (v <= i + 22.5)) {
                    nv = i;
                }
            }
            o.vector = nv;

            o.vset(speed);

            o.wmapc = false;

            //o.colcnt = 0;
        } else {
            //o.vset(maxspeed);
        }

        if (o.vector > 180) { o.mp = (o.vector < 290) ? 5 : 14; } else { o.mp = (o.vector > 70) ? 4 : 13; };

        //
        //  under 70 upper 290  
        // 
        //

        if (o.mapCollision) {
            //o.colcnt++;
            if (o.colcnt > 1) {//連続衝突するとジャンプして回避してみる
                o.wmapc = true;
                speed = o.maxspeed;

                o.jump = 1;
                o.jpvec = -5.6 - 0.4 * o.vecfrm;;
                o.colcheck = false;

                o.vector = Math.floor(Math.random() * 360);//適当な向きに飛ぶ
                o.vset(speed);
                //o.wmapc = true;
            } else {
                o.colcheck = true;
            }
        } else {
            //o.colcnt = 0;
        }

        o.autotrig -= o.vecfrm;
        if (o.autotrig <= 0) {
            o.autoshot = 0;
            o.autotrig = 5;
        }

        if (o.lockon_flag) {
            if ((o.autoshot == 0) && (o.weapongetf)) {
                o.autoshot = 1;
                o.autotrig = 30;
                switch (o.weapontype) {
                    case 1:
                        o.set_object(41); //sword
                        break;
                    case 2:
                        o.set_object(42); //axe
                        break;
                    case 3:
                        o.set_object(43); //boom
                        o.autotrig = 240;
                        break;
                    case 4:
                        o.set_object(44); //spare
                        break;
                    case 6:
                        o.set_object(49); //bow and arrow
                        o.set_object(48); //bow and arrow
                        break;
                    default:
                        o.set_object(45); //wand
                        o.set_object(2); //bullet
                        o.autotrig = 240;
                        break;
                }
                //o.set_object_ex(20, o.x, o.y, 0, 43, "AT" + o.weapontype);
            }
        }

        let decwait = INTERVAL * (o.mvkeytrig / 37.5);//Interval*(0.0-0.8)
        if (o.frame > INTERVAL - decwait) {
            //ロックオン中はINTERVAL毎に向き調整
            if (o.lockon_flag) {
                o.target_rotate_r(12);//45);
            }
            o.vset(speed);

            o.frame = 0;
            o.get_target(98);

            //inventry check
            let f = sce_enemy_inv_check(o.pick);
            if (f != 0) {
                o.pickgetf = true;
                o.pickviewitem = f;

                let wt = sce_enemy_weapon_check(f);
                if (wt != 0) {
                    o.weapongetf = true;
                    o.weapontype = wt;
                }
            }
            //o.growf = false;
        }
        /*
        if (o.growf){
            o.display_size = 0.3 + (0.7/(6-(o.frame / 5)));
        }else{
            o.display_size = 1.0;
        }
        */
        //o.growf = false;

        return o.sc_move();
    }
}

function sce_enemy_weapon_check(item) {//アイテムリストが武器かどうかをチェック

    let ITEMLIST = [];

    ITEMLIST[1] = 16; //SWORD
    ITEMLIST[2] = 17; //AXE
    ITEMLIST[3] = 19; //BOOM
    ITEMLIST[4] = 18; //SPEAR
    ITEMLIST[5] = 15; //Wand
    ITEMLIST[6] = 50; //Bow

    //    16, 18, 19, 17, 15, //WEAPONS
    //　item: 15 WAND, 16 SWORD, 17 AXE, 18 SPEAR, 19 BOOM 50:BOw
    //  rc 0 NONE, 1 SWORD, 2 SPARE, 3 BOOM, 4 AXE, 5 WAND, 6 BOW 99 Dummy

    let rc = 0; //nonitem

    for (let i of ITEMLIST) { //武器リストと突き合わせ
        if (i == item) {
            rc = ITEMLIST.indexOf(i);
            return rc;
        }
    }
    return rc;
}

function sce_enemy_move_gen_grow() {
    //　ジェネレータから発生して動き出すまでの演出パターン。
    //　add 2023/1/27　//2023/02/24使用中止
    //-----------------------------------------------------------------------
    this.init = function (scrn, o) {
        o.vset(2);
        o.get_target(98);
        o.display_size = 0.3;
        o.colcheck = false;
    }

    this.move = function (scrn, o) {
        o.frame++;
        //o.mapCollision = false; ;

        if (o.vector > 180) { o.mp = 5; } else { o.mp = 4; }

        o.display_size = 0.3 + (0.7 * (o.frame / 20));

        if (o.frame > 20) {
            o.colcheck = true;
            o.change_sce("enemy_move_std2"); //出現完了でシナリオを通常に変更
        }

        return o.sc_move();
    }
}

function sce_enemy_generator(gr_intv, gr_num, gr_sce, gr_sdst) {
    //　敵機を吐き出してくるジェネレータ。
    //-----------------------------------------------------------------------
    const GROW_INTBL = gr_intv;   //120; //発生間隔-60flame
    const GROW_NUM = gr_num;  //5; //発生回数
    const GROW_TYPESCE = gr_sce;  //"enemy_move_std2";
    const GROW_SEARCHDIST = gr_sdst;   //300;//target距離..

    this.init = function (scrn, o) {
        o.vset(0);
        o.gencnt = 0;
        o.lockon_flag = false;
        o.mp = 31; //絵だけ青ウニュウに
        //o.hit_x = 8;　//重なり対策で当たり判定を小さく
        //o.hit_y = 8;

        o.get_target(98);
        o.hp = 3; // 2-3ヒットで倒せるように調整
        o.maxhp = o.hp;
        o.attack = 1; // 接触ダメージ: 1

        o.custom_draw_enable = true;
    }

    this.draw = sce_enemy_inv_gr;

    this.move = function (scrn, o) {
        o.frame += o.vecfrm;

        if (Boolean(o.target)) {
            if (o.target_d(o.target.x, o.target.y) < GROW_SEARCHDIST) {
                o.lockon_flag = true;
            }
        }

        if (o.frame > GROW_INTBL && Math.trunc(o.frame) % 3 == 0) {
            o.display_size = 1.0 + ((o.frame - GROW_INTBL) / 200);

            if (o.frame > (GROW_INTBL + 40)) o.display_size = 1.05 + (1 - o.frame % 6) * 0.05;
        }

        if (o.frame > (GROW_INTBL + 60)) {
            o.display_size = 1.0;
            if (o.gencnt >= GROW_NUM) { //GROW_NUM匹産んだら移動開始
                o.change_sce(GROW_TYPESCE);
            }

            if ((o.lockon_flag) && (o.gencnt < GROW_NUM)) {
                let v = o.target_v();

                o.set_object_ex(1, o.x, o.y, v,
                    GROW_TYPESCE);
                //o.set_object_ex(1, o.x + o.Cos(v) * 20, o.y + o.Sin(v) * 20, v, 
                //"enemy_move_gen_grow");//2023/02/24使用中止
                o.gencnt++;
            }
            o.frame = 0;
            o.get_target(98);
            o.vset(0);
        }

        return o.sc_move();
    }
}

function sce_enemy_trbox() {
    //　宝箱用/動かない/当たり判定の都合上、敵にする。(別タイプを設定したら不要）
    //-----------------------------------------------------------------------
    this.init = function (scrn, o) {
        //今の問題点（敵タイプなので誘爆で壊れてしまう）

        o.vset(0);

        o.colcheck = true;
        o.attack = 0;//宝箱から攻撃くらったら困るので0

        o.pickgetf = false;
        o.pickviewitem = 0;

        if (Boolean(o.parent)) o.pick = o.parent.pick;
    }

    this.move = function (scrn, o) {
        let f = 0;

        o.frame++;

        // o.sc_moveを使えないので、（押しても動かさないため）直接記述

        if (this.status == 2) {//状態が衝突の場合
            this.change_sce("effect_bomb_x");//7
            //this.sound.effect(8); //爆発音

            //入ってるアイテムを出す。
            for (let i = 0; i < this.pick.length; i++) {
                this.set_object_ex(this.pick[i], this.x, this.y, Math.floor(Math.random() * 360), "item_drop");
            }
            this.add_score(this.score);
        }

        //if (this.damageflag) {
        //    let onst = this.gt.in_view_range(this.x - (this.hit_x / 2), this.y - (this.hit_y / 2), this.hit_x, this.hit_y);
        //    if (onst) {
        //this.sound.effect(12); //hit音
        //    }
        //}

        if (this.status == 0) f = 1; //未使用ステータスの場合は削除

        // 移動処理はなし、押されても動かない。

        this.damageflag = false;

        return f;
        //return o.sc_move();//Item拾うのはItem側処理
    }
}

//Mimic
function sce_enemy_trbox_mimic() {
    //　宝箱用/動かない/当たり判定の都合上、敵にする。(別タイプを設定したら不要）
    //-----------------------------------------------------------------------
    this.init = function (scrn, o) {
        //今の問題点（敵タイプなので誘爆で壊れてしまう）

        o.vset(0);

        o.colcheck = true;
        //o.attack = 0;//宝箱から攻撃くらったら困るので0

        o.pickgetf = false;
        o.pickviewitem = 0;

        o.pick_enable = false;//物拾わないようにする。
    }

    this.move = function (scrn, o) {
        let f = 0;

        o.frame++;

        o.display_size = 1.0 + ((10 - (o.frame % 20)) / 200);
        // o.sc_moveを使えないので、（押しても動かさないため）直接記述

        if (this.status == 2) {//状態が衝突の場合
            this.change_sce("effect_bomb_x");//7
            //this.sound.effect(8); //爆発音

            //敵を出す処理
            let num = Math.floor(Math.random() * 4) + 3;//3～6
            for (let i = 0; i < num; i++) {
                let v = (360 / num) * i;
                o.set_object_ex(1, o.x + o.Cos(v) * 16, o.y + o.Sin(v) * 16, v,
                    //    "enemy_move_gen_grow");    
                    "enemy_move_std2");

            }
        }

        //if (this.damageflag) {
        //    let onst = this.gt.in_view_range(this.x - (this.hit_x / 2), this.y - (this.hit_y / 2), this.hit_x, this.hit_y);
        //    if (onst) {
        //this.sound.effect(12); //hit音
        //    }
        //}

        if (this.status == 0) f = 1; //未使用ステータスの場合は削除

        // 移動処理はなし、押されても動かない。

        this.damageflag = false;

        return f;
        //return o.sc_move();//SC_moveしないとItem拾わないので。これでも拾わず？
    }
}

//TimeOverEnemy
function sce_enemy_timeover() {
    //　自機を目標にしてのホーミング移動(時間切れ）
    //-----------------------------------------------------------------------
    this.init = function (scrn, o) {
        o.name = "timeover";
        o.vset(6);
        o.get_target(98);
        o.lifecount = 0;

        //o.cancelcol = flag;
        o.cancelcol = true;
        o.display_size = 2.0;

        o.hit_x *= 2.0;
        o.hit_y *= 2.0;

        o.attack = 10; //攻撃力

        o.pick_enable = false;//物は拾わんといて

        o.custom_draw_enable = true;
    }

    this.draw = sce_enemy_inv_gr;

    this.move = function (scrn, o) {

        switch (o.frame) {
            case 10:
                o.target_rotate_r(30);

                //if (o.vector > 180) { o.mp = 5; } else { o.mp = 4; }

                o.vset(6);
                break;
            case 15:
                o.get_target(98);
                o.frame = 9;
                break;
            default:
                break;
        }
        o.frame++;

        o.lifecount++;
        if ((o.lifecount % 300) == 250) {
            o.set_object_ex(8, o.x, o.y, o.vector, "en_bullet_homing");
        }

        if (o.cancelcol) this.mapCollision = false;

        return o.sc_move();
    }
}

function sce_enemy_inv_check(pick) {//敵が拾っているアイテムリストのうち1つを返す

    let ITEMLIST = [
        22, 27, 26, 21, //KEY,MAP,LAMP,1UP　
        15, 16, 17, 18, 19, 50, //WEAPONS
        51, 52, 53, 54, 55, 56, 57, 58,//ITEMS
        23, 24, 25, //COLORBALLS
        20, //BALL
        //    35,//:COINはPASS
        , 0
    ];

    let rc = 0; //nonitem
    for (let i of ITEMLIST) { //持っているもののうち、優先順位が高いものを選択
        for (let j of pick) {
            if (i == j) {
                rc = j;
                return rc;
            }
        }
    }
    return rc;

    /*
    ENEMY INV CHECK (敵の持ち物チェック）
        (ITEMLIST)  MotionPatternNo. SPDATAName
        15 WAND     MP38    Wand
        16 SWORD    MP15    Knife
        17 AXE      MP37    Axe
        18 SPEAR    MP35    Spear
        19 BOOM     MP36    Boom
        20 BALL     MP26    Ball1-3
        21 1UP      MP 1    Mayura1-4
        22 KEY      MP27    Key
        23 B_BALL   MP28    BallB1-3
        24 S_BALL   MP29    BallS1-3
        25 L_BALL   MP30    BallL1-3
        26 LAMP     MP33    Lamp
        27 MAP      MP34    Map
        (35 COIN)   MP32    Coin1-4
        (40 TRBOX)DISPLAY用 MP39 TrBox
        50 BOW      MP43    Bow
        51 AmuletR  MP50    <-SPDATAName
        52 AmuletG  MP51    KEYITEMS
        53 AmuletB  MP52
        54 CandleR  MP53
        55 CandleB  MP54
        56 RingR    MP55
        57 RingB    MP56
        58 Mirror   MP57    <-SPDATAName

        表示優先順位
        1)KEY　LANP　MAP　1UP
        2)WEAPON全般
        3)KEYITEMS
        4)COLORBALL
    */
}

function sce_enemy_inv_gr(scrn, o) {

    if (o.hp < o.maxhp) lbar_draw();

    if (!o.pickgetf) return;　//アイテム持っていない場合、処理せず。
    //if (o.weapongetf && o.lockon_flag) return; //武器使用時表示しない。
    let w = o.gt.worldtoView(o.x, o.y);

    if ((w.x >= 0) && (w.x <= scrn.cw) && (w.y >= 0) && (w.y <= scrn.ch)) {
        //scrn.putchr8("@", w.x, w.y);
        let tx = w.x + o.shiftx;
        let ty = w.y + o.shifty;

        w.x = w.x + o.Cos(o.vector) * 16;
        w.y = w.y + o.Sin(o.vector) * 16;

        if (!(o.weapongetf && o.lockon_flag)) {//武器使用時は表示しない。
            let f = o.pickviewitem; //sce_enemy_inv_check(o.pick);
            //scrn.put(spname[f], w.x, w.y); 
            scrn.put(o.dict_ch_sp(f), w.x, w.y);
        }
        if (o.pick.length > 1) {
            let ic = 0; for (let i of o.pick) { if (i != 35) ic++; }

            if (ic > 0) {
                w.x = tx - o.Cos(o.vector) * o.center_x;
                w.y = ty - o.Sin(o.vector) * o.center_y;

                scrn.put("TrBox", w.x, w.y, 0, 0, 255, 0.75);
            }
            //scrn.putchr8(o.pick.length, w.x, w.y);
        }
        //}
        //scrn.put(ptn, w.x, w.y, wvh, wr, o.alpha, o.display_size);
    }

    function lbar_draw() {
        if (!Boolean(o.hpbbw)) o.hpbbw = Math.trunc((o.hp / o.maxhp) * 32);

        let w = o.gt.worldtoView(o.x, o.y);

        lbar = {};

        lbar.hp = o.hp;
        lbar.mhp = o.maxhp;

        lbar.x = w.x + o.shiftx;
        lbar.y = w.y + o.shifty + o.hit_y + 3 * o.display_size;
        //scrn.putchr8(o.hp + "/" +o.maxhp+"."+o.hpbbw,w.x,w.y);

        lbar.bbw = o.hpbbw;

        let now_bw = Math.trunc((o.hp / o.maxhp) * 32);
        if (o.hpbbw > now_bw) o.hpbbw = o.hpbbw - 0.32;
        if (o.hpbbw <= now_bw) o.hpbbw = now_bw;

        lbar.cbar = (lbar.hp / lbar.mhp > 0.5) ? "limegreen" : "yellowgreen";//(lbar.hp/lbar.mhp>0.3)?"yellowgreen":"red"; 
        lbar.cborder = (lbar.hp / lbar.mhp > 0.5) ? "white" : (lbar.hp / lbar.mhp > 0.3) ? "yellow" : "orange";

        lbar.draw = function (device) {
            device.beginPath();
            device.fillStyle = "red";
            device.lineWidth = 1;
            device.fillRect(this.x - 16, this.y + 3, this.bbw, 2);
            device.stroke();

            device.beginPath();
            device.fillStyle = this.cbar;
            device.lineWidth = 1;
            device.fillRect(this.x - 16, this.y + 3, (this.hp / this.mhp) * 32, 2);
            device.stroke();

            device.beginPath();
            device.strokeStyle = this.cborder;
            device.lineWidth = 1;
            device.rect(this.x - 17, this.y + 2, 34, 4);
            device.stroke();
        }
        scrn.putFunc(lbar);
    }
}

function sce_enemy_patrol() {
    // 横スクロール：床の上を左右巡回するAI
    // -----------------------------------------------------------------------
    this.init = function (scrn, o) {
        o.vset(1.2);
        o.vector = 90; // Default Right
        o.isGrounded = false;
        o.vx = 1.2;
        o.vy = 0;
    }

    this.move = function (scrn, o, mapsc) {
        const gravity = 0.4;
        const terminalVelocity = 6.0;

        // 重力適用
        if (!o.isGrounded) {
            o.vy += gravity * o.vecfrm;
            if (o.vy > terminalVelocity) o.vy = terminalVelocity;
        }

        // --- 物理演算と衝突判定 ---
        const objc = o.objCtrl;
        o.hit_x = 32;
        o.hit_y = 32;
        const hx = o.hit_x / 2;
        const hy = o.hit_y / 2;

        o.sideView = true;
        o.mapCollision = false; // 二重移動防止

        // Y軸移動と衝突
        o.y += o.vy * o.vecfrm;
        if (objc.isHitY(o.x, o.y, hx, hy)) {
            if (o.vy > 0) { // 下方向に衝突（接地）
                o.vy = 0;
                o.y = objc.snapToFloor(o.y, hy);
                o.isGrounded = true;
            } else if (o.vy < 0) { // 上方向に衝突
                o.vy = 0;
                o.y = objc.snapToCeil(o.y, hy);
            }
            // snapToFloorが適用された場合、isGroundedを即時確定
            // この位置に置くことで、下方向への衝突解決時に確実に接地状態となる
            if (o.vy === 0) { // vyが0になったということは、衝突解決が行われた可能性が高い
                o.isGrounded = true;
            }
        }
        // 以下の行は、上記の衝突解決でisGroundedがtrueになった場合でも、
        // わずかな浮きなどでfalseに戻る可能性があったため、上記の変更でより確実に接地状態を維持する。
        // o.isGrounded = objc.isHitY(o.x, o.y + 1, hx, hy);
        if (o.isGrounded && o.vy > 0) o.vy = 0;

        // X軸移動と衝突
        o.x += o.vx * o.vecfrm;
        if (objc.isHitX(o.x, o.y, hx, hy)) {
            o.vx *= -1; // 反転
            // 壁に埋まらないように位置を微調整（タイルの境界にスナップ：96オフセット考慮）
            if (o.vx > 0) { // 右向き（左側の壁に当たった）
                o.x = Math.floor((o.x - hx - 96) / 32) * 32 + 96 + 32 + hx + 0.5;
            } else { // 左向き（右側の壁に当たった）
                o.x = Math.floor((o.x + hx - 96) / 32) * 32 + 96 - hx - 0.5;
            }
        }

        // 崖で反転する処理
        if (o.isGrounded) {
            const side = (o.vx > 0) ? hx + 4 : -hx - 4;
            if (!objc.checkMap(o.x + side, o.y + hy + 8)) {
                o.vx *= -1; // 崖なら反転
            }
        }

        return o.sc_move(); // sc_moveを呼び出して消滅・ダメージ判定を行う
    }
}

function sce_enemy_standard_ai() {
    // GDD準拠の標準AI: 待機、索敵、追跡、予備動作、攻撃、隙
    // -----------------------------------------------------------------------
    this.init = function (scrn, o) {
        o.vset(0);
        o.ai_state = "IDLE";
        o.state_timer = 0;
        o.isGrounded = false;
        o.vx = 0;
        o.vy = 0;
        o.mp = 5; // 左向き初期値
        o.hp = 3;
        o.maxhp = 3;
        o.attack = 1;
        o.display_size = 1.0;
        o.custom_draw_enable = true;
        o.get_target(98);
        o.sideView = true;
        o.mapCollision = false;

        // 団子状態防止用の個別オフセット (攻撃射程 64px を超えない範囲で固定)
        o.target_off_x = ((o.id % 5) - 2) * 16; // -32, -16, 0, 16, 32
        o.target_off_y = ((o.id % 3) - 1) * 8;
    }

    this.draw = sce_enemy_inv_gr;

    this.move = function (scrn, o, mapsc) {
        const gravity = 0.4;
        const terminalVelocity = 6.0;
        const hx = 16;
        const hy = 16;
        const SEARCH_RANGE = 256;
        const ATTACK_RANGE = 64;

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
                o.isGrounded = true;
                o.vy = 0;
            } else if (o.vy < 0) {
                o.y = o.objCtrl.snapToCeil(o.y, hy);
                o.vy = 0;
            }
        }
        o.isGrounded = o.objCtrl.isHitY(o.x, o.y + 1, hx, hy);

        // 2. ステートマシン
        o.state_timer += o.vecfrm;
        o.get_target(98);
        let dist = o.target ? o.target_d(o.target.x, o.target.y) : 9999;

        switch (o.ai_state) {
            case "IDLE":
                o.vx = 0;
                if (dist < SEARCH_RANGE) {
                    o.ai_state = "CHASE";
                }
                break;

            case "CHASE":
                if (o.target) {
                    let tx = o.target.x + o.target_off_x;
                    o.vx = (tx < o.x) ? -1.5 : 1.5;
                    o.mp = (o.vx < 0) ? 5 : 4;
                    if (dist < ATTACK_RANGE) {
                        o.ai_state = "PRE_ATTACK";
                        o.state_timer = 0;
                        o.vx = 0;
                    }
                }
                if (o.target && dist > SEARCH_RANGE * 1.5) o.ai_state = "IDLE";
                break;

            case "PRE_ATTACK":
                o.vx = 0;
                // 予備動作中もターゲットの方を向く
                if (o.target) {
                    o.mp = (o.target.x < o.x) ? 5 : 4;
                }
                // 予備動作 0.3s (約18フレーム)
                if (o.state_timer >= 18) {
                    o.ai_state = "ATTACK";
                    o.state_timer = 0;

                    // 発射方向をターゲット（プレイヤー）に向ける
                    if (o.target) {
                        o.vector = o.target_v(o.target.x, o.target.y);
                    } else {
                        o.vector = (o.mp == 13) ? 270 : 90;
                    }

                    // 攻撃時の演出
                    o.set_object(2);
                }
                break;

            case "ATTACK":
                o.vx = (o.mp == 13) ? -4 : 4; // 突撃
                if (o.state_timer >= 10) {
                    o.ai_state = "RECOVER";
                    o.state_timer = 0;
                }
                break;

            case "RECOVER":
                o.vx = 0;
                // 隙 0.4s (約24フレーム)
                if (o.state_timer >= 24) {
                    o.ai_state = "IDLE";
                }
                break;
        }

        // 3. X移動と壁判定
        if (o.vx !== 0) {
            // 敵同士の重なり防止（簡易的な反発）
            const objs = o.objCtrl.obj;
            for (let i in objs) {
                let other = objs[i];
                if (other !== o && other.type === o.type && other.status === 1) {
                    let dx = o.x - other.x;
                    let dy = o.y - other.y;
                    let distSq = dx * dx + dy * dy;
                    if (distSq < 768) { // 約28px以内なら反発 (タイルの大きさ32pxより少し小さめ)
                        let push = (dx < 0) ? -0.3 : 0.3;
                        o.vx += push;
                    }
                }
            }

            o.x += o.vx * o.vecfrm;
            if (o.objCtrl.isHitX(o.x, o.y, hx, hy)) {
                o.vx = 0;
                o.x = o.old_x;
            }
        }

        // 基幹のダメージ・死亡・エフェクト処理を呼び出す
        return o.sc_move();
    }
}

/**
 * 飛行型エネミーAI
 * プレイヤーの頭上付近を浮遊しながら追跡する
 */
function sce_enemy_fly() {
    this.init = function (scrn, o) {
        o.hp = 2; // 2回攻撃で撃破
        o.vx = 0;
        o.vy = 0;
        o.sideView = true;
        o.hit_x = 32;
        o.hit_y = 32;
        o.state_timer = 0;
        o.ai_state = "IDLE";
    }

    this.move = function (scrn, o, mapsc) {
        o.old_x = o.x;
        o.old_y = o.y;

        o.get_target(98); // プレイヤーをターゲット候補に指定（objc側で処理される）
        const target = o.target; // 前フレームまたは今フレームのデコード結果
        const hx = o.hit_x / 2;
        const hy = o.hit_y / 2;
        const chaseSpeed = 3.0;
        const flyHeightRel = -96; // プレイヤーの頭上

        o.state_timer += o.vecfrm;

        if (target && target.status == 1) { // 有効なターゲットがいる場合
            let dx = target.x - o.x;
            let dy = (target.y + flyHeightRel) - o.y;

            // X軸追跡
            if (Math.abs(dx) > 10) {
                o.vx = (dx > 0) ? chaseSpeed : -chaseSpeed;
                o.mp = (dx > 0) ? 1 : 2; // 向き
            } else {
                o.vx *= 0.9; // 減速して付近に留まる
            }

            // Y軸浮遊・高度調整
            if (Math.abs(dy) > 10) {
                o.vy = (dy > 0) ? 2.0 : -2.0;
            } else {
                o.vy *= 0.9;
            }
        }

        // 常にゆらぎを与える
        o.vy += Math.sin(o.alive / 15) * 0.4;

        // 移動更新
        o.x += o.vx * o.vecfrm;
        o.y += o.vy * o.vecfrm;

        // 壁との衝突（簡易的な回避）
        if (o.objCtrl.isHitX(o.x, o.y, hx, hy)) {
            o.x = o.old_x;
            o.vx = -o.vx * 0.5; // 跳ね返り
        }
        if (o.objCtrl.isHitY(o.x, o.y, hx, hy)) {
            o.y = o.old_y;
            o.vy = -o.vy * 0.5;
        }

        return o.sc_move();
    }
}

/**
 * 突進型エネミーAI (Dash Enemy)
 * プレイヤーが近づくと予兆の後に高速突進する。壁に当たるとスタンする。
 */
function sce_enemy_dash() {
    this.init = function (scrn, o) {
        o.hp = 3;
        o.vx = 0;
        o.vy = 0;
        o.sideView = true;
        o.hit_x = 32;
        o.hit_y = 32;
        o.state_timer = 0;
        o.ai_state = "IDLE";
        o.isGrounded = false;
    }

    this.move = function (scrn, o, mapsc) {
        const gravity = 0.5;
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
            case "IDLE":
                o.mp = (o.vx < 0) ? 5 : 4;
                o.vx = 0;
                if (dist < 300) {
                    o.ai_state = "PRE_DASH";
                    o.state_timer = 0;
                }
                break;
            case "PRE_DASH":
                o.vx = 0;
                // 予兆：少し震える or フラッシュ（ここでは簡易的に静止）
                if (o.state_timer > 30) {
                    o.ai_state = "DASH";
                    o.state_timer = 0;
                    o.vx = (o.target && o.target.x < o.x) ? -10.0 : 10.0;
                    o.mp = (o.vx < 0) ? 6: 31; //UnyuuB
                    o.sound.effect(9); // 突進開始音（仮：スイング音等）
                }
                break;
            case "DASH":
                // 高速移動中。X軸移動は3項で行う。
                // 一定時間経過(約1秒)で停止
                if (o.state_timer > 60) {
                    o.ai_state = "IDLE";
                    o.state_timer = 0;
                }
                break;
            case "STUN":
                o.mp = (o.vx < 0) ? 5 : 4;
                o.vx = 0;
                if (o.state_timer > 60) {
                    o.ai_state = "IDLE";
                    o.state_timer = 0;
                }
                break;
        }

        // 3. X移動と壁・崖衝突
        if (o.vx !== 0) {
            let next_x = o.x + o.vx * o.vecfrm;
            let isLedge = false;

            // 崖際判定 (接地している時のみ)
            if (o.isGrounded) {
                const side = (o.vx > 0) ? hx + 4 : -hx - 4;
                if (!o.objCtrl.checkMap(o.x + side, o.y + hy + 8)) {
                    isLedge = true;
                }
            }

            // 崖での挙動決定
            if (isLedge) {
                let allowFall = false;
                if (o.ai_state === "DASH" && o.target) {
                    // プレイヤーが自分より1タイル以上下にいるなら「インパクトのある飛び降り」を許可
                    if (o.target.y > o.y + 32) {
                        allowFall = true;
                    }
                }

                if (!allowFall) {
                    // 飛び降り不許可なら停止
                    o.vx = 0;
                    if (o.ai_state === "DASH") {
                        o.ai_state = "IDLE";
                        o.state_timer = 0;
                    }
                }
            }

            if (o.vx !== 0) {
                o.x = next_x;
                if (o.objCtrl.isHitX(o.x, o.y, hx, hy)) {
                    o.x = o.old_x;
                    if (o.ai_state === "DASH") {
                        o.ai_state = "STUN";
                        o.state_timer = 0;
                        o.sound.effect(13); // 衝突音
                        o.vx = 0;
                    } else {
                        o.vx = 0;
                    }
                }
            }
        }

        return o.sc_move();
    }
}

/**
 * ジャンプ型エネミーAI (Jump Enemy)
 * 地上で待機し、一定時間ごとにプレイヤーの方向へジャンプする。
 */
function sce_enemy_jump() {
    this.init = function (scrn, o) {
        o.hp = 2;
        o.vx = 0;
        o.vy = 0;
        o.sideView = true;
        o.hit_x = 32;
        o.hit_y = 32;
        o.state_timer = 0;
        o.ai_state = "IDLE";
        o.isGrounded = false;
        o.mp = 13; // 左向き初期
    }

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
            case "IDLE":
                o.vx = 0;
                // 地面にいて、プレイヤーが一定範囲内にいる場合に準備開始
                if (o.isGrounded && dist < 400 && o.state_timer > 60) {
                    o.ai_state = "JUMP_PREP";
                    o.state_timer = 0;
                }
                break;
            case "JUMP_PREP":
                o.vx = 0;
                // タメ動作（0.5秒）
                if (o.state_timer > 30) {
                    o.ai_state = "JUMP";
                    o.state_timer = 0;
                    o.vy = -12.0; // 上方向への力
                    // プレイヤーの方向へ飛ぶ
                    let jumpDirection = (o.target && o.target.x < o.x) ? -1 : 1;

                    // 崖チェック: 飛ぶ先に床があるか (簡易的な安全策)
                    const side = jumpDirection * 64;
                    if (!o.objCtrl.checkMap(o.x + side, o.y + hy + 8)) {
                        // 飛んだ先が崖なら、反対方向に飛ぶか、真上に飛ぶ
                        if (jumpDirection === -1 && o.x < o.target.x) jumpDirection = 1;
                        else if (jumpDirection === 1 && o.x > o.target.x) jumpDirection = -1;
                        else jumpDirection = 0; // 真上に飛ぶ
                    }

                    o.vx = jumpDirection * 3.0;
                    o.mp = (o.vx < 0) ? 13 : 4;
                }
                break;
            case "JUMP":
                // 空中。着地したらIDLEへ。
                if (o.isGrounded && o.state_timer > 10) {
                    o.ai_state = "IDLE";
                    o.state_timer = 0;
                    o.vx = 0;
                }
                break;
        }

        // 3. X移動と壁衝突
        if (o.vx !== 0) {
            o.x += o.vx * o.vecfrm;
            if (o.objCtrl.isHitX(o.x, o.y, hx, hy)) {
                o.x = o.old_x;
                o.vx = 0;
            }
        }

        return o.sc_move();
    }
}
