import { Scene, MeshBuilder, StandardMaterial, Texture, Vector3, AbstractMesh, Mesh, Animation, Color3, QuadraticEase, EasingFunction } from '@babylonjs/core';

// 发射方向常量
export const ShootDirection = {
    ATTACK: 'attack' as const,
    DEFENCE: 'defence' as const
};

export type ShootDirectionType = typeof ShootDirection[keyof typeof ShootDirection];

// 双通道配置
export interface ShootFinConfig {
    attackTexture: string;      // 进攻纹理
    defenceTexture: string;     // 防守纹理
    channelId1: string;         // 通道1 ID（进攻）
    channelId2: string;         // 通道2 ID（防守）
    speed?: number;
    bulletSize?: number;
    bulletCount?: number;
    delayBetweenBullets?: number;
    reverseDirection?: boolean; // 反转方向（第一组特殊）
}

export class ShootFin {
    private scene: Scene;
    private config: {
        attackTexture: string;
        defenceTexture: string;
        channelId1: string;
        channelId2: string;
        speed: number;
        bulletSize: number;
        bulletCount: number;
        delayBetweenBullets: number;
        reverseDirection: boolean;
    };
    private channelMesh1: AbstractMesh | null = null;
    private channelMesh2: AbstractMesh | null = null;
    private bulletMeshes: Mesh[] = [];
    private isAnimating: boolean = false;

    constructor(scene: Scene, config: ShootFinConfig) {
        this.scene = scene;

        this.config = {
            attackTexture: config.attackTexture,
            defenceTexture: config.defenceTexture,
            channelId1: config.channelId1,
            channelId2: config.channelId2,
            speed: config.speed || 0.005,
            bulletSize: config.bulletSize || 0.15,
            bulletCount: config.bulletCount || 20,
            delayBetweenBullets: config.delayBetweenBullets || 200,
            reverseDirection: config.reverseDirection || false
        };

        this.channelMesh1 = this.scene.getMeshByName(this.config.channelId1);
        this.channelMesh2 = this.scene.getMeshByName(this.config.channelId2);

        if (!this.channelMesh1) {
            console.error(`通道1未找到: ${this.config.channelId1}`);
        }
        if (!this.channelMesh2) {
            console.error(`通道2未找到: ${this.config.channelId2}`);
        }
    }

    // 从管道顶点数据获取实际的起点和终点
    private getChannelEndpoints(channelMesh: AbstractMesh): { start: Vector3; end: Vector3 } | null {
        if (!(channelMesh instanceof Mesh)) {
            return null;
        }

        const positions = channelMesh.getVerticesData('position');
        if (!positions || positions.length === 0) {
            return null;
        }

        const worldMatrix = channelMesh.getWorldMatrix();

        let minY = Infinity;
        let maxY = -Infinity;
        let minYVertex = new Vector3();
        let maxYVertex = new Vector3();

        for (let i = 0; i < positions.length; i += 3) {
            const localPos = new Vector3(positions[i], positions[i + 1], positions[i + 2]);
            const worldPos = Vector3.TransformCoordinates(localPos, worldMatrix);

            if (worldPos.y < minY) {
                minY = worldPos.y;
                minYVertex = worldPos;
            }
            if (worldPos.y > maxY) {
                maxY = worldPos.y;
                maxYVertex = worldPos;
            }
        }

        return {
            start: minYVertex,
            end: maxYVertex
        };
    }

    // 创建子弹网格（使用平面保持平直）
    private createBullet(startPos: Vector3, texture: string): Mesh {
        // 使用平面而不是球体，保持纹理平直
        const bullet = MeshBuilder.CreatePlane('finBullet', {
            width: this.config.bulletSize,
            height: this.config.bulletSize
        }, this.scene);

        const material = new StandardMaterial('finBulletMaterial', this.scene);
        const tex = new Texture(texture, this.scene);

        tex.hasAlpha = true;

        material.diffuseTexture = tex;
        material.emissiveTexture = tex;
        material.emissiveColor = new Color3(5, 5, 5); // 大幅增强发光强度
        material.opacityTexture = tex;
        material.backFaceCulling = false;
        material.useAlphaFromDiffuseTexture = true;

        // 增强发光效果
        material.disableLighting = true; // 不受光照影响，完全自发光
        material.maxSimultaneousLights = 0; // 不接受任何光照

        bullet.material = material;
        bullet.position = startPos.clone();

        // 设置 Billboard 模式，让平面始终面向相机
        bullet.billboardMode = Mesh.BILLBOARDMODE_ALL;

        return bullet;
    }

