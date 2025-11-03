import { Scene, Color3, HighlightLayer, PBRMaterial, Material, Mesh } from '@babylonjs/core';
import { MODEL_NAMES } from '../data/model';

export class SetMainJet {
    private scene: Scene;
    private highlightLayer: HighlightLayer;
    private isHighlighted: boolean = false;
    private originalMaterials: Map<string, Material | null> = new Map();

    constructor(scene: Scene) {
        this.scene = scene;
        this.highlightLayer = new HighlightLayer('mainJetHighlight', scene);
        this.setMainJetMaterial();
        this.initializeComponentsToSkySeaBlue();
    }

    // 设置主机体材质
    private setMainJetMaterial() {
        const mainJet = this.scene.getMeshByName(MODEL_NAMES.mainJet);
        if (mainJet && mainJet.material) {
            this.originalMaterials.set(MODEL_NAMES.mainJet, mainJet.material);
            const material = new PBRMaterial('mainJetMaterial', this.scene);
            material.albedoColor = new Color3(0, 0.14198029068573553, 0.28445206156002445);
            material.alpha = 0.2;
            material.transparencyMode = PBRMaterial.PBRMATERIAL_ALPHABLEND;
            material.metallic = 1;
            material.reflectivityTexture = this.scene.environmentTexture;
            material.reflectivityColor = new Color3(1, 1, 1);
            mainJet.material = material;
        }
    }

    // 初始化车苗为海天蓝
    private initializeComponentsToSkySeaBlue() {
        const skySeaBlue = new Color3(0, 0.1, 0.6);
        const skySeaBlueEmissive = new Color3(0.2, 0.6, 1.0);
        const allComponents = [
            'SF_ZhanDouJiChemiao_1', 'SF_ZhanDouJiChemiao_11',
            'SF_ZhanDouJiChemiao_2', 'SF_ZhanDouJiChemiao_22',
            'SF_ZhanDouJiChemiao_3', 'SF_ZhanDouJiChemiao_33',
            'SF_ZhanDouJiChemiao_4', 'SF_ZhanDouJiChemiao_44',
            'SF_ZhanDouJiChemiao_5', 'SF_ZhanDouJiChemiao_55',
            'SF_ZhanDouJiChemiao_6', 'SF_ZhanDouJiChemiao_66',
            'SF_ZhanDouJiTou',
        ];

        allComponents.forEach((name) => {
            const mesh = this.scene.getMeshByName(name);
            if (mesh && mesh.material) {
                if (!this.originalMaterials.has(name)) {
                    this.originalMaterials.set(name, mesh.material);
                }
                const material = new PBRMaterial(`${name}_skySeaBlue_init`, this.scene);
                material.albedoColor = skySeaBlue;
                material.emissiveColor = skySeaBlueEmissive;
                material.metallic = 0.9;
                material.roughness = 0.1;
                mesh.material = material;
            }
        });
    }

