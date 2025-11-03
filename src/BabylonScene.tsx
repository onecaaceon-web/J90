import React, { useEffect, useRef, useState } from 'react';
import { Engine, Scene, ArcRotateCamera, HemisphericLight, Vector3, SceneLoader, Color4, CubeTexture } from '@babylonjs/core';
import '@babylonjs/loaders/glTF';
import '@babylonjs/core/Debug/debugLayer';
import '@babylonjs/inspector';
import { Set } from './components/Set';
import { Fight } from './components/Fight';
import { SetMainJet } from './components/SetMainJet';
import { RadarSet } from './components/RadarSet';
import { Range } from './components/Range';

const BabylonScene: React.FC = () => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const sceneRef = useRef<Scene | null>(null);
    const setRef = useRef<Set | null>(null);
    const fightRef = useRef<Fight | null>(null);
    const setMainJetRef = useRef<SetMainJet | null>(null);
    const radarSetRef = useRef<RadarSet | null>(null);
    const rangeRef = useRef<Range | null>(null);
    const [isDebugVisible, setIsDebugVisible] = useState(false);

    const [isLoading, setIsLoading] = useState(true);
    const [loadingProgress, setLoadingProgress] = useState(0);

    useEffect(() => {
        if (!canvasRef.current) return;

        // 创建引擎
        const engine = new Engine(canvasRef.current, true);

        // 创建场景
        const scene = new Scene(engine);
        sceneRef.current = scene;
        scene.clearColor = new Color4(0.2, 0.2, 0.3, 1);

        // 设置环境纹理
        const envTexture = CubeTexture.CreateFromPrefilteredData('/texure/textures(1)/road.env', scene);
        scene.environmentTexture = envTexture;
        scene.environmentIntensity = 1.0; // 环境光强度

        // 创建相机
        const camera = new ArcRotateCamera(
            'camera',
            5308.84 * Math.PI / 180,  // Alpha: 水平角度（转换为弧度）
            33.25 * Math.PI / 180,     // Beta: 垂直角度（转换为弧度）
            5.0,                       // Radius: 距离
            new Vector3(0, 0, 0),      // Target: 目标点
            scene
        );
        camera.attachControl(canvasRef.current, true);

        // 设置摄像头距离限制
        camera.lowerRadiusLimit = 1.6;   // 最小距离：5 单位（防止太近）
        camera.upperRadiusLimit = 4.4;  // 最大距离：50 单位

        // 降低滚轮灵敏度 70%
        camera.wheelPrecision = 100; // 默认是 3，值越大越不灵敏

        // 启用键盘控制（WASD）
        camera.keysUp.push(87);    // W
        camera.keysDown.push(83);  // S
        camera.keysLeft.push(65);  // A
        camera.keysRight.push(68); // D

        // 调整键盘移动速度
        camera.angularSensibilityX = 1000; // 水平旋转灵敏度
        camera.angularSensibilityY = 1000; // 垂直旋转灵敏度

        // 鼠标拖动控制（默认已启用）
        camera.panningSensibility = 50; // 平移灵敏度

        // 自动旋转设置
        let isUserInteracting = false;
        let interactionTimeout: ReturnType<typeof setTimeout> | null = null;
        const autoRotationSpeed = 0.001; // 旋转速度（弧度/帧）

        // 监听用户交互
        const onUserInteraction = () => {
            isUserInteracting = true;
            if (interactionTimeout) {
                clearTimeout(interactionTimeout);
            }
            // 3秒无操作后恢复自动旋转
            interactionTimeout = setTimeout(() => {
                isUserInteracting = false;
            }, 3000);
        };

        // 监听各种交互事件
        canvasRef.current.addEventListener('pointerdown', onUserInteraction);
        canvasRef.current.addEventListener('wheel', onUserInteraction);
        canvasRef.current.addEventListener('keydown', onUserInteraction);

        // 创建光源
        const light = new HemisphericLight('light', new Vector3(0, 1, 0), scene);
        light.intensity = 0.7;

        // 加载 GLB 模型
        SceneLoader.ImportMesh(
            '',
            '/modle/',
            'SF_ZhanDouJi.glb',
            scene,
            (meshes) => {
                console.log('模型加载成功', meshes);

                // 调整相机以适应模型
                if (meshes.length > 0) {
                    camera.setTarget(meshes[0].position);
                }

                // 初始化 Set 组件并隐藏僚机和雷达
                const set = new Set(scene);
                setRef.current = set;
                set.hideAll();

                // 初始化 Fight 组件（默认使用 ShootFin）
                const fight = new Fight(scene, false);
                fightRef.current = fight;

                // 初始化 SetMainJet 组件（不自动应用高光，保持海天蓝）
                const setMainJet = new SetMainJet(scene);
                setMainJetRef.current = setMainJet;
                // 不调用 showHighlight()，让车苗保持海天蓝色

                // 初始化 RadarSet 组件并自动应用效果
                const radarSet = new RadarSet(scene);
                radarSetRef.current = radarSet;
                radarSet.applyRadarEffect();

                // 初始化 Range 组件
                const range = new Range(scene);
                rangeRef.current = range;

                // 模拟加载进度
                let progress = 0;
                const progressInterval = setInterval(() => {
                    progress += 10;
                    setLoadingProgress(progress);
                    if (progress >= 100) {
                        clearInterval(progressInterval);
                    }
                }, 100);

                // 自动启动：菲涅尔效果、黑色背景、粒子模式战斗
                setTimeout(() => {
                    // 隐藏加载页面
                    setIsLoading(false);

                    // 1. 开启菲涅尔效果
                    range.toggleFresnelEffect();

                    // 2. 切换到黑色背景
                    scene.clearColor = new Color4(0, 0, 0, 1);

                    // 3. 切换到粒子模式
                    if (fightRef.current) {
                        fightRef.current.dispose();
                    }
                    const particleFight = new Fight(scene, true);
                    fightRef.current = particleFight;

                    // 4. 开始战斗动画
                    setTimeout(() => {
                        particleFight.showWingmanSequence();
                    }, 500);
                }, 1000); // 等待1秒后自动启动
            },
            undefined,
            (_, message) => {
                console.error('模型加载失败:', message);
            }
        );

        // 渲染循环
        engine.runRenderLoop(() => {
            // 如果用户没有操作，自动旋转摄像头
            if (!isUserInteracting) {
                camera.alpha += autoRotationSpeed;
            }
            scene.render();
        });

        // 窗口大小调整
        const handleResize = () => {
            engine.resize();
        };
        window.addEventListener('resize', handleResize);

        // 清理
        return () => {
            const canvas = canvasRef.current;
            window.removeEventListener('resize', handleResize);
            if (canvas) {
                canvas.removeEventListener('pointerdown', onUserInteraction);
                canvas.removeEventListener('wheel', onUserInteraction);
                canvas.removeEventListener('keydown', onUserInteraction);
            }
            if (interactionTimeout) {
                clearTimeout(interactionTimeout);
            }
            if (fightRef.current) {
                fightRef.current.dispose();
            }
            if (setMainJetRef.current) {
                setMainJetRef.current.dispose();
            }
            if (radarSetRef.current) {
                radarSetRef.current.dispose();
            }
            if (rangeRef.current) {
                rangeRef.current.dispose();
            }
            scene.dispose();
            engine.dispose();
        };
    }, []);

    const debugShow = () => {
        if (!sceneRef.current) return;

        if (sceneRef.current.debugLayer.isVisible()) {
            sceneRef.current.debugLayer.hide();
            setIsDebugVisible(false);
        } else {
            sceneRef.current.debugLayer.show();
            setIsDebugVisible(true);
        }
    };

    // 这些函数已被移除，因为按钮已隐藏


    return (
        <>
            <canvas
                ref={canvasRef}
                style={{ width: '100%', height: '100vh', display: 'block' }}
            />

            {/* 加载页面，防止露馅 */}
            {isLoading && (
                <div style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100vh',
                    backgroundColor: '#000',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    alignItems: 'center',
                    zIndex: 9999,
                    fontFamily: 'monospace',
                }}>
                    {/* 标题 */}
                    <div style={{
                        fontSize: '48px',
                        fontWeight: 'bold',
                        color: '#00ffff',
                        textShadow: '0 0 20px #00ffff, 0 0 40px #00ffff',
                        marginBottom: '40px',
                        letterSpacing: '8px',
                    }}>
                        系统加载中
                    </div>

                    {/* 进度条容器 */}
                    <div style={{
                        width: '400px',
                        height: '4px',
                        backgroundColor: '#1a1a1a',
                        border: '1px solid #00ffff',
                        borderRadius: '2px',
                        overflow: 'hidden',
                        boxShadow: '0 0 10px #00ffff',
                    }}>
                        {/* 进度条 */}
                        <div style={{
                            width: `${loadingProgress}%`,
                            height: '100%',
                            backgroundColor: '#00ffff',
                            boxShadow: '0 0 10px #00ffff',
                            transition: 'width 0.1s ease-out',
                        }} />
                    </div>

                    {/* 进度百分比 */}
                    <div style={{
                        marginTop: '20px',
                        fontSize: '24px',
                        color: '#00ffff',
                        textShadow: '0 0 10px #00ffff',
                    }}>
                        {loadingProgress}%
                    </div>

                    {/* 加载提示 */}
                    <div style={{
                        marginTop: '40px',
                        fontSize: '14px',
                        color: '#666',
                        letterSpacing: '2px',
                    }}>
                        正在稳定渲染着色器
                    </div>

                    {/* 装饰线条 */}
                    <div style={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                        width: '600px',
                        height: '600px',
                        border: '1px solid #00ffff33',
                        borderRadius: '50%',
                        animation: 'rotate 10s linear infinite',
                    }} />
                    <div style={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                        width: '500px',
                        height: '500px',
                        border: '1px solid #00ffff22',
                        borderRadius: '50%',
                        animation: 'rotate 8s linear infinite reverse',
                    }} />
                </div>
            )}

            <div style={{ position: 'absolute', top: '20px', right: '20px', display: 'flex', gap: '10px', zIndex: 1000 }}>
                <button
                    onClick={debugShow}
                    style={{
                        padding: '10px 20px',
                        backgroundColor: isDebugVisible ? '#646cff' : '#1a1a1a',
                        color: 'white',
                        border: '1px solid #646cff',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontSize: '14px',
                        fontWeight: '500',
                    }}
                >
                    {isDebugVisible ? '隐藏调试' : '显示调试'}
                </button>
            </div>

            {/* CSS 动画 */}
            <style>{`
                @keyframes rotate {
                    from { transform: translate(-50%, -50%) rotate(0deg); }
                    to { transform: translate(-50%, -50%) rotate(360deg); }
                }
            `}</style>
        </>
    );
};

export default BabylonScene;
