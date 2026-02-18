//gameObjectのコントロール全般
//
/**
 * @class
 * @classdesc
 * ゲーム内の全てのオブジェクトを統括管理します。<br>\
 * オブジェクトの生成、移動、メッセージ処理、および衝突判定を行い、<br>\
 * オブジェクトの描画優先順位制御も担当し、描画を最適化します。
 */
class gObjectControl {
    /**
     * @constructor
     * @param {Gamecore.state} state GameCore.state
     * @description
     * `gObjectControl`のインスタンスを初期化します。
     * オブジェクトリスト、衝突判定ツリー（`CLinear4TreeManager`）、
     * アイテム所持状況、天井表示フラグ、メッセージログなどを準備します。
     */
    constructor(state) {

        //メイン
        let cdt; // = new CLinear4TreeManager();

        //if (!cdt.init(5, 0, 0, 3000, 3000)) { alert("!"); }
        let debug_colnum;
        const dev = state.System.dev;

        this.score = 0;
        this.interrapt = false;
        this.SIGNAL = 0;

        this.state = state;

        const SP = state.Constant.layer.SP;
        let scrn = dev.graphics[SP];

        //以下はコンティニューでもリセット
        //ここらへんもStateGameに持たせるべきか？
        let item_ = [];
        let itemstack_ = [];
        let itemlv_ = 0;

        this.item = item_; //現在取得しているアイテム(リセットオンだとやられると0）(消す処理自体はgameSceneで処理）
        this.obCount = []; //出現したキャラクタの総数
        this.total = []; //種類別の倒した総数(主に敵）　倒した総数/出現した数で撃墜率などを算出で使用予定 combo関係の名残
        this.itemstack = itemstack_;

        this.collisioncount = 0;

        this.itemlv = itemlv_; //武器Weaponを拾った時のItemLevel保持用work

        this.ceilflag = false; //天井の下にいるかF
        this.ceildelay = 0; //消した後すぐには再表示させないための遅延カウンタ
        this.ceilindex = -1; //消す天井のmapChip_index
        this.ceilshadow = "rgba(4,4,4,0.8)"; //天井の暗さ(影に入っている場合)
        //
        this.nonmove = 0;

        /**
         * @method
         */
        this.rollcall = rollcall_attendance;
        /**
         * 
         * @param {string} name gObjectClass.name 
         * @returns {boolean}
         * @description
         * 指定された名前のオブジェクトが現在アクティブなオブジェクトリストに存在するかをチェックします。<br>\
         * プレイヤー（"mayura"）の生存確認などに使用されます。
         */
        function rollcall_attendance(name) {

            let flag = false;
            if (Boolean(obj_namecheck_list[name])) flag = obj_namecheck_list[name];
            return flag;
        }

        /**
         * @description
         * キャラクター表示の個別重ね合わせ制御（Y座標ソート）を行うための内部ユーティリティです。<br>\
         * スプライトが奥から手前へ正しく描画されるようにソートします。
         */
        function priorityBuffer() {
            // キャラクタ表示の個別重ね合わせ制御用
            // Y座標でソートして表示
            let inbuf = [];
            let count = 0;

            this.add = (obj) => {
                inbuf[count] = obj;
                count++;
            };

            this.sort = () => {
                inbuf.sort((a, b) => a.y - b.y);
            };

            this.buffer = () => { return inbuf; };

            this.reset = () => {
                inbuf = [];
                count = 0;
            };
        }
        const pbuf = new priorityBuffer();

        let restart_count = 0;
        let map_sc;

        let before_int;
        let before_SIG;
        //  let map_sc = mapScenro();
        let ch_ptn = state.Database.chrPattern; //character();
        let motion_ptn = state.Database.motionPattern; //motionPattern();

        let sce = scenario(this);

        // オブジェクトの情報をArrayで管理
        let obj = [];
        this.objList = obj;

        let obj_namecheck_list = [];

        //当たり判定用マップ
        let csmap = []; //collisonmap　0:当たり判定なし 1:当たり判定/ダメージ判定 2:当たり判定のみ　//2は機能していない(0かnot0のみ)

        //         自･弾･敵･弾･物･他
        csmap[0] = [0, 0, 2, 1, 1, 0]; //自機味方
        csmap[1] = [0, 0, 1, 0, 0, 0]; //自弾
        csmap[2] = [2, 1, 2, 0, 0, 0]; //敵
        csmap[3] = [1, 0, 0, 0, 0, 0]; //敵弾
        csmap[4] = [1, 0, 0, 0, 0, 0]; //アイテム
        csmap[5] = [0, 0, 0, 0, 0, 0]; //その他

        let restartFlag = true;

        let msglog;
        let msgview;
        let msgcnsl;

        let itemtable = state.Database.chrItemtable;
        this.itemTable = itemtable;

        let tutcnsl;
        let tutoDone;

        let cmdlog = "-----";
        let cmdcnt = 0;

        const PLAYER = state.Constant.objtype.PLAYER;
        const FRIEND = state.Constant.objtype.FRIEND;
        const BULLET_P = state.Constant.objtype.BULLET_P;
        const ENEMY = state.Constant.objtype.ENEMY;
        const BULLET_E = state.Constant.objtype.BULLET_E;
        const ITEM = state.Constant.objtype.ITEM;
        const ETC = state.Constant.objtype.ETC;

        const MOB = state.Constant.objtype.MOB;

        const FLOOR = state.Constant.objtype.FLOOR;
        const WALL = state.Constant.objtype.WALL;
        const DOOR = state.Constant.objtype.DOOR;
        const CEIL = state.Constant.objtype.CEIL;
        const CIRCLE = state.Constant.objtype.CIRCLE;
        const STONEB = state.Constant.objtype.STONEB;

        const WEAPONS = state.Constant.item.WEAPONS;
        const USEBLE = state.Constant.item.USEBLE;

        this.keyitem_enhance_check;

        //再読み込み無しの再起動
        /**
         * @method
         * @param {*} cont_flag 
         * @description
         * オブジェクト管理システムをリセットします。<br>\
         * 衝突判定ツリーの再初期化、オブジェクトリストのクリア、<br>\
         * アイテムやスコアのリセットなどを行います。
         * @todo
         * アイテムも管理しているため、Resetモードが煩雑<br>\
         * オブジェクトのみに変更するべき
         */
        this.reset = function (cont_flag) {

            //Utility convert init
            msglog = state.obUtil.messagelog;
            msgview = state.obUtil.messageview;
            msgcnsl = state.obUtil.messageconsole;

            tutcnsl = state.obUtil.tutorialconsole;

            this.keyitem_enhance_check = state.obUtil.keyitem_enhance_check; //scenario使用によりobCtrl経由
            this.tutTable = state.obUtil.tutTable; //scenarioもstate渡しにすれば不要だが書換面倒

            restartFlag = true; //リセットした状態（マップコリジョン登録等を再処理する為のフラグ）

            cdt = new CLinear4TreeManager();
            if (!cdt.init(6, 0, 0, 32768, 16384)) { console.error("CL4TMgrFnc init Failed!"); }

            restart_count = 0;

            if (state.Game.cold) {
                this.score = 0; //経験値として使用

                this.obCount = []; //出現したキャラクタの総数
                this.total = []; //種類別の倒した総数(主に敵）　倒した総数/出現した数で撃墜率などを算出で使用予定
                this.item = [];
                for (let i of state.Constant.item.USEBLE) {
                    this.item[i] = 0;
                }
                this.itemstack = [];

                tutoDone = []; //tutorialを見たフラグリセット

                msgcnsl.clear();
                tutcnsl.clear();

                msglog.write("ObjCtrl Init.");
            }

            if (!cont_flag) {
                this.interrapt = false;
                this.SIGNAL = 0;

                obj = [];
                state.Config.cold = true;
                //    this.item = [];
                msglog.write("ObjCtrl Reset.");

            }

            if (state.Config.fullpower) {
                //this.item[7] = 10;
            }

            //this.item[35] = 0; //coinclear;
            msglog.write("ObjCtrl Run.");
        };

        /**
         * @method
         * @param {number} tx X座標
         * @param {number} ty Y座標
         * @returns {boolean|number} 衝突タイルか(0以外で衝突、0なら透過)
         * @description 指定された座標のタイルが地形衝突属性を持つか判定します。
         */
        this.checkMap = function (tx, ty) {
            let cmap = map_sc ? map_sc.cmap() : null;
            if (!cmap) return false;
            let mx = Math.floor((tx - 96) / 32);
            let my = Math.floor((ty - 96) / 32);
            // マップ外判定：左右は壁、上下（空/奈落）は透過
            if (mx < 0 || mx >= cmap.length || !cmap[mx]) return true;
            if (my < 0 || my >= cmap[mx].length) return false;
            return cmap[mx][my];
        };

        /**
         * @method
         * @param {number} x X座標
         * @param {number} y Y座標
         * @param {number} hx 当たり判定幅/2
         * @param {number} hy 当たり判定高さ/2
         * @returns {boolean} 衝突しているか
         * @description 四隅の座標を用いて地形との衝突を判定します。
         */
        this.isHit = function (x, y, hx, hy) {
            return this.checkMap(x - hx, y - hy) ||
                this.checkMap(x + hx, y - hy) ||
                this.checkMap(x - hx, y + hy) ||
                this.checkMap(x + hx, y + hy);
        };

        /**
         * @method
         * @description X軸方向の衝突判定（上下の角を1px内側に寄せて引っかかりを防止）
         */
        this.isHitX = function (x, y, hx, hy) {
            return this.checkMap(x - hx, y - hy + 1) ||
                this.checkMap(x - hx, y + hy - 1) ||
                this.checkMap(x + hx, y - hy + 1) ||
                this.checkMap(x + hx, y + hy - 1);
        };

        /**
         * @method
         * @description Y軸方向の衝突判定（左右の角を1px内側に寄せて壁との干渉を防止）
         */
        this.isHitY = function (x, y, hx, hy) {
            return this.checkMap(x - hx + 1, y - hy) ||
                this.checkMap(x + hx - 1, y - hy) ||
                this.checkMap(x - hx + 1, y + hy) ||
                this.checkMap(x + hx - 1, y + hy);
        };

        /**
         * @method
         * @param {number} y Y座標
         * @param {number} hy 当たり判定高さ/2
         * @returns {number} 補正後のY座標
         * @description 足元のタイルの上端に座標をジャストで合わせます。
         */
        this.snapToFloor = function (y, hy) {
            let floorY = Math.floor((y + hy - 96 + 0.1) / 32) * 32 + 96;
            return floorY - hy;
        };

        /**
         * @method
         * @param {number} y Y座標
         * @param {number} hy 当たり判定高さ/2
         * @returns {number} 補正後のY座標
         * @description 頭上のタイルの下端に座標をジャストで合わせます。
         */
        this.snapToCeil = function (y, hy) {
            let ceilY = Math.floor((y - hy - 96 - 0.1) / 32) * 32 + 96;
            return ceilY + 32 + hy;
        };

        //move ======================================
        //オブジェクトの移動/各処理のループ
        /**
         * @method
         * @param {mapScenarioControl} mapsc マップ管理オブジェクト 
         * @param {GameMainInputParam} input MainTaskで検出したキー入力状態の纏めオブジェクト
         * @description
         * 全てのゲームオブジェクトの移動処理と、各オブジェクトが発行したメッセージの処理を実行します。<br>\
         * オブジェクトの画面外判定、ワールド境界での座標変換、<br>\
         * そして衝突判定ツリーへの登録も行います。
         */
        this.move = function (mapsc, input) {

            map_sc = mapsc;

            this.nonmove = 0;
            // 移動などの処理
            obj_namecheck_list = [];
            for (let i in obj) {
                let o = obj[i];

                o.vecfrm = 60 / (1000 / state.System.deltaTime()); o.vecfrm = (o.vecfrm > 3) ? 3 : o.vecfrm; //フレームレート低下弊害抑止(20f/s<は処理落ち)
                o.alive = state.System.time() - o.barthTime;

                if (Boolean(o.name)) obj_namecheck_list[o.name] = true;

                let onst = o.gt.in_view_range(o.x - (o.hit_x / 2), o.y - (o.hit_y / 2), o.hit_x, o.hit_y);

                if (!onst) {
                    if ((o.type == BULLET_P) || (o.type == BULLET_E)) {
                        if (state.Config.bulletmode) o.status = 0; //画面外から弾が飛んでこないようにする処理(飛んできたら難しすぎたので）

                        //.bulletmode：trueで表示画面外の弾は消滅。
                        if (!o.gt.in_world(o.x, o.y)) o.status = 0; //画面外に出ている弾を消す。
                    }
                }

                if (state.Game.outviewCollision) onst = true; //画面外も処理な為強制的にon
                if (!onst) {
                    this.nonmove++;
                    if (o.type != ETC) continue;
                }

                //　PLAYERには入力を参照できるようにする
                if (o.type == PLAYER) {
                    o.input = input;
                    o.score = this.score;
                }

                if (o.move(scrn, o, mapsc) != 0) { //戻り値0がNormalEnd‗/Normal以外はコリジョンリストに載せない。
                    o.colitem && o.colitem.remove();
                    o.colitem = null;
                    delete obj[i];
                    //o.status = 0;
                } else {
                    if (o.type != ETC) { //その他は当たり判定リストに載せない
                        if (!o.firstRunning || ((o.x != o.old_x) || (o.y != o.old_y))) { //移動している場合
                            if (!o.gt.in_world(o.x, o.y) && !o.sideView) {
                                if ((o.type != BULLET_P) && (o.type != BULLET_E)) { //弾の場合は反対側に座標変換しない。
                                    o.x = o.gt.worldtoWorld_x(o.x);
                                    o.y = o.gt.worldtoWorld_y(o.y);
                                }
                            }
                            o.colitem && o.colitem.remove();
                            if (!o.colitem) {
                                o.colitem = cdt.createObjectForTree();
                                o.colitem.obj = o;
                            }

                            cdt.register(
                                o.x - o.hit_x / 2,
                                o.y - o.hit_y / 2,
                                o.x + o.hit_x / 2,
                                o.y + o.hit_y / 2,
                                o.colitem);

                            o.crash = null;

                            o.firstRunning = true;
                        }
                    }
                }

                //messageの処理
                for (let mcnt = 0, loopend = o.message.length; mcnt < loopend; mcnt++) {

                    let ms = o.message[mcnt];

                    let r = ObjCmdDecode(ms, o, obj, state, sce);

                    if (r.exec) {
                        if (ms.cmd != cmdlog) { //logfilter
                            let rc = (cmdcnt / 5 > 10) ? 10 : cmdcnt / 5;

                            msgview.write("." + "=".repeat(rc) + cmdlog);
                            if (r.log) msglog.write("." + ms.cmd);
                            cmdlog = ms.cmd;
                            cmdcnt = 0;
                        } else {
                            cmdcnt++;
                        }
                    }
                }
                o.message = [];

                o.mapCollision = false;
                o.mapColX = false;
                o.mapColY = false;
            }
            //Hit
            //restartFlag = false;
            if (restartFlag) {
                let mapchip = map_sc.mapChip();

                //mapchipのtypeの変更は元でされています。10: 床　11: 壁　12: 扉
                for (let k = 0, loopend = mapchip.length; k < loopend; k++) {
                    let w = mapchip[k];

                    //w.colitem && w.colitem.remove();
                    //if ((w.c) && (w.view)) { //画面外は当たり判定を行わない
                    if (w.c) { //表示させなかった画面外の壁も当たり判定を行う
                        //当たり判定のある壁を当たり判定ツリーに追加
                        //12:Door 13:Ciel 14:Circle 16:StoneB 
                        //当たり判定のあるmapchipの画像を初期化(クリアした面に戻るとドアが開いたままの画像になっている為)                            
                        switch (w.type) {
                            case DOOR: w.no = "Door"; break;
                            case CEIL: break;
                            case CIRCLE: w.no = "Portal"; break;
                            case STONEB: break;
                            default: break;
                        }

                        if (!w.colitem) {
                            w.colitem = cdt.createObjectForTree();
                            w.colitem.obj = w;
                        }

                        cdt.register(w.x, w.y,
                            w.x + w.w, w.y + w.h,
                            w.colitem);
                    }
                }
                restartFlag = false;
            }
            //
            let res = cdt.getAllCollisionList();

            debug_colnum = res.length;
            this.collisioncount = debug_colnum / 2;

            if (state.System.time() > this.ceildelay + 300) this.ceilflag = false; //再表示までの遅延

            for (let i = 0, loopend = res.length; i < loopend; i += 2) {

                let o = res[i];
                let e = res[i + 1];

                let type_w1 = (o.type == PLAYER) ? 0 : o.type;
                let type_w2 = (e.type == PLAYER) ? 0 : e.type;

                if ((type_w1 >= FLOOR) && (type_w2 >= FLOOR)) continue;

                // mob and mob
                if ((type_w1 < MOB) && (type_w2 < MOB)) {

                    let flag = csmap[type_w1][type_w2];

                    if (flag == 0) continue;

                    if (!(o.colcheck && e.colcheck)) continue; //両方とも衝突チェック有りの場合に処理

                    if ((Math.abs(o.x - e.x) < (o.hit_x + e.hit_x) / 2) && (Math.abs(o.y - e.y) < (o.hit_y + e.hit_y) / 2)) {

                        o.status = 2;
                        e.status = 2;
                        o.crash = e;
                        e.crash = o;
                    }
                } else {
                    // mob and wall ( map collision )
                    if (type_w2 < MOB) {
                        o = res[i + 1];
                        e = res[i];
                    }

                    let w = e;
                    //            for (let m in colchip) {
                    //              let w = colchip[m];
                    let c = false; //カベ壊しフラグ

                    let bupCol = o.mapCollision;
                    let bupColX = o.mapColX;
                    let bupColY = o.mapColY;

                    if (w.c) { //((w.c) && (w.view)) {
                        if ((Math.abs((o.x + o.vx) - (w.x + w.w / 2)) < (o.hit_x + w.w) / 2) && (Math.abs((o.y + o.vy) - (w.y + w.h / 2)) < (o.hit_y + w.h) / 2)) {
                            o.mapCollision = true;
                            c = true;
                        }
                        if ((Math.abs((o.x + o.vx) - (w.x + w.w / 2)) < (o.hit_x + w.w) / 2) && (Math.abs(o.y - (w.y + w.h / 2)) < (o.hit_y + w.h) / 2)) {
                            o.mapColX = true;
                        }
                        if ((Math.abs(o.x - (w.x + w.w / 2)) < (o.hit_x + w.w) / 2) && (Math.abs((o.y + o.vy) - (w.y + w.h / 2)) < (o.hit_y + w.h) / 2)) {
                            o.mapColY = true;
                        }

                        //if(true){
                        if (c) {
                            if ([DOOR, CEIL, CIRCLE, STONEB].includes(w.type)) {
                                //12:Door 13:Ciel 14:Circle 16:StoneB                            
                                if (o.type == PLAYER) {
                                    switch (w.type) {
                                        case DOOR:
                                            o.doorflag = true;
                                            if (o.turndoorkey) {
                                                w.no = "OpDoor";
                                                o.startx = w.x + w.w / 2;
                                                o.starty = w.y + w.h / 2;
                                            } else {
                                                w.no = "Door";
                                            }
                                            //13:DoorGraphics
                                            //14:PortalGraphics
                                            break;
                                        case CEIL:
                                            this.ceilflag = true; //天井
                                            this.ceildelay = state.System.time(); //最後に消した基準タイム
                                            this.ceilindex = w.index;
                                            break;
                                        case CIRCLE:
                                            o.homeflag = true;
                                            if (o.lighton) { w.no = "LPortal"; } else { w.no = "Portal"; }
                                            break;
                                        case STONEB:
                                            o.portalflag = true;
                                            break;
                                        default:
                                            break;
                                    }
                                } else {
                                    if ((o.type == ENEMY) || (o.type == BULLET_E)) {
                                        switch (w.type) {
                                            case CEIL:
                                                if (mapsc.startroom_id() == w.index) { //開始部屋に入れない処理
                                                    bupCol = o.mapCollision; bupColX = o.mapColX; bupColY = o.mapColY;
                                                }
                                                break;
                                            default:
                                                break;
                                        }
                                    }
                                }
                                o.mapCollision = bupCol; // || o.mapCollision;
                                o.mapColX = bupColX; // || o.mapColX;
                                o.mapColY = bupColY; // || o.mapColY;
                            }
                        }
                    }
                    //wall and wall
                }
            }

            let cmap = mapsc.cmap();

            for (i in obj) {
                let o = obj[i];
                if (o.type == ETC) continue; //その他(effect)は地形当たり判定しない。

                // 地形との当たり判定（MAP配列）
                if (Boolean(cmap)) {
                    let hx = o.hit_x / 2;
                    let hy = o.hit_y / 2;

                    // X軸方向の衝突判定
                    if (this.isHit(o.x + (o.vx * o.vecfrm), o.y, hx, hy)) {
                        o.mapColX = true;
                    }
                    // Y軸方向の衝突判定
                    if (this.isHit(o.x, o.y + (o.vy * o.vecfrm), hx, hy)) {
                        o.mapColY = true;
                    }
                    // 総合衝突判定
                    if (this.isHit(o.x + (o.vx * o.vecfrm), o.y + (o.vy * o.vecfrm), hx, hy)) {
                        o.mapCollision = true;
                    }
                }
                //*/
                //
                let onst = o.gt.in_stage_range(o.x - (o.hit_x / 2), o.y - (o.hit_y / 2), o.hit_x, o.hit_y);
                //画面外？
                if (state.Game.outviewCollision) onst = true; //画面外も処理な為強制的にon
                if (!onst) {
                    continue;
                }

                if (o.crash) {
                    if ((o.type == BULLET_P) || (o.type == BULLET_E)) {
                        //弾の場合はそのまま消滅
                    } else {
                        let bf = true;

                        if (bf) { //衝突でのhp/damegeflag処理　(バトルシステムを入れる場合はここになる）

                            let whp = o.hp;

                            //if (o.type == 4) o.hp = 0; //item取得の場合はhp減少が発生しないようにする。
                            //(アイテムに当たり判定があるのは自分と友軍なので取得の判定はアイテムが衝突死したところで行う)
                            //hpが攻撃力ではなくなっているのではないかと思うので不要？ダメージ有りアイテムは個別にdmgcheckをtrueに
                            //すればよいかも
                            if (o.type != o.crash.type) {
                                //if (o.crash.type != 4) o.hp -= o.crash.attack; // ((o.crash.hp > 0) ? o.crash.hp : 1);
                                if (o.damage.count <= 10) { //吹き飛び中(硬直)時間中はダメージが入らないようにする
                                    if (o.crash.dmgcheck) o.hp -= o.crash.attack; // ((o.crash.hp > 0) ? o.crash.hp : 1);
                                }
                            } else {
                                o.mapCollision = true; // whp = -1; //同じtype同士が衝突した場合はダメージ発生無しの衝突処理のみ
                            }

                            if (o.hp > 0) { //生き残った場合はstatusを2(衝突して死亡)から1(通常)にしてdamegeflagをオン
                                o.status = 1;
                                if (whp != o.hp) {
                                    o.damageflag = true;
                                    o.crash.damageflag = true;
                                    o.damage.vector = o.target_r(o.crash.x, o.crash.y);
                                    o.damage.dist = o.target_d(o.crash.x, o.crash.y);
                                    o.damage.no = o.crash.attack;
                                }
                                o.crash = null;
                            } else {
                                if (o.type == PLAYER) {
                                    state.Game.player.hp = o.hp;
                                }
                            }
                        }
                    }
                }
            }

            if (!this.rollcall("mayura")) {

                restart_count += 60 / (1000 / state.System.deltaTime()); //60fに対して現在のフレームレート補正値を加算


                //state.Game.player.hp = 0;
                //this.ceilflag = true; //天井
                this.ceildelay = state.System.time() + 1000; //部屋で死んだ場合の消灯時間延長　<-playerでも実施


                //if (!dev.sound.running()) dev.sound.volume(0.0);
                if (restart_count > (dev.sound.duration(5) * 60) - 60) { //no:5 MUSIC_MISS 
                    //dev.sound.volume(0.0);//MISS MUSICが鳴り終わったら、BGMが鳴らないように音量抑止。
                    //MISS_MUSICはplayer.jsで鳴らして、BGMはgameSceneで鳴らしているので
                    //まだこの時点ではgameSceneに死亡状態が伝わっていない為、ここで抑止している。
                }

                if (restart_count > 135) { //2.1秒後
                    before_int = this.interrapt;
                    before_SIG = this.SIGNAL;
                    this.interrapt = true;
                    this.SIGNAL = state.Constant.signal.DEAD;

                    //dev.sound.volume(1.0);//ボリューム戻し(戻さないと開始音が鳴らなくなる。)
                    //画面から自機がいなくなったらリスタートシグナルを上げる(数字は適当で仮）  
                }
            }

            this.objList = obj; //外向けのobjList更新

            //restartFlag = false;
        };

        //外部からリスタート指示の為のコマンド 
        /**
         * @method
         * @description
         * マップ状態の再起動指示(ゲームオブジェクトはそのまま)
         * 自機DEAD後のリスタートでGameSceneから呼ばれる
         * (RESETはされない)
         */
        this.restart = function () {

            map_sc.start(false);
            restart_count = 0;

            this.interrapt = before_int;
            this.SIGNAL = before_SIG;
        };

        // draw ======================================
        // オブジェクトの描画
        /**
         * @method
         * @param {dev.graphics} wscreen dev.graphics[SP or FG] 
         * @param {boolean} mode prioritySurface mode select /gobjclass instance select 
         * @description
         * 全てのゲームオブジェクトの描画処理を実行します。<br>\
         * オブジェクトの可視性と描画優先順位に基づいてソートし、<br>\
         * 適切なスクリーンに描画します。デバッグモード時の枠表示もここで行われます。
         */
        this.draw = function (wscreen, mode) {

            if (!Boolean(mode)) mode = false;
            //mode: prioritySurface
            if (!Boolean(wscreen)) wscreen = scrn;

            //SPprioritycontroll-Y
            pbuf.reset();

            for (let i in obj) {
                let o = obj[i];

                if (o.visible && (o.prioritySurface == mode)) {
                    if (o.normal_draw_enable || o.custom_draw_enable) {
                        if (dev.gs.in_stage(o.x, o.y)) {
                            pbuf.add(o);
                        }
                    }
                }
            }

            pbuf.sort();
            let wo = pbuf.buffer();

            for (let i in wo) {
                let o = wo[i];

                if (o.normal_draw_enable) {
                    o.draw(wscreen, o);

                    if (state.Config.debug) {
                        let w = o.gt.worldtoView(o.x, o.y);
                        let cl = {};
                        cl.x = w.x - o.hit_x / 2;
                        cl.y = w.y - o.hit_y / 2;
                        cl.w = o.hit_x;
                        cl.h = o.hit_y;
                        cl.draw = function (device) {
                            device.beginPath();
                            device.strokeStyle = "green";
                            device.lineWidth = 2;
                            device.rect(this.x, this.y, this.w, this.h);
                            device.stroke();
                        };
                        if (o.type != ETC) wscreen.putFunc(cl);
                        /*
                        if ('spec' in o){
                            if ('LV' in o.spec){
                                wscreen.putchr8c("Lv" + o.spec.LV, w.x -12, w.y, 1);
                            }
                        }
                        */
                        //wscreen.putchr8c(i, w.x, w.y, 0);
                    }
                }

                if (o.custom_draw_enable) {
                    if (Boolean(o.custom_draw)) {
                        o.custom_draw(wscreen, o);
                    }
                }
            }
        };

        //BG面にCharacter用のShadowをDrawする。用に作成
        /**
         * @method
         * @param {dev.graphics} wscreen dev.graphics[BG]
         * @description
         * 背景レイヤー（BG面）にキャラクター用の影を描画します。<br>\
         * 弾やエフェクト以外の、影を持つべきオブジェクトに適用されます。
         */
        this.drawShadow = function (wscreen) {

            if (!Boolean(wscreen)) wscreen = scrn;

            let cl = {};
            cl.obj = obj;
            cl.draw = function (device) {
                for (let i in this.obj) {
                    let o = this.obj[i];

                    if (!o.visible) continue;
                    //shadow 
                    //bullet/effectには影つけない
                    if ((o.type == BULLET_P) || (o.type == BULLET_E) || (o.type == ETC)) continue;
                    if (!o.gt.in_view(o.x, o.y)) continue;
                    if (o.normal_draw_enable) {
                        if (dev.gs.in_stage(o.x, o.y)) {
                            let w = o.gt.worldtoView(o.x, o.y);

                            let ww = o.center_x * o.display_size + (o.shifty / 8); //shiftyはJUMP時に
                            let wh = o.center_y * o.display_size + (o.shifty / 8); //影を小さくする補正処理の為

                            if (ww > 0 && wh > 0) {
                                device.beginPath();
                                device.fillStyle = "rgba(0,0,0,0.6)";
                                device.ellipse(w.x, w.y + wh, ww, wh / 4, 0, 0, Math.PI * 2, true);
                                device.fill();

                                if (o.effectShadow) {
                                    device.beginPath();
                                    device.lineWidth = o.id + 1; //weaponLevel normal:0 //強化武器は枠が太く光る処理
                                    device.strokeStyle = "rgba(255,255,255," + (o.alive % 330) / 330 + ")";
                                    device.ellipse(w.x, w.y + wh, ww, wh / 4, 0, 0, Math.PI * 2, true);
                                    device.stroke();
                                }
                            }
                        }
                    }
                }
            };
            wscreen.putFunc(cl);
        };

        // =======================================================
        // オブジェクトのセット
        /**
         * @method
         */
        this.set_s = set_sce;
        /**
         * 
         * @param {number} x 位置
         * @param {number} y 位置
         * @param {number} r 位置
         * @param {number} ch キャラクター番号
         * @param {number | string} sc シナリオ
         * @param {number | string} id ID
         * @param {gObjectClass} parent 親オブジェクト
         * @description
         * 新しい`gObjectClass`インスタンスを生成し、ゲームオブジェクトリストに登録します。<br>\
         * 位置、位置、キャラクター番号、シナリオ、ID、親オブジェクトなどを設定します。
         */
        function set_sce(x, y, r, ch, sc, id, parent) {

            let o = new gObjectClass(this);

            o.reset();

            o.firstRunning = false;

            o.parent = parent;

            o.superviser = this; //ObCtrl;

            o.gt = dev.gs;
            o.gameState = state.Game;
            o.signaltype = state.Constant.signal;

            o.sound = dev.sound;

            if (ch_ptn[ch].type == FRIEND || ch_ptn[ch].type == PLAYER) {
                o.item = this.item;
                o.itemstack = this.itemstack;
                o.config = state.Config;
            }

            o.pick = [];
            o.pick_enable = true; //falseだとアイテムを拾わない。

            o.x = x;
            o.y = y;

            o.startx = x; //何に使ってる？
            o.starty = y; //

            o.vector = r;
            o.chr = ch;
            o.visible = true;

            o.mp = ch_ptn[ch].mp;
            o.hp = ch_ptn[ch].hp;
            o.maxhp = o.hp;
            //o.type = ch_ptn[ch].type; 
            o.setType(ch_ptn[ch].type);
            o.center_x = ch_ptn[ch].center_x;
            o.center_y = ch_ptn[ch].center_y;
            o.hit_x = ch_ptn[ch].size_x;
            o.hit_y = ch_ptn[ch].size_y;

            if (!Boolean(id)) id = ch_ptn[ch].id;
            o.id = id;

            o.score = ch_ptn[ch].score;
            o.status = 1; //StatusValue.Normal ;

            if (!Boolean(sc)) sc = ch_ptn[ch].senario[0];

            o.effectShadow = ch_ptn[ch].shadow;

            o.init = sce.init[sc];
            o.move = sce.move[sc];
            o.draw = cntl_draw;
            o.custom_draw = sce.draw[sc];

            o.attack = 3; //characterパラメータで設定できない為、Scenarioかここで設定している(仮
            if ((o.type == BULLET_P) || (o.type == BULLET_E)) {
                o.attack = o.hp;
                //STATUSによる攻撃力アップ処理
                if (o.type == BULLET_P) o.attack += (state.Game.player.spec.STR + state.Game.player.spec.DEX);
            }

            o.init(scrn, o);

            let epty = -1;

            for (let i = 0, loopend = obj.length; i < loopend; i++) {
                if (!obj[i]) { //空の配列を探す。
                    epty = i;
                    break;
                }
            }

            if (epty == -1) {
                obj[obj.length] = o;
            } else {
                obj[epty] = o;
            }

            if (Boolean(this.obCount[o.type])) {
                this.obCount[o.type]++;
            } else {
                this.obCount[o.type] = 1;
            }

            o.barthTime = state.System.time();
            //if ((o.type == 1)&&(o.type == 3)) o.alive = 90;
        };
        /**
         * @method
         * @returns オブジェクト数
         * @description
         * 現在オブジェクトリストに格納されているオブジェクトの総数を返します。<br>\
         * （削除済みのオブジェクトも含む、配列の長さを返します。）
         */
        this.num = function () {

            return obj.length;
        };
        /**
         * @method
         * @returns アクティブオブジェクト数
         * @description
         * 現在オブジェクトリストに格納されている、生存状態（living）のオブジェクトの数をカウントして返します。
         */
        this.cnt = function () {

            let c = 0;

            for (let i in obj) {
                c++;
            }
            return c;
        };

        /**
         * 
         * @param {dev.graphics} scrn 表示するScreen
         * @param {gObjectClass} o gObjectClassインスタンス
         * @description
         * オブジェクトのモーションパターンとアニメーションフレームに基づいてスプライトを描画します。<br>\
         * モーションの更新間隔と現在のフレームを管理します。
         */
        function cntl_draw(scrn, o) {
            //表示
            if (Boolean(motion_ptn[o.mp].wait)) {
                o.mp_cnt_frm++;
                if (o.mp_cnt_frm > motion_ptn[o.mp].wait / 2) {
                    o.mp_cnt_anm++;
                    o.mp_cnt_frm = 0;
                    if (o.mp_cnt_anm >= motion_ptn[o.mp].pattern.length) o.mp_cnt_anm = 0;
                }
            }

            let w = o.gt.worldtoView(o.x, o.y);

            mtnptn_put(scrn,
                w.x + o.shiftx,
                w.y + o.shifty,
                o.mp, o.mp_cnt_anm,
                o.vector, o.alpha, o.display_size);

        }
        /**
         * 
         * @param {dev.graphics} scrn 表示するScreen
         * @param {number} x 座標
         * @param {number} y 座標
         * @param {number} mp モーションパターン
         * @param {number} mpcnt アニメーションフレーム
         * @param {number} r 回転方向
         * @param {number} alpha 透明度
         * @param {number} size 拡大倍率
         * @description
         * 指定されたモーションパターン、アニメーションフレーム、回転、透明度、サイズで、<br>\
         * スプライトを画面に描画します。<br>\
         * 画像データとパターン情報を組み合わせて描画を制御します。
         */
        function mtnptn_put(scrn, x, y, mp, mpcnt, r, alpha, size) {
            //mtnptn_put(scrn, x, y, mp,[mpcnt],[r],[alpha],[size])
            if (!Boolean(mpcnt)) mpcnt = 0;
            if (!Boolean(r)) r = 0;
            if (!Boolean(alpha)) alpha = 0;
            if (!Boolean(size)) size = 0;

            let ptn;
            try {
                ptn = motion_ptn[mp].pattern[mpcnt][0];
            }
            catch (e) {
                mpcnt = 0;
                ptn = motion_ptn[mp].pattern[mpcnt][0];
            }

            let wvh = motion_ptn[mp].pattern[mpcnt][1];
            let wr = motion_ptn[mp].pattern[mpcnt][2];

            if ((wvh == -1) && (wr == -1)) {
                wvh = 0;
                wr = r;
            };

            scrn.put(ptn, x, y, wvh, wr, alpha, size);
            //scrn.putchr("mp:"+ o.mp, w.x, w.y);
        }
        // GameScene以外のSceneからItem追加する為のMethod


        /**
         * @method
         * @param {number} num キャラクター番号(アイテム)
         * @description
         * ゲームシーン以外の場所からアイテムを追加するためのメソッドです。<br>\
         * 定されたアイテム番号の所持数を増やし、必要な場合はアイテムスタックにも追加します。
         * @example
         * 面クリアのリザルト報酬追加の処理の為の呼び出しメソッド
         * @todo
         * アイテム管理が外にあれば不要となる
         */
        this.get_item = function (num) {

            if (Boolean(this.item[num])) {
                this.item[num]++;
            } else {
                this.item[num] = 1;
            }

            if (USEBLE.includes(num)) {
                //(num == 23) || (num == 24) || (num == 25)) {
                //useble items
                let w = num;
                this.itemstack.push(w);
            }

            if (WEAPONS.includes(num)) {
                //((num >= 15) && (num <= 19)) || (num == 50)) {
                state.Game.player.stack.push({ ch: num, id: 0 });
            }

            dev.sound.effect(state.Constant.sound.GET); //get音

            state.obUtil.messageconsole.write(this.itemTable[num] + ".GET");
        };
        /**
         * @method
         * @param {number} キャラクター番号
         * @returns {object} スプライトデータ 
         * @description
         * キャラクター番号から、そのキャラクターのモーションパターンの、<br>\
         * 最初のフレームのスプライトデータを返します。
         */
        this.dict_Ch_Sp = function (ch) {
            return motion_ptn[ch_ptn[ch].mp].pattern[0][0];
        };

        /**
         * @method
         * @returns {object|null} Player object reference or null
         */
        this.get_player = function () {
            for (let i in obj) {
                if (obj[i].type == 98) return obj[i]; // PLAYER: 98
            }
            return null;
        };
    }
}

