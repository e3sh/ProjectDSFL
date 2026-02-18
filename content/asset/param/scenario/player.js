// シナリオ
//　scenario processor version Javascript
//　各オブジェクトの行動を指定するリスト。
//

// 本シナリオ内にtutorialmessageを表示させる処理あり(2024/03/26)
// 使ってないitem No.のアイテム取得をメッセージ表示のトリガーにしている。
// get_item(0) 操作説明
// get_item(1) 魔法陣について
// get_item(2) 扉について
// get_item(4) 武器の強化について
// get_item(5) レベルアップについて
// get_item(7) スピードアップについて
// get_item(8) オプションについて
// 定義ファイルはtutorialCommentTable.js
// Item関係ないメッセージで使用可能IDは0-14

// 自機の動作に関するシナリオ
function sce_player(gObjc) {

    const SHIELD_TIME_BASE = 60;
    let SHIELD_TIME = SHIELD_TIME_BASE;
    const TRIG_WAIT = 20;

    const state = gObjc.state;

    let op = {
        ptr: 0,
        x: Array(40),
        y: Array(40)
    }
    const weaponlist = [
        { no: 0, chr: 15, name: "rod", auto: false },
        { no: 1, chr: 16, name: "sword", auto: true },
        { no: 2, chr: 17, name: "axe", auto: true },
        { no: 3, chr: 19, name: "spear", auto: true },
        { no: 4, chr: 18, name: "boom", auto: true },
        { no: 5, chr: 50, name: "bow", auto: true }
    ];

    function turlet_vec_check(SEP) {
        //separate 分割数
        if (!Boolean(SEP)) SEP = 16;

        let turlet = 0;

        let D0 = SEP * 0;
        let D3 = SEP * 0.25;
        let D6 = SEP * 0.5;
        let D9 = SEP * 0.75;

        this.check = function (key) {

            if (key.up) {
                if (turlet != D0) {
                    if ((turlet > D3) && (turlet < D9) && (turlet != D0)) {
                        turlet = D0;
                    } else {
                        if (turlet >= D9) {
                            if (turlet < SEP) turlet++;
                        }
                        if (turlet <= D3) {
                            if (turlet > D0) turlet--;
                        }
                    }
                }
            }
            if (key.right) {
                if (turlet != D3) {
                    if (turlet > D6) {
                        turlet = D3;
                    } else {
                        if ((turlet <= D6) && (turlet > D3)) turlet--;
                        if (turlet < D3) turlet++;
                    }
                }
            }
            if (key.down) {
                if (turlet != D6) {
                    if (turlet > D9 || turlet < D3) {
                        turlet = D6;
                    } else {
                        if ((turlet >= D3) && (turlet < D6)) turlet++;
                        if ((turlet > D6) && (turlet <= D9)) turlet--;
                    }
                }
            }
            if (key.left) {
                if (turlet != D9) {
                    if ((turlet < D6) && (turlet != D0)) {
                        turlet = D9;
                    } else {
                        if ((turlet >= D6) && (turlet < D9)) turlet++;
                        if ((turlet > D9) || (turlet == D0)) {
                            if (turlet == D0) turlet = SEP;
                            turlet--;
                        }
                    }
                }
            }

            if ((key.up) && (key.right)) { turlet = SEP * (0 + 0.125); }
            if ((key.up) && (key.left)) { turlet = SEP * (1 - 0.125); }
            if ((key.down) && (key.right)) { turlet = SEP * (0.5 - 0.125); }
            if ((key.down) && (key.left)) { turlet = SEP * (0.5 + 0.125); }
        }
        this.vector = function () {
            return turlet * (360 / SEP);//turVector[turlet];
        }
        this.num = function () {
            let w = "S:" + SEP + ".0:" + D0 + ".3:" + D3 + ".6:" + D6 + ".9:" + D9;

            return turlet + "." + w;
        }//debug

    }

    let delay_st;
    let lvupf;
    let stageclrf;

    function get_weapon_check(o) {

        let player = o.gameState.player;
        let wtut = [];//武器チュートリアル実施回数チェックwork
        let wtuc = 0;

        this.check = checksub;

        function checksub() {

            if (wtut.length > 5) wtuc++;
            if (wtuc > 3) { gObjc.tutTable(11); wtuc = 0; wtut = []; }//Ctrlキーの説明

            let execute = false;

            if (!Boolean(player.stack)) return execute;
            if (player.stack.length > 0) {
                let w = player.stack.pop();

                for (let p of weaponlist) {
                    if (w.ch == p.chr) {
                        if (o.item[p.chr] > 0) o.item[p.chr]--;

                        if (player.weapon == p.no) {
                            wtut[p.no] = true;
                            if (p.name == "rod") {
                                if (Boolean(o.item[20])) {
                                    o.item[20] += 7;
                                } else {
                                    o.item[20] = 7;
                                }
                            }//get ball
                            else {
                                player.level++;
                                if (!Boolean(o.item[4])) {//<-tutorialCommentTable
                                    //if (player.level > 0) 
                                    o.get_item(4);//武器の強化の説明
                                    wtut[4] = true;
                                }
                            }
                        } else {
                            player.level = w.id;
                        }
                        player.weapon = p.no;
                        execute = true;
                    } else {
                        execute = false;
                    }
                }
            }
            return execute;
        }
    }

    let hpbbw; //hp bar before width
    let portalwarp = { vx: 0, vy: 0, cnt: 0 };

    // 自機の移動　====
    //-----------------------------------------------------------------------
    this.init = function (scrn, o) {
        o.name = "mayura";

        o.triger = 30;//Zkey Lockwait Counter
        o.shot = 0; //Zkey trig ok:0 ng:1
        o.trigerSub = 30; //Xkey Lockwait Counter
        o.shotSub = 0; //Xkey trig ok:0 ng:1
        o.autotrig = 10;//AutoWeapon wait counter
        o.autoshot = 0;//Autowapon trig ok:0 ng:1

        o.jump = 0;
        o.vx = 0;
        o.vy = 0;
        o.isGrounded = false;
        o.airJumpCount = 0;
        o.maxAirJumps = o.gameState.player.hasDoubleJump ? 1 : 0;
        o.jumpReady = true;
        o.mapCollision = true; // サイドスクロール用に独自で移動を管理
        o.jpcount = 40;
        o.jpvec = -8;//-8;

        o.shiftx = 0;
        o.shifty = 0;//-200;

        o.mvkeytrig = 0;
        o.maxspeed = 4;
        //o.int_shot = 0;
        //	        o.mp = 1;
        o.custom_draw_enable = true;

        o.gt.viewpos(o.x - o.gt.viewwidth / 2, o.y - o.gt.viewheight / 2);

        //o.display_size = 1.5;

        o.old_x = o.x;
        o.old_y = o.y;

        o.hp = o.gameState.player.hp;
        o.maxhp = o.gameState.player.maxhp;
        o.barrier = o.gameState.player.barrier;

        o.before_hp = o.hp;
        o.before_weapon = o.gameState.player.weapon;
        o.before_wlevel = o.gameState.player.level;

        if (!Boolean(o.gameState.player.stack)) o.gameState.player.stack = [];

        o.lighton = false;//true;

        o.doorflag = false;
        o.turndoorkey = false;
        o.homeflag = false;
        o.portalflag = false;
        o.warptime = o.alive;

        o.startx = o.x;
        o.starty = o.y;

        o.turlet = new turlet_vec_check(180);
        // 初期向きを右(1)に設定（180/16 * 4 = 45 -> D3(SEP/4)が右想定だが、実装に合わせる）
        // SEP=180の場合、D3=45, D6=90(下), D9=135(左), D0=0(上)
        // 180は下向き固定の原因なので、右向きの 45 程度を初期値にする。
        // ただし player.js L289 で o.vector=180 としているので、ここも連動させる。

        o.repro = false;//Option出力済みf
        o.w_repro = false;//Wand用

        o.getweapon = new get_weapon_check(o);

        gObjc.keyitem_enhance_check();
        o.spec = o.gameState.player.spec;

        o.spec.LV = o.gameState.player.level;
        o.spec.HP = o.gameState.player.maxhp;

        /*
        o.spec.STR = o.gameState.player.spec.STR;
        o.spec.DEX = o.gameState.player.spec.DEX;
        o.spec.VIT = o.gameState.player.spec.VIT;
        o.spec.INT = o.gameState.player.spec.INT;
        o.spec.MND = o.gameState.player.spec.MND;
        o.spec.ETC = o.gameState.player.spec.ETC;
        */
        //o.gameState.player.spec = o.spec;

        SHIELD_TIME = SHIELD_TIME_BASE + o.spec.VIT * 30; //0.5s(30f)

        //o.spec.VIT = 0; //HPrecover+ : init 3 +
        //o.spec.INT = 0, //BombPower+ : init -10
        //o.spec.MND = 0, //ShieldTime+: init 300flame(5s) +

        lvupf = false;
        stageclrf = false;
        hpbbw = Math.trunc((o.gameState.player.hp / o.gameState.player.maxhp) * 32);

        ws_charge_t = o.alive;
        ws_charge_c = -2;

        op.ptr = 0;
        op.x.fill(o.x);
        op.y.fill(o.y);

        //残機無限増やしの抑制の為、ExtendItemを状況により消す。
        if (o.gameState.player.zanki >= Math.floor(o.gameState.nowstage / 5) + 2) {
            o.bomb4(21); //Extendのステータスを0にする。
        }
        o.set_object(100);//InformationCursorSetup

        o.get_item(0);//オープニング説明実施

        o.frame = SHIELD_TIME;

        o.vector = 0; // 初期向きを 0 (上/前方) に。180(下)は不自然。
    }

    this.draw = damage_gr1;

    this.move = function (scrn, o, mapsc) {

        let powup = 0;
        //let oneup = 0;
        let keyget = 0;

        for (let i in o.item) {
            if (i == 20) powup = o.item[i];
            if (i == 21) oneup = o.item[i];
            if (i == 22) keyget = o.item[i];
        }

        o.frame += o.vecfrm;

        let SPEC_SPEED = 4.0 + ((powup > 40) ? 2.0 : (powup / 20));
        o.maxspeed = SPEC_SPEED;//通常時の移動速度
        if (!Boolean(o.item[7])) {
            if (SPEC_SPEED > 4.5) o.get_item(7);//オプションの説明
        }

        if (o.frame <= SHIELD_TIME) {
            // 無敵時間中は HP を現在のグローバル値に強制固定（追加ダメージを完全無効化）
            o.hp = o.gameState.player.hp;
            o.attack = 10;
            o.gameState.player.barrier = true;
            o.gameState.player.shieldtime = Math.trunc(((SHIELD_TIME - o.frame) / SHIELD_TIME) * 100);
            o.lighton = true;
            //    o.damageflag = false;
            if (o.gameState.player.weapon != 0) o.maxspeed = SPEC_SPEED - 1.5;//4.5;//SHIELD中はスピードダウン/RODでは減速無し
        }
        if ((o.frame > SHIELD_TIME) && o.gameState.player.barrier) {
            //無敵時間終了
            o.attack = 1;
            o.gameState.player.barrier = false;
            o.gameState.player.shieldtime = 0;
            o.lighton = false;
        }

        if (o.jump == 0) {/*o.vset(0);*/ }
        let currentSpeed = 0;

        let upkey = o.input.up;
        let downkey = o.input.down;
        let leftkey = o.input.left;
        let rightkey = o.input.right;

        // --- 1. 定数と基本設定 ---
        const objc = o.objCtrl;
        const gravity = 0.5;
        const terminalVelocity = 12;
        const horizontalSpeed = o.maxspeed || 4;
        const jumpPower = -16.0;

        o.hit_x = 32;
        o.hit_y = 32;
        const hx = o.hit_x / 2;
        const hy = o.hit_y / 2;

        o.sideView = true; // サイドビュー物理を有効化（エンジンのSTGロジックをバイパス）
        o.mapCollision = false; // エンジンの標準衝突判定を無効化

        // --- 2. 速度の計算（重力と入力） ---
        if (!o.isGrounded) {
            o.vy += gravity * o.vecfrm;
            if (o.vy > terminalVelocity) o.vy = terminalVelocity;
        } else {
            if (o.vy > 0) o.vy = 0; // 接地中は下方向への速度を抑制
        }

        // 2. 入力による速度決定 (vx) と 向き更新
        o.turlet.check(o.input);
        o.vector = o.turlet.vector();

        if (o.input.left) {
            o.vx = -horizontalSpeed;
            o.mp = 2; // 左向き
        } else if (o.input.right) {
            o.vx = horizontalSpeed;
            o.mp = 1; // 右向き
        } else {
            o.vx = 0;
        }

        // 3. ジャンプ判定
        o.maxAirJumps = (o.gameState.player.hasDoubleJump) ? 1 : 0;
        if (o.input.trigger.jump) {
            if (o.jumpReady) {
                if (o.isGrounded) {
                    o.vy = jumpPower;
                    o.isGrounded = false;
                    o.airJumpCount = 0;
                    o.sound.effect(state.Constant.sound.SWING);
                } else if (o.airJumpCount < o.maxAirJumps) {
                    o.vy = jumpPower * 0.9;
                    o.airJumpCount++;
                    o.sound.effect(state.Constant.sound.SWING);
                }
                o.jumpReady = false;
            }
        } else {
            o.jumpReady = true;
            if (o.vy < 0) o.vy *= 0.8; // 可変ジャンプ：ボタン離すと上昇減速
        }
        // --- ここまで物理設定（入力） ---

        let hkey = false;//Debug Help action test 
        if (o.input.vkey) { hkey = true; }

        //let pkey = false;//Debug pasue action test 
        //if (Boolean(o.input.keycode[80])) { if (o.input.keycode[80]) pkey = true; }

        //トリガーの入力間隔WAIT
        o.triger -= o.vecfrm;
        if ((o.triger <= 0) && (!o.input.trigger.weapon)) {
            o.shot = 0;
            o.triger = 5;
        }

        o.trigerSub -= o.vecfrm;
        if ((o.trigerSub <= 0) && (!o.input.trigger.useitem)) {
            o.shotSub = 0;
            o.trigerSub = 5;
        }

        o.autotrig -= o.vecfrm;
        if (o.autotrig <= 0) {
            o.autoshot = 0;
            o.autotrig = 5;
        }

        if (o.input.trigger.weapon) {
            if (o.shot == 0) {
                o.shot = 1;

                o.sound.effect(state.Constant.sound.SWING); //スイング音
                o.triger = 15;
                // o.vector は上記毎フレームのチェックで更新済み

                switch (o.gameState.player.weapon) {
                    case 0:
                        o.set_object(39); //wand
                        if ((powup > 0) || Boolean(o.config.shotfree)) {
                            o.set_object(6);//直進弾
                            o.set_object(7);//回転弾
                            o.triger = TRIG_WAIT;
                        }
                        break;
                    default://自動攻撃の武器使用時はショットボタンは画面内アイテム回収/玉消費
                        if ((powup > 0) || Boolean(o.config.shotfree)) {
                            o.collect2();
                            if (!Boolean(o.config.shotfree)) o.item[20]--;
                            if (o.item[20] < 0) o.item[20] = 0;

                            o.triger = TRIG_WAIT;
                        }
                        break;
                }
            }
        }

        if (o.input.trigger.useitem) {
            if (o.shotSub == 0) {
                o.shotSub = 1;
                if (o.itemstack.length > 0) {
                    let w = o.itemstack.pop();

                    if (w == state.Constant.item.BOMB) {//BOMB
                        o.sound.effect(state.Constant.sound.BOMB);
                        o.bomb3(o.spec.INT * 2);
                        o.set_object_ex(6, o.x, o.y, 0, 47); //Bomb爆発演出(赤)
                        o.item[state.Constant.item.BOMB]--;
                    }

                    if (w == state.Constant.item.SHIELD) {//SHIELD
                        o.sound.effect(state.Constant.sound.USE);
                        if (!o.gameState.player.barrier) o.before_hp = o.hp;

                        SHIELD_TIME = SHIELD_TIME_BASE + o.spec.VIT * 30;
                        o.frame = 0;
                        o.item[state.Constant.item.SHIELD]--;
                    }

                    if (w == state.Constant.item.LIFEUP) {//LIFE
                        let rhp = 3 + o.spec.MND;

                        o.sound.effect(state.Constant.sound.USE);
                        if (o.frame <= SHIELD_TIME) {
                            o.before_hp += rhp;
                            o.maxhp++;

                            if (o.before_hp > o.maxhp) o.before_hp = o.maxhp;

                            o.gameState.player.hp = o.before_hp;
                        } else {
                            let rhp = 3 + o.spec.MND;

                            o.hp += rhp;//3+MND;
                            o.maxhp++;

                            if (o.hp > o.maxhp) o.hp = o.maxhp;

                            o.gameState.player.hp = o.hp;
                        }
                        o.gameState.player.maxhp = o.maxhp;
                        o.spec.HP = o.maxhp;
                        o.item[state.Constant.item.LIFEUP]--;
                        o.set_object_ex(20, o.x, o.y, 0, 43, "+" + rhp);
                    }

                    let totalitemcount = o.item[state.Constant.item.BOMB]
                        + o.item[state.Constant.item.SHIELD]
                        + o.item[state.Constant.item.LIFEUP];
                    if (o.itemstack.length != totalitemcount) {
                        o.set_object_ex(20, o.x, o.y, 0, 43, "DEBUG:ICM!");
                    }

                    o.trigerSub = TRIG_WAIT;
                }
            }
        }

        /* Legacy Jump Removed
        if (o.input.trigger.jump) { //Jump
            if (o.shot == 0 && o.jump == 0) {
                o.shot = 1;

                o.jump = 1;
                o.jpcount = 40;
                o.jpvec = -5.6 - 0.4 * o.vecfrm;;
                o.colcheck = false;

                o.triger = TRIG_WAIT;
            }
        }
        */

        if (o.input.trigger.select) {//Change Select Item
            if (o.shotSub == 0) {
                o.shotSub = 1;
                //Key Test
                if (o.itemstack.length > 0) {
                    const IX = state.Constant.item.BOMB;//23
                    let idx = o.itemstack[o.itemstack.length - 1] - IX; //o.itemstack.pop();

                    let w;
                    if (o.item[IX + (idx + 1) % 3] > 0) {
                        w = (idx + 1) % 3; //空欄ではない場合
                    } else {
                        w = (idx + 2) % 3; //空欄選択時さらに進める
                    }
                    o.itemstack.sort((a, b) => {
                        let wa = (a == w + IX) ? 0 : a;
                        let wb = (b == w + IX) ? 0 : b;

                        return wb - wa;
                    });

                    //o.set_object_ex(20, o.x, o.y, 0, 43, "E"+(o.itemstack.length-1) );
                    o.SIGNAL(o.signaltype.FORCE); //(any) UI force Reflash
                } else {
                    //o.set_object_ex(20, o.x, o.y, 0, 43, "E--" );
                }
                o.trigerSub = TRIG_WAIT;
            }
        }

        if (hkey) {
            if (o.shot == 0) {
                o.shot = 1;
                if (!gObjc.ceilflag) {//inTheWall HELP mode
                    if (o.item[state.Constant.item.COIN] < 10) o.item[state.Constant.item.COIN] += 10;
                    o.portalflag = true;
                } else {
                    o.set_object_ex(20, o.x, o.y, 0, 43, "Hi!");
                    //helomode none
                }
                o.triger = TRIG_WAIT;
                gObjc.tutTable(12);//当キーの説明
            }
        }

        if (o.input.pause) {
            if (o.shot == 0) {
                o.shot = 1;
                o.SIGNAL(o.signaltype.PAUSE); //pause
                o.triger = TRIG_WAIT;
            }
        }

        if (o.input.lock) { //WeaponEquipLock
            if (o.shot == 0) {
                o.shot = 1;
                o.gameState.armlock = !o.gameState.armlock;
                o.SIGNAL(o.signaltype.FORCE);//UI ForceReflash
                o.sound.effect(state.Constant.sound.CURSOR);
                o.triger = TRIG_WAIT;
                gObjc.tutTable(110);//当キーの説明
            }
        }

        /* Legacy Jump Logic Removed
        if (o.jump == 1) {
            //o.autoshot = 1;//Jump中、攻撃抑止
            o.jpcount--;
            o.shifty = o.shifty + o.jpvec;
            o.jpvec = o.jpvec + 0.4 * o.vecfrm;
            o.prioritySurface = true;
            if (o.shifty > 0) {
                o.jump = 0;
                o.shifty = 0;
                o.prioritySurface = false;
                o.colcheck = true;
            }
        }
        */

        //AutoWeapon
        //o.vset(4);
        if ((o.autoshot == 0) && (weaponlist[o.gameState.player.weapon].auto)) {
            //          if (o.gameState.player.weapon !=0 ) {
            o.autoshot = 1;
            //o.collect3();
            //o.sound.effect(7); //スイング音
            let wdelay = ((o.gameState.player.level > 3) ? 3 : o.gameState.player.level) * 4;
            // lv.0 20 0.3s /lv.1 16 0.25s /lv.2 12 0.2s /lv.3 08 0.12s(Max)
            o.autotrig = 20 - wdelay;//20 0.3s
            //o.set_object_ex(20, o.x, o.y, 0, 43, o.gameState.player.weapon + "_");
            let t = o.vector;
            o.vector = o.turlet.vector();
            switch (o.gameState.player.weapon) {
                case 1:
                    o.set_object(10); //sword
                    //o.autotrig = 30;
                    break;
                case 2:
                    o.set_object(38); //axe
                    //o.autotrig = 30;
                    break;
                case 3:
                    o.set_object(37); //boom
                    //o.autotrig = 240 /(o.gameState.player.level + 1);
                    //o.autotrig = 30;
                    break;
                case 4:
                    o.set_object(36); //spare
                    //o.autotrig = 30;
                    break;
                case 5:
                    //let t = o.vector;
                    //o.vector = o.turlet.vector();
                    o.set_object_ex(46, o.x, o.y + o.shifty, o.vector - 10, "common_vset10");
                    o.set_object_ex(46, o.x, o.y + o.shifty, o.vector, "common_vset10");
                    o.set_object_ex(46, o.x, o.y + o.shifty, o.vector + 10, "common_vset10");
                    //o.set_object(46)
                    o.set_object(47); //Bow and Arrow
                    //o.vector = t;
                    //o.autotrig = 30;
                    break;
                default:
                    break;
            }
            o.vector = t;
        }

        //武器取得チェック(武器用スタックに何かあるか)
        o.getweapon.check();

        //武器持ち替え
        if (o.gameState.player.weapon != o.before_weapon) {

            //let ww = //[15, 16, 17, 19, 18, 50];

            let w, wv, wl;
            if (!Boolean(o.gameState.armlock)) {
                //持ち替え可能(armlock=false)の場合は使用していた武器を落とす武器に設定
                w = state.Constant.item.WEAPONS[o.before_weapon];
                wv = ((o.vector + (o.before_weapon - 2) * 18) + 180) % 360;
                //置いたときに重ならないように角度を変える
                wl = o.before_wlevel;

                o.before_weapon = o.gameState.player.weapon;
                o.spec.LV = o.gameState.player.level;
                //o.before_wlevel = o.gameState.player.level;
                o.autotrig = 5;//持ち替えた場合にwaitなしに
            } else {
                //持ち替え不可(armlock=true)の場合は取得した武器を落として以前使用していた武器に戻す
                w = state.Constant.item.WEAPONS[o.gameState.player.weapon];
                wv = ((o.vector + (o.gameState.player.weapon - 2) * 18) + 180) % 360;
                wl = o.gameState.player.level;

                o.gameState.player.weapon = o.before_weapon;
                o.gameState.player.level = o.before_wlevel;
            }

            this.set_object_ex(w,
                o.x + o.Cos(wv) * 30,
                o.y + o.Sin(wv) * 30,
                wv, 38//"common_vset0"
                , wl
            );
        }
        o.before_wlevel = o.gameState.player.level;

        //Damege表示
        if (o.damageflag) {
            // 初回被弾時のみ無敵を開始し、ダメージ表示を行う
            if (o.frame > SHIELD_TIME) {
                o.set_object_ex(20, o.x, o.y, 0, 42, "-" + o.damage.no);
                o.set_object_ex(6, o.x, o.y, o.vector, "effect_hit");
                o.damage.count = 60; // 無敵中フラグ
                o.frame = 0; // 無敵時間の開始
            } else {
                // 無敵時間中の追加被弾は火花（ガード）のみ表示し、HPは減らさない
                o.set_object_ex(6, o.x, o.y, o.vector, "effect_hit_shield");
                o.damageflag = false;
            }
            // global HP は常に内部 HP と同期（これにより回復を防ぎ、且つ無敵中は上記 o.hp 固定により維持される）
            o.gameState.player.hp = o.hp;
        }

        let wvec = this.vector;
        let wvx = this.vx;
        let wvy = this.vy;


        // 被弾による無敵状態の維持（o.frame <= SHIELD_TIME の条件を利用）
        if (o.damage.count > 0) {
            o.damage.count--;
            // ノックバック処理を残す場合はここに記述
        }

        o.damageflag = false;

        if (o.warptime > o.alive) o.mapCollision = false;

        // --- 3. 移動と衝突判定（X軸 -> Y軸の順で軸分離解決） ---
        o.old_x = o.x;
        o.old_y = o.y;

        const dx = o.vx * o.vecfrm;
        const dy = o.vy * o.vecfrm;

        // X軸移動と判定 (isHitX を使用)
        if (!objc.isHitX(o.x + dx, o.y, hx, hy)) {
            o.x += dx;
        } else {
            o.vx *= -1; // 反転
            // 壁に埋まらないように位置を微調整（タイルの境界にスナップ：96オフセット考慮）
            if (dx > 0) { // 右向き（左側の壁に当たった）
                o.x = Math.floor((o.x + hx + dx - 96) / 32) * 32 + 96 - hx - 0.5;
            } else if (dx < 0) { // 左向き（右側の壁に当たった）
                o.x = Math.floor((o.x - hx + dx - 96) / 32) * 32 + 96 + 32 + hx + 0.5;
            }
            o.vx = 0;
        }

        // Y軸移動と判定 (isHitY を使用)
        if (!objc.isHitY(o.x, o.y + dy, hx, hy)) {
            o.y += dy;
        } else {
            if (dy > 0) { // 接地
                o.y = objc.snapToFloor(o.y + dy, hy); // ターゲット座標基準でジャスト着地
                o.vy = 0;
                o.isGrounded = true; // その場で接地確定
            } else if (dy < 0) { // 天井
                o.y = objc.snapToCeil(o.y + dy, hy);
                o.vy = 0;
            }
        }

        // --- 4. 最終状態の確定 ---
        // 接地判定（isHitY + 2pxのバッファで安定化）
        o.isGrounded = objc.isHitY(o.x, o.y + 2, hx, hy);
        if (o.isGrounded) {
            o.airJumpCount = 0;
            o.jump = 0;
        }

        // 落下死・ステータス更新
        if (o.y > o.gt.worldheight - 64) o.hp = 0;
        if (o.hp <= 0) o.status = 2;

        // 移動履歴更新
        if ((o.x != o.old_x) || (o.y != o.old_y)) {
            op.x[op.ptr] = o.x;
            op.y[op.ptr] = o.y + o.shifty;
            op.ptr = (op.ptr + 1) % op.x.length;
        }

        // --- カメラ追従処理の復元 ---
        let w = o.gt.worldtoView(o.x, o.y);
        let sx = o.gt.world_x;
        let sy = o.gt.world_y;

        if ((o.gt.viewwidth / 2) - (w.x - w.sx) > 120) { sx = o.x - (o.gt.viewwidth / 2) + 120; }
        if ((o.gt.viewwidth / 2) - (w.x - w.sx) < -120) { sx = o.x - (o.gt.viewwidth / 2) - 120; }
        if ((o.gt.viewheight / 2) - (w.y - w.sy) > 50) { sy = o.y - (o.gt.viewheight / 2) + 50; }
        if ((o.gt.viewheight / 2) - (w.y - w.sy) < -50) { sy = o.y - (o.gt.viewheight / 2) - 50; }

        if (!o.gt.in_view(o.x, o.y)) {
            if (o.x != o.old_x) sx = o.x - o.gt.viewwidth / 2;
            if (o.y != o.old_y) sy = o.y - o.gt.viewheight / 2;
        }

        // 滑らかなカメラ追従 (Lerp)
        const lerp = (current, target, rate) => current + (target - current) * rate;
        const cameraSmoothing = 0.08;
        o.gt.viewpos(lerp(o.gt.world_x, sx, cameraSmoothing), lerp(o.gt.world_y, sy, cameraSmoothing));

        // 死亡チェックの即時化
        if (o.hp <= 0) o.status = 2;

        //Door in (StageClear)
        if (!stageclrf && !o.turndoorkey && o.doorflag) {//
            if (!Boolean(o.item[2])) o.get_item(2);//扉の説明実施
            if (keyget > 0) {
                //o.item[22] = 0;//ドアを開けたタイミングでキーを消すと入る前に倒された場合、鍵がなくなってステージクリア不可となる
                o.turndoorkey = true;//ドア開けた連絡用

                delay_st = o.alive;
            }
        }

        if (!stageclrf && o.turndoorkey && (o.alive > delay_st + 100)) {//0.1s wait
            //ドア開けて0.1s後にステージクリアフラグをオンにしてジャンプ
            stageclrf = true;

            o.jump = 1;
            o.jpcount = 40;
            o.jpvec = -2.8 - 0.2 * o.vecfrm;;
            o.colcheck = false;

            o.triger = TRIG_WAIT;

            delay_st = o.alive;
        }

        if (stageclrf) {//DoorOpenFlag

            o.vx = Math.sign(o.startx - o.x) * 2;
            o.vy = Math.sign(o.starty - o.y) * 2;

            if (o.alive > delay_st + 250 && o.doorflag && o.jump == 0) {//0.25s
                o.item[22] = 0;//クリア時に鍵を消す
                o.gameState.player.hp = o.hp;
                /*
                o.gameState.player.spec.VIT = o.spec.VIT;
                o.gameState.player.spec.INT = o.spec.INT;
                o.gameState.player.spec.MND = o.spec.MND;
                o.gameState.player.spec.ETC = o.spec.ETC;
                */
                o.SIGNAL(o.signaltype.RESULT);//835);//STAGE CLEAR
            }
        }
        o.doorflag = false;
        //LvUp (score > o.spec.MIN,VIT,INT)
        /*
        o.spec.VIT = o.gameState.player.spec.VIT;
        o.spec.INT = o.gameState.player.spec.INT;
        o.spec.MND = o.gameState.player.spec.MND;
    
        let total_st = o.spec.VIT + o.spec.INT + o.spec.MND; 
        */
        let lups = Math.pow(o.spec.ETC + 1, 2) * 100;//100, 400, 900, 1600, 2500,....
        if ((o.score >= lups) && !lvupf && o.homeflag) {
            if (!Boolean(o.item[1])) o.get_item(1);//魔法陣の説明
            //o.set_object_ex(20, o.x, o.y, 0, 43, "Lvup");
            //o.spec.ETC++;
            o.sound.effect(state.Constant.sound.LEVELUP);
            delay_st = o.alive;
            //o.SIGNAL(1709);//LVUP
            lvupf = true;
            o.lighton = true;
        } else o.homeflag = false;

        if (lvupf) { //↑のLvUp検出で音を鳴らしてから0.5秒後にLvUpMenuへ
            //スコア数値の表示演出完了待ち（数字じゃなくてゲージにするか？）
            if (o.alive > delay_st + 250) {//0.25s
                o.spec.ETC++;
                lvupf = false;
                o.lighton = false;
                o.set_object_ex(20, o.x, o.y, 0, 43, "Lvup");
                o.SIGNAL(o.signaltype.LVLUP);//1709);//LVUP
                if (!Boolean(o.item[5])) {//<-tutorialCommentTable
                    if (o.spec.ETC > 2) o.get_item(5);//レベルアップの説明    
                }
            }
        }

        //PortalWarp
        if ((o.warptime <= o.alive) && o.portalflag) {
            if (!Boolean(o.item[10])) o.get_item(10);//Portalの説明実施
            if (o.item[35] >= 10) {
                //o.item[35] = o.item[35] - 10;
                o.item[35]--;

                o.warptime = o.alive + 1000;//ms
                o.portalflag = false;

                //o.x = o.startx;
                //o.y = o.starty;

                o.jump = 1;
                o.jpcount = 60;
                o.jpvec = -14.6;
                o.colcheck = false;

                o.triger = TRIG_WAIT;

                //portal distance
                portalwarp.vx = o.startx - o.x;
                portalwarp.vy = o.starty - o.y;
                portalwarp.cnt = 0;

                o.sound.effect(state.Constant.sound.JUMP);//jump音

                o.portalflag = false;
            } else {
                o.portalflag = false;
            }
        }

        if (o.warptime > o.alive) {
            let n = o.warptime - o.alive;
            //if (o.item[35] > 0) o.item[35] = o.item[35] - 0.1;
            //o.item[35] = n/10;

            if (portalwarp.cnt % 5 == 0) o.item[35]--;
            portalwarp.cnt++;

            let d = 60 - portalwarp.cnt;
            if (d > 1) {
                o.vx = portalwarp.vx / d;
                o.vy = portalwarp.vy / d;
            } else {
                o.vx = (o.startx - o.x) / 2;
                o.vy = (o.starty - o.y) / 2;
            }

            //portalwarp.vx -= o.vx; 
            //portalwarp.vy -= o.vy;
            portalwarp.vx = o.startx - o.x;
            portalwarp.vy = o.starty - o.y;
            //o.warptime = o.alive + 100;
            if (portalwarp.vx > 16 && portalwarp.vy > 16) {
                o.jump = 1;
                o.colcheck = false;
            }
        }

        //option
        if ((o.item[20] >= 10) && !o.repro) {
            o.set_object_ex(0, o.x, o.y, o.vector, "sce_friend_option_0");
            o.repro = true;
            if (!Boolean(o.item[8])) o.get_item(8);//オプションの説明
        }
        if (o.item[20] < 10) o.repro = false;

        let f = 0;

        if (o.status == 2) {//状態が衝突の場合

            if (o.config.itemreset) {

                //if (powup == 0) powup = 1;
                //ball
                let bn = (powup > 10) ? 10 : powup;
                for (i = 1; i <= bn; i++) {

                    this.set_object_ex(20, o.x, o.y, Math.floor(Math.random() * 360), "item_drop");
                }

                //items
                let n = o.itemstack.length;

                if (n > 10) n = 10;

                for (i = 0; i < n; i++) {
                    let dropitem = o.itemstack.pop();
                    this.set_object_ex(dropitem, o.x, o.y, Math.floor(Math.random() * 360), "item_drop");
                }

                if (keyget > 0) {
                    this.set_object_ex(22, o.x, o.y, Math.floor(Math.random() * 360), "common_vset0");
                }
                //Clear Items
                for (let i = 51; i < 59; i++) {
                    if (Boolean(o.item[i]))
                        if (o.item[i] > 0) {
                            this.set_object_ex(i, o.x, o.y, Math.floor(Math.random() * 360), "item_drop");
                        }
                }
            }
            o.display_size = 1.3;
            o.change_sce("player_dead");

            o.sound.change(state.Constant.sound.DEAD);
            o.sound.play();

            o.superviser.ceildelay += 1500;//死亡時に部屋の明かりが消える時間を遅延

            o.bomb4(33); //timeoverキャラのステータスを0にする。         
        }

        if (o.alive < 1400) {
            //    o.normal_draw_enable = (o.normal_draw_enable)?false:true;
            //    o.vset(0);
        }

        if (o.status == 0) f = 1; //未使用ステータスの場合は削除

        return o.sc_move();
    }

    //===以下表示用=============================================================================
    function damage_gr1(scrn, o) {
        //次に使うITEMの表示
        inv_gr(scrn, o);
        //自機のダメージゲージ表示とSHIELDび￥の表示
        shiled_lbar_gr(scrn, o);
    }

    function shiled_lbar_gr(scrn, o) {

        let barriref = false;

        //Shield Display
        if (o.frame <= SHIELD_TIME) {

            let cl = {};
            let w = o.gt.worldtoView(o.x, o.y);

            cl.x = w.x + o.shiftx;
            cl.y = w.y + o.shifty;
            cl.r = 25 + o.frame % 5;
            let sp = ((SHIELD_TIME - o.frame) / SHIELD_TIME);
            let cR = Math.trunc(63 * sp) + 192;
            let cG = Math.trunc(127 * sp) + 128;
            let cB = Math.trunc(255 * sp);
            cl.c = "rgb(" + cR + "," + cG + "," + cB + ")";
            cl.lw = Math.trunc(o.frame) % Math.trunc(30 * sp);
            cl.draw = function (device) {
                device.beginPath();
                device.strokeStyle = this.c; //"white";
                device.lineWidth = this.lw;//"1";
                device.arc(this.x, this.y, this.r, 0, 2 * Math.PI, false);
                device.stroke();
            }
            //if (Math.trunc(o.frame % 1)== 0)
            scrn.putFunc(cl);

            barriref = true;
        }

        lbar = {}

        lbar.hp = o.hp;
        lbar.mhp = o.maxhp;
        let w = o.gt.worldtoView(o.x, o.y);

        lbar.x = w.x + o.shiftx;
        lbar.y = w.y + o.shifty + o.hit_y + 3;
        //lbar.br = barriref ? "skyblue" : (lbar.hp/lbar.mhp>0.3)?"limegreen":"red";

        lbar.bbw = hpbbw;

        let now_bw = Math.trunc((o.gameState.player.hp / o.gameState.player.maxhp) * 32);
        if (hpbbw > now_bw) hpbbw = hpbbw - 0.32;
        if (hpbbw <= now_bw) hpbbw = now_bw;

        lbar.cbar = (barriref) ? "skyblue" : (lbar.hp / lbar.mhp > 0.5) ? "limegreen" : "yellowgreen";//(lbar.hp/lbar.mhp>0.3)?"yellowgreen":"red"; 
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
        if (o.hp != o.maxhp) scrn.putFunc(lbar);

        for (let i = 0; i < op.x.length - 5; i++) {
            let w = o.gt.worldtoView(
                op.x[(op.ptr + i) % op.x.length],
                op.y[(op.ptr + i) % op.x.length]
            );

            if (i > op.x.length - o.item[20]) {
                scrn.fill(w.x, w.y, 2, 2, "gray");
            }

            if (i > op.x.length - o.itemstack.length) {
                if (Boolean(o.itemstack[op.x.length - i])) {
                    scrn.fill(w.x, w.y, 2, 2, "white");
                    /*
                    if (o.itemstack[op.x.length - i] == 23){
                        scrn.fill(w.x, w.y, 3, 3,"Orange");
                    }else if (o.itemstack[op.x.length - i] == 24){
                        scrn.fill(w.x, w.y, 3, 3,"Cyan");
                    }else if (o.itemstack[op.x.length - i] == 25){
                        scrn.fill(w.x, w.y, 3, 3,"Green");
                    }
                    */
                }
            }

        }
    }

    function inv_gr(scrn, o) {

        if (o.itemstack.length != 0) {//アイテム持っていない場合、処理せず。
            //chrno.23:(B) 24:(S) 25:(L)
            let spname = ["BallB1", "BallS1", "BallL1"];
            let f = o.itemstack[o.itemstack.length - 1] - 23; //next use item
            let v = o.turlet.vector();//o.vector;

            if (!(f < 0 || f > 2)) {
                let w = o.gt.worldtoView(o.x, o.y);

                let tx = w.x + o.shiftx;
                let ty = w.y + o.shifty;

                tx = tx - o.Cos(v) * 16;
                ty = ty - o.Sin(v) * 16;

                scrn.put(spname[f], tx, ty);
                //scrn.putchr8("_" + o.turlet.num(), tx, ty); 

            }
        }
        if (o.gameState.player.weapon != 3) return;//Boomは分かりにくいので表示

        let wweapon = ["Wand", "Knife", "Axe", "BoomR", "Spear", "Bow"];

        if (!Boolean(o.gameState.player.weapon)) o.gameState.player.weapon = 0;

        let w = o.gt.worldtoView(o.x, o.y);

        let tx = w.x + o.shiftx;
        let ty = w.y + o.shifty;

        let v = o.turlet.vector();//o.vector;
        tx = tx + o.Cos(v) * 16;
        ty = ty + o.Sin(v) * 16;

        scrn.put(wweapon[o.gameState.player.weapon], tx, ty);
    }
}

