// Research quiz content.
//
// A self-contained question bank for the /quiz tab. The questions test
// transferable organic / organometallic / bioinorganic reasoning, framed by
// the real systems in James G. Zhang's published work (nonheme iron and
// metal-substituted enzymes, radical trifluoromethylation, photobiocatalytic
// C–N / C–S coupling, and early organometallic ROMP). Each primer teaches
// enough that a trained chemist can reason to the answer without having read
// the papers; every answer rests on established chemistry, and each item cites
// the paper whose system frames it.
//
// Bilingual: every learner-facing string carries English (en) and Mandarin
// Chinese (zh). The Chinese scientific terms should be sanity-checked by a
// native-speaking chemist before the quiz is shared widely.
//
// This is authored content, not externally sourced data, so it lives in src/
// and is type-checked by astro check rather than validated in the data/ zod
// pipeline.

export interface Bi {
  en: string;
  zh: string;
}

export interface QuizOption {
  id: string;
  label: Bi;
}

export type QuestionKind = 'mc' | 'fill';
export type Tier = 'warmup' | 'core' | 'challenge';

export interface QuizQuestion {
  id: string;
  kind: QuestionKind;
  tier: Tier;
  context: Bi;
  prompt: Bi;
  /** Multiple-choice options (kind === 'mc'). */
  options?: QuizOption[];
  /**
   * For 'mc': the id of the correct option.
   * For 'fill': accepted answers (compared case- and space-insensitively).
   */
  answer: string[];
  /** Shown after answering; teaches the underlying principle. */
  explanation: Bi;
  cite?: { label: string; href: string };
}

export interface Quiz {
  meta: {
    title: Bi;
    intro: Bi;
    note: Bi;
  };
  questions: QuizQuestion[];
}

const DOI = {
  cf3: {
    label: 'J. Am. Chem. Soc. 2024, 146, 34878',
    href: 'https://doi.org/10.1021/jacs.4c14310',
  },
  oxy: {
    label: 'J. Am. Chem. Soc. 2025, 147, 29624',
    href: 'https://doi.org/10.1021/jacs.4c18532',
  },
  cn: { label: 'Science 2025, 389, 741', href: 'https://doi.org/10.1126/science.adt5986' },
  cs: { label: 'Nat. Synth. 2026, 5, 835', href: 'https://doi.org/10.1038/s44160-026-01003-w' },
  romp: {
    label: 'Organometallics 2016, 35, 2675',
    href: 'https://doi.org/10.1021/acs.organomet.6b00421',
  },
};

