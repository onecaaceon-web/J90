

export interface FightSequenceItem {
    wingman: string;        // 僚机ID
    radar: string;          // 雷达ID
    attackChannel: string;  // 进攻通道ID
    defenseChannel: string; // 防守通道ID
}

export const FIGHT_SEQUENCES: FightSequenceItem[] = [
    // 第1组（特殊：进攻和防守通道交换）
    {
        wingman: 'SF_ZhanDouJi_JiShen1',
        radar: 'SF_ShaoMiaoGuang1',
        attackChannel: 'SF_XinHao2.002',  // 使用 XinHao2 作为进攻
        defenseChannel: 'SF_XinHao1.002'  // 使用 XinHao1 作为防守
    },
    // 第2组 - 请填入对应的建模ID
    {
        wingman: 'SF_ZhanDouJi_JiShen2',  // 僚机ID
        radar: 'SF_ShaoMiaoGuang2',    // 雷达ID
        attackChannel: 'SF_XinHao1.003',  // 进攻通道ID
        defenseChannel: 'SF_XinHao2.003'  // 防守通道ID
    },
    // 第3组 - 请填入对应的建模ID
    {
        wingman: 'SF_ZhanDouJi_JiShen3',
        radar: 'SF_ShaoMiaoGuang3',
        attackChannel: 'SF_XinHao1.004',
        defenseChannel: 'SF_XinHao2.004'
    },
    // 第4组 - 请填入对应的建模ID
    {
        wingman: 'SF_ZhanDouJi_JiShen5',
        radar: 'SF_ShaoMiaoGuang4',
        attackChannel: 'SF_XinHao1.005',
        defenseChannel: 'SF_XinHao2.005'
    },
    // 第5组 - 请填入对应的建模ID
    {
        wingman: 'SF_ZhanDouJi_JiShen6',
        radar: 'SF_ShaoMiaoGuang5',
        attackChannel: 'SF_XinHao1.006',
        defenseChannel: 'SF_XinHao2.006'
    },
    // 第6组 - 请填入对应的建模ID
    {
        wingman: 'SF_ZhanDouJi_JiShen7',
        radar: 'SF_ShaoMiaoGuang6',
        attackChannel: 'SF_XinHao1',
        defenseChannel: 'SF_XinHao2'
    },
    // 第7组 - 请填入对应的建模ID
    {
        wingman: 'SF_ZhanDouJi_JiShen0',
        radar: 'SF_ShaoMiaoGuang7',
        attackChannel: 'SF_XinHao1.001',
        defenseChannel: 'SF_XinHao2.001'
    }
];