function sce_player_start() {
    //　自機の発進の動き
    //-----------------------------------------------------------------------
    let cnt;

    this.init = function (scrn, o) {
        o.type = 98;
        //      o.mp = 1;
        o.vector = 0;
        o.vset(0);
        o.mapCollision = true; // 出現中も二重移動防止

        cnt = 0;
    }

    this.move = function (scrn, o) {

        //視点変更処理（自機以外では基本的に発生しない）(演出では使えるかもしれない）
        let w = o.gt.worldtoView(o.x, o.y);

        // view shift
        let sx = o.gt.world_x;
        let sy = o.gt.world_y;

        if ((o.gt.viewwidth / 2) - (w.x - w.sx) > 120) { sx = o.x - (o.gt.viewwidth / 2) + 120; }
        if ((o.gt.viewwidth / 2) - (w.x - w.sx) < -120) { sx = o.x - (o.gt.viewwidth / 2) - 120; }
        if ((o.gt.viewheight / 2) - (w.y - w.sy) > 50) { sy = o.y - (o.gt.viewheight / 2) + 50; }
        if ((o.gt.viewheight / 2) - (w.y - w.sy) < -50) { sy = o.y - (o.gt.viewheight / 2) - 50; }

        if (!o.gt.in_view(o.x, o.y)) {
            if (o.x != o.old_x) sx = o.x - o.gt.viewwidth / 2;
            if (o.y != o.old_y) sy = o.y - o.gt.viewheight / 2;
        }
        o.gt.viewpos(sx, sy);

        cnt++;
        if (cnt % 3 == 0) o.normal_draw_enable = (o.normal_draw_enable) ? false : true;

        if (o.alive > 1500) o.change_sce("player");
        //o.shitfy = -5*o.frame;
        /*
        switch (o.frame) {
            case 90:
                o.change_sce("player");
                break;
            default:
                break;
        };
        o.frame++;
        */
        return o.sc_move();
    }
}

/**
 * プレイヤー専用の死亡演出シナリオ
 * 演出完了後にリスポーン（SIGNAL.DEAD）を要求する
 */
function sce_player_dead() {
    this.init = function (scrn, o) {
        o.vset(0);
        o.type = 5; // その他
        o.status = 5; // 廃棄処理中
        o.frame = 0;
    }

    this.move = function (scrn, o) {
        if (o.frame > 90) { // 約1.5秒の演出
            o.SIGNAL(o.state.Constant.signal.DEAD); // リスポーン要求
            o.status = 0;
            return -1;
        }
        o.frame += o.vecfrm;

        // 点滅演出
        if (o.frame % 5 < 2) o.visible = true; else o.visible = false;
        if (o.frame > 10) o.alpha -= 2;

        return o.sc_move();
    }
}