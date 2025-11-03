import { Scene, Color3, HighlightLayer, PBRMaterial, Material, Mesh } from '@babylonjs/core';
import { FIGHT_SEQUENCES } from '../data/fightdata';
import { ShootFin } from './ShootFin';
import { Shoot2 } from './Shoot2';

export class Fight {
    private scene: Scene;
    private highlightLayer: HighlightLayer;
    private isRunning: boolean = false;
    private originalMaterials: Map<string, Material | null> = new Map();
    private useParticleSystem: boolean = false;
    private componentHighlightLayer: HighlightLayer;

    // 车苗映射关系
    private componentMapping = [
        ['SF_ZhanDouJiChemiao_1', 'SF_ZhanDouJiChemiao_11'],   // 第1组
        ['SF_ZhanDouJiChemiao_3', 'SF_ZhanDouJiChemiao_33'],   // 第2组
        ['SF_ZhanDouJiChemiao_5', 'SF_ZhanDouJiChemiao_55'],   // 第3组
        ['SF_ZhanDouJiChemiao_6', 'SF_ZhanDouJiChemiao_66'],   // 第4组
        ['SF_ZhanDouJiChemiao_4', 'SF_ZhanDouJiChemiao_44'],   // 第5组
        ['SF_ZhanDouJiChemiao_2', 'SF_ZhanDouJiChemiao_22'],   // 第6组
        ['SF_ZhanDouJiTou']                                     // 第7组
    ];

    constructor(scene: Scene, useParticleSystem: boolean = false) {
        this.scene = scene;
        this.useParticleSystem = useParticleSystem;
        this.highlightLayer = new HighlightLayer('highlight', scene);
        this.componentHighlightLayer = new HighlightLayer('componentHighlight', scene);
        this.initializeComponents();
    }

    // 初始化车苗为海天蓝
    private initializeComponents() {
        const skySeaBlue = new Color3(0, 0.1, 0.6);
        const skySeaBlueEmissive = new Color3(0.2, 0.6, 1.0);

        this.componentMapping.forEach(components => {
            components.forEach(name => {
                const mesh = this.scene.getMeshByName(name);
                if (mesh && mesh.material) {
                    if (!this.originalMaterials.has(name)) {
                        this.originalMaterials.set(name, mesh.material);
                    }
                    const material = new PBRMaterial(`${name}_skySeaBlue`, this.scene);
                    material.albedoColor = skySeaBlue;
                    material.emissiveColor = skySeaBlueEmissive;
                    material.metallic = 0.9;
                    material.roughness = 0.1;
                    mesh.material = material;
                }
            });
        });
    }

    // 激活车苗为霓虹蓝
    private activateComponents(groupIndex: number) {
        const neonBlue = new Color3(1, 1, 1);
        const neonBlueEmissive = new Color3(0.69, 2.87, 3);

        const components = this.componentMapping[groupIndex];
        if (components) {
            components.forEach(name => {
                const mesh = this.scene.getMeshByName(name);
                if (mesh && mesh.material) {
                    const material = new PBRMaterial(`${name}_neonBlue`, this.scene);
                    material.albedoColor = neonBlue;
                    material.emissiveColor = neonBlueEmissive;
                    material.metallic = 0.9;
                    material.roughness = 0.1;
                    mesh.material = material;
                    this.componentHighlightLayer.addMesh(mesh as Mesh, neonBlueEmissive);
                }
            });
        }
    }

    // 恢复车苗为海天蓝
    private deactivateComponents(groupIndex: number) {
        const skySeaBlue = new Color3(0, 0.1, 0.6);
        const skySeaBlueEmissive = new Color3(0.2, 0.6, 1.0);

        const components = this.componentMapping[groupIndex];
        if (components) {
            components.forEach(name => {
                const mesh = this.scene.getMeshByName(name);
                if (mesh && mesh.material) {
                    const material = new PBRMaterial(`${name}_skySeaBlue`, this.scene);
                    material.albedoColor = skySeaBlue;
                    material.emissiveColor = skySeaBlueEmissive;
                    material.metallic = 0.9;
                    material.roughness = 0.1;
                    mesh.material = material;
                    this.componentHighlightLayer.removeMesh(mesh as Mesh);
                }
            });
        }
    }

    // 设置僚机材质为红色
    private setWingmanMaterial(wingmanName: string) {
        const mesh = this.scene.getMeshByName(wingmanName);
        if (mesh && mesh.material) {
            if (!this.originalMaterials.has(wingmanName)) {
                this.originalMaterials.set(wingmanName, mesh.material);
            }
            const material = new PBRMaterial(`${wingmanName}_material`, this.scene);
            material.albedoColor = new Color3(1, 0, 0);
            material.metallic = 0.5;
            material.roughness = 0.5;
            mesh.material = material;
        }
    }

    // 恢复僚机原始材质
    private restoreWingmanMaterial(wingmanName: string) {
        const mesh = this.scene.getMeshByName(wingmanName);
        if (mesh) {
            const originalMaterial = this.originalMaterials.get(wingmanName);
            if (originalMaterial) {
                mesh.material = originalMaterial;
            }
        }
    }

