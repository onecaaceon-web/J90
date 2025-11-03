import { Scene, PBRMaterial, Color3, Color4, Mesh, Texture } from '@babylonjs/core';
import { MODEL_NAMES } from '../data/model';

export class Set {
    private scene: Scene;
    private originalEmissive: Color3 | null = null;
    private originalPrimitive2Material: PBRMaterial | null = null;

    constructor(scene: Scene) {
        this.scene = scene;
        this.setMiaoBianEmissive();
        this.setPrimitive2NeonBlue();
        this.setWingmanMaterials();
        this.setWingmanHighlight();
        this.setMainJetMetallic();
    }

    // 设置 M_SF_ZhanDouJiMiaoBian 材质的 emissive 为白色
    private setMiaoBianEmissive() {
        const material = this.scene.getMaterialByName('M_SF_ZhanDouJiMiaoBian') as PBRMaterial;
        if (material) {
            // 保存原始 emissive 颜色
            if (material.emissiveColor) {
                this.originalEmissive = material.emissiveColor.clone();
            }

            // 设置为白色
            material.emissiveColor = Color3.White();
            console.log('M_SF_ZhanDouJiMiaoBian emissive 已设置为白色');
        } else {
            console.warn('未找到材质: M_SF_ZhanDouJiMiaoBian');
        }
    }

    // 恢复原始 emissive 颜色
    restoreMiaoBianEmissive() {
        const material = this.scene.getMaterialByName('M_SF_ZhanDouJiMiaoBian') as PBRMaterial;
        if (material && this.originalEmissive) {
            material.emissiveColor = this.originalEmissive;
            console.log('M_SF_ZhanDouJiMiaoBian emissive 已恢复');
        }
    }

    // 设置 dasda001_primitive2 为霓虹蓝色（暗 30%）
    private setPrimitive2NeonBlue() {
        const mesh = this.scene.getMeshByName('dasda001_primitive2');
        if (mesh && mesh.material) {
            const material = mesh.material as PBRMaterial;

            // 保存原始材质引用
            this.originalPrimitive2Material = material;

            // 霓虹蓝色（暗 30%）
            const neonBlue = new Color3(0, 0.56, 0.7);

            // 设置为霓虹蓝色
            material.emissiveColor = neonBlue;
            material.albedoColor = neonBlue;

            console.log('dasda001_primitive2 已设置为霓虹蓝色（暗 30%）');
        } else {
            console.warn('未找到网格: dasda001_primitive2');
        }
    }

    // 设置主机体的 metallic 为 1
    private setMainJetMetallic() {
        // 先通过网格获取材质
        const mesh = this.scene.getMeshByName(MODEL_NAMES.mainJet);
        if (mesh && mesh.material) {
            const material = mesh.material as PBRMaterial;
            console.log(`主机体网格 ${MODEL_NAMES.mainJet} 的材质名称: ${material.name}`);
            console.log(`当前 metallic 值: ${material.metallic}`);

            // 设置 metallic 为 1（完全金属）
            material.metallic = 1;

            console.log(`metallic 已设置为 1，新值: ${material.metallic}`);
        } else {
            console.warn(`未找到主机体网格或材质: ${MODEL_NAMES.mainJet}`);

            // 尝试直接通过材质名称获取
            const material = this.scene.getMaterialByName('mainJetMaterial') as PBRMaterial;
            if (material) {
                material.metallic = 1;
                console.log('通过材质名称 mainJetMaterial 设置 metallic 为 1');
            }
        }
    }

    // 设置所有僚机的材质
    private setWingmanMaterials() {
        // 加载 lightmap 纹理
        const lightmapTexture = new Texture('/texure/textures(1)/T_DiJi.png', this.scene);
        
        MODEL_NAMES.wingman.forEach((name) => {
            const mesh = this.scene.getMeshByName(name);
            if (mesh && mesh.material) {
                const material = mesh.material as PBRMaterial;

                // 移除 albedo 纹理
                material.albedoTexture = null;

                // 设置白色高光
                material.reflectivityColor = Color3.White();

                // 设置 lightmap
                material.lightmapTexture = lightmapTexture;
                
                // 启用 useLightmapAsShadowmap
                material.useLightmapAsShadowmap = true;

                console.log(`僚机 ${name} 材质已更新：lightmap 和 shadowmap 已设置`);
            }
        });

        console.log('所有僚机材质已设置完成');
    }

    // 设置僚机的白色描边效果
    private setWingmanHighlight() {
        MODEL_NAMES.wingman.forEach((name) => {
            const mesh = this.scene.getMeshByName(name) as Mesh;
            if (mesh) {
                // 启用边缘渲染器，使用更低的阈值使描边更明显
                mesh.enableEdgesRendering(0.99);
                // 设置白色描边（使用 Color4，alpha 为 1 表示完全不透明）
                mesh.edgesColor = new Color4(1, 1, 1, 1); // 白色
                mesh.edgesWidth = 1; // 增加描边宽度使效果更明显
                console.log(`僚机 ${name} 已添加白色描边效果`);
            }
        });

        console.log('所有僚机白色描边已设置完成');
    }

    // 隐藏所有僚机
    hideWingman() {
        MODEL_NAMES.wingman.forEach((name) => {
            const mesh = this.scene.getMeshByName(name);
            if (mesh) {
                mesh.setEnabled(false);
            }
        });
    }

    // 显示所有僚机
    showWingman() {
        MODEL_NAMES.wingman.forEach((name) => {
            const mesh = this.scene.getMeshByName(name);
            if (mesh) {
                mesh.setEnabled(true);
            }
        });
    }

    // 隐藏所有雷达
    hideRadar() {
        MODEL_NAMES.radar.forEach((name) => {
            const mesh = this.scene.getMeshByName(name);
            if (mesh) {
                mesh.setEnabled(false);
            }
        });
    }

    // 显示所有雷达
    showRadar() {
        MODEL_NAMES.radar.forEach((name) => {
            const mesh = this.scene.getMeshByName(name);
            if (mesh) {
                mesh.setEnabled(true);
            }
        });
    }

    // 隐藏所有通道
    hideChannels() {
        MODEL_NAMES.channels.forEach((name) => {
            const mesh = this.scene.getMeshByName(name);
            if (mesh) {
                mesh.setEnabled(false);
            }
        });
    }

    // 显示所有通道
    showChannels() {
        MODEL_NAMES.channels.forEach((name) => {
            const mesh = this.scene.getMeshByName(name);
            if (mesh) {
                mesh.setEnabled(true);
            }
        });
    }

    // 隐藏 dasda001_primitive3
    hidePrimitive2() {
        const mesh = this.scene.getMeshByName('dasda001_primitive3');
        if (mesh) {
            mesh.setEnabled(false);
            console.log('dasda001_primitive2 已隐藏');
        }
    }

    // 显示 dasda001_primitive3
    showPrimitive2() {
        const mesh = this.scene.getMeshByName('dasda001_primitive3');
        if (mesh) {
            mesh.setEnabled(true);
            console.log('dasda001_primitive2 已显示');
        }
    }

    // 隐藏僚机、雷达、通道和 primitive2
    hideAll() {
        this.hideWingman();
        this.hideRadar();
        this.hideChannels();
        this.hidePrimitive2();
    }

    // 显示僚机、雷达、通道和 primitive2
    showAll() {
        this.showWingman();
        this.showRadar();
        this.showChannels();
        this.showPrimitive2();
    }
}
