import { Scene, ParticleSystem, Texture, Vector3, AbstractMesh, Mesh, Color4 } from '@babylonjs/core';

// 发射方向常量
export const ShootDirection2 = {
    ATTACK: 'attack' as const,
    DEFENCE: 'defence' as const
};

export type ShootDirection2Type = typeof ShootDirection2[keyof typeof ShootDirection2];

// 双通道配置
export interface Shoot2Config {
    attackTexture: string;      // 进攻纹理
    defenceTexture: string;     // 防守纹理
    channelId1: string;         // 通道1 ID（进攻）
    channelId2: string;         // 通道2 ID（防守）
    particleRate?: number;      // 粒子发射速率（每秒）
    particleLifetime?: number;  // 粒子生命周期（秒）
    particleSize?: number;      // 粒子大小
    emitDuration?: number;      // 发射持续时间（毫秒）
    reverseDirection?: boolean; // 反转方向（第一组特殊）
}

export class Shoot2 {
    private scene: Scene;
    private config: {
        attackTexture: string;
        defenceTexture: string;
        channelId1: string;
        channelId2: string;
        particleRate: number;
        particleLifetime: number;
        particleSize: number;
        emitDuration: number;
        reverseDirection: boolean;
    };
    private channelMesh1: AbstractMesh | null = null;
    private channelMesh2: AbstractMesh | null = null;
    private particleSystems: ParticleSystem[] = [];

