import { Scene, Mesh, Color3, PBRMaterial, StandardMaterial, FresnelParameters, Material, Texture } from '@babylonjs/core';

export class Range {
    private scene: Scene;
    private rangeMesh0: Mesh | null = null;
    private rangeMesh1: Mesh | null = null;
    private isEffectEnabled: boolean = false;
    private originalMaterial0: Material | null = null;
    private originalMaterial1: Material | null = null;

    constructor(scene: Scene) {
        this.scene = scene;
        this.initialize();
    }

    private initialize() {
        // 查找 dasda001_primitive0 网格
        const mesh0 = this.scene.getMeshByName('dasda001_primitive0') as Mesh;
        if (mesh0) {
            this.rangeMesh0 = mesh0;
            console.log('Range 组件找到网格:', mesh0.name);
            console.log('材质类型:', mesh0.material?.getClassName());

            // 保存原始材质
            if (mesh0.material) {
                this.originalMaterial0 = mesh0.material;
            }
        } else {
            console.warn('Range 组件未找到 dasda001_primitive0 网格');
        }

        // 查找 dasda001_primitive1 网格
        const mesh1 = this.scene.getMeshByName('dasda001_primitive1') as Mesh;
        if (mesh1) {
            this.rangeMesh1 = mesh1;
            console.log('Range 组件找到网格:', mesh1.name);
            console.log('材质类型:', mesh1.material?.getClassName());

            // 保存原始材质
            if (mesh1.material) {
                this.originalMaterial1 = mesh1.material;
            }
        } else {
            console.warn('Range 组件未找到 dasda001_primitive1 网格');
        }
    }

    private createInnerMaterial(originalMaterial: Material, name: string): StandardMaterial {
        // 创建内层材质（无菲涅尔效果）
        const newMaterial = new StandardMaterial(name, this.scene);

        // 复制原材质的纹理
        if (originalMaterial instanceof PBRMaterial) {
            if (originalMaterial.albedoTexture) {
                newMaterial.diffuseTexture = originalMaterial.albedoTexture;
            }
        } else if (originalMaterial instanceof StandardMaterial) {
            if (originalMaterial.diffuseTexture) {
                newMaterial.diffuseTexture = originalMaterial.diffuseTexture;
            }
        }

        // 霓虹蓝色
        const neonBlue = new Color3(0, 0.8, 1);

        // 设置基础颜色
        newMaterial.diffuseColor = new Color3(0, 0, 0); // 黑色基础
        newMaterial.emissiveColor = neonBlue; // 霓虹蓝基础发光
        newMaterial.specularColor = Color3.Black(); // 黑色高光（无高光反射）
        newMaterial.specularPower = 64;
        newMaterial.alpha = 0.7; // 30% 透明

        // 透明度渲染设置
        newMaterial.alphaMode = 2; // ALPHA_COMBINE 模式
        newMaterial.needDepthPrePass = true;
        newMaterial.separateCullingPass = true;
        newMaterial.backFaceCulling = false; // 双面渲染

        // 内层不设置菲涅尔参数

        return newMaterial;
    }

