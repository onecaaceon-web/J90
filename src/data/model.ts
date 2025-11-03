// 场景对象名称配置

export const MODEL_NAMES = {
    // 主机体
    mainJet: 'SF_ZhanDouJi_JiShen',

    // 僚机
    wingman: [
        'SF_ZhanDouJi_JiShen0',
        'SF_ZhanDouJi_JiShen1',
        'SF_ZhanDouJi_JiShen2',
        'SF_ZhanDouJi_JiShen3',
        'SF_ZhanDouJi_JiShen4',
        'SF_ZhanDouJi_JiShen5',
        'SF_ZhanDouJi_JiShen6',
        'SF_ZhanDouJi_JiShen7',
    ],

    // 雷达
    radar: [
        'SF_ShaoMiaoGuang1',
        'SF_ShaoMiaoGuang2',
        'SF_ShaoMiaoGuang3',
        'SF_ShaoMiaoGuang4',
        'SF_ShaoMiaoGuang5',
        'SF_ShaoMiaoGuang6',
        'SF_ShaoMiaoGuang7',
    ],

    // 范围
    range: [
        'dasda001_primitive0',
        'dasda001_primitive1',
    ],

    // 组件
    components: [
        'SF_ZhanDouJiChemiao_1',
        'SF_ZhanDouJiChemiao_11',
        'SF_ZhanDouJiChemiao_2',
        'SF_ZhanDouJiChemiao_22',
        'SF_ZhanDouJiChemiao_3',
        'SF_ZhanDouJiChemiao_33',
        'SF_ZhanDouJiChemiao_4',
        'SF_ZhanDouJiChemiao_44',
        'SF_ZhanDouJiChemiao_5',
        'SF_ZhanDouJiChemiao_55',
        'SF_ZhanDouJiChemiao_6',
        'SF_ZhanDouJiChemiao_66',
        'SF_ZhanDouJiTou',
        'SF_ZhanDouJiTouMiaoBian',
    ],

    // 通道
    channels: [
        'SF_XinHao1',
        'SF_XinHao2',
        'SF_XinHao1.001',
        'SF_XinHao2.001',
        'SF_XinHao1.002',
        'SF_XinHao2.002',
        'SF_XinHao1.003',
        'SF_XinHao2.003',
        'SF_XinHao1.004',
        'SF_XinHao2.004',
        'SF_XinHao1.005',
        'SF_XinHao2.005',
        'SF_XinHao1.006',
        'SF_XinHao2.006',
    ],
    
    // 主通道（保持向后兼容）
    channel: 'SF_XinHao1',
} as const;

// 类型定义
export type ModelNames = typeof MODEL_NAMES;
