//Scene(ending)
/**
 * @class
 * @classdesc
 * エンディング画面を管理するシーンです。<br>\
 * ゲームクリアの表示と、タイトル画面への移行を提供します。
 */
class sceneEnding {
    /**
     * @constructor
     * @param {stateControl} state GameCore.state
     */
    constructor(state) {
        const dev = state.System.dev;

        //宣言部
        const UI_layer = dev.graphics[state.Constant.layer.UI];
        const BUI_layer = dev.graphics[state.Constant.layer.BUI];

        this.init = scene_init;
        this.reset = scene_reset;
        this.step = scene_step;
        this.draw = scene_draw;

        this.reset_enable = true;

        let keylock;
        let keywait = 0;
        let wtxt;
        let wipef;
        let wipecnt;
        let ret_code;
        let menusel;
        let menu = [];

        let m = {};
        m.title = "Title.";
        m.x = 320 - 50;
        m.y = 220;
        m.w = 120;
        m.h = 16;
        m.sel = false;
        m.func = function () { return state.Constant.scene.TITLE; };

        menu.push(m);

        function scene_init() { }

        function scene_reset() {
            for (let i in menu) {
                menu[i].sel = false;
            }

            wipef = true;
            wipecnt = 2;
            ret_code = 0;

            let o = {};
            o.cw = BUI_layer.cw;
            o.ch = BUI_layer.ch;
            o.draw = function (device) {
                for (let i = 0; i < this.ch; i += 4) {
                    device.beginPath();
                    device.lineWidth = 1;
                    device.moveTo(0, i);
                    device.lineTo(this.cw, i);
                    device.strokeStyle = "darkgreen";
                    device.stroke();
                }
            };
            dev.pauseBGSP();

            BUI_layer.setInterval(0);
            BUI_layer.putFunc(o);
            BUI_layer.draw();

            state.Game.cold = true;
            keylock = true;
            keywait = 60; // 少し長めに待たせる
            menusel = 0;
        }

        function scene_step(g, input) {
            wtxt = [];

            let zkey = input.trigger.weapon || input.trigger.useitem || input.trigger.jump;

            if (!keylock) {
                if (input.up) {
                    menusel--;
                    if (menusel < 0) menusel = menu.length - 1;
                    keylock = true;
                    keywait = 10;
                }
                if (input.down) {
                    menusel++;
                    if (menusel > menu.length - 1) menusel = 0;
                    keylock = true;
                    keywait = 10;
                }
                if (keylock) {
                    dev.sound.effect(state.Constant.sound.CURSOR);
                }
            }

            if ((zkey) && (!keylock)) {
                for (let i in menu) {
                    if (menu[i].sel) {
                        let n = menu[i].func();
                        if (n != 0) {
                            ret_code = n;
                            return n;
                        }
                    }
                }
            }

            if (keywait > 0) keywait--;
            if ((!zkey) && (keywait == 0)) keylock = false;

            if (wipef) {
                let o = {};
                o.cw = BUI_layer.cw;
                o.ch = BUI_layer.ch;
                o.y1 = wipecnt + 1;
                o.y2 = BUI_layer.ch - wipecnt - 2;

                o.draw = function (device) {
                    device.strokeStyle = "black";
                    device.beginPath();
                    device.lineWidth = 8;
                    device.moveTo(0, this.y1);
                    device.lineTo(this.cw, this.y1);
                    device.stroke();
                    device.beginPath();
                    device.lineWidth = 8;
                    device.moveTo(0, this.y2);
                    device.lineTo(this.cw, this.y2);
                    device.stroke();
                };
                BUI_layer.putFunc(o);
                BUI_layer.draw();
                BUI_layer.reset();

                wipecnt += 2 * (60 / (1000 / state.System.deltaTime()));
                if (wipecnt > BUI_layer.ch / 3) wipef = false;
            }

            for (let i in menu) {
                menu[i].sel = (i == menusel);
            }

            wtxt.push("== Game Clear! ==");
            wtxt.push("Congratulations!");
            return 0;
        }

        function scene_draw() {
            for (let i in menu) {
                if (menu[i].sel) {
                    let o = {
                        x: menu[i].x, y: menu[i].y, w: menu[i].w, h: menu[i].h,
                        c: "orange",
                        draw: function (device) {
                            device.beginPath();
                            device.fillStyle = this.c;
                            device.fillRect(this.x, this.y, this.w, this.h);
                        }
                    };
                    UI_layer.putFunc(o);
                }
                UI_layer.putchr(menu[i].title, menu[i].x, menu[i].y);
            }

            for (let s in wtxt) {
                let ox = Math.trunc(wtxt[s].length * 12) / 2;
                let o = {
                    x: 320 - ox, y: 132 + 16 * s, w: 12 * wtxt[s].length, h: 16,
                    draw: function (device) {
                        device.beginPath();
                        device.fillStyle = "darkgreen";
                        device.fillRect(this.x, this.y, this.w, this.h);
                    }
                };
                UI_layer.putFunc(o);
                UI_layer.putchr(wtxt[s], 320 - ox, 132 + 16 * s);
            }
        }
    }
}