    // 执行战斗序列动画
    async showWingmanSequence() {
        if (this.isRunning) return;
        this.isRunning = true;
        let previousRadarMesh: Mesh | null = null;

        for (let i = 0; i < FIGHT_SEQUENCES.length; i++) {
            if (!this.isRunning) break;
            const sequence = FIGHT_SEQUENCES[i];
            if (!sequence.wingman || !sequence.attackChannel) continue;

            const wingmanMesh = this.scene.getMeshByName(sequence.wingman);
            const radarMesh = this.scene.getMeshByName(sequence.radar) as Mesh;

            if (wingmanMesh) {
                if (previousRadarMesh) previousRadarMesh.setEnabled(false);

                this.setWingmanMaterial(sequence.wingman);
                wingmanMesh.setEnabled(true);
                this.highlightLayer.addMesh(wingmanMesh as Mesh, Color3.Red());
                await this.sleep(1300);

                const isReversedGroup = i === 0 || i === 5 || i === 6;

                if (this.useParticleSystem) {
                    const shoot2 = new Shoot2(this.scene, {
                        attackTexture: isReversedGroup ? '/texure/textures(1)/bolang.png' : '/texure/textures(1)/bolang_send.png',
                        defenceTexture: isReversedGroup ? '/texure/textures(1)/bolang_send.png' : '/texure/textures(1)/bolang.png',
                        channelId1: sequence.attackChannel,
                        channelId2: sequence.defenseChannel || sequence.attackChannel
                    });

                    if (isReversedGroup) {
                        shoot2.shootAttack();
                        await this.sleep(1300);
                        setTimeout(() => {
                            this.highlightLayer.removeMesh(wingmanMesh as Mesh);
                            wingmanMesh.setEnabled(false);
                            this.restoreWingmanMaterial(sequence.wingman);
                        }, 1500);
                        if (radarMesh) {
                            radarMesh.setEnabled(true);
                            this.activateComponents(i);
                        }
                        await this.sleep(700);
                        if (sequence.defenseChannel) shoot2.shootDefense();
                    } else {
                        if (sequence.defenseChannel) shoot2.shootDefense();
                        await this.sleep(910);
                        setTimeout(() => {
                            this.highlightLayer.removeMesh(wingmanMesh as Mesh);
                            wingmanMesh.setEnabled(false);
                            this.restoreWingmanMaterial(sequence.wingman);
                        }, 1500);
                        if (radarMesh) {
                            radarMesh.setEnabled(true);
                            this.activateComponents(i);
                        }
                        await this.sleep(700);
                        shoot2.shootAttack();
                    }

                    await this.sleep(4000);
                    this.deactivateComponents(i);
                    shoot2.dispose();
                } else {
                    const shootFin = new ShootFin(this.scene, {
                        attackTexture: isReversedGroup ? '/texure/textures(1)/bolang.png' : '/texure/textures(1)/bolang_send.png',
                        defenceTexture: isReversedGroup ? '/texure/textures(1)/bolang_send.png' : '/texure/textures(1)/bolang.png',
                        channelId1: sequence.attackChannel,
                        channelId2: sequence.defenseChannel || sequence.attackChannel
                    });

                    if (isReversedGroup) {
                        shootFin.shootAttack();
                        await this.sleep(1300);
                        setTimeout(() => {
                            this.highlightLayer.removeMesh(wingmanMesh as Mesh);
                            wingmanMesh.setEnabled(false);
                            this.restoreWingmanMaterial(sequence.wingman);
                        }, 1500);
                        if (radarMesh) {
                            radarMesh.setEnabled(true);
                            this.activateComponents(i);
                        }
                        await this.sleep(1300);
                        if (sequence.defenseChannel) shootFin.shootDefense();
                    } else {
                        if (sequence.defenseChannel) shootFin.shootDefense();
                        await this.sleep(910);
                        setTimeout(() => {
                            this.highlightLayer.removeMesh(wingmanMesh as Mesh);
                            wingmanMesh.setEnabled(false);
                            this.restoreWingmanMaterial(sequence.wingman);
                        }, 1500);
                        if (radarMesh) {
                            radarMesh.setEnabled(true);
                            this.activateComponents(i);
                        }
                        await this.sleep(1300);
                        shootFin.shootAttack();
                    }

                    await this.sleep(6000);
                    this.deactivateComponents(i);
                    shootFin.dispose();
                }

                previousRadarMesh = radarMesh;
                await this.sleep(2000);
            }
        }

        if (previousRadarMesh) previousRadarMesh.setEnabled(false);
        this.isRunning = false;
    }

    // 停止战斗动画
    stop() {
        this.isRunning = false;
        FIGHT_SEQUENCES.forEach((sequence) => {
            if (sequence.wingman) {
                const mesh = this.scene.getMeshByName(sequence.wingman);
                if (mesh) {
                    mesh.setEnabled(false);
                    this.highlightLayer.removeMesh(mesh as Mesh);
                    this.restoreWingmanMaterial(sequence.wingman);
                }
            }
            if (sequence.radar) {
                const mesh = this.scene.getMeshByName(sequence.radar);
                if (mesh) mesh.setEnabled(false);
            }
        });
    }

    private sleep(ms: number): Promise<void> {
        return new Promise((resolve) => setTimeout(resolve, ms));
    }

    dispose() {
        this.stop();
        this.highlightLayer.dispose();
        this.componentHighlightLayer.dispose();
    }
}
