//============================================
// include.js for Project_DSFL
//============================================

(function () {
    const scripts = [
        "system/gamecore.js",

        // Platform compatible conversion
        "content/proc/conv/deviceControl.js",
        "content/proc/conv/screen.js",
        "content/proc/conv/soundCntl.js",
        "content/proc/conv/geometoryTr.js",
        "content/proc/conv/Layout.js",

        // Parameters & Constants
        "content/asset/param/constant.js",
        "content/asset/param/spdata.js",
        "content/asset/param/character.js",
        "content/asset/param/motionPtn.js",

        // Stages
        "content/asset/param/stage/Stage_normal.js",
        "content/asset/param/stage/Dangeon.js",
        "content/asset/param/stage/Stage_tod.js",
        "content/asset/param/stage/Dangeon_tod.js",
        "content/asset/param/stage/Stage_openfield.js",
        "content/asset/param/stage/Stage_greathall.js",
        "content/asset/param/stage/Stage_tuto.js",
        "content/asset/param/stage/StageNameList.js",
        "content/asset/param/stage/Stage_Prototype.js", // New prototype stage
        "content/asset/param/stage/Stage_Forest_A.js", // Forest Area - Phase 2

        // Scenarios
        "content/asset/param/scenario/player.js",
        "content/asset/param/scenario/player_bullet.js",
        "content/asset/param/scenario/friend.js",
        "content/asset/param/scenario/friend_option.js",
        "content/asset/param/scenario/enemy.js",
        "content/asset/param/scenario/enemy_bullet.js",
        "content/asset/param/scenario/boss.js",
        "content/asset/param/scenario/common.js",
        "content/asset/param/scenario/item.js",
        "content/asset/param/scenario/effect.js",
        "content/asset/param/scenario/message.js",
        "content/asset/param/scenario/exevent.js",
        "content/asset/param/scenario.js",
        "content/asset/param/tutorialCommentTable.js",

        // Asset Setup
        "content/GameAssetSetup.js",

        // Logic & Control
        "content/proc/control/gObjCntl.js",
        "content/proc/control/gObjCmdc.js",
        "content/proc/control/gObjUtil.js",
        "content/proc/class/gObjClass.js",
        "content/proc/control/mapSceCntl.js",
        "content/proc/control/sceneControl.js",

        // Scenes
        "content/proc/scene/gameScene.js",
        "content/proc/scene/gSceneUI_debug.js",
        "content/proc/scene/gSceneUI_minimap.js",
        "content/proc/scene/gSceneUI_stateinv.js",
        "content/proc/scene/sceneTitle.js",
        "content/proc/scene/sceneGover.js",
        "content/proc/scene/sceneConfig.js",
        "content/proc/scene/sceneResult.js",
        "content/proc/scene/scenePause.js",
        "content/proc/scene/sceneStatusDisp.js",
        "content/proc/scene/sceneOption.js",
        "content/proc/scene/sceneLvUp.js",
        "content/proc/scene/sceneEnding.js",

        // State Management
        "content/proc/state/stateConfig.js",
        "content/proc/state/stateResult.js",
        "content/proc/state/stateSystem.js",
        "content/proc/state/stateGame.js",
        "content/proc/control/stateControl.js",
        "content/proc/CL4TreeM.js",

        // Main Loop Task
        "content/MainLoopTask.js",
        "system/proc/task/GameTask.js",

        // Entry Point
        "content/main.js"
    ];

    scripts.forEach(src => {
        const script = document.createElement('script');
        script.src = src;
        script.async = false;
        document.head.appendChild(script);
    });
})();