export const quiz: Quiz = {
  meta: {
    title: {
      en: 'Research quiz',
      zh: '科研知识测验',
    },
    intro: {
      en: 'Ten questions on the chemistry behind James G. Zhang’s research — enzyme engineering, radical trifluoromethylation, photobiocatalysis, and organometallic catalysis. Each question gives you the context you need; the reasoning is general organic, organometallic, and bioinorganic chemistry. A trained chemist can reach a perfect score by thinking it through.',
      zh: '围绕 James G. Zhang 研究中的化学设计的十道题——酶工程、自由基三氟甲基化、光酶催化与有机金属催化。每题都给出所需背景；推理依据是普遍的有机、有机金属与生物无机化学。受过训练的化学家只要认真思考，就有望拿到满分。',
    },
    note: {
      en: 'Mixed multiple-choice and fill-in-the-blank. Answers are revealed as you go, with a short explanation and the paper that frames each question.',
      zh: '选择题与填空题混合。作答后即时给出解析，并附上该题所依据的论文。',
    },
  },
  questions: [
    {
      id: 'cf3-property',
      kind: 'mc',
      tier: 'warmup',
      context: {
        en: 'A through-line in Zhang’s work is forging carbon–CF₃ bonds that no natural enzyme makes. The trifluoromethyl group is one of medicinal chemistry’s favorite substituents.',
        zh: 'Zhang 研究的一条主线是构建自然界酶无法形成的碳–CF₃ 键。三氟甲基是药物化学最青睐的取代基之一。',
      },
      prompt: {
        en: 'When a CF₃ group replaces a methyl group on a drug candidate, which change is most characteristic?',
        zh: '当药物候选分子中的甲基被 CF₃ 取代时，最典型的变化是什么？',
      },
      options: [
        {
          id: 'a',
          label: {
            en: 'Greater lipophilicity and resistance to oxidative metabolism',
            zh: '亲脂性增强，并更耐氧化代谢',
          },
        },
        { id: 'b', label: { en: 'A new hydrogen-bond donor', zh: '新增一个氢键给体' } },
        { id: 'c', label: { en: 'Lower molecular weight', zh: '分子量降低' } },
        { id: 'd', label: { en: 'Added aromatic character', zh: '获得芳香性' } },
      ],
      answer: ['a'],
      explanation: {
        en: 'CF₃ is strongly electron-withdrawing, raises lipophilicity, and blocks oxidative (cytochrome P450) metabolism at that position — which is why it is such a common methyl bioisostere.',
        zh: 'CF₃ 强吸电子，可提高亲脂性，并封闭该位点的氧化（细胞色素 P450）代谢，因此是常见的甲基生物电子等排体。',
      },
      cite: DOI.cf3,
    },
    {
      id: 'new-to-nature',
      kind: 'mc',
      tier: 'warmup',
      context: {
        en: 'Zhang describes his enzymatic trifluoromethylation as “new-to-nature.”',
        zh: 'Zhang 将其酶促三氟甲基化称为“自然界中未曾有过的（new-to-nature）”反应。',
      },
      prompt: {
        en: 'Why is biocatalytic C–CF₃ bond formation described as new-to-nature?',
        zh: '为什么酶催化形成 C–CF₃ 键被称为“自然界中未曾有过的”？',
      },
      options: [
        {
          id: 'a',
          label: {
            en: 'No known natural enzyme builds C–CF₃ bonds; organofluorine chemistry is essentially absent from biology',
            zh: '已知没有任何天然酶能形成 C–CF₃ 键；有机氟化学在生命体系中几乎不存在',
          },
        },
        {
          id: 'b',
          label: { en: 'Because CF₃ groups denature all enzymes', zh: '因为 CF₃ 会使所有酶变性' },
        },
        {
          id: 'c',
          label: {
            en: 'Because fluorine cannot be present in a protein',
            zh: '因为蛋白质中不可能存在氟',
          },
        },
        { id: 'd', label: { en: 'Because the products are achiral', zh: '因为产物都是非手性的' } },
      ],
      answer: ['a'],
      explanation: {
        en: 'Biological organofluorine is vanishingly rare — the C–F–forming fluorinase acting on fluoroacetate is the famous exception — and nothing in nature is known to make C–CF₃ bonds, so the activity has to be engineered into a scaffold.',
        zh: '生物体中的有机氟极为罕见——作用于氟乙酸、形成 C–F 键的氟化酶是著名的例外——而自然界没有已知能形成 C–CF₃ 键的途径，因此这种活性必须通过工程改造引入到蛋白骨架中。',
      },
      cite: DOI.cf3,
    },
    {
      id: 'togni',
      kind: 'mc',
      tier: 'core',
      context: {
        en: 'The CF₃ source in this chemistry is a Togni-type reagent.',
        zh: '该化学中的 CF₃ 来源是一种 Togni 型试剂。',
      },
      prompt: {
        en: 'Togni reagent II is best classified as:',
        zh: 'Togni 试剂 II 最恰当的归类是：',
      },
      options: [
        {
          id: 'a',
          label: {
            en: 'A cyclic hypervalent iodine(III) reagent that transfers CF₃',
            zh: '一种可转移 CF₃ 的环状高价碘(III)试剂',
          },
        },
        { id: 'b', label: { en: 'A copper(I)–CF₃ complex', zh: '一种铜(I)–CF₃ 配合物' } },
        {
          id: 'c',
          label: { en: 'A trifluoromethyl Grignard reagent', zh: '一种三氟甲基格氏试剂' },
        },
        {
          id: 'd',
          label: {
            en: 'An electrophilic N–CF₃ sulfonamide',
            zh: '一种亲电性的 N–CF₃ 磺酰胺',
          },
        },
      ],
      answer: ['a'],
      explanation: {
        en: 'Togni II is a benziodoxolone — a cyclic λ³-iodane (hypervalent iodine(III)) that delivers CF₃ under electrophilic or radical conditions.',
        zh: 'Togni II 是一种苯并碘氧杂环戊酮（benziodoxolone），即环状 λ³-碘烷（高价碘(III)），在亲电或自由基条件下转移 CF₃。',
      },
      cite: DOI.cf3,
    },
    {
      id: 'radical-regio',
      kind: 'mc',
      tier: 'core',
      context: {
        en: 'In the difunctionalization chemistry, a CF₃ radical adds across a terminal aryl alkene such as styrene.',
        zh: '在双官能化反应中，CF₃ 自由基加成到苯乙烯等端位芳基烯烃上。',
      },
      prompt: {
        en: 'Where does the CF₃ radical add to styrene, and why?',
        zh: 'CF₃ 自由基加成到苯乙烯的哪个碳上？原因是什么？',
      },
      options: [
        {
          id: 'a',
          label: {
            en: 'At the terminal CH₂, because this gives the resonance-stabilized benzylic radical',
            zh: '加到端位 CH₂ 上，因为这样生成共振稳定的苄基自由基',
          },
        },
        {
          id: 'b',
          label: {
            en: 'At the benzylic carbon, giving a primary radical',
            zh: '加到苄位碳上，生成一级自由基',
          },
        },
        {
          id: 'c',
          label: { en: 'Onto the aromatic ring at the ipso carbon', zh: '加到芳环的 ipso 碳上' },
        },
        { id: 'd', label: { en: 'By abstracting the vinylic hydrogen', zh: '夺取乙烯基氢' } },
      ],
      answer: ['a'],
      explanation: {
        en: 'Radical addition goes to the less hindered terminal carbon so that the resulting carbon radical is the more stable, resonance-delocalized benzylic one; this sets the anti-Markovnikov placement of the CF₃ group.',
        zh: '自由基优先加成到位阻较小的端位碳上，使所生成的碳自由基成为更稳定、可共振离域的苄基自由基；这也决定了 CF₃ 呈反马氏（anti-Markovnikov）取向。',
      },
      cite: DOI.cf3,
    },
    {
      id: 'directed-evolution',
      kind: 'mc',
      tier: 'core',
      context: {
        en: 'Zhang installs these non-natural activities by directed evolution, reading out activity with a high-throughput screen.',
        zh: 'Zhang 通过定向进化引入这些非天然活性，并用高通量筛选读出活性。',
      },
      prompt: {
        en: 'What must a directed-evolution campaign always have?',
        zh: '一项定向进化工作必不可少的要素是什么？',
      },
      options: [
        {
          id: 'a',
          label: {
            en: 'A screen or selection that ties the desired function to a measurable signal',
            zh: '一种把目标功能与可测信号关联起来的筛选或选择方法',
          },
        },
        {
          id: 'b',
          label: {
            en: 'A crystal structure of every intermediate before starting',
            zh: '开始前须有每个中间体的晶体结构',
          },
        },
        {
          id: 'c',
          label: {
            en: 'Rational prediction of each beneficial mutation in advance',
            zh: '事先理性预测每个有益突变',
          },
        },
        {
          id: 'd',
          label: { en: 'A fully thermostable starting enzyme', zh: '起始酶必须完全热稳定' },
        },
      ],
      answer: ['a'],
      explanation: {
        en: 'Directed evolution iterates mutagenesis and screening/selection; you can only enrich a function you can detect — “you get what you screen for.”',
        zh: '定向进化是突变与筛选／选择的反复迭代；只有能被检测到的功能才可能被富集——“筛什么，得什么”。',
      },
      cite: DOI.cf3,
    },
    {
      id: 'copper',
      kind: 'fill',
      tier: 'core',
      context: {
        en: 'To reach reactivity the native iron cannot, Zhang swaps the catalytic iron of these nonheme scaffolds for another first-row transition metal that excels at one-electron (radical) capture and C–heteroatom bond formation.',
        zh: '为获得天然铁所不能实现的反应性，Zhang 将这些非血红素骨架中的催化铁替换为另一种擅长单电子（自由基）捕获与 C–杂原子成键的第一过渡系金属。',
      },
      prompt: {
        en: 'Which metal is substituted in place of iron? (one word)',
        zh: '用哪种金属取代了铁？（一个词）',
      },
      answer: ['copper', 'cu', '铜'],
      explanation: {
        en: 'Replacing iron with copper, then evolving the active site, unlocks enantioselective oxytrifluoromethylation and radical C–N coupling that the iron form does not catalyze.',
        zh: '用铜取代铁、再对活性位点进行进化，便解锁了铁型酶无法催化的对映选择性氧三氟甲基化与自由基 C–N 偶联。',
      },
      cite: DOI.oxy,
    },
    {
      id: 'ferryl',
      kind: 'fill',
      tier: 'challenge',
      context: {
        en: 'AoHMS, the scaffold behind the trifluoromethylase, is a mononuclear nonheme Fe(II) oxygenase. In its native O₂ chemistry it forms a high-valent iron–oxo intermediate, formally Fe(IV)=O, that abstracts a hydrogen atom from substrate.',
        zh: '三氟甲基化酶的骨架 AoHMS 是一种单核非血红素 Fe(II) 加氧酶。在其天然 O₂ 化学中，会生成一个高价铁–氧中间体（形式上为 Fe(IV)=O），并从底物夺取氢原子。',
      },
      prompt: {
        en: 'The Fe(IV)=O intermediate common to these nonheme iron oxygenases is known as the ______ species. (one word)',
        zh: '这些非血红素铁加氧酶共有的 Fe(IV)=O 中间体被称为 ______ 物种。（一个词）',
      },
      answer: ['ferryl', 'oxoferryl', 'oxo-ferryl', '高价铁氧', '铁氧', '高铁酰'],
      explanation: {
        en: 'Mononuclear nonheme Fe(II) oxygenases, held by a 2-His-1-carboxylate facial triad, generate an Fe(IV)=O “ferryl” that performs hydrogen-atom abstraction in the native hydroxylation. Zhang’s engineering redirects that same iron center toward abiotic radical chemistry.',
        zh: '以 2-组氨酸-1-羧酸“面式三齿（facial triad）”配位的单核非血红素 Fe(II) 加氧酶会生成 Fe(IV)=O 的“高价铁氧（ferryl）”物种，在天然羟化反应中执行夺氢。Zhang 的工程改造则把同一铁中心导向非天然的自由基化学。',
      },
      cite: DOI.cf3,
    },
    {
      id: 'enantioconvergent',
      kind: 'mc',
      tier: 'challenge',
      context: {
        en: 'Zhang’s group reported enantioconvergent benzylic C(sp³)–N coupling with a copper-substituted enzyme: a racemic radical precursor gives a single product enantiomer in yields above 50%.',
        zh: 'Zhang 团队报道了用铜取代酶实现的对映汇聚型苄位 C(sp³)–N 偶联：外消旋的自由基前体给出单一对映体产物，产率高于 50%。',
      },
      prompt: {
        en: 'What makes an enantioconvergent reaction possible, unlike a kinetic resolution?',
        zh: '与动力学拆分不同，对映汇聚反应之所以可能，关键是什么？',
      },
      options: [
        {
          id: 'a',
          label: {
            en: 'The free benzylic radical is planar and loses the precursor’s stereochemistry, so both enantiomers converge to one catalyst-set configuration',
            zh: '自由态苄基自由基呈平面结构、丢失前体的立体化学，因此两种对映体都汇聚到由催化剂决定的同一构型',
          },
        },
        {
          id: 'b',
          label: {
            en: 'The enzyme consumes one enantiomer and discards the other, capping yield at 50%',
            zh: '酶只消耗一种对映体、舍弃另一种，使产率上限为 50%',
          },
        },
        {
          id: 'c',
          label: {
            en: 'The product slowly racemizes until one enantiomer dominates',
            zh: '产物缓慢外消旋化，直到一种对映体占优',
          },
        },
        {
          id: 'd',
          label: {
            en: 'Both enantiomers react with retention of their original configuration',
            zh: '两种对映体都以保留原始构型的方式反应',
          },
        },
      ],
      answer: ['a'],
      explanation: {
        en: 'A kinetic resolution tops out at 50% yield. Here the open-shell benzylic carbon is configurationally labile, erasing the starting stereochemistry; the chiral active site then sets the new stereocenter, so both enantiomers of the racemate converge to one product — up to 100% in principle.',
        zh: '动力学拆分的产率上限为 50%。此处开壳层的苄位碳构型不稳定，抹去了起始立体化学；随后手性活性位点确立新的立体中心，于是外消旋体的两种对映体汇聚到同一产物——原则上可达 100%。',
      },
      cite: DOI.cn,
    },
    {
      id: 'lmct',
      kind: 'mc',
      tier: 'challenge',
      context: {
        en: 'The nickel-catalyzed C(sp²)–S coupling is powered by ligand-to-metal charge transfer (LMCT) under visible light.',
        zh: '镍催化的 C(sp²)–S 偶联由可见光下的配体–金属电荷转移（LMCT）驱动。',
      },
      prompt: {
        en: 'In an LMCT excitation at a metal–ligand bond, what happens?',
        zh: '在金属–配体键的 LMCT 激发中，发生了什么？',
      },
      options: [
        {
          id: 'a',
          label: {
            en: 'An electron moves from ligand to metal, reducing the metal and generating a ligand-centered radical (often homolyzing the M–X bond)',
            zh: '电子从配体转移到金属，使金属被还原，并生成以配体为中心的自由基（常使 M–X 键均裂）',
          },
        },
        {
          id: 'b',
          label: {
            en: 'An electron moves from metal to ligand, oxidizing the metal',
            zh: '电子从金属转移到配体，使金属被氧化',
          },
        },
        {
          id: 'c',
          label: {
            en: 'An electron is ejected to solvent, giving a solvated electron',
            zh: '电子被抛入溶剂，生成溶剂化电子',
          },
        },
        {
          id: 'd',
          label: {
            en: 'The complex only relaxes vibrationally, releasing heat',
            zh: '配合物仅发生振动弛豫、释放热量',
          },
        },
      ],
      answer: ['a'],
      explanation: {
        en: 'LMCT promotes a ligand electron into a metal-centered orbital: the metal is reduced and a ligand-centered (for example, heteroatom) radical is produced. It is a photochemical way to generate the open-shell species that drive the coupling.',
        zh: 'LMCT 将配体电子激发进入以金属为中心的轨道：金属被还原，同时生成以配体为中心（如杂原子）的自由基。这是一种用光化学方式产生驱动偶联的开壳层物种的途径。',
      },
      cite: DOI.cs,
    },
    {
      id: 'romp',
      kind: 'mc',
      tier: 'challenge',
      context: {
        en: 'Zhang’s undergraduate work made niobium and tantalum trianionic pincer complexes that polymerize norbornene by ring-opening metathesis polymerization (ROMP).',
        zh: 'Zhang 的本科工作合成了铌与钽的三阴离子钳形（pincer）配合物，通过开环易位聚合（ROMP）聚合降冰片烯。',
      },
      prompt: {
        en: 'What is the chain-carrying species in ROMP, and what drives the polymerization?',
        zh: 'ROMP 中的链增长活性物种是什么？聚合的驱动力又是什么？',
      },
      options: [
        {
          id: 'a',
          label: {
            en: 'A metal alkylidene (carbene) cycling through a metallacyclobutane; the release of ring strain drives it',
            zh: '金属亚烷基（卡宾），经由金属杂环丁烷循环推进；释放环张力提供驱动力',
          },
        },
        {
          id: 'b',
          label: {
            en: 'A metal hydride inserting one alkene after another',
            zh: '金属氢化物逐个插入烯烃',
          },
        },
        {
          id: 'c',
          label: { en: 'A carbon radical adding down the chain', zh: '碳自由基沿链加成' },
        },
        {
          id: 'd',
          label: {
            en: 'A carbocation propagating by cationic addition',
            zh: '碳正离子通过阳离子加成增长',
          },
        },
      ],
      answer: ['a'],
      explanation: {
        en: 'ROMP runs on a metal alkylidene that undergoes [2+2] with the alkene to a metallacyclobutane, then retro-[2+2] to extend the chain. The thermodynamic driving force is relief of the monomer’s ring strain — norbornene is highly strained, which makes it an ideal ROMP monomer.',
        zh: 'ROMP 依赖金属亚烷基：它与烯烃发生 [2+2] 生成金属杂环丁烷，再经逆 [2+2] 延长链。热力学驱动力是释放单体的环张力——降冰片烯高度张力，因而是理想的 ROMP 单体。',
      },
      cite: DOI.romp,
    },
  ],
};