    // 显示车苗高光
    showHighlight() {
        if (this.isHighlighted) return;
        const neonBlue = new Color3(1, 1, 1);
        const neonBlueEmissive = new Color3(0.69, 2.87, 3);
        const skySeaBlue = new Color3(0, 0.1, 0.6);
        const skySeaBlueEmissive = new Color3(0.2, 0.6, 1.0);
        const specialBlueComponents = ['SF_ZhanDouJiChemiao_4', 'SF_ZhanDouJiChemiao_44', 'SF_ZhanDouJiChemiao_3', 'SF_ZhanDouJiChemiao_33', 'SF_ZhanDouJiTou'];
        const highlightComponents = [
            'SF_ZhanDouJiChemiao_1', 'SF_ZhanDouJiChemiao_11',
            'SF_ZhanDouJiChemiao_2', 'SF_ZhanDouJiChemiao_22',
            'SF_ZhanDouJiChemiao_3', 'SF_ZhanDouJiChemiao_33',
            'SF_ZhanDouJiChemiao_4', 'SF_ZhanDouJiChemiao_44',
            'SF_ZhanDouJiChemiao_5', 'SF_ZhanDouJiChemiao_55',
            'SF_ZhanDouJiChemiao_6', 'SF_ZhanDouJiChemiao_66',
            'SF_ZhanDouJiTou',
        ];

        highlightComponents.forEach((name) => {
            const mesh = this.scene.getMeshByName(name);
            if (mesh) {
                if (!this.originalMaterials.has(name)) {
                    this.originalMaterials.set(name, mesh.material);
                }
                const isSkySeaBlue = specialBlueComponents.includes(name);
                const albedoColor = isSkySeaBlue ? skySeaBlue : neonBlue;
                const emissiveColor = isSkySeaBlue ? skySeaBlueEmissive : neonBlueEmissive;
                const material = new PBRMaterial(`${name}_${isSkySeaBlue ? 'skySeaBlue' : 'neonBlue'}`, this.scene);
                material.albedoColor = albedoColor;
                material.emissiveColor = emissiveColor;
                material.metallic = 0.9;
                material.roughness = 0.1;
                mesh.material = material;
                const highlightColor = isSkySeaBlue ? new Color3(0.3, 0.7, 1) : emissiveColor;
                this.highlightLayer.addMesh(mesh as Mesh, highlightColor);
            }
        });
        this.isHighlighted = true;
    }

    // 隐藏车苗高光
    hideHighlight() {
        if (!this.isHighlighted) return;
        const highlightComponents = [
            'SF_ZhanDouJiChemiao_1', 'SF_ZhanDouJiChemiao_11',
            'SF_ZhanDouJiChemiao_2', 'SF_ZhanDouJiChemiao_22',
            'SF_ZhanDouJiChemiao_3', 'SF_ZhanDouJiChemiao_33',
            'SF_ZhanDouJiChemiao_4', 'SF_ZhanDouJiChemiao_44',
            'SF_ZhanDouJiChemiao_5', 'SF_ZhanDouJiChemiao_55',
            'SF_ZhanDouJiChemiao_6', 'SF_ZhanDouJiChemiao_66',
            'SF_ZhanDouJiTou',
        ];

        highlightComponents.forEach((name) => {
            const mesh = this.scene.getMeshByName(name);
            if (mesh) {
                this.highlightLayer.removeMesh(mesh as Mesh);
                const originalMaterial = this.originalMaterials.get(name);
                if (originalMaterial) mesh.material = originalMaterial;
            }
        });
        this.isHighlighted = false;
    }

    toggleHighlight() {
        this.isHighlighted ? this.hideHighlight() : this.showHighlight();
    }

    getHighlightState(): boolean {
        return this.isHighlighted;
    }

    // 恢复原始材质
    restoreOriginalMaterial() {
        const mainJet = this.scene.getMeshByName(MODEL_NAMES.mainJet);
        if (mainJet) {
            const originalMaterial = this.originalMaterials.get(MODEL_NAMES.mainJet);
            if (originalMaterial) mainJet.material = originalMaterial;
        }

        const highlightComponents = [
            'SF_ZhanDouJiChemiao_1', 'SF_ZhanDouJiChemiao_11',
            'SF_ZhanDouJiChemiao_2', 'SF_ZhanDouJiChemiao_22',
            'SF_ZhanDouJiChemiao_3', 'SF_ZhanDouJiChemiao_33',
            'SF_ZhanDouJiChemiao_4', 'SF_ZhanDouJiChemiao_44',
            'SF_ZhanDouJiChemiao_5', 'SF_ZhanDouJiChemiao_55',
            'SF_ZhanDouJiChemiao_6', 'SF_ZhanDouJiChemiao_66',
            'SF_ZhanDouJiTou',
        ];

        highlightComponents.forEach((name) => {
            const mesh = this.scene.getMeshByName(name);
            if (mesh) {
                const originalMaterial = this.originalMaterials.get(name);
                if (originalMaterial) mesh.material = originalMaterial;
            }
        });
    }

    dispose() {
        this.hideHighlight();
        this.restoreOriginalMaterial();
        this.highlightLayer.dispose();
    }
}