    // 为单个通道发射子弹
    private shootChannel(
        channelMesh: AbstractMesh,
        texture: string,
        direction: ShootDirectionType
    ) {
        const endpoints = this.getChannelEndpoints(channelMesh);
        if (!endpoints) {
            console.error('无法获取管道端点');
            return;
        }

        const { start, end } = endpoints;
        // 进攻：从 end 到 start（向下）
        // 防守：从 start 到 end（向上）
        const startPos = direction === ShootDirection.ATTACK ? end : start;
        const fullEndPos = direction === ShootDirection.ATTACK ? start : end;

        // 缩短 40% 路径，只走 60% 的距离
        const endPos = Vector3.Lerp(startPos, fullEndPos, 0.6);

        // 依次发射多个子弹
        for (let i = 0; i < this.config.bulletCount; i++) {
            setTimeout(() => {
                const bullet = this.createBullet(startPos, texture);
                this.bulletMeshes.push(bullet);

                // 创建移动动画
                const distance = Vector3.Distance(startPos, endPos);
                const duration = distance / this.config.speed;

                // 位置动画
                const positionAnimation = new Animation(
                    'finBulletMove',
                    'position',
                    60,
                    Animation.ANIMATIONTYPE_VECTOR3,
                    Animation.ANIMATIONLOOPMODE_CONSTANT
                );

                const positionKeys = [
                    { frame: 0, value: startPos },
                    { frame: duration, value: endPos }
                ];

                positionAnimation.setKeys(positionKeys);

                // 透明度动画（在最后40%路程渐变消失，使用缓动函数）
                const visibilityAnimation = new Animation(
                    'finBulletFade',
                    'visibility',
                    60,
                    Animation.ANIMATIONTYPE_FLOAT,
                    Animation.ANIMATIONLOOPMODE_CONSTANT
                );

                const fadeStartFrame = duration * 0.7; // 60%路程时开始渐变
                const visibilityKeys = [
                    { frame: 0, value: 1 },                    // 开始：完全可见
                    { frame: fadeStartFrame, value: 1 },      // 60%路程：仍然完全可见
                    { frame: duration, value: 0 }             // 结束：完全透明
                ];

                visibilityAnimation.setKeys(visibilityKeys);

                // 添加缓动函数，使渐变更平滑自然
                const easingFunction = new QuadraticEase();
                easingFunction.setEasingMode(EasingFunction.EASINGMODE_EASEIN);
                visibilityAnimation.setEasingFunction(easingFunction);

                // 应用两个动画
                bullet.animations = [positionAnimation, visibilityAnimation];

                const animatable = this.scene.beginAnimation(bullet, 0, duration, false);

                // 动画结束后移除子弹
                animatable.onAnimationEnd = () => {
                    const index = this.bulletMeshes.indexOf(bullet);
                    if (index > -1) {
                        this.bulletMeshes.splice(index, 1);
                    }
                    bullet.dispose();
                };
            }, i * this.config.delayBetweenBullets);
        }
    }

    // 发射（同时在两个通道上：进攻和防守）
    shoot() {
        if (!this.channelMesh1 || !this.channelMesh2) {
            console.error('通道未找到');
            return;
        }

        if (this.isAnimating) {
            console.log('动画正在运行中');
            return;
        }

        this.isAnimating = true;
        console.log('ShootFin 双通道发射开始 - 进攻 & 防守');

        // 通道1：进攻方向
        this.shootChannel(this.channelMesh1, this.config.attackTexture, ShootDirection.ATTACK);

        // 通道2：防守方向
        this.shootChannel(this.channelMesh2, this.config.defenceTexture, ShootDirection.DEFENCE);

        // 所有子弹发射完成后重置状态
        setTimeout(() => {
            this.isAnimating = false;
            console.log('ShootFin 双通道发射完成');
        }, this.config.bulletCount * this.config.delayBetweenBullets + 5000);
    }

    // 只在进攻通道发射
    shootAttack() {
        if (!this.channelMesh1) {
            console.error(`进攻通道未找到: ${this.config.channelId1}`);
            return;
        }

        console.log(`ShootFin 进攻通道发射: ${this.config.channelId1}, 子弹数: ${this.config.bulletCount}, 间隔: ${this.config.delayBetweenBullets}ms`);
        this.shootChannel(this.channelMesh1, this.config.attackTexture, ShootDirection.ATTACK);
        console.log(`进攻通道发射完成，当前子弹数组长度: ${this.bulletMeshes.length}`);
    }

    // 只在防守通道发射
    shootDefense() {
        if (!this.channelMesh2) {
            console.error(`防守通道未找到: ${this.config.channelId2}`);
            return;
        }

        console.log(`ShootFin 防守通道发射: ${this.config.channelId2}, 子弹数: ${this.config.bulletCount}, 间隔: ${this.config.delayBetweenBullets}ms`);
        this.shootChannel(this.channelMesh2, this.config.defenceTexture, ShootDirection.DEFENCE);
        console.log(`防守通道发射完成，当前子弹数组长度: ${this.bulletMeshes.length}`);
    }

    // 停止动画
    stop() {
        this.isAnimating = false;

        this.bulletMeshes.forEach(bullet => {
            if (bullet) {
                bullet.dispose();
            }
        });
        this.bulletMeshes = [];

        console.log('ShootFin 发射停止');
    }

    // 清理资源（不清理正在飞行的子弹）
    dispose() {
        this.isAnimating = false;
        console.log('ShootFin dispose - 保留飞行中的子弹');
    }
}
