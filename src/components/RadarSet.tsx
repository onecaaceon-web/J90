import { Scene, StandardMaterial, Color3, Mesh, Material, DynamicTexture } from '@babylonjs/core';
import { MODEL_NAMES } from '../data/model';

export class RadarSet {
    private scene: Scene;
    private originalMaterials: Map<string, Material | null> = new Map();
    private gradientTexture: DynamicTexture | null = null;

    constructor(scene: Scene) {
        this.scene = scene;
    }

    // 创建渐变纹理（从左侧到右侧渐变消失）
    private createGradientTexture(): DynamicTexture {
        if (this.gradientTexture) {
            return this.gradientTexture;
        }

        const textureSize = 256;
        const texture = new DynamicTexture('radarGradient', textureSize, this.scene, false);
        const context = texture.getContext();
        
        // 创建水平渐变（从左到右）
        const gradient = context.createLinearGradient(0, 0, textureSize, 0);
        
        // 霓虹蓝色
        const neonBlue = 'rgba(77, 230, 255, 1)'; // 左侧：完全不透明
        const neonBlueTransparent = 'rgba(77, 230, 255, 0)'; // 右侧：完全透明
        
        gradient.addColorStop(0, neonBlue);           // 左侧：不透明
        gradient.addColorStop(0.4, neonBlue);         // 40%处：仍然不透明
        gradient.addColorStop(0.7, 'rgba(77, 230, 255, 0.5)'); // 70%处：半透明
        gradient.addColorStop(1, neonBlueTransparent); // 右侧：完全透明
        
        // 填充整个纹理
        context.fillStyle = gradient;
        context.fillRect(0, 0, textureSize, textureSize);
        
        texture.update();
        texture.hasAlpha = true;
        
        this.gradientTexture = texture;
        return texture;
    }

    // 应用雷达材质效果
    applyRadarEffect() {
        const gradientTexture = this.createGradientTexture();

        MODEL_NAMES.radar.forEach((radarName) => {
            const mesh = this.scene.getMeshByName(radarName) as Mesh;
            if (mesh && mesh.material) {
                // 保存原始材质
                if (!this.originalMaterials.has(radarName)) {
                    this.originalMaterials.set(radarName, mesh.material);
                }

                // 使用 StandardMaterial
                const material = new StandardMaterial(`${radarName}_radar`, this.scene);
                
                // 霓虹蓝色
                const neonBlue = new Color3(0.3, 0.9, 1);
                
                // 使用渐变纹理作为漫反射和不透明度纹理
                material.diffuseTexture = gradientTexture;
                material.opacityTexture = gradientTexture;
                material.emissiveColor = neonBlue.scale(0.5); // 自发光
                material.specularColor = new Color3(0.2, 0.2, 0.2);
                material.backFaceCulling = false; // 双面显示
                
                // 启用透明度
                material.useAlphaFromDiffuseTexture = true;

                // 应用材质
                mesh.material = material;
                
                console.log(`Applied gradient texture to ${radarName}`);
            }
        });
    }

    // 恢复原始材质
    restoreOriginalMaterials() {
        MODEL_NAMES.radar.forEach((radarName) => {
            const mesh = this.scene.getMeshByName(radarName);
            if (mesh) {
                const originalMaterial = this.originalMaterials.get(radarName);
                if (originalMaterial) {
                    mesh.material = originalMaterial;
                }


            }
        });
    }

    // 清理资源
    dispose() {
        this.restoreOriginalMaterials();
        
        // 清理渐变纹理
        if (this.gradientTexture) {
            this.gradientTexture.dispose();
            this.gradientTexture = null;
        }
    }
}