    constructor(scene: Scene, config: Shoot2Config) {
        this.scene = scene;

        this.config = {
            attackTexture: config.attackTexture,
            defenceTexture: config.defenceTexture,
            channelId1: config.channelId1,
            channelId2: config.channelId2,
            particleRate: config.particleRate || 10,      // 减少发射速率（原来100，现在30）
            particleLifetime: config.particleLifetime || 1.5,  // 减少生命周期（原来3秒，现在1.5秒）
            particleSize: config.particleSize || 0.15,
            emitDuration: config.emitDuration || 4000,    // 减少发射持续时间（原来4秒，现在2秒）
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

    // 创建粒子系统
    private createParticleSystem(
        channelMesh: AbstractMesh,
        texture: string,
        direction: ShootDirection2Type
    ): ParticleSystem | null {
        const endpoints = this.getChannelEndpoints(channelMesh);
        if (!endpoints) {
            console.error('无法获取管道端点');
            return null;
        }

        const { start, end } = endpoints;

        // 根据 reverseDirection 决定方向
        let startPos: Vector3;
        let fullEndPos: Vector3;

        if (this.config.reverseDirection) {
            // 反转模式：进攻从 start 到 end（向上），防守从 end 到 start（向下）
            startPos = direction === ShootDirection2.ATTACK ? start : end;
            fullEndPos = direction === ShootDirection2.ATTACK ? end : start;
        } else {
            // 正常模式：进攻从 end 到 start（向下），防守从 start 到 end（向上）
            startPos = direction === ShootDirection2.ATTACK ? end : start;
            fullEndPos = direction === ShootDirection2.ATTACK ? start : end;
        }

        // 只走 50% 的路径
        const endPos = Vector3.Lerp(startPos, fullEndPos, 0.8);
        const travelDirection = endPos.subtract(startPos).normalize();

        // 创建粒子系统
        const particleSystem = new ParticleSystem(
            `particleSystem_${channelMesh.name}`,
            2000,
            this.scene
        );

        // 设置纹理
        particleSystem.particleTexture = new Texture(texture, this.scene);

        // 发射器位置
        particleSystem.emitter = startPos;
        particleSystem.minEmitBox = new Vector3(0, 0, 0);
        particleSystem.maxEmitBox = new Vector3(0, 0, 0);

        // 粒子方向和速度（增加速度使其更快）
        const distance = Vector3.Distance(startPos, endPos);
        const baseSpeed = distance / this.config.particleLifetime;
        const speed = baseSpeed * 2.5; // 进一步增加速度

        particleSystem.direction1 = travelDirection.scale(speed);
        particleSystem.direction2 = travelDirection.scale(speed);
        particleSystem.minEmitPower = speed;
        particleSystem.maxEmitPower = speed;

        // 粒子大小
        particleSystem.minSize = this.config.particleSize;
        particleSystem.maxSize = this.config.particleSize;

        // 粒子生命周期：根据实际路径距离和速度计算，确保粒子到达终点时消失
        const actualLifetime = distance / speed;
        particleSystem.minLifeTime = actualLifetime;
        particleSystem.maxLifeTime = actualLifetime;

        // 发射速率
        particleSystem.emitRate = this.config.particleRate;

        // 粒子颜色（使用正常白色，让纹理颜色显示）
        particleSystem.color1 = new Color4(1, 1, 1, 1);
        particleSystem.color2 = new Color4(1, 1, 1, 1);
        particleSystem.colorDead = new Color4(1, 1, 1, 0);

        // 混合模式（进攻使用加法混合产生发光效果，防守使用标准混合）
        if (direction === ShootDirection2.ATTACK) {
            particleSystem.blendMode = ParticleSystem.BLENDMODE_ADD; // 进攻：强发光
        } else {
            particleSystem.blendMode = ParticleSystem.BLENDMODE_STANDARD; // 防守：标准混合
        }

        // Billboard 模式
        particleSystem.isBillboardBased = true;
        particleSystem.billboardMode = ParticleSystem.BILLBOARDMODE_ALL;

        // 重力设置为0（不受重力影响）
        particleSystem.gravity = new Vector3(0, 0, 0);

        // 渐隐效果（在生命周期的最后30%开始渐隐）
        // 使用正常白色，让纹理颜色能够显示
        particleSystem.addColorGradient(0, new Color4(1, 1, 1, 1));
        particleSystem.addColorGradient(0.7, new Color4(1, 1, 1, 1));
        particleSystem.addColorGradient(1.0, new Color4(1, 1, 1, 0));

        return particleSystem;
    }

    // 为单个通道发射粒子
    private shootChannel(
        channelMesh: AbstractMesh,
        texture: string,
        direction: ShootDirection2Type
    ) {
        const particleSystem = this.createParticleSystem(channelMesh, texture, direction);
        if (!particleSystem) {
            return;
        }

        // 启动粒子系统
        particleSystem.start();
        this.particleSystems.push(particleSystem);

        // 在指定时间后停止发射（但已发射的粒子继续运行）
        setTimeout(() => {
            particleSystem.stop();

            // 等待所有粒子消失后清理
            setTimeout(() => {
                const index = this.particleSystems.indexOf(particleSystem);
                if (index > -1) {
                    this.particleSystems.splice(index, 1);
                }
                particleSystem.dispose();
            }, this.config.particleLifetime * 1000);
        }, this.config.emitDuration);
    }

    // 发射（同时在两个通道上：进攻和防守）
    shoot() {
        if (!this.channelMesh1 || !this.channelMesh2) {
            console.error('通道未找到');
            return;
        }

        console.log('Shoot2 双通道粒子发射开始 - 进攻 & 防守');

        // 通道1：进攻方向
        this.shootChannel(this.channelMesh1, this.config.attackTexture, ShootDirection2.ATTACK);

        // 通道2：防守方向
        this.shootChannel(this.channelMesh2, this.config.defenceTexture, ShootDirection2.DEFENCE);
    }

    // 只在进攻通道发射
    shootAttack() {
        if (!this.channelMesh1) {
            console.error(`进攻通道未找到: ${this.config.channelId1}`);
            return;
        }

        console.log(`Shoot2 进攻通道粒子发射: ${this.config.channelId1}`);
        this.shootChannel(this.channelMesh1, this.config.attackTexture, ShootDirection2.ATTACK);
    }

    // 只在防守通道发射
    shootDefense() {
        if (!this.channelMesh2) {
            console.error(`防守通道未找到: ${this.config.channelId2}`);
            return;
        }

        console.log(`Shoot2 防守通道粒子发射: ${this.config.channelId2}`);
        this.shootChannel(this.channelMesh2, this.config.defenceTexture, ShootDirection2.DEFENCE);
    }

    // 停止所有粒子系统
    stop() {
        this.particleSystems.forEach(system => {
            system.stop();
            system.dispose();
        });
        this.particleSystems = [];
        console.log('Shoot2 粒子发射停止');
    }

    // 清理资源
    dispose() {
        this.stop();
        console.log('Shoot2 dispose');
    }
}