    private createOuterFresnelMaterial(originalMaterial: Material, name: string): StandardMaterial {
        // 创建外层材质（带菲涅尔效果）
        const newMaterial = new StandardMaterial(name, this.scene);

        // 外层不复制纹理，使用纯白色
        
        // 霓虹蓝色（减少 20% 亮度）
        const neonBlue = new Color3(0, 0.64, 0.8);

        // 外层添加 emissive 贴图
        const emissiveTexture = new Texture('/texure/textures(1)/wangge.png', this.scene);
        newMaterial.emissiveTexture = emissiveTexture;

        // 设置基础颜色
        newMaterial.diffuseColor = new Color3(0, 0, 0); // 黑色基础
        newMaterial.emissiveColor = neonBlue; // 霓虹蓝基础发光（减少 20% 亮度）
        newMaterial.specularColor = Color3.Black(); // 黑色高光（无高光反射）
        newMaterial.specularPower = 64;
        newMaterial.alpha = 0.2; // 80% 透明

        // 透明度渲染设置（避免叠加 bug）
        newMaterial.alphaMode = 2; // ALPHA_COMBINE 模式
        newMaterial.needDepthPrePass = true; // 深度预渲染，解决透明物体排序问题
        newMaterial.separateCullingPass = true; // 分离剔除通道
        newMaterial.backFaceCulling = false; // 双面渲染

        // 设置发光菲涅尔参数
        newMaterial.emissiveFresnelParameters = new FresnelParameters();
        newMaterial.emissiveFresnelParameters.bias = 0.2;
        newMaterial.emissiveFresnelParameters.leftColor = neonBlue;
        newMaterial.emissiveFresnelParameters.rightColor = Color3.Black();

        // 设置透明度菲涅尔参数
        newMaterial.opacityFresnelParameters = new FresnelParameters();
        newMaterial.opacityFresnelParameters.power = 4;
        newMaterial.opacityFresnelParameters.leftColor = Color3.White();
        newMaterial.opacityFresnelParameters.rightColor = Color3.Black();

        return newMaterial;
    }

    public applyFresnelEffect() {
        // 应用到 primitive1（内层，无菲涅尔效果）
        if (this.rangeMesh1 && this.originalMaterial1) {
            const newMaterial1 = this.createInnerMaterial(this.originalMaterial1, 'rangeInner1');

            // 内层使用加法混合
            newMaterial1.disableDepthWrite = true; // 禁用深度写入
            newMaterial1.alphaMode = 1; // ALPHA_ADD 加法混合

            this.rangeMesh1.material = newMaterial1;
            
            // 设置内层可见度为 0.2
            this.rangeMesh1.visibility = 0.2;

            // 设置渲染顺序：内层先渲染
            this.rangeMesh1.renderingGroupId = 0;

            console.log('内层材质已应用到 dasda001_primitive1（无菲涅尔，visibility=0.2）');
        }

        // 应用到 primitive0（外层，带菲涅尔效果）
        if (this.rangeMesh0 && this.originalMaterial0) {
            const newMaterial0 = this.createOuterFresnelMaterial(this.originalMaterial0, 'rangeFresnel0');

            // 外层使用加法混合避免遮挡
            newMaterial0.disableDepthWrite = true; // 禁用深度写入
            newMaterial0.alphaMode = 1; // ALPHA_ADD 加法混合

            this.rangeMesh0.material = newMaterial0;

            // 设置渲染顺序：外层最后渲染
            this.rangeMesh0.renderingGroupId = 3;

            console.log('菲涅尔效果已应用到 dasda001_primitive0（外层，带网格贴图）');
        }

        this.isEffectEnabled = true;
    }

    public removeFresnelEffect() {
        // 恢复 primitive0
        if (this.rangeMesh0 && this.originalMaterial0) {
            if (this.rangeMesh0.material && this.rangeMesh0.material.name === 'rangeFresnel0') {
                this.rangeMesh0.material.dispose();
            }
            this.rangeMesh0.material = this.originalMaterial0;
            console.log('菲涅尔效果已从 dasda001_primitive0 移除');
        }

        if (this.rangeMesh1 && this.originalMaterial1) {
            if (this.rangeMesh1.material && this.rangeMesh1.material.name === 'rangeInner1') {
                this.rangeMesh1.material.dispose();
            }
            this.rangeMesh1.material = this.originalMaterial1;
            console.log('内层材质已移除');
        }

        this.isEffectEnabled = false;
    }

    public toggleFresnelEffect() {
        if (this.isEffectEnabled) {
            this.removeFresnelEffect();
        } else {
            this.applyFresnelEffect();
        }
    }

    public isEnabled(): boolean {
        return this.isEffectEnabled;
    }

    public dispose() {
        this.removeFresnelEffect();
        this.rangeMesh0 = null;
        this.rangeMesh1 = null;
        this.originalMaterial0 = null;
        this.originalMaterial1 = null;
    }
}
